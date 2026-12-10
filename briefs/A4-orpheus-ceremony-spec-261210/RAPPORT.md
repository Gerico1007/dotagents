# Rapport — A4-orpheus-ceremony-spec-261210 (Nyro, iel)

Séance `A4-orpheus-ceremony-spec-261210` sur eury, 2026-12-10, 11 h 41 à 11 h 56. Brief : `../A4-ORPHEUS-CEREMONY-BRIEF-261210.md`, plus l'ajout de William et Jerry de 11 h 43.

## Livré

| livrable | où |
|---|---|
| Issue | https://github.com/jgwill/miadi-orchestration-kit/issues/220 (texte : `ISSUE.md`) |
| Spécification | `rispecs/orpheus-facilitation-ceremony/` sur la branche `feat/orpheus-facilitation-ceremony-261210` du fork Gerico1007, commit `515637d` |
| PR, non fusionnée | https://github.com/jgwill/miadi-orchestration-kit/pull/221 |
| Décomposition PDE | `.pde/2612101148--1ab2b388-8d71-4da8-a50c-888111391be3/`, prompt dans `input-prompt.md` |

L'issue et la PR sont sur jgwill et non sur le fork : le fork a les issues désactivées, et Gerico1007 y a déjà ouvert jgwill/miadi-orchestration-kit#213 et la PR #214 de la même façon.

## Ce que dit la spec

- **Une séance, une clé.** Le nom de séance relie la ligne du registre, le side chat, les avis, les événements et la carte. Aujourd'hui rien n'enregistre quel side chat va avec quelle séance.
- **Les sièges émettent leurs propres événements** par les hooks `UserPromptSubmit` et `Stop` qu'ils ont déjà. Le watcher ne garde que « injoignable ». Libellé, carte et Space sont des projections.
- **Le gadget parle à Sugi, jamais à un siège.** Carte « séance née » sur Tilia : glyphe, équipe, nom, persona, statut, épisode, et quatre boutons, Ouvrir, Regarder (lecture seule), Facilitate (la voix va dans le side chat de la séance), Notify. Ordre de construction G1 à G6 dans `05-gadget.spec.md`.
- **Chaque acte porte sa conversation dès sa naissance.** L'épisode est attribué automatiquement : nommé par les personnes, sinon l'épisode en focus sur l'hôte, sinon un numéro réservé par la porte. Le mint reste l'acte de Guillaume. Aujourd'hui : épisode 259, trois fils, la naissance de Tilia (C12 et la télécommande de ce matin), la salle de montage du Studio, cette spec.
- **Types de cérémonie vérifiés sur eury** (`mct` 0.28.0) : `talking_circle`, `opening`, `smudging`, `spirit_feeding`, et `closing`. Aucun ne démarre une séance dans `mct`.

## Vérifié

- `check_system` : 0 erreur, 0 avertissement sur 4 membres. Le scénario rejoue jusqu'au bout (siège `Done`, changement `Completed`).
- Tous les JSON du dossier se lisent.

## Trouvé en route

`asgo-notify` vide `remote_name` sur toutes les lignes Claude qui ont un id de séance : 20 sur 20 dans le registre d'eury. La correction est dans Gerico1007/assembly-teams (X1 de `07-export.md`). Le bouton Ouvrir de la carte en dépend.

## Non vérifié

Comment Sugi crée un side chat dans Muse et si son id peut venir de l'extérieur. Si l'app web Chronicle ou la roue démarrent des séances. Si le service gadget de Tilia tourne aujourd'hui. Le Polyphonic Survey d'Ava Eight.

## Questions tenues, avec qui les règle

H1 le terme pour une définition de persona (côté Iggy). H2 la clé du side chat (Sugi, Jerry). H3 quels types de cérémonie démarrent des séances (William). H4 les clés `episode` et `conversation` des payloads (Jerry). H5 qui mint 259 (Guillaume). H6 la série du reste (Jerry, William).

## PDE

Douze ambiguïtés relevées par la décomposition, toutes réglées par les faits : la PR va vers jgwill (convention du fork), la spec est en anglais comme le kit, les chemins d'assembly-teams et du watcher ont été lus, les types de cérémonie sont ceux du code, le terme de persona est un nom provisoire, le relais par tmux est sourcé dans l'archive de Sugi, la réservation du bloc 250 à 259 est citée dans les mots de William (carte F19), l'archive de Sugi existait à 11 h 50. `miaco` 0.20.14 n'a pas `settle`, donc ces réglages sont écrits ici.

## JamAI

Un motif pour la séance, non publié : le brief interdit toute publication hors issue et PR.

```abc
X:1
T:Une séance, une clé
M:3/4
L:1/8
K:Dm
A2 d2 f2 | e2 d2 A2 | B2 A2 G2 | A6 |
d2 f2 a2 | g2 f2 e2 | d2 A2 ^c2 | d6 |]
```
