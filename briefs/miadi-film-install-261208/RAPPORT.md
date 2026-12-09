# miadi-film install report, 2026-12-08

Mission from Gerico, relayed by Nyro (A4). Scope: install and verify only. Nothing configured, pushed or published.

## 1. apt package `miadi-film`

`sudo apt install miadi-film -y` ran without a password (exit 0). `apt update` was not needed.

```
0 upgraded, 0 newly installed, 0 to remove and 6 not upgraded.
```

The package was already installed. `/var/log/dpkg.log` shows when:

```
2026-11-15 11:09:07 install miadi-film:all <none> 0.1.0
2026-11-15 11:09:20 status installed miadi-film:all 0.1.0
```

`dpkg -l miadi-film`:

```
ii  miadi-film     0.1.0        all          Film on a Miadi host: edit, design the sound, inspect the media
```

Source: `https://apt.sanctuaireagentique.com stable/main`. Installed 0.1.0 = candidate 0.1.0.

### What it provides

The package itself ships three files: `/usr/bin/miadi-film`, `/usr/share/doc/miadi-film/README` and its `copyright`. It has no services. The rest comes through its dependencies:

- Depends: kdenlive, ardour, ffmpeg, mediainfo, libimage-exiftool-perl, sox, v4l-utils
- Recommends, all present: miadi-music 0.1.0, obs-studio 30.0.2, frei0r-plugins 1.8.0, mkvtoolnix 82.0

`miadi-film check` (exit 0):

```
ok       edit   kdenlive        /usr/bin/kdenlive kdenlive 4:23.08.5-0ubuntu4
ok       edit   melt            /usr/bin/melt melt 7.22.0-1build6
ok       edit   frei0r          frei0r-plugins 1.8.0-1build3
ok       sound  ardour          /usr/bin/ardour ardour 1:8.4.0+ds1-2ubuntu8
ok       sound  ardour8-lua     /usr/bin/ardour8-lua ardour 1:8.4.0+ds1-2ubuntu8
ok       sound  ardour8-export  /usr/bin/ardour8-export ardour 1:8.4.0+ds1-2ubuntu8
ok       sound  sox             /usr/bin/sox sox 14.4.2+git20190427-4build4
ok       media  ffmpeg          /usr/bin/ffmpeg ffmpeg 7:6.1.1-3ubuntu5
ok       media  ffprobe         /usr/bin/ffprobe ffmpeg 7:6.1.1-3ubuntu5
ok       media  mediainfo       /usr/bin/mediainfo mediainfo 24.01.1-1build2
ok       media  exiftool        /usr/bin/exiftool libimage-exiftool-perl 12.76+dfsg-1
ok       media  v4l2-ctl        /usr/bin/v4l2-ctl v4l-utils 1.26.1-4build3
ok       media  mkvmerge        /usr/bin/mkvmerge mkvtoolnix 82.0-1build2
ok       record obs             /usr/bin/obs obs-studio 30.0.2+dfsg-3build1
ok       score  miadi-music     0.1.0 (miadi-music check reports its parts)

This host can edit a film and design its sound.
```

## 2. Claude plugin `miadi-film`

| field | value |
|---|---|
| name | `miadi-film@miadi-orchestration-kit` |
| source | marketplace `miadi-orchestration-kit` (GitHub `jgwill/miadi-orchestration-kit`), path `./claude/miadi-film` |
| version | 0.3.0 (same as the kit's `main` at 827feda) |
| commit installed | 79c63ac0befbdd132e5ddae3db88515738693314 |
| scope | user (gmusic) |
| install path | `/home/gmusic/.claude/plugins/cache/miadi-orchestration-kit/miadi-film/0.3.0` |

Install command, as the plugin README documents it, with the user scope made explicit:

```
$ claude plugin install miadi-film@miadi-orchestration-kit --scope user
✔ Successfully installed plugin: miadi-film@miadi-orchestration-kit (scope: user)
exit=0
```

`claude plugin list`:

```
  ❯ miadi-film@miadi-orchestration-kit
    Version: 0.3.0
    Scope: user
    Status: ✔ enabled
```

It carries the agent `assistant-editor`, the skills `editing-room`, `scenes-to-timeline` and `in-the-program`, the commands `/editing-room`, `/scenes-timeline` and `/in-the-program`, and a PostToolUse hook (`log_improvised_act.sh`). They load in Claude Code sessions started after the install.

### Runtime floor named in the plugin README

All present: `xvfb-run`, `Xvfb`, `import`, `xdotool`, `wmctrl`, `pactl`, `dbus-run-session`, `dbus-send`, Python 3.13.5 (needs 3.8).

## Blockers

None for the install.

## Smoke test, 2026-12-09

A synthetic 6 s video (3 s red, 3 s blue, one tone throughout) in the session scratchpad, no episode touched.

| step | result |
|---|---|
| `scenes_to_kdenlive.py` (default 6 s pause) | 2 scenes, 1 black, 12.0 s timeline |
| `verify_timeline.py` (melt render) | `12.010 s, 1 blacks of [6.0] s, 1 silences of 5 s or more, ok`, exit 0 |
| `kdenlive_check.sh` from this account's shell | Kdenlive segfault, `NOT SAVED`, exit 1 |
| `kdenlive_check.sh` with `env -u QT_XCB_GL_INTEGRATION -u QT_DEBUG_PLUGINS` | saved, 3 tracks, 3 named clips, exit 0. Screenshot shows both scenes, the black, its guide and the empty "Music (later)" track |

### Found

- F1. **Kdenlive crashes when started from a shell where conda base is active.** `/opt/anaconda3/etc/conda/activate.d/qt-main_activate.sh` exports `QT_XCB_GL_INTEGRATION=none`. Kdenlive inherits it, gets no OpenGL (`Cannot create platform OpenGL context, neither GLX nor EGL are enabled`) and segfaults. Xvfb itself has GLX (llvmpipe, Mesa 25.2.8). This hits `kdenlive_check.sh` and `/in-the-program`, which both start Kdenlive from the agent's shell. Workaround now: start Claude for film work with `env -u QT_XCB_GL_INTEGRATION claude`. Lasting fix belongs in the kit: the plugin scripts unset the variable before starting Kdenlive.
- F2. **`verify_timeline.py` fails every pause under 5 s.** Its `silencedetect` uses a fixed `d=5`, so a 2 s pause reports `sound under the black` even when the black is correct. `scenes_to_kdenlive.py --pause` accepts any value. The default 6 s pause is unaffected.
- F3. **`kdenlive_check.sh` reports `0 guides` on Kdenlive 23.08.** It counts `kdenlive:docproperties.guides`. Kdenlive 23.08 moves them to `kdenlive:sequenceproperties.guides` on save, where the guide is present. Reading error only.

F1 to F3 are issue candidates for jgwill/miadi-orchestration-kit. Not opened: this mission excludes publishing.

## Notes, not blockers

- N1. `dbus-run-session`, `dbus-send` and `python3` resolve to `/opt/anaconda3/bin` first on this account's PATH. The system copies exist in `/usr/bin`. If the Kdenlive hidden-display check or the `in-the-program` D-Bus calls misbehave, look at the anaconda copies first.
- N2. The plugin README says the projects are written in Kdenlive format 1.04 and asks for one Kdenlive version on every host. This host runs Kdenlive 23.08.5 from Ubuntu. Not tested here, because testing it means opening a film project, which is out of scope.
- N3. `~/salix/repos/miadi-orchestration-kit` is an older checkout (branch `feat/atelier-jerry-plugin`, 2026-11-08). The install came from the marketplace, not from that checkout.
