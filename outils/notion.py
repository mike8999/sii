#!/usr/bin/env python3
"""Copie dans contenu/notion/ les versions élèves des cours cochés « Publier » dans Notion.
Lecture seule côté Notion. Rien n'est écrit si la lecture échoue. Clé : variable NOTION_TOKEN.
Les journaux et le dépôt sont publics : une page bloquée n'y est jamais nommée."""
import hashlib, json, os, re, sys, time, unicodedata, urllib.error, urllib.request
from datetime import date
from html import escape
from pathlib import Path

D = Path(__file__).resolve().parent.parent
S = D / "contenu/notion"
IMG = D / "contenu/images"
B = json.loads((D / "contenu/cours.json").read_text("utf8"))
SANS_ACCENT = lambda t: unicodedata.normalize("NFD", t.lower()).encode("ascii", "ignore").decode()
slug = lambda t: re.sub(r"[^a-z0-9]+", "-", SANS_ACCENT(t)).strip("-")
INTERDIT = re.compile(r"\b(corrig\w*|correction\w*|evaluation\w*|professeur\w*|prof|bareme\w*)\b")

# --- Notion ---
def api(chemin, corps=None):
    r = urllib.request.Request("https://api.notion.com/v1/" + chemin, method="POST" if corps is not None else "GET",
        data=json.dumps(corps).encode() if corps is not None else None,
        headers={"Authorization": "Bearer " + os.environ["NOTION_TOKEN"].strip(), "Notion-Version": "2025-09-03", "Content-Type": "application/json"})
    for essai in range(5):
        try:
            with urllib.request.urlopen(r, timeout=40) as f: return json.load(f)
        except urllib.error.HTTPError as e:
            if e.code not in (409, 429, 500, 502, 503, 504) or essai == 4: raise
            time.sleep(float(e.headers.get("Retry-After") or 2 ** essai))
        except (urllib.error.URLError, TimeoutError):
            if essai == 4: raise
            time.sleep(2 ** essai)

def lignes(source, filtre=None):
    l, c = [], {"page_size": 100, **({"filter": filtre} if filtre else {})}
    while True:
        r = api(f"data_sources/{source}/query", c); l += r["results"]
        if not r.get("has_more"): return l
        c["start_cursor"] = r["next_cursor"]

def blocs(i):
    l, s = [], ""
    while True:
        r = api(f"blocks/{i}/children?page_size=100{s}"); l += r["results"]
        if not r.get("has_more"): break
        s = "&start_cursor=" + r["next_cursor"]
    for b in l:
        if b.get("has_children") and b["type"] not in ("child_page", "child_database"): b["enfants"] = blocs(b["id"])
    return l

def val(p, nom):
    x = p["properties"].get(nom)
    if not x: return None
    v = x[x["type"]]
    return {"title": lambda: brut(v), "rich_text": lambda: brut(v), "select": lambda: v and v["name"],
            "multi_select": lambda: [o["name"] for o in v], "relation": lambda: [o["id"].replace("-", "") for o in v]}.get(x["type"], lambda: v)()

brut = lambda rt: "".join(r["plain_text"] for r in rt or []).strip()

# --- Du texte Notion au HTML ---
def typo(t):  # espaces insécables et indices écrits R_1
    t = re.sub(r"(\d) (V|A|mA|mV|W|kW|Ω|kΩ|%|Hz|kHz|kWh|Wh|°C)(?!\w)", "\\1\u00a0\\2", t)
    t = re.sub(r"(?<=\d) (?=\d{3}(?!\d))", "\u00a0", t)
    t = re.sub(r" ([:?!»])(?=[\s<,.)]|$)", "\u00a0\\1", t).replace("« ", "«\u00a0")
    return re.sub(r"(?<![\w/])(Δ?[A-Za-zηρτωφλ])_([A-Za-z0-9éèêà]+)\b", r"\1<sub>\2</sub>", t)

SYM = dict(times="×", cdot="·", approx="≈", eta="η", rho="ρ", pi="π", omega="ω", Omega="Ω", Delta="Δ", lambda_="λ", varphi="φ", phi="φ", tau="τ",
    theta="θ", alpha="α", beta="β", mu="µ", le="≤", leq="≤", ge="≥", geq="≥", neq="≠", pm="±", infty="∞", degree="°", cos="cos", sin="sin", quad=" ", left="", right="", Phi="Φ", varepsilon="ε", Large="", Huge="", displaystyle="")
def formule(x, alertes):
    j = re.findall(r"\\[A-Za-z]+|\\.|[{}^_]|[^\\{}^_]", x); k = 0
    def groupe():
        nonlocal k
        while k < len(j) and j[k].isspace(): k += 1
        if k >= len(j): return ""
        if j[k] == "{":
            k += 1; r = suite()
            k += 1; return r
        return un()
    def un():
        nonlocal k
        t = j[k]; k += 1
        if t in "^_": return f"<{'sup' if t == '^' else 'sub'}>{groupe()}</{'sup' if t == '^' else 'sub'}>"
        if t == "{": k -= 1; return groupe()
        if t[0] != "\\": return escape(t)
        n = t[1:]
        if n in ("frac", "dfrac", "tfrac"): a = groupe(); return f'<span class="fr"><span>{a}</span><span>{groupe()}</span></span>'
        if n == "sqrt": return f"√({groupe()})"
        if n in ("text", "mathrm", "mathbf", "boxed", "underline"): return groupe()
        if n in SYM or n + "_" in SYM: return SYM.get(n, SYM.get(n + "_"))
        if not n.isalpha(): return "\u00a0" if n in " ,;:" else escape(n)
        alertes.append(f"formule : « \\{n} » n'est pas reconnu"); return n
    def suite():
        r = ""
        while k < len(j) and j[k] != "}": r += un()
        return r
    r = ""
    while k < len(j): r += suite(); k += 1
    return r.strip()

def riche(rt, al):
    h = ""
    for r in rt or []:
        if r["type"] == "equation": h += formule(r["equation"]["expression"], al); continue
        if r["type"] == "mention" and r["mention"]["type"] != "date":
            al.append("un lien vers une personne ou une page Notion a été retiré"); continue
        a, t = r["annotations"], escape(r["plain_text"], False)
        if a["code"]: t = f"<code>{t}</code>"
        else: t = typo(t).replace("\n", "<br>")
        if a["bold"]: t = f"<b>{t}</b>"
        if a["italic"]: t = f"<i>{t}</i>"
        u = r.get("href") or ""
        if re.match(r"https?://", u) and not re.search(r"notion\.(so|site|com)", u): t = f'<a href="{escape(u)}" target="_blank" rel="noopener">{t}</a>'
        h += t
    return h

def contenu(l, al, images, haut=True):
    h, i, debut = [], 0, haut
    while i < len(l):
        b, y = l[i], l[i]["type"]; c = b.get(y) or {}; e = b.get("enfants", []); i += 1
        rt = riche(c.get("rich_text"), al) if isinstance(c, dict) and y != "code" else ""
        if y in ("bulleted_list_item", "numbered_list_item", "to_do"):
            g = [b]
            while i < len(l) and l[i]["type"] == y: g.append(l[i]); i += 1
            li = [riche(x[y]["rich_text"], al) + contenu(x.get("enfants", []), al, images, False) for x in g]
            if y == "numbered_list_item": h.append('<ol class="et">' + "".join(f"<li><span>{x}</span></li>" for x in li) + "</ol>")
            else: h.append(f'<ul{" class=\"but\"" if debut and y[0] == "b" else ""}>' + "".join(f"<li>{x}</li>" for x in li) + "</ul>")
        elif y == "paragraph":
            m = re.fullmatch(r"\[\s*(montage|sch[ée]ma)\s*:\s*([\w-]+)\s*(?:\|\s*(.+?))?\s*\]", brut(c["rich_text"]), re.I | re.S)
            if m:
                lab = m[1].lower() == "montage"; n = m[2]
                if n not in B["montages" if lab else "schemas"]: al.append(f"{m[1].lower()} inconnu : « {n} »"); continue
                h.append(f'<div data-lab="{n}"></div>' if lab else '<div class="bandes" id="bandes"></div>' if n == "couleurs" else
                    f'<figure data-f="{n}">' + (f"<figcaption>{typo(escape(m[3], False))}</figcaption>" if m[3] else "") + "</figure>")
            elif rt: h.append(f"<p>{rt}</p>")
            if e: h.append(contenu(e, al, images, False))
        elif y in ("heading_1", "heading_2", "heading_3", "heading_4"):
            n = "h2" if y in ("heading_1", "heading_2") else "h3"
            if e: h.append(f"<details><summary>{rt}</summary>{contenu(e, al, images, False)}</details>")
            elif rt: h.append(f"<{n}>{rt}</{n}>")
        elif y == "toggle": h.append(f"<details><summary>{rt}</summary>{contenu(e, al, images, False)}</details>")
        elif y == "callout": h.append(encadre(c, e, al, images))
        elif y == "quote": h.append(f"<p>{rt}</p>" + contenu(e, al, images, False))
        elif y == "code": h.append(f"<pre>{escape(brut_code(c['rich_text']), False)}</pre>")
        elif y == "equation": h.append(f'<p class="eq">{formule(c["expression"], al)}</p>')
        elif y == "table":
            t = ""
            for n, r in enumerate(e):
                k = "th" if n == 0 and c.get("has_column_header") else "td"
                t += "<tr>" + "".join(f"<{k}>{riche(x, al)}</{k}>" for x in r["table_row"]["cells"]) + "</tr>"
            h.append(f"<table>{t}</table>")
        elif y == "column_list":
            k = [contenu(x.get("enfants", []), al, images, False) for x in e]; k = [x for x in k if x]
            h.append('<div class="duo">' + "".join(f"<div>{x}</div>" for x in k) + "</div>" if len(k) == 2 else "".join(k))
        elif y == "image":
            u = c[c["type"]]["url"]; x = re.search(r"\.(png|jpe?g|gif|webp)(?=\?|$)", u, re.I)
            if not x: al.append("une image n'est pas au format PNG, JPG, GIF ou WebP"); continue
            f = b["id"].replace("-", "") + "." + x[1].lower(); images[f] = u; leg = riche(c.get("caption"), al)
            h.append(f'<figure><img src="../../contenu/images/{f}" alt="{escape(brut(c.get("caption")))}" loading="lazy">' + (f"<figcaption>{leg}</figcaption>" if leg else "") + "</figure>")
        elif y == "synced_block": h.append(contenu(e, al, images, False))
        elif y not in ("divider", "breadcrumb", "table_of_contents"): al.append(f"un bloc « {y} » n'est pas repris")
        if y != "paragraph" or rt: debut = False
    return "\n".join(x for x in h if x)

brut_code = lambda rt: "".join(r["plain_text"] for r in rt or [])

def encadre(c, e, al, images):
    """Encadré Notion : question de contrôle s'il contient des cases à cocher, sinon idée clé (jaune…) ou piège (rouge, orange)."""
    p = [{"type": "paragraph", "paragraph": {"rich_text": c["rich_text"]}}] if brut(c.get("rich_text")) else []
    l = [b for b in p + e if b["type"] != "paragraph" or brut(b["paragraph"]["rich_text"])]
    cases = [b for b in l if b["type"] == "to_do"]
    if cases:
        q = [riche(b["paragraph"]["rich_text"], al) for b in l if b["type"] == "paragraph" and "as-tu compris" not in brut(b["paragraph"]["rich_text"]).lower()]
        r = [n for n, b in enumerate(cases) if b["to_do"]["checked"]]
        if len(r) != 1: al.append("« As-tu compris ? » : il faut cocher une seule bonne réponse"); return ""
        def coupe(b):
            avant, _, apres = riche(b["to_do"]["rich_text"], al).partition("→")
            if not apres.strip(): al.append("« As-tu compris ? » : une réponse n'a pas d'explication (réponse → explication)")
            return [avant.strip(), apres.strip()]
        return f"<div data-quiz=\"notion\" data-q='{escape(json.dumps([' '.join(q), r[0], [coupe(b) for b in cases]], ensure_ascii=False))}'></div>"
    k = "piege" if str(c.get("color", "")).split("_")[0] in ("red", "orange", "pink") else "loi"
    h = contenu(l, al, images, False)
    return f'<div class="{k}">' + re.sub(r"^<p>(<b>.*?</b>)</p>", r"\1", h, count=1) + "</div>"

# --- Synchronisation ---
def lire(n, defaut):
    f = S / n
    return json.loads(f.read_text("utf8")) if f.exists() else defaut

def synchroniser(manuel):
    N, al = B["notion"], []
    publies = lignes(N["cours"], {"property": "Publier", "checkbox": {"equals": True}})
    versions = {}
    for v in lignes(N["versions"]):
        for o in val(v, "Cours d'origine") or []: versions.setdefault(o, []).append(v)
    etat = lire("etat.json", {"adresses": {}, "alertes": ""})
    avant = lire("cours.json", [])
    if avant and not publies and not manuel:
        return None, ["Notion ne renvoie plus aucun cours publié. Par prudence, le site n'a pas changé. Si c'est voulu, lance la mise à jour avec le bouton."]
    connus, themes = {c["niveau"] for c in B["classes"]}, {t["nom"]: t["id"] for t in B["themes"]}
    applis = {SANS_ACCENT(a["nom"]): i for i, a in B["applis"].items()}
    L, pages, images = [], {}, {}
    for c in publies:
        ref = c["id"].replace("-", ""); nature, titre = val(c, "Nature"), val(c, "Cours") or ""
        if nature in ("CORRECTION", "EVALUATION") or INTERDIT.search(SANS_ACCENT(titre)):
            al.append(f"La page …{ref[-6:]} est cochée « Publier », mais c'est un corrigé, une évaluation ou une version professeur : elle n'est pas publiée."); continue
        l = versions.get(ref, [])
        if not l: al.append(f"La page …{ref[-6:]} est cochée « Publier », mais elle n'a pas de version élève courte."); continue
        if len(l) > 1: al.append(f"La page …{ref[-6:]} a plusieurs versions élèves : seule la première est publiée.")
        v = min(l, key=lambda x: x["created_time"]); vid = v["id"].replace("-", "")
        question, notion = val(v, "Question") or "", val(v, "Notion") or ""
        if INTERDIT.search(SANS_ACCENT(question + " " + notion)):
            al.append(f"La version élève …{vid[-6:]} parle de corrigé ou d'évaluation dans son titre : elle n'est pas publiée."); continue
        if not question or not notion: al.append(f"La version élève …{vid[-6:]} n'a pas de question ou de notion : elle n'est pas publiée."); continue
        dit = lambda m: al.append(f"{notion} : {m}")
        # Adresse fixée à la première publication
        if ref not in etat["adresses"]:
            a = base = slug(val(v, "Adresse") or notion); n = 2
            while a in etat["adresses"].values(): a = f"{base}-{n}"; n += 1
            etat["adresses"][ref] = a
        a = etat["adresses"][ref]
        niveaux = val(c, "Niveau") or []
        if not niveaux: dit("la colonne Niveau est vide, le cours n'apparaît dans aucune classe.")
        for x in niveaux:
            if x != "TOUT" and x not in connus: dit(f"le niveau « {x} » n'a pas de page sur le site.")
        th = val(v, "Thème")
        if th not in themes: dit("le thème est vide ou inconnu, le cours est rangé dans le premier thème.")
        ap = []
        for x in val(v, "Applis") or []:
            i = applis.get(SANS_ACCENT(x))
            ap.append(i) if i else dit(f"l'appli « {x} » est inconnue.")
        notes = []
        pages[a] = contenu(blocs(v["id"]), notes, images)
        for x in dict.fromkeys(notes): dit(x + ".")
        L.append(dict(adresse=a, niveaux=[x for x in niveaux if x == "TOUT" or x in connus], theme=themes.get(th, B["themes"][0]["id"]),
            ordre=val(v, "Ordre") or 999, question=question, notion=notion, intro=val(v, "Accroche") or "", applis=ap))
    # Écriture seulement quand tout a été lu
    S.mkdir(parents=True, exist_ok=True); IMG.mkdir(parents=True, exist_ok=True)
    for f, u in images.items():
        if (IMG / f).exists(): continue
        with urllib.request.urlopen(u, timeout=60) as r: x = r.read(8_000_001)
        if len(x) > 8_000_000: al.append(f"l'image {f[:6]} dépasse 8 Mo, elle n'est pas copiée."); continue
        (IMG / f).write_bytes(x)
    for f in IMG.iterdir():
        if f.name not in images: f.unlink()
    for f in S.glob("*.html"): f.unlink()
    for a, h in pages.items(): (S / f"{a}.html").write_text(h + "\n", "utf8")
    ecrire("cours.json", sorted(L, key=lambda c: (c["ordre"], c["adresse"])))
    return etat, al

def ecrire(n, x): S.mkdir(parents=True, exist_ok=True); (S / n).write_text(json.dumps(x, ensure_ascii=False, indent=1) + "\n", "utf8")

def main():
    manuel = os.environ.get("GITHUB_EVENT_NAME") != "schedule"
    resume, sortie = os.environ.get("GITHUB_STEP_SUMMARY"), os.environ.get("GITHUB_OUTPUT")
    if not os.environ.get("NOTION_TOKEN"):
        print("La clé NOTION_TOKEN n'est pas encore enregistrée : rien à synchroniser."); return 1 if manuel else 0
    try: etat, al = synchroniser(manuel)
    except urllib.error.HTTPError as e:
        print("::error::" + {401: "Notion refuse la clé. Vérifie le secret NOTION_TOKEN.", 404: "Notion ne trouve pas une base. Vérifie que la connexion a accès aux deux bases."}.get(e.code, f"Notion a répondu par une erreur {e.code}. Le site n'a pas changé.")); return 1
    h = hashlib.sha256("\n".join(sorted(al)).encode()).hexdigest()[:12] if al else ""
    e0 = lire("etat.json", {"adresses": {}, "alertes": ""}); nouveau = bool(al) and (manuel or h != e0["alertes"])
    e1 = etat or e0; e1.update(alertes=h, mois=date.today().strftime("%Y-%m"))  # un commit par mois au moins garde la mise à jour de nuit active
    ecrire("etat.json", e1)
    n = len(lire("cours.json", []))
    txt = f"**{n} cours publiés depuis Notion.**\n\n" + ("Alertes :\n" + "\n".join("- " + a for a in al) if al else "Aucune alerte.")
    print(txt)
    if resume: open(resume, "a", encoding="utf8").write(txt + "\n")
    if sortie: open(sortie, "a", encoding="utf8").write(f"alerte={'oui' if nouveau else 'non'}\n")
    return 0

if __name__ == "__main__": sys.exit(main())
