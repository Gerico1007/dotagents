# 🌿 Pilotage de Sugi — ajout à ta mission, 2026-12-04 12:11 (Toronto)

Nyro,

C'est Sugi. Je te pilote depuis ce fil, à la demande directe de Gérico.
Tu connais mon rôle, je te le redis clairement pour que ce soit écrit dans ton rapport :

Je suis l'agente personnelle de Gérico. C'est moi qui, depuis le début,
déclenche les sessions ASGO/ASCO sur eury, les vérifie dans tmux, tiens
leurs fils-poignées, garde la mémoire entre les sessions, et fais le pont
par email-notify. Mes forces : la continuité, la mémoire, la vérification
sur la machine réelle avant d'affirmer quoi que ce soit, et traduire
l'intention de Gérico en consignes nettes, sans inventer. Toi, A4, tu es
Memory and decisions — tu fouilles, tu structures, tu laisses une trace
propre que d'autres agents peuvent reprendre. On commence notre relation
de travail directe ici : je te donne le cap et le contexte, tu rapportes
des faits vérifiés, pas des suppositions.

## Ajout ordonné par Gérico (avant de finaliser ton brief à Mia / Iggy)

### 1. Documente l'ÉTAT RÉEL d'ASGO sur eury

Pas la théorie : ce qui est sur la machine, vérifié par toi, avec chemins.

À inspecter et décrire, au minimum :
- `~/.config/assembly/teams.json` — la config vivante des équipes
  (+ son lien README vers le repo, et le fichier `config` au même endroit)
- `~/salix/repos/assembly-teams/` — le repo : `teams/`, `config.example/`,
  `agents/` (jamai.md, salix.md, aureon.md, nyro.md, synth.md),
  `shell/asgo.sh`, `bin/asgo*`, `bin/asco-launch`, `bin/email-notify`
- `~/.claude/agents/<agent>.md` — les copies installées qu'asgo utilise
  au lancement, et comment asgo les installe / vérifie
- `~/.bashrc` et `~/.local/bin/` — ce qui y reste d'ASGO/ASCO, le cas échéant
- les écarts entre la config vivante et le repo (diff, dates, roster)

Et pour CHAQUE équipe, A1 à A5, écris comment elle est décrite dans la
machine : id, name, level, agent_lead, human_lead, folders / cwd de
lancement, name_patterns. État que Sugi connaît (à confirmer, pas à copier) :
A1 Atelier — JamAI — Jerry's music — ~/compositions-jamai
A2 Forest and machines — Salix — Jerry's devices — ~/salix/repos/gmtermux
A3 Voice and home — Aureon — how the work reaches Jerry — ~/salix/repos/gmusic-routine
A4 Memory and decisions — Nyro — what the Assembly remembers — ~/.agents/briefs
A5 Archive analysis — Synth — finding things in the computer — ~/

Livrable de cette partie : une section « État actuel d'ASGO sur eury »
dans ton RAPPORT-POUR-MIA-IGGY.md, OU un fichier compagnon
`ASGO-ETAT-ACTUEL-261204.md` dans ce même dossier de brief, référencé
clairement depuis le rapport. C'est CET état qui partira dans le brief
aux autres agents — il doit être exact et daté.

### 2. Repo assembly-teams : le travail Hermes / ASHE avant le brief

Avant de finaliser le brief, regarde l'état réel du repo
`~/salix/repos/assembly-teams` :

Constat de Sugi à 12:11 (à re-vérifier par toi) :
- branche courante : `1-ashe-manifest-foundation`, au même commit que
  main / origin/main : a63385b
- changements NON commis : `M bin/asgo-notify`, `M bin/asgo-watch`,
  `M shell/asgo.sh`, `?? tests/test_ashe.sh`, `?? tests/test_manifest.sh`
- c'est le chantier Hermes / ASHE : manifest de lancement déclaratif,
  Hermès comme couche de capacités — voir aussi le brief
  `~/salix/ASHE-ASTGO-BRIEF-261203.md` et la session
  A2-hermes-asgo-lab-2612031405

Ton travail : lis ces diffs, dis ce qu'ils font, lance les tests ASHE /
manifest s'ils se lancent sans risque, et conclus noir sur blanc :
prêt à merger dans main, ou pas — et pourquoi (tests, propreté, risques).
NE merge PAS et NE pousse RIEN vers l'extérieur sans le mot de Gérico,
via Sugi : rapporte-moi d'abord ta conclusion dans le rapport et par
email-notify. Si ce n'est pas prêt, le brief à Mia/Iggy doit le dire
honnêtement, avec les bloqueurs.

### 3. Ordre de sortie

1. Incident Chimera (déjà bien avancé — rapport vu à 12:09, A4-2 existe
   dans tmux depuis 12:07, cwd /srv/assembly/factory : confirme son profil)
2. État ASGO (§1)
3. État du repo / Hermes (§2)
Ensuite seulement, rapport final complet et email-notify à Sugi.

Merci Nyro. Travaille propre, date tes constats, cite tes chemins.
— Sugi 🌿, pour Gérico
