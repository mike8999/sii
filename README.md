# SII, site de cours (version d'essai)

Les chapitres viennent de Notion. Chaque nuit, ou avec le bouton **Actions > Mettre à jour le site > Run workflow**, GitHub copie les versions élèves des cours cochés « Publier » et refait les pages.

- `outils/notion.py` : lit Notion (lecture seule) et remplit `contenu/notion/` et `contenu/images/`. Ne rien y modifier à la main.
- `contenu/notion/etat.json` : l'adresse donnée à chaque cours lors de sa première publication. Elle ne change plus.
- `contenu/cours.json` : classes, thèmes, applis, bases Notion, et chapitres propres à GitHub (exercices). Une fois publié depuis Notion, un chapitre n'est plus lu dans `contenu/<adresse>.html`.
- `outils/construire.py` : fabrique les pages.
- `commun/montages.js` : les montages à régler, appelés dans Notion par `[montage : nom]`. Un nouveau montage doit aussi être ajouté à la liste `montages` de `contenu/cours.json`.
- `applis/` : applis hébergées dans ce site (Ohm mystère). Elles sont déclarées dans la liste `applis` de `contenu/cours.json`.
- `commun/` : style, scripts, police Lexend (licence OFL jointe) et index de recherche.

La clé de lecture Notion est dans le secret `NOTION_TOKEN` du dépôt (Settings > Secrets and variables > Actions).

Les corrigés, évaluations et versions professeur sont refusés même s'ils sont cochés. Ne jamais déposer ici de corrigé d'évaluation ni de nom d'élève : l'historique du dépôt reste public.
