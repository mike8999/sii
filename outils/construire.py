#!/usr/bin/env python3
"""Fabrique les pages du site à partir de contenu/. Usage : python3 outils/construire.py
Un cours a une adresse fixe (cours/<adresse>/). Les pages de classe sont des listes, triées par « niveaux »."""
import json, re, shutil
from html import escape as h
from html.parser import HTMLParser
from pathlib import Path

D = Path(__file__).resolve().parent.parent
B = json.loads((D / "contenu/cours.json").read_text("utf8"))
NIV = {c["niveau"] for c in B["classes"]}
index, alertes = [], []
TH = {t["id"]: t for t in B["themes"]}
N = D / "contenu/notion"
lire = lambda f, d: json.loads((N / f).read_text("utf8")) if (N / f).exists() else d
venus = lire("cours.json", [])  # copiés de Notion par outils/notion.py
repris = set(lire("etat.json", {}).get("adresses", {}).values())  # adresses déjà publiées depuis Notion : la copie de contenu/ ne sert plus
L = [dict(c, src=N / f"{c['adresse']}.html") for c in venus] + [dict(c, src=D / f"contenu/{c['adresse']}.html") for c in B["cours"] if c["adresse"] not in repris]
L.sort(key=lambda c: (list(TH).index(c["theme"]), c["ordre"]))
suit = lambda c, k: "TOUT" in c["niveaux"] or k["niveau"] in c["niveaux"]

def nb(t):  # espaces insécables devant ? ! : et entre nombre et unité
    t = re.sub(r"(\d) (V|A|mA|W|Ω|kΩ|%)(?!\w)", "\\1\u00a0\\2", t)
    t = re.sub(r"(?<=\d) (?=\d{3}(?!\d))", "\u00a0", t)
    return re.sub(r" ([:?!»])(?=[\s<,.]|$)", "\u00a0\\1", t)

def page(chemin, titre, corps, prof, classe="", accueil=None, theme=""):
    r = "../" * prof or "./"
    ret = accueil or ("SII", r)
    (D / chemin).mkdir(parents=True, exist_ok=True)
    (D / chemin / "index.html").write_text(f"""<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{h(titre)}</title><meta name="robots" content="noindex">
<link rel="stylesheet" href="{r}commun/style.css"></head>
<body data-racine="{r}"{f' data-classe="{classe}"' if classe else ''}{f' style="--theme:var(--{theme})"' if theme else ''}>
<header><div class="in"><a href="{r}">SII</a><div id="rech" role="search"><input id="q" type="search" placeholder="Chercher : loi d'Ohm, LED…" aria-label="Chercher une notion" autocomplete="off"><div id="res" hidden></div></div></div></header>
<main>
{corps}
</main>
<footer><div class="in"><p>Sciences industrielles de l'ingénieur. Version d'essai.</p></div></footer>
<script src="{r}commun/montages.js"></script><script src="{r}commun/site.js"></script>
</body></html>
""", "utf8")

def applis(ids):
    return '<div class="apps">' + "".join(
        f'<a href="{h(a["url"])}" data-appli{' data-ordi' if a.get('ordinateur') else ''}><b>{h(a["nom"])}</b><span>{h(a["desc"])}</span></a>'
        for a in (B["applis"][i] for i in ids)) + "</div>"

class Texte(HTMLParser):
    def __init__(self): super().__init__(); self.t = []; self.muet = 0
    def handle_starttag(self, tag, _): self.muet += tag in ("svg", "figure")
    def handle_endtag(self, tag): self.muet -= tag in ("svg", "figure")
    def handle_data(self, d): self.muet or self.t.append(d)
def texte(x):
    p = Texte(); p.feed(x); return " ".join("".join(p.t).split())

def slug(t):
    import unicodedata
    t = unicodedata.normalize("NFD", t.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", t).strip("-")

def reperes(c, src):
    """Donne une ancre à chaque partie et remplit l'index de recherche."""
    u = f"cours/{c['adresse']}/"
    index.append(dict(u=u, t=c["notion"], c=c["question"], x=texte(f"{c['question']} {c['notion']} {c['intro']}")))
    sans = re.sub(r"<details>.*?</details>", "", src, flags=re.S)
    for bloc in re.split(r"(?=<h2)", sans)[1:]:
        t = texte(re.match(r"<h2[^>]*>(.*?)</h2>", bloc, re.S)[1])
        index.append(dict(u=f"{u}#{slug(t)}", t=t, c=c["question"], x=texte(bloc)))
    for d in re.findall(r"<details>.*?</details>", src, re.S):
        t = texte(re.search(r"<summary>(.*?)</summary>", d, re.S)[1])
        index.append(dict(u=f"{u}#{slug(t)}", t=t, c=c["question"], x=texte(d)))
    src = re.sub(r"<h2>(.*?)</h2>", lambda m: f'<h2 id="{slug(texte(m[1]))}">{m[1]}</h2>', src, flags=re.S)
    return re.sub(r"<details><summary>(.*?)</summary>", lambda m: f'<details id="{slug(texte(m[1]))}"><summary>{m[1]}</summary>', src, flags=re.S)

# Cours
shutil.rmtree(D / "cours", ignore_errors=True)
def suite(i, l, racine="../../"):
    lien = lambda k, t: f'<a href="../{k["adresse"]}/">{t}</a>'
    return (lien(l[i-1], "← " + nb(h(l[i-1]["question"], False))) if i else "<span></span>") + (
        lien(l[i+1], nb(h(l[i+1]["question"], False)) + " →") if i + 1 < len(l) else f'<a href="{racine}" data-retour>Retour aux chapitres</a>')
for c in L:
    inconnus = [n for n in c["niveaux"] if n != "TOUT" and n not in NIV]
    if inconnus: alertes.append(f"{c['adresse']} : niveau inconnu {inconnus}")
    if not c["niveaux"]: alertes.append(f"{c['adresse']} : aucun niveau, absent des pages de classe")
    corps, th = reperes(c, c["src"].read_text("utf8")), TH[c["theme"]]
    meme = [x for x in L if x["theme"] == c["theme"]]
    nav = {}
    for k in B["classes"]:
        if suit(c, k): l = [x for x in meme if suit(x, k)]; nav[k["id"]] = suite(l.index(c), l, f"../../{k['id']}/")
    page(f"cours/{c['adresse']}", texte(c["notion"]), f"""<div class="tete"><div class="in"><a href="../../" data-retour>{h(th['nom'])}</a><h1>{nb(h(c['question'], False))}</h1><p>{nb(h(c['intro'], False))}</p></div></div>
<div class="in"><div class="corps">
{corps}
{f"<h2>Pour s'entraîner</h2>{applis(c['applis'])}" if c['applis'] else ''}
<nav class="suite" data-suite="{h(json.dumps(nav, ensure_ascii=False))}">{suite(meme.index(c), meme)}</nav></div></div>""", 2, theme=th["couleur"])

# Une adresse déjà donnée aux élèves ne disparaît jamais
for a in repris - {c["adresse"] for c in L}:
    page(f"cours/{a}", "Cours retiré", """<div class="tete"><div class="in"><h1>Ce cours n'est plus en ligne</h1><p>Il sera peut-être de retour bientôt.</p></div></div>
<div class="in"><p style="margin:30px 0 50px"><a href="../../" data-retour>Voir les autres chapitres</a></p></div>""", 2)

# Classes
HERO = {"hero": "Règle les deux résistances et regarde la tension de sortie changer. Tu sauras bientôt la prévoir sans essayer.",
        "ohm": "Règle la tension et la résistance, puis regarde le courant changer. Tu sauras bientôt le prévoir sans essayer."}
for k in B["classes"]:
    l = [c for c in L if suit(c, k)]
    if not l: alertes.append(f"{k['nom']} : aucun cours"); continue
    lab = "hero" if any(c["adresse"] == "pont-diviseur" for c in l) else "ohm"
    listes = ""
    for t in B["themes"]:
        m = [c for c in l if c["theme"] == t["id"]]
        if m: listes += f"""<section class="theme" style="--theme:var(--{t['couleur']})"><h2>{h(t['nom'])}</h2><ul class="chaps">{''.join(f'<li><a href="../cours/{c["adresse"]}/"><b>{nb(h(c["question"], False))}</b><span>{h(c["notion"], False)}</span><i aria-hidden="true">→</i></a></li>' for c in m)}</ul></section>"""
    page(k["id"], k["nom"], f"""<div class="hero"><div class="in"><div><h1>{h(k['nom'])}</h1>
<p style="margin-top:16px">{HERO[lab]}</p>
<a class="btn" href="../cours/{l[0]['adresse']}/">Commencer</a></div><div data-lab="{lab}"></div></div></div>
<div class="in">{listes}<p style="margin:30px 0 50px"><a href="../">Changer de classe</a></p></div>""", 1, k["id"])
    print(f"{k['nom']} : {len(l)} chapitres")

# Accueil
page(".", "SII, cours", '<div class="tete"><div class="in"><h1>Choisis ta classe</h1><p>Des cours courts, des montages à régler et des exercices qui se corrigent tout seuls.</p></div></div><div class="in"><div class="classes">' + "".join(
    f'<a href="{k["id"]}/"><b>{h(k["court"])}</b>{h(k["nom"])}</a>' for k in B["classes"]) + "</div></div>", 0)
(D / "commun/recherche.json").write_text(json.dumps(index, ensure_ascii=False), "utf8")
print("Recherche :", len(index), "entrées")
for a in alertes: print("ATTENTION", a)
