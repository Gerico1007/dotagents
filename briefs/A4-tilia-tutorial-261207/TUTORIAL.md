# Rooting a Samsung Galaxy A20 (SM-A205W) with Magisk — a guide from one real run

> **Status — rooting COMPLETE; part G in progress.** Root confirmed on Android 11 at 2026-12-07 22:27 EST:
> `adb shell su -c id` answers `uid=0(root) gid=0(root) groups=0(root) context=u:r:magisk:s0`,
> Magisk `31.1:MAGISK:R`, bootloader unlocked. Steps 1 to 25 are done, except two checks marked
> "not done on our run" (the FRP screen after the second wipe, and a normal start without root).
> **Part G** (building on top: Linux inside the phone, an editable home screen, a Muse gadget) is
> documented from the building session up to **2026-12-09 00:55**: steps 26 to 32 done, except
> Termux (blocked by Play Protect, P27) and the default home choice (P32), which wait for a person.

This guide was written while the work happened, from the session that drove the phone. Every step
marked **done** happened on our phone, with what we saw. Anything marked **not done on our run** comes
from Magisk's official guide or from our team's expectation, and was not checked on the phone.

---

## 1. What this is and who it is for

This is the full process we followed to root a **Samsung Galaxy A20, model SM-A205W** (the Canadian
model, region codes BMC / XAC, Exynos chip) with **Magisk**, the standard root tool for Android. The
phone started on Android 9 and ends on Android 11, because installing Magisk on a Samsung phone
starts from Samsung's latest full firmware.

It is for a careful beginner who has:

- the **same phone** (SM-A205W), or a **similar Samsung** phone: Exynos chip, bootloader that the
  phone allows you to unlock. Many US-carrier Samsung phones (Snapdragon models) cannot be unlocked
  at all. Step 9 tells you how to find out on your phone before anything is erased.
- a computer running Linux (we used Linux; macOS and Windows work with the same tools, with
  different install steps).
- the patience to stop at each check and not move on until it passes.

The goal on our side is to make a spare phone into a personal device we can customize fully. What
you do with root afterwards is your own business.

## 2. What you need before starting

| what | why | how we got it |
|---|---|---|
| A host computer with **adb** | to talk to the phone over USB | Linux package `adb` (`/usr/bin/adb`) |
| **samloader** (samloader-rs) | downloads Samsung firmware and flashes it — on Linux it replaces Odin | official release from `github.com/topjohnwu/samloader-rs`, version 2.2.0, file `samloader-v2.2.0-linux-x86_64.zip` |
| The **Magisk APK**, from the official GitHub only | the app that patches the firmware and manages root | `github.com/topjohnwu/Magisk/releases`, version 31.1, file `Magisk-v31.1.apk` |
| The **full firmware for your exact model and region** | Magisk patches its AP file, and you flash all of it | downloaded with samloader (step 5) |
| About **16 GB free** on the host | firmware zip 4.4 GB + unpacked files 5.2 GB + patched file 3.3 GB + our backup 2.9 GB | — |
| The **password of a Google account** signed in on the phone | after a wipe, Google may ask for a previous account (FRP, see P4) | the owner knew two of the three |
| A **USB cable that stays plugged in** for hours | the phone is wiped and flashed over it | a direct port on the host, no hub |
| **Wi-Fi** the phone can join | the setup after the unlock must reach the internet | — |
| **Time** | our run: 5 h 15 min from first look (17:11) to confirmed root (22:27). About 2 h 50 min of that was waiting for the owner: a 48-minute pause, and 2 hours with the phone on a screen waiting for one press (P21) | — |

Never take Magisk or firmware from a mirror site, a forum attachment or a file someone else patched.
Magisk's own guide says to patch on the **same phone** you will flash, never another one, even of the
same model.

## 3. Warnings — read these before you touch anything

1. **Knox trips permanently.** Unlocking and flashing Magisk sets Samsung's Knox warranty bit. Nothing
   resets it. Samsung Pay, Secure Folder and some banking or work apps can stop working for good.
2. **The phone is wiped twice.** Once when the bootloader unlocks, once when the patched firmware is
   flashed (this second wipe is required by Magisk for the first install). Everything on the phone is
   lost twice. Back up first (step 3).
3. **Nothing here is reversible for Knox.** You can flash stock firmware back later and lock the
   bootloader again, but Knox stays tripped.
4. **Your warranty may be void.** The phone says so itself on the unlock screen.
5. **On this model, root lives in the recovery partition** (see P5). A normal start gives a phone
   **without** root. Root needs a button combination at every start from power-off.

---

## 4. The process at a glance

| part | steps | wipes? | state on our run |
|---|---|---|---|
| A. Look and prepare | 1–6 | no | done |
| B. Unlock the bootloader | 7–12 | **wipe 1** | done |
| C. Patch the firmware with Magisk | 13–17 | no | done |
| D. Flash the patched firmware | 18–19 | **wipe 2**, Android 9 → 11 | done |
| E. Set up Android 11 | 20–22 | no | done |
| F. Start with root and finish Magisk | 23–25 | no | done |
| G. Build on top of the root | 26–32 | no | in progress, documented to 2026-12-09 00:55 |

The one rule that shapes everything after part D: **a normal start has no root.** Anything you build
on top must work without root and use root only as an extra.

Times below are local times (EST) on 2026-12-07.

---

## 5. The steps

Each step has three parts: **Do** (what you do), **See** (what you should see), **Check** (how you
know it worked before you move on). Host commands are shown for Linux. Replace `SM-A205W` and `BMC`
with your own model and region.

### Part A — Look and prepare (nothing is changed on the phone)

#### Step 1 — Identify the phone exactly · done 17:13

**Do:** turn on **USB debugging** on the current system (step 12 shows where), plug the phone in,
accept the prompt, then on the host:

```bash
adb devices -l
adb shell getprop ro.product.model          # SM-A205W
adb shell getprop ro.csc.sales_code         # BMC  (region code)
adb shell getprop ro.boot.carrierid         # XAC
adb shell getprop ro.build.version.release  # 9
adb shell getprop ro.build.PDA              # A205WVLS2ASG1 (current firmware)
adb shell getprop ro.boot.flash.locked      # 1 = bootloader locked
adb shell getprop ro.oem_unlock_supported   # 1 = the phone says it can be unlocked
adb shell getprop ro.boot.warranty_bit      # 0 = Knox not tripped yet
```

**See:** our phone answered `SM-A205W`, `BMC`, `XAC`, Android `9`, firmware `A205WVLS2ASG1`,
`flash.locked=1`, `oem_unlock_supported=1`, `warranty_bit=0`.

**Check:** the model and region you write down here decide which firmware you download. Do not guess
them from the box or a website.

#### Step 2 — List the Google accounts on the phone (FRP) · done 17:26

**Do:** on the host, `adb shell dumpsys account | grep 'Account {'`, or look in the phone's Settings,
in the Accounts section.

**See:** our phone had three Google accounts and one GitHub account.

**Check:** you know the password of **at least one** of these Google accounts, or you remove all of
them from the phone before step 9. See P4.

#### Step 3 — Back up, and checksum the backup · done 17:17–17:25

**Do:** copy off the phone everything you want to keep. Ours: the Termux home and its installed
packages (over SSH, as a `tar` stream compressed with `zstd`), the whole shared storage
(`adb pull /storage/emulated/0/`), the list of installed apps (`adb shell pm list packages -3`) and
the system properties (`adb shell getprop`). Then write checksums:

```bash
cd /path/to/backup && find . -type f ! -name SHA256SUMS -exec sha256sum {} + > SHA256SUMS
sha256sum -c SHA256SUMS      # every line must say OK
```

**See:** 2.9 GB in total on our run (Termux 2.57 GB compressed, shared storage 97 files / 438 MB),
102 files listed in `SHA256SUMS`.

**Check:** the archive opens (`zstd -dc file.tar.zst | tar -tf - | wc -l`) and its file count is close
to the count on the phone. Ours: 150,253 vs 150,254 in home and 134,629 vs 134,647 in usr — the
difference was sockets and unreadable links (see P19). **Do not go to step 9 until this check
passes.**

#### Step 4 — Get the tools · done 17:16 and 17:24

**Do:** install adb, download samloader and the Magisk APK from their official GitHub release pages
(table in section 2). Put them in a **folder that will still exist next month** (see P15).

```bash
unzip samloader-v2.2.0-linux-x86_64.zip -d samloader && chmod +x samloader/samloader
./samloader/samloader --version     # samloader 2.2.0
sha256sum Magisk-v31.1.apk          # keep this hash with the file
```

**Check:** `samloader --version` answers, and the APK came from `github.com/topjohnwu/Magisk`.

#### Step 5 — Download the firmware and verify it · done 17:24–17:27

**Do:**

```bash
samloader check-update -m SM-A205W -r BMC
# A205WVLSCCWD1/A205WOYVCCWD1/A205WVLSCCWD1/A205WVLSCCWD1   (Android 11, the latest)
samloader download -m SM-A205W -r BMC -d ./firmware
unzip ./firmware/SM-A205W_*.zip -d ./firmware/A205WVLSCCWD1
samloader verify-md5 ./firmware/A205WVLSCCWD1/*.tar.md5 ; echo "exit=$?"
```

**See:** one zip of 4.4 GB that unpacks into five files:

| file | size | what it is |
|---|---|---|
| `AP_…_meta_OS11.tar.md5` | 4.58 GB | the system — this is what Magisk patches |
| `BL_…tar.md5` | 2.9 MB | bootloader |
| `CP_…tar.md5` | 25 MB | modem |
| `CSC_OMC_…tar.md5` | 276 MB | region settings **and the partition table — erases the phone** |
| `HOME_CSC_OMC_…tar.md5` | 276 MB | same, **without** erasing — not used for a first install |

**Check:** `verify-md5` exits 0. We also checked each file by hand: the last line of each `.tar.md5`
holds its MD5, and all five matched.

#### Step 6 — Read Magisk's "Ramdisk" line (optional, but tells you early) · done 17:16

**Do:** `adb install Magisk-v31.1.apk`, open the Magisk app.

**See:** in the Magisk card, **Ramdisk: No** (French: « Ramdisk : Non »).

**Check:** **No** means this phone has no ramdisk in its boot image, so Magisk will live in the
**recovery** partition. You will tick **Recovery Mode** at step 15, and you will need a button
combination at every start to have root (P5). If your phone says **Yes**, you are on a different path
than this guide (leave Recovery Mode unticked).

### Part B — Unlock the bootloader (wipe 1)

#### Step 7 — Turn on OEM unlocking · done ~17:24

**Do:** turn on Developer options (step 11 shows how), then in **Settings → Developer options**, turn
on **OEM unlocking**. On our French system the row was named
« **Déverrouillage par le fabricant** », with the line « autoriser le déverrouillage du fichier
d'amorce » underneath (see P2).

**Check:** on the host, `adb shell getprop sys.oem_unlock_allowed` answers `1`.
`ro.boot.flash.locked` still says `1`: the toggle only allows the unlock, it does not do it.

#### Step 8 — Reach the Warning screen with the buttons · done 17:42

**Do:**

1. Power the phone off. If it is on the blue Downloading screen already, hold **Volume Down + Power**
   for more than 7 seconds until the screen goes black.
2. As soon as the screen is black, hold **Volume Up + Volume Down** together, **with the USB cable
   plugged in to the computer**, until a screen with text appears.
3. Press nothing on that screen.

**See:** our phone showed, word for word:

> Warning
> A custom OS can cause critical problems in phone and installed applications.
> If you want to download a custom OS, press the volume up key. Otherwise, press the volume down key
> to cancel.
> Volume up: Continue
> Volume up long press: Device unlock mode
> Volume down: Cancel (restart phone)

**Check:** the line **"Volume up long press: Device unlock mode"** is there. That line is how you know
the phone can be unlocked. If it is missing, stop here: your phone cannot be unlocked.
Do not rely on `adb reboot download` for this check (P3).

#### Step 9 — Unlock (this erases the phone) · done ~17:47–17:50

**Do:**

1. On the Warning screen, **hold Volume Up** until the screen changes. Nothing is erased yet.
2. Read the new screen. Ours, word for word:

   > Unlock bootloader?
   > If you unlock the bootloader, you will be able to install custom operating system software on this
   > phone. A custom OS is not subject to the same testing as the original OS, and can cause your phone
   > and installed applications to stop working properly. To prevent unauthorized access to your
   > personal data, unlocking the bootloader will also delete all personal data from your phone
   > (a factory data reset).
   > Volume up: Yes, Unlock bootloader (may void warranty).
   > Volume down: No, Do not unlock bootloader and restart phone.

3. Press **Volume Up once, short**. **This press erases the phone.**
4. Press nothing else. Leave the cable plugged in.

**See:** black screen, then the black Samsung logo screen. After this wipe, our phone went on to the
welcome screen with **no** press needed. (After the flash at step 19 it was different: see step 20
and P21.) The first start after the wipe is slow: on our run, the welcome screen came about
3 minutes after the Samsung logo appeared.

**Check:** the welcome screen appears (ours: "Let's go!", language English (Canada), a blue arrow
button, Accessibility and Emergency call on the side). If the Samsung logo disappears and comes back
again and again for more than 15 minutes, take a photo and stop.

#### Step 10 — Temporary setup: Wi-Fi only · done 17:53–18:07

**Do:** tap the arrow. **Connect to Wi-Fi** — this is the one step you must not skip (Magisk's guide
requires internet during this setup). Skip everything else: no new Google account, no Samsung
account, no screen lock or PIN, no optional apps. If setup offers a **software update, skip it**:
the firmware you downloaded will be installed at step 19.

**See:** on our run, setup finished with Wi-Fi only and no Google account. No previous-account screen
blocked us after this wipe.

**Check:** you reach the home screen. Do not install or arrange anything: the phone is erased again at
step 19 (P6).

#### Step 11 — Developer options, and the KnoxGuard check · done 18:07

**Do:** **Settings → About phone → Software information → tap Build number 7 times**
(French, not checked on screen: Paramètres → À propos du téléphone → Informations sur le logiciel →
Numéro de version). Go back: **Developer options** now appears at the bottom of Settings. Open it
and look at the **OEM unlocking** row near the top.

**See (good):** the row is **there**, dimmed (grey), and the line **"Bootloader already unlocked"** is
written under it. On our phone the switch sat **grey, in the off position** — that is fine (P13).

**Check:** if the OEM unlocking row is **missing entirely**, stop. KnoxGuard may be holding the phone
(P7).

#### Step 12 — USB debugging, and the unlock check from the computer · done 18:55

**Do:** in Developer options, turn on **USB debugging**. With the cable plugged in, the phone shows
"Allow USB debugging?" for your computer: tick **Always allow from this computer**, tap **Allow**.

**Check:** on the host:

```bash
adb devices -l                                # the phone is listed as "device"
adb shell getprop ro.boot.flash.locked        # 0       (unlocked)
adb shell getprop ro.boot.verifiedbootstate   # orange  (normal for an unlocked bootloader)
```

Ours: `flash.locked=0`, `verifiedbootstate=orange`.

### Part C — Patch the firmware with Magisk (on the phone itself)

#### Step 13 — Install Magisk again and give it storage access · done 18:55 and 19:06

**Do:**

```bash
adb install Magisk-v31.1.apk
adb shell pm grant com.topjohnwu.magisk android.permission.READ_EXTERNAL_STORAGE
adb shell pm grant com.topjohnwu.magisk android.permission.WRITE_EXTERNAL_STORAGE
adb shell am force-stop com.topjohnwu.magisk     # restart the app so the access applies
```

We did the two `pm grant` lines only **after** our first patch failed (P9). Do them now and you skip
that failure.

**Check:**
`adb shell dumpsys package com.topjohnwu.magisk | grep -A3 'runtime permissions:'` shows both
permissions with `granted=true`.

#### Step 14 — Copy the AP file to the phone, and verify the copy · done 18:55–18:59

**Do:**

```bash
adb push firmware/A205WVLSCCWD1/AP_*.tar.md5 /sdcard/Download/
```

Use `adb push`, not drag-and-drop over MTP: Magisk's guide warns MTP corrupts large files.

**See:** 4,583,403,710 bytes in 180 seconds on our run (24 MB/s).

**Check — before you open Magisk:**

```bash
stat -c %s firmware/A205WVLSCCWD1/AP_*.tar.md5
adb shell stat -c %s /sdcard/Download/AP_*.tar.md5      # same number
md5sum firmware/A205WVLSCCWD1/AP_*.tar.md5
adb shell md5sum /sdcard/Download/AP_*.tar.md5          # same hash
```

Ours matched: `00e0d306eb37adfb63c54e85d13bf7c5` on both sides. See P8.

#### Step 15 — Patch the AP file, with Recovery Mode ticked · done 19:06–19:10

**Do**, in the Magisk app (labels from Magisk's official guide for version 31.1):

1. **Install** (in the Magisk card).
2. Tick **Recovery Mode**.
3. Method: **Patch firmware / image**, then **Select from storage**, then pick
   `AP_A205WVLSCCWD1_…tar.md5` in Download.
4. **Let's go**. Do not touch the screen until it ends.

**See:** about 4 minutes on our run. The log ends with:

```
Processing tar file
Patching vbmeta.img
Patching ramdisk
Writing: recovery.img
All done!
```

A new file appears in Download: `magisk_patched-31100_<random>.tar` (ours: 3,311,593,472 bytes).

**Check:** `adb shell ls -l /sdcard/Download/` lists the `magisk_patched-…tar` file. If the log says
"Installation failed" right after "Installing", read P9.

#### Step 16 — Bring the patched file back to the computer, and verify it · done 19:12–19:14

**Do:**

```bash
adb pull /sdcard/Download/magisk_patched-31100_XXXXX.tar firmware/A205WVLSCCWD1/
md5sum firmware/A205WVLSCCWD1/magisk_patched-*.tar
adb shell md5sum /sdcard/Download/magisk_patched-*.tar     # same hash
tar -tvf firmware/A205WVLSCCWD1/magisk_patched-*.tar
```

**See:** 119 seconds on our run. The hashes matched. The file list holds `boot.img`, `recovery.img`,
`vbmeta.img`, `system.img.lz4`, `vendor.img.lz4`, `dt.img.lz4`, `dtbo.img.lz4` and
`meta-data/fota.zip`.

**Check:** `recovery.img` and `vbmeta.img` are in the list. The patched file is **smaller** than the
original AP (3.31 GB vs 4.58 GB): that is expected, Magisk leaves out the AP's `userdata.img.lz4`
(1.32 GB) — see P18.

#### Step 17 — Keep the original firmware files · done

Do not delete the unpacked firmware folder. You need BL, CP and CSC at step 19, HOME_CSC for future
Android updates, and the whole set to recover the phone if anything goes wrong.

### Part D — Flash the patched firmware (wipe 2, Android 9 → 11)

#### Step 18 — Put the phone in download mode · done 19:15

**Do:** `adb reboot download`. This time the shortcut is fine: you already did the unlock check at
step 8.

**See:** the blue "Downloading… Do not turn off target" screen. On the computer, `lsusb` shows the
phone as `04e8:685d … (Download mode)`.

**Check:**

```bash
samloader detect
#  Bootloader Version:  A205WVLS2ASG1
#  Sales Code:          BMC
#  Storage:             32 GB …
```

#### Step 19 — Flash: BL + patched AP + CP + CSC · done 19:21–19:23

**Do** (from the firmware folder):

```bash
samloader flash --verbose \
  -b BL_A205WVLSCCWD1_…tar.md5 \
  -a magisk_patched-31100_XXXXX.tar \
  -c CP_A205WVLSCCWD1_…tar.md5 \
  -s CSC_OMC_OYV_A205WOYVCCWD1_…tar.md5      # CSC, NOT HOME_CSC
echo "flash exit=$?"
```

No `--erase` option: the CSC file already does the wipe Magisk needs.

**During the flash: do not unplug the cable, do not press any button** (P10).

**See:** on the phone, the blue Downloading screen with a progress bar (expected; the owner had left,
so this was not photographed on our run). On the computer, the log shows:

```
Protocol initialization successful.
Session begun.
Flashing PIT
PIT flash successful
Skipping orphan file "meta-data/fota.zip" (no matching partition in PIT)
Ending session...
Rebooting device...
flash exit=0
```

On our run the whole flash took **about 2 minutes** (19:21:20 → 19:23:24).

**Check:** `flash exit=0`, and `grep -i -c -E 'error|fail' flash.log` answers `0`. "Flashing PIT" is
normal: the CSC file carries the partition table (`A20_CAN_SINGLE.pit`). The skipped
`meta-data/fota.zip` lines are normal: it is an update package that does not go on any partition.
Right after the flash, the phone **disappears from the computer's USB** (P17).

### Part E — Set up Android 11 (done)

#### Step 20 — First start after the flash: warning screen, boot loop, factory reset by hand · done 21:38

**What happened on our run:**

1. The phone did **not** go on by itself after the flash. It stopped on a warning screen and waited
   there from 19:23 to 21:24. That screen does not connect to the computer, so the computer saw
   nothing for two hours (P17, P21):

   > This phone's bootloader is unlocked and its software integrity can't be verified …
   > PRESS POWER KEY TO CONTINUE

2. After one short press of Power: the Samsung Galaxy A20 start screen with a red warning.

   > The phone is not running Samsung's official software. You may have problems with features or
   > security, and you won't be able to install software updates.

3. On that screen the phone gave a **short vibration** and restarted by itself, back to screen 1.
   The owner saw this cycle several times (21:32). It never reached an erase screen, a reset screen or
   the Android 11 welcome screen (P22).
4. With the button sequence below, the owner reached the real recovery menu at 21:36. It said, word
   for word:

   > Android Recovery
   > samsung/a20cs/a20
   > 11/RP1A.200720.012/A205WVLSCCWD1
   > user/release-keys
   > Use volume up/down and power.
   >
   > Can't load Android system. Your data may be corrupt. If you continue to get this message, you
   > may need to perform a factory data reset and erase all user data stored on this device.
   >
   > Try again   *(highlighted)*
   > Factory data reset
   > View recovery logs
   >
   > #Reboot Recovery Cause is [BL:Recovery Mode Set by key]#
   > #Reason is [integrity_failed_0700…]#
   > Supported API: 3

   The header confirms Android 11 (`A205WVLSCCWD1`) is installed. "Can't load Android system. Your
   data may be corrupt" is the factory-reset question Magisk's guide tells you to accept. It just did
   not show up until we went looking for it.

**Do:**

1. On **PRESS POWER KEY TO CONTINUE**: press **Power once, short**. Holding it can open the
   power-off menu instead.
2. Wait on the Samsung logo. If the Android welcome screen comes, go to step 21.
3. If the phone restarts by itself back to the warning screen, it is looping (P22). Stop pressing
   Power. Go to the real recovery menu, cable plugged in. **This sequence worked on our phone:**
   1. Hold **Volume Down + Power** about 7 seconds, until the screen goes black.
   2. Right away, hold **Volume Up + Power**, and keep holding both through the warning screen and the
      Samsung logo.
   3. When the logo appears with a **vibration**, let go of **Power only** and **keep holding Volume
      Up** until the black text screen titled **Android Recovery** appears.

   It is not the usual combination because Magisk now lives in the recovery partition. If you let go
   of every button at the logo, the system starts through Magisk instead and the loop begins again.
   That does no harm: start over at 1. If you land on the blue Downloading screen, you held Volume Up +
   Volume Down. Leave it with Volume Down + Power for 7 seconds and start over.
4. In the recovery screen, photograph it first. **Volume** keys move the highlight, **Power** selects.
   **Do not select "Try again"**: it is highlighted when the screen opens, and it restarts the same
   loop. Press **Volume Down once** to highlight **Factory data reset**, then **Power**.
   *(Our run: the owner's description of the next screens was not reported. Moves 5 to 7 are what our
   team told him to expect.)*
5. A confirmation screen should ask to erase all user data. The highlight may start on **Cancel**.
   Move to **Factory data reset**, read the line, then **Power**.
6. Wait for the erase to finish ("Data wipe complete" or similar). If a menu comes back instead of a
   restart, choose **Reboot system now**.
7. After the restart: the warning screen again, **Power once, short**, then a long first start. Press
   nothing until a screen asks for something. This start has **no root**. That is expected: root
   comes at step 23.

**Check:** the Android 11 welcome screen appears, and `lsusb` on the computer shows the phone again
(`04e8:6860`). On our run the computer saw the phone return at **21:38:50**, about 2 minutes after
the recovery screen, as `SAMSUNG_Android` in MTP mode. After two hours of silence, that was the first
sign the loop was over. adb still sees nothing at this point: USB debugging is off again (P11).

#### Step 21 — Android 11 setup · done by 22:09, by the owner alone

**Do:** as in step 10: connect **Wi-Fi**; if a screen asks for a Google account that was on the
phone before and has **no Skip button**, that is FRP (P4): sign in with an account you know. The
optional "add an account" screen has a Skip button. Skip the rest (Samsung account, screen lock,
apps, software update).

**See:** the owner went through this setup alone, while the relay to our team was down. His report
does not say whether the FRP screen appeared after this wipe.

#### Step 22 — Developer options and USB debugging again · done by 22:09

**Do:** same as steps 11 and 12. The wipe reset the computer's authorization (P11).

**Check:** on the host:

```bash
adb devices -l
adb shell getprop ro.build.version.release        # 11
adb shell getprop ro.build.PDA                    # A205WVLSCCWD1
adb shell getprop ro.build.version.security_patch # 2023-05-01
adb shell getprop ro.boot.flash.locked            # 0
adb shell getprop ro.boot.verifiedbootstate       # orange
```

Ours answered exactly these values. Then reinstall the Magisk app, which the wipe removed:
`adb install Magisk-v31.1.apk` (answered `Success`).

### Part F — Start with root and finish Magisk (done)

#### Step 23 — First start with Magisk · done 22:10

Magisk lives in the recovery partition (P5). To start Android **with** Magisk you start the phone
from its recovery partition and let Magisk take over. Two ways:

**Way 1, from the computer (our team used this at 22:09:54):**

```bash
adb reboot recovery
```

Then on the phone: the **PRESS POWER KEY TO CONTINUE** screen: **Power once, short** (P21). On the
Samsung logo: **press nothing**. With no button held, Magisk starts Android with root. If an
**Android Recovery** menu appears instead, choose nothing and photograph it.

*Result on our phone:* it worked. The phone reached the Android 11 home screen (photo at 22:17).

**Check** that Magisk is running, from the computer:

```bash
adb shell ls -l /debug_ramdisk/su      # /debug_ramdisk/su -> ./magisk
adb shell ps -A -o NAME | grep magisk  # magiskd
```

Ours: `/debug_ramdisk/su -> ./magisk`, created at 22:10, and `magiskd` running. Note that `su` is not
in `/system/bin` or `/sbin`: do not look for it there.

**Way 2, with the buttons (when no computer is at hand):** from Magisk's guide: starting **from
power-off**, press the phone's recovery key combination; as soon as the phone vibrates and shows the
splash screen, **release all buttons**. On the SM-A205W the combination is the one that reached the
recovery menu in step 20 (it worked on our phone at 21:36): hold **Volume Up + Power**; at the logo
with the vibration, **let go of every button**. Keeping Volume Up held is what opens the recovery menu
instead. *Starting with Magisk this way: not done on our run (we used way 1).*

#### Step 24 — Magisk's final setup · done 22:21

From Magisk's guide: once the phone has started with Magisk, open the Magisk app (reinstalled at
step 22). It asks for additional setup. Ours, word for word (22:18):

> **Requires additional setup**
> Your device needs additional setup for Magisk to work properly. Do you want to proceed and reboot?
> Cancel · OK

Tap **OK**. Let it work and restart the phone by itself. If that restart
lands in Android without root, start again through the recovery partition (step 23) to get root
back (P5).

*Our run:* the owner tapped OK; the phone restarted and was back on the home screen at 22:21. Magisk
**was still running** after that restart: `magiskd` up, `/debug_ramdisk/su` recreated at 22:20, and
the phone's log showed `Magisk 31.1(31100) daemon started` and `boot-complete triggered`. The restart
that Magisk does by itself went back through its recovery partition, so no button combination was
needed.

#### Step 25 — Grant root to the computer's shell, and check that root works · done 22:27

**What happened on our run:** the first root command from the computer, at 22:22:20, failed at once:

```bash
adb shell /debug_ramdisk/su -c id
# Permission denied            (exit code 13)
```

No "Superuser Request" appeared on the phone. The phone's log said `su: request rejected (2000)`
(2000 is the user number of adb's shell). The reason is in Magisk 31.1's changelog: *"Remove
reactive superuser request prompts; superuser access is now explicitly granted ahead of time in the
Superuser tab."* See P23.

**Do**, in the Magisk app:

1. Open the **Superuser** tab (bottom bar). On a fresh install it says "No apps have asked for
   Superuser permission yet."
2. Tap the round **Grant Superuser** button at the bottom right. A list of apps opens, titled
   **Grant Superuser**.
3. Find the row **Shell**, marked `SharedUID`, `com.android.shell` (ours was the 4th row, under Drive,
   Google TV and Photos). Tap it so its switch turns **on**. If a confirm or save button appears, tap
   it.

Before you do this, read P24: it gives root to every computer the phone trusts for USB debugging.

*Our run:* the owner turned on **Shell** (the other apps stayed off) at 22:27.

**Check:**

```bash
adb shell su -c id        # uid=0(root) gid=0(root) groups=0(root) context=u:r:magisk:s0
adb shell su -c 'magisk -v'   # 31.1:MAGISK:R
```

Ours answered exactly these lines at 22:27. **Root works.**

One more check we recommend, **not done on our run:** power off, start **normally** (Power only),
and run `adb shell su -c id` again. It should fail, because a normal start has no Magisk (P5). Then
start again through the recovery partition (step 23) to get root back. This tells you how your phone
behaves after a power cut before you build anything on it.

### Part G — Build on top of the root (in progress, documented from the building session)

Part G started on 2026-12-07 at 23:03, in a separate session that drives the phone over adb from a
Linux computer. This guide records what that session did and measured, up to 2026-12-09 00:55.
The goal: a phone that runs a real Linux, shows a home screen the owner edits himself, and acts as a
device for Meta's personal AI agent **Muse**, using Meta's open-source Muse Gadget SDK.

Everything in this part was done **without rebooting the phone** (P21): it stayed plugged in, in root
mode, for more than 25 hours.

#### Step 26 — Keep the phone awake and reachable · done

**Do:** keep it plugged in, with **Developer options → Stay awake** on. Check from the computer:

```bash
adb shell settings get global stay_on_while_plugged_in   # 7 = stays awake on any charger
adb shell dumpsys power | grep mStayOn                     # mStayOn=true
```

Do not reboot it from a script, and do not reboot it while nobody can press Power on the warning
screen (P21). Ours stayed up from 2026-12-07 22:20 through the whole of part G.

#### Step 27 — Install apps from F-Droid with adb · partly done, Termux blocked

**Do:** download the APKs from F-Droid on the computer, keep their checksums, then
`adb install -r -g <file>.apk` for each.

**See (2026-12-07 23:06):** Termux:API 0.53.0, Termux:Widget 0.15.0 and Tailscale 1.104.7 installed.
**Termux, Termux:Boot and Termux:Styling did not:** Google Play Protect showed "Unsafe app blocked …
built for an older version of Android" on the phone, and `adb install` waited on that dialog until it
was killed after 4 minutes (P27). As of 2026-12-09 these three are still not installed.

**Check:** `adb shell pm list packages | grep -E 'termux|tailscale'`.

#### Step 28 — A full Linux inside the phone, with root · done 2026-12-07 23:19

This needs root, so it runs only after a start through the recovery partition (step 23).

**Do**, from the computer:

1. Download **Ubuntu Base** for arm64 (ours: `ubuntu-base-24.04.5-base-arm64.tar.gz`, 30 MB, from
   `cdimage.ubuntu.com/ubuntu-base/releases/24.04/release/`) and push it:
   `adb push ubuntu-base-24.04.5-base-arm64.tar.gz /data/local/tmp/`
2. Unpack it into a folder under `/data` with Magisk's own busybox (ours: `/data/muse/ubuntu`):

   ```bash
   adb shell su -c "mkdir -p /data/muse/ubuntu && cd /data/muse/ubuntu && \
     /data/adb/magisk/busybox tar -xzf /data/local/tmp/ubuntu-base-24.04.5-base-arm64.tar.gz"
   ```

3. Give the Linux side a name server, a hosts file and Android's network groups (P29):

   ```
   /etc/resolv.conf                         nameserver 1.1.1.1 / nameserver 8.8.8.8
   /etc/hosts                               127.0.0.1 localhost
   /etc/apt/apt.conf.d/01-android-sandbox   APT::Sandbox::User "root";
   groupadd -g 3003 aid_inet; groupadd -g 3004 aid_net_raw; groupadd -g 1003 aid_graphics
   usermod -a -G aid_inet,aid_net_raw root
   ```

4. Enter it with a small script that mounts `proc`, `sys`, `dev`, `dev/pts`, a `dev/shm` tmpfs and
   the shared storage (`/data/media/0`) into the folder, then runs `busybox chroot` with a clean
   environment. Ours is 50 lines; it also has `--mount` and `--umount`. Run it as
   `adb shell su -c /data/muse/bin/muse-linux`.
5. Inside: `apt-get update && apt-get install git python3 python3-venv curl ca-certificates tmux …`.
   For Node, unpack the official `node-v22.x-linux-arm64.tar.xz` into `/usr/local`, after checking
   it against the `SHASUMS256.txt` published beside it.

**See:** `uname -a` inside the Linux answered
`Linux localhost 4.4.177-21984420 #1 SMP PREEMPT … aarch64 GNU/Linux`. Installed: git 2.43.0,
Node 22.23.5, npm 10.9.9, Python 3.12.3, tmux 3.4, OpenSSL 3.0.13. The whole Linux took 1.0 GB.

**Check:** `adb shell su -c "/data/muse/bin/muse-linux 'uname -m; node -v; python3 --version'"`
answers `aarch64` and the versions. After a reboot the files stay, the mounts do not: the script
remounts them each time it is run.

#### Step 29 — A home screen the owner can edit · done 2026-12-07 23:27

**Do:**

1. A web page with big buttons, described by one JSON file: each button is
   `{"label", "emoji", "color", "href"}`. A 40-line Node server with no dependencies serves it on
   `http://127.0.0.1:8700`, inside the Linux of step 28.
2. A small Android app (about 120 lines of Java) that only shows that page in a WebView, opens
   `app:<package>` links as apps, reloads when you come back to it, and declares itself as a
   **home** app (`category.HOME` in its manifest). It is built on the computer **without Gradle**:
   `aapt2`, `javac`, `d8`, `zipalign`, `apksigner` from the Android SDK build-tools (P34). Result:
   a 21 KB APK. `adb install -r muse-home.apk`.

**See:** the app open on the phone with 12 big buttons, a clock, and a green dot on every local
service that answers. Changing a button = editing the JSON file; no rebuild.

**Not done, needs a person:** making it the default home (P32), and Chrome's first-run screen,
which blocks every button that opens a web page in Chrome (P28).

#### Step 30 — One command to bring everything back after a root start · done

**Do:** one script, run as root from the computer, that mounts the Linux and starts each service in
its own `tmux` session only if it is not already running:
`adb shell su -c /data/muse/bin/muse-up` (and `… muse-up status` to list what runs).

A Magisk boot script (`/data/adb/service.d/*.sh`, run late in a root-mode start) that would call it
automatically was **written but not installed** (P33).

#### Step 31 — Make the phone a Muse gadget with Meta's SDK · done 2026-12-08 20:21

The SDK is `github.com/facebookincubator/muse-gadget-sdk`, Linux part in `linux/`. Read its
`linux/README.md`, `linux/AGENTS.md` and `linux/install.sh` before running anything: the installer
wants root, a non-root account for the agent's commands, apt packages including BlueZ, a pinned
`uv` and a venv in `/opt/musegadget`, a systemd/OpenRC/dinit service, and a Bluetooth LE adapter for
pairing.

**Do:**

1. Inside the Linux of step 28, as root:
   `bash install.sh --from . --run-as muse --no-pair --yes` (ours ended with exit 0). The account
   that runs the agent's commands (ours: `muse`, uid 8100) must be in group 3003 to have network
   (P29), and must not be root: the installer refuses root.
2. There is no init system in the chroot (P31). Run `musegadget run --run-as muse` in a loop that
   restarts it after 5 seconds and stops on exit code 78, inside a `tmux` session.
3. **Pairing cannot happen on the phone** (P30). Pair from another Linux machine that has Bluetooth
   LE, wearing the phone's identity, as the SDK documents for boards without a radio
   (`linux/docs/raspberry-pi-2-headless.md`):
   - On that machine, BlueZ needs `ExchangeMTU = 256` under `[GATT]` in
     `/etc/bluetooth/main.conf` (keep a copy of the original), then restart Bluetooth.
   - Copy the phone's `identity.json` to that machine, run `musegadget pair` there (a 10-minute
     window), and add the device in the Muse app (Settings → Devices → Add Device). The phone running
     the Muse app must be within about 10 m of **that machine**, not of the gadget.
   - Copy `identity.json`, `pairing.json` and `sdk_token` into the gadget's
     `/var/lib/musegadget/` (mode 0600, owner root), start the loop, and wait for the log line
     `registered with the Muse`. Then delete the pairing from the helper machine.
4. The SDK token is created by the owner at gadgets.muse.ai (Account → SDK tokens). Ours never went
   through a chat, a command line or a log: a helper script read it at a hidden prompt and sent it to
   the phone through adb's standard input into `su`.

**See:** `registered with the Muse` at 2026-12-08 20:21:11. The connection dropped and was
re-established on its own at 20:52:51, without restarting the process. By 21:49 the agent had run 19
commands on the phone, all as `muse`, all exit 0, with 0 restarts and 0 errors in the log.

**Check:** `musegadget info` → `paired: yes`; `musegadget doctor` → pairing, token, API and root
certificates OK. Its "Service FAIL" line only means it looked for systemd (P31). A good end-to-end
test is to ask the agent to run `uname -m` on the gadget: the phone answers `aarch64`, an ordinary PC
would answer `x86_64`.

#### Step 32 — Keep the agent's account away from your keys · done 2026-12-09 00:52

**Why:** a git clone with private SSH keys had been set up in the same Linux account the Muse
agent's commands run as, so one command from the agent could have read those keys (P35). The owner
approved moving them.

**Do**, as root inside the Linux:

1. Create a separate account that the agent does not run as, with its home closed to others and
   Android's network group (P29):
   `useradd -u 8101 -U -m -s /bin/bash -G aid_inet <name> && chmod 0700 /home/<name>`
2. Move the key pair and the clone into it, `chown` them to the new account, key mode 600.
3. Use the system's own `ssh` (`/usr/bin/ssh` from Ubuntu's `openssh-client`, owned by root), not an
   `ssh` program kept in the agent's account: a program the agent can write could be replaced.
4. Fetch github.com's host key and compare it with the fingerprint GitHub publishes before trusting
   it (`ssh-keyscan -t ed25519 github.com | ssh-keygen -lf -` →
   `SHA256:+DiY3wvvV6TuJJhbpZisF/zLDA0zPMSvHdkr4UvCOqU`).
5. Before the new account uses the moved clone, check what the agent's account could have left in
   it: `.git/hooks` (anything not `*.sample`), `git config --list --local`, and `filter=` lines in
   `.gitattributes`. Ours had none. Then point `core.sshCommand` at `/usr/bin/ssh` and the new key.

**Check:**

```bash
ssh -T git@github.com        # as the new account: "Hi <account>! You've successfully authenticated"
git fetch && git status -sb   # ## main...origin/main
ls /home/<name>               # as the agent's account: "Permission denied"
```

Ours gave exactly these three answers at 00:52, and the change was committed to the device's own
repository. **Still open:** the keys that remain are account-wide GitHub keys, not keys for one
repository (P35).

---

## 6. Pitfalls

`P` stands for pitfall. P1–P12 and P25–P26 were recorded by the team that ran the phone; P13–P24
were added by the observer from the same run; P27–P35 come from the session that built part G. P20 is the only entry we have not lived: it comes from Magisk's
guide and concerns life after root. Each entry is dated with the time it was found.

### P1 — Back up before anything, and checksum it · 2026-12-07 17:25

Unlocking wipes the phone. Our gate: no unlock press until the backup was complete **and** its
`SHA256SUMS` file was written and checked. Step 3.

### P2 — Menu names change with the phone's language · 2026-12-07 17:24

"OEM unlocking" on our French system was « **Déverrouillage par le fabricant** » with
« autoriser le déverrouillage du fichier d'amorce » underneath. A guide in English does not prepare
you for this. After the unlock wipe the phone came back in English (Canada), so from step 10 on the
labels were English. Know both, or search the Settings for the word "unlock" / « déverrouillage ».

### P3 — The Downloading screen on this model shows no status lines · 2026-12-07 17:31

Many guides (Magisk's included) tell you to read **OEM LOCK** and **KG STATE** on the download-mode
screen. On the SM-A205W, the blue "Downloading…" screen reached with `adb reboot download` showed
**none** of these lines — only "Downloading… Do not turn off target" and "Volume Down Key + Power Key
for more than 7 secs: Cancel (restart phone)". Use the **Warning screen** reached with the buttons
instead (step 8): the line "Volume up long press: Device unlock mode" is the proof that the unlock
path is open.

### P4 — FRP (Google's anti-theft lock) is real · 2026-12-07 17:26

Our phone had three Google accounts. After a wipe, Google can demand one of the accounts that was on
the phone before, with no way to skip. Before you unlock, either know at least one password or
remove all Google accounts from the phone. On our run, the setup after the **unlock** wipe did not
ask for one. The setup after the **flash** wipe: not reported (step 21).

### P5 — "Ramdisk: No" changes everything · 2026-12-07 17:16

When Magisk says **Ramdisk: No**, root lives in the recovery partition. You must tick **Recovery
Mode** when patching, and **every start from power-off with root needs the recovery key
combination**. A normal start has no root. A phone whose battery runs flat comes back **without**
root. Anything you build on top must work without root and treat root as an extra.

### P6 — Two wipes, not one · 2026-12-07 17:13

The unlock wipes the phone; the flash with **CSC** (not HOME_CSC) wipes it again, as Magisk's
Samsung guide requires for the first install. Do not invest time in setting up the phone between the
two: Wi-Fi only, skip the rest. Tell apart the FRP sign-in (no Skip button) from the optional
"add an account" screen (has Skip).

### P7 — KnoxGuard check after the unlock · 2026-12-07 18:07

In Developer options, the OEM unlocking row must be **present and greyed**, with "Bootloader already
unlocked" underneath. If the row is **missing entirely**, stop: KnoxGuard may be holding the phone.
Magisk's guide says the "Prenormal" state clears only after 168 hours (7 days) of uptime. Ours was
fine.

### P8 — Never patch a file that is still copying · 2026-12-07 18:59

The 4.58 GB AP file took 3 minutes to copy over USB on our run. If you open Magisk and pick the file
before the copy ends, Magisk patches a cut-off file. Compare the size, and the MD5 when you can, with
the original before you tap anything in Magisk (step 14).

### P9 — First patch failed: Magisk had no storage permission · 2026-12-07 19:04

On the freshly set-up Android 9, the Magisk app had **no storage permission**. The patch stopped right
after "Installing", with "Installation failed", and nothing was written to Download. The phone's log
showed `FileNotFoundException … EACCES (Permission denied)` when Magisk tried to **write** the
patched file. Fix from the computer:

```bash
adb shell pm grant com.topjohnwu.magisk android.permission.WRITE_EXTERNAL_STORAGE
adb shell pm grant com.topjohnwu.magisk android.permission.READ_EXTERNAL_STORAGE
adb shell am force-stop com.topjohnwu.magisk
```

Then the same taps again. The person's taps had been right the first time: the permission was the
whole problem. Our second attempt succeeded at 19:10.

### P10 — During the flash: hands off · 2026-12-07 19:21

Do not unplug the cable, do not press anything. An interrupted flash can leave the phone unable to
start. Ours took about 2 minutes.

### P11 — Every wipe resets the USB-debugging authorization · 2026-12-07 17:50

After each wipe, USB debugging is off and the phone has forgotten your computer. You must turn on
Developer options and USB debugging again, and accept the computer's prompt again, before `adb` can
see the phone.

### P12 — Firmware must match the exact model and region · 2026-12-07 17:24

SM-A205W with BMC / XAC here. `samloader check-update -m <model> -r <region>` tells you the latest
version Samsung serves for your pair. A full-firmware flash is also how this phone jumps from
Android 9 to Android 11 in one go.

### P13 — After the unlock, the OEM unlocking switch looks "off" · 2026-12-07 18:07

Our team expected the switch to be on. On the phone it sat **grey, in the off position**, with
"Bootloader already unlocked" underneath. The switch position does not matter: the line underneath
is the confirmation.

### P14 — Magisk's labels: use the ones from the official guide for your version · 2026-12-07 18:55

Our team first gave the label "Select and Patch a File" (older Magisk versions), then corrected it.
In Magisk 31.1 the path is **Install → Recovery Mode → Patch firmware / image → Select from
storage → Let's go**. If your phone is in French, the Magisk app is too (« Installer »,
« Ramdisk : Non »). When a label does not match, look for the option that patches a file you
choose.

### P15 — Keep your tools in a folder that lasts · 2026-12-07 19:25

On our run, the `samloader` program and the Magisk APK were downloaded into a **temporary working
folder** of the session, and the flash script points there. A temporary folder can be cleared at the
next restart of the computer. You will need samloader and the APK again: for every future Android
update (P20) and to recover the phone. Keep them, with their hashes, next to the firmware.

### P16 — `adb reboot download` skips the Warning screen · 2026-12-07 17:31

It goes straight to the blue Downloading screen. The unlock option lives on the Warning screen,
which you only reach with the buttons (step 8). After the unlock, `adb reboot download` is the easy
way into download mode (step 18).

### P17 — After the flash, the phone vanishes from the computer · 2026-12-07 19:23, corrected 21:25

Right after a successful flash, the computer saw no Samsung device at all on USB, and adb saw
nothing, for **two hours**. After the first wipe, Android had come back on USB within a few minutes.
The flash log was clean. The cause was a screen waiting for a press (P21). At 19:39 our team guessed
it was the factory-reset question. That guess was wrong, and only a look at the phone settled it. When
the computer sees nothing after a flash, go and look at the phone before you worry, and photograph
the screen before you press anything. To see when the phone left the USB, on Linux:
`journalctl -k --since "19:20" | grep -i usb`. Useful USB IDs on the host (`lsusb`):
`04e8:6860` = Android is running (MTP mode); `04e8:685d` = download mode.

### P18 — The patched file is smaller than the original AP · 2026-12-07 19:14

4.58 GB in, 3.31 GB out. Do not panic: Magisk leaves out the AP's `userdata.img.lz4` (1.32 GB) and
writes `boot.img`, `recovery.img` and `vbmeta.img` uncompressed. Check that `recovery.img` and
`vbmeta.img` are in the patched file (step 16).

### P19 — A backup command can "fail" and still be complete, or "succeed" and be incomplete · 2026-12-07 17:25

Our Termux backup's `tar` ended with exit code 2 ("Exiting with failure status due to previous
errors"), yet the archive was complete. The errors were sockets (skipped by design), 3 unreadable
links, and folders that belong to Android, seen through a Linux container. Do not trust an exit code
alone in either direction: open the archive and compare its file count with the phone (step 3).

### P20 — After root, no more over-the-air updates · from Magisk's guide, not yet lived

Once rooted, the phone cannot take Samsung's normal updates. To update Android: download the new
firmware, patch its AP in Magisk again, and flash it with **HOME_CSC** (not CSC) so the data stays.
Magisk's guide also says: **never** flash a stock `boot`, `recovery` or `vbmeta` back alone — that can
leave the phone unable to start until a full firmware restore with a wipe.

### P21 — After the flash, the phone waits on "PRESS POWER KEY TO CONTINUE" · 2026-12-07 21:24

After flashing the Magisk-patched firmware, the phone stopped on "This phone's bootloader is unlocked
and its software integrity can't be verified … PRESS POWER KEY TO CONTINUE" and waited two hours for
a press. After the unlock wipe at step 9, the phone had needed no press at all, so nothing prepared
us for this. A **short** press of Power continues. Holding Power can open the power-off menu.

**Seen at every start we watched:** at each restart of the boot loop (P22), and again after the
restart into the recovery partition at 22:09. So a phone left on its own after a power cut needs a
person to press Power on this screen before it starts at all, and a start through the recovery
partition (step 23) before it has root again (P5). This matters for anything built on the phone
(part G).

### P22 — The first start after the flash loops, and no reset screen appears · 2026-12-07 21:32

Magisk's guide says the phone restarts after the flash and you "agree to do a factory reset if
asked". On our phone nothing asked. The start looped: PRESS POWER KEY TO CONTINUE → Power → Samsung
logo with the red warning → a short vibration → restart → the warning screen again. The owner saw it
several times before stopping. Do not keep pressing Power in the hope it settles: stop, photograph,
and go to the real recovery menu to do the factory reset by hand (step 20). There, the phone finally
showed the question: "Can't load Android system. Your data may be corrupt", with **Try again**
highlighted. Try again restarts the loop. **Factory data reset** is the one to choose. Our team's reading is
that the data wipe the CSC flash should cause did not run, so Android 11 restarts on the old
Android 9 data. After the reset, Android 11 started within about 2 minutes (21:38:50).

### P23 — Magisk 31.1 never asks: grant root ahead of time · 2026-12-07 22:22

Most guides, and our own plan, say a "Superuser Request" pops up on the phone the first time something
asks for root, and you tap Grant. Since Magisk 31.1 that prompt no longer exists. A root request from
an app or from `adb shell` that was not granted beforehand is refused at once and silently: the
computer gets `Permission denied` (exit code 13), the phone shows nothing, and the phone's log says
`su: request rejected (2000)`. Grant root in advance: Magisk app → **Superuser** tab → **Grant
Superuser** → turn on the app you want (for the computer's shell: **Shell**, `com.android.shell`).
When a guide and the app disagree, the changelog of your Magisk version settles it.

### P24 — Root for "Shell" means root for every trusted computer · 2026-12-07 22:25

Granting root to **Shell** gives root to `adb shell`, and so to **every computer the phone accepts for
USB debugging**, over the cable and over Wireless debugging if it is turned on. On our run only one
computer was paired. Keep that list short: in Developer options, **Revoke USB debugging
authorizations** (standard Android name, not checked on this phone) removes all of them, and
Wireless debugging can stay off when you do not need it.
Do not leave USB debugging on with root granted to Shell on a phone that leaves your hands.

### P25 — The link to your helper can drop in the middle · 2026-12-07 22:08

Our owner was guided screen by screen by helpers on another machine, through a private network
(VPN). Between about 21:40 and 22:19 the link from one helper's machine stopped carrying any data,
while the other machines on the network looked healthy. The cause was on that one machine; turning
its VPN connection off and on again, and approving it again, fixed it. Meanwhile the owner did the
Android 11 setup and USB debugging alone, and it went fine because those screens were the same as
after the first wipe (steps 10 to 12). If someone guides you remotely, keep the next few steps
written down next to the phone, and know which steps you can do without help.

### P26 — The flash removes the Magisk app, and Magisk 31.1 does not bring it back · 2026-12-07 22:09

The flash at step 19 wipes the phone, so the Magisk app you used to patch the firmware is gone.
Magisk 31.1's changelog says it "no longer reinstalls the app automatically if it is missing", so
older guides that expect the app (or a small stub of it) to come back are out of date. Reinstall it
yourself after the setup and before the first start with Magisk: `adb install Magisk-v31.1.apk`
(step 22). Without the app there is no "Requires additional setup" dialog (step 24) and no
Superuser tab to grant root in (step 25). Keep the same APK file you used for patching (P15).

### P27 — Play Protect blocks Termux, and `adb install` just hangs · 2026-12-07 23:06

Termux, Termux:Boot and Termux:Styling (from F-Droid) target an older Android (SDK 28). On Android 11
with Google Play, installing them by `adb install` makes **Play Protect** show "Unsafe app blocked …
built for an older version of Android" **on the phone**, and the computer's `adb install` waits on
that dialog with no message until it is killed. Other F-Droid apps (Termux:API, Termux:Widget,
Tailscale) installed normally. The two ways through both belong to the person who owns the phone:
install it on the phone and tap **Install anyway** under **More details**, or turn off Play
Protect's check of adb installs. In our run, the building session's own safety layer refused to
switch that check off or to tap through the dialog on the owner's behalf, and it was right to: that
is the owner's choice. When an install from the computer hangs, look at the phone's screen.

### P28 — Chrome's first-run screen blocks every web link · 2026-12-07 23:24

After a wipe, Chrome opens on its welcome screen and asks a person to accept Google's terms. Until
someone does, any button or link that opens a page in Chrome stops there. A home screen shown in its
own WebView (step 29) does not need Chrome. Open Chrome once yourself after the setup.

### P29 — Inside a chroot, Linux users need Android's network group · 2026-12-07 23:19

Android lets a process open network sockets only if it belongs to the group **inet (3003)** (and
raw sockets with **net_raw (3004)**). A Linux userland inside the phone does not know these groups.
We created them (`aid_inet`, `aid_net_raw`, plus `aid_graphics` 1003), added root to them, put the
agent's account in `aid_inet`, and told apt to download as root (`APT::Sandbox::User "root"`)
because apt's own download user is not in 3003. With that in place, apt, git and the agent's
account all reached the network (measured). Without it, expect "permission denied" on sockets for
every non-root user.

### P30 — The phone's kernel has no Linux Bluetooth · 2026-12-08 18:01

The A20's kernel (4.4.177) is built without Linux Bluetooth support: no `/sys/class/bluetooth`, no
BLUETOOTH in `/proc/net/protocols`, no HCI device, and as root inside the Linux
`socket(AF_BLUETOOTH, SOCK_RAW, BTPROTO_HCI)` fails with `[Errno 97] Address family not supported by
protocol`. The radio belongs to Android's own Bluetooth stack. **Root does not change this.** So
nothing in the Linux side can use Bluetooth LE: the Muse gadget pairing had to be done on another
Linux machine and moved to the phone (step 31).

### P31 — No init system in a chroot · 2026-12-08 17:57

A chroot has no systemd, OpenRC or dinit running. Installers that want a service (the Muse Gadget
SDK's included) install the unit file and do not start it. Run the program yourself in a loop
inside `tmux`, and restart that loop after every root start (step 30). Health checks that look for
systemd will report the service as failed while it is running fine; read the program's own log.

### P32 — Two home apps: Android asks, and only a person can answer · 2026-12-07 23:29

Installing a second home app (step 29) does not make it the default. Android shows its chooser
(One UI Home or the new app) the next time someone presses Home, and choosing **Always** needs a
finger on the phone. Until then the phone keeps its old home, and the new one is an icon in the app
drawer.

### P33 — Do not arm a boot script you have never run, with nobody at the phone · 2026-12-07 23:24

A Magisk boot script (`/data/adb/service.d/`) runs at every root-mode start. On this phone every
start already waits for a person on PRESS POWER KEY TO CONTINUE (P21). If a new boot script goes
wrong, the phone may not come back where the computer can reach it, and nobody is there to recover
it. We wrote the script and left it out of `service.d` until a time when someone can watch the first
start.

### P34 — Building an APK without Gradle: use recent build-tools · 2026-12-07 23:26

`d8` from Android SDK build-tools **34.0.0** crashed on our classes ("Compilation failed with an
internal error", `NullPointerException` inside R8 8.2.2) when they were compiled by a recent `javac`.
The same build with build-tools **36.1.0** worked at once and gave a 21 KB APK. If `d8` fails with an
internal error, try a newer build-tools before changing your code.

### P35 — The agent's account could read the private keys · 2026-12-08 23:15

A git clone with two private SSH keys was set up in the same Linux account that the Muse agent's
commands run as. File permissions (`-rw------- muse:muse`) protected the keys from other accounts
but not from the agent: one command could have read them. Also, both were account-wide GitHub keys,
not keys for a single repository. "The keys never leave the phone" was true only because everyone
agreed to it. Keep credentials in an account the agent does not run as, and prefer keys limited to
one repository (GitHub "deploy keys"). Fixed for one of the two keys on 2026-12-09 00:52 by moving it
and its clone to a separate account (step 32). The account-wide scope of both keys is still open.

---

## 7. Lessons learned

1. **Every check before an irreversible press held.** The "Device unlock mode" line on the Warning
   screen, the greyed OEM unlocking row, matching sizes and MD5s, the clean flash log: each one was
   read before moving on, and none of the irreversible steps had to be redone.
2. **When the computer sees nothing, look at the phone.** The longest delay of the night (two hours)
   was a screen waiting for one press of Power (P21). Our team's guess about that screen was wrong
   (P17). A photo of the screen settled it.
3. **Trust the guide and changelog of your exact Magisk version over older tutorials.** Two of our
   expectations came from older material and were wrong: the menu labels (P14) and the root prompt,
   which Magisk 31.1 removed (P23).
4. **The failures were small and fixable without starting over.** A missing storage permission (P9)
   and a boot loop that needed a factory reset by hand (P22). Neither needed a new flash. Both were
   found by reading the phone's own log or screen, not by guessing.
5. **Root on this phone has conditions.** Every start stops on PRESS POWER KEY TO CONTINUE, and root
   exists only after a start through the recovery partition. Anything built on top must work
   without root and must expect a person, or a computer running `adb reboot recovery`, after a power
   cut.
6. **Keep what you will need again.** The backup with its checksums, the original firmware (including
   HOME_CSC for future updates, P20), the patched file, samloader and the Magisk APK, in folders
   that last (P15).

## 8. Living with the rooted phone

Where our phone stands at the end: Android 11 (`A205WVLSCCWD1`, security patch 2023-05-01),
bootloader unlocked, Knox tripped, Magisk 31.1 in the recovery partition, root granted to **Shell**
only.

**How the phone starts, from power-off:**

| what you do | what you get |
|---|---|
| **Power** only | the warning screen → **Power once, short** → Android **without** root (P5, P21; not tested on our run) |
| From a computer with USB debugging: `adb reboot recovery` | the warning screen → **Power once, short** → press nothing → Android **with** root (step 23) |
| Hold **Volume Up + Power**, at the logo with the vibration **let go of every button** | Android **with** root (Magisk's guide; not done on our run) |
| Hold **Volume Up + Power**, at the logo with the vibration let go of **Power only**, keep holding **Volume Up** | the real **Android Recovery** menu (step 20) |
| Hold **Volume Up + Volume Down** with the cable plugged in | the Warning screen, then download mode (step 8) |

**Check whether you have root right now:** `adb shell su -c id` answers `uid=0(root)`, or the
Magisk app's home shows the installed version.

**Things to keep doing:**

1. **Grant root per app** in Magisk → Superuser → Grant Superuser. No prompt will ask (P23).
2. **Keep the list of trusted computers short** while Shell has root (P24).
3. **Android updates:** no more over-the-air updates. Download the new firmware, patch its AP in
   Magisk, flash it with **HOME_CSC** (P20). Never flash a stock `boot`, `recovery` or `vbmeta`
   alone.
4. **Keep your files:** the backup with its checksums, the original firmware, the patched file,
   samloader and the Magisk APK, in a folder that lasts (P15).
5. **After a power cut** the phone waits on PRESS POWER KEY TO CONTINUE until someone presses
   Power, and comes back without root unless it is started through the recovery partition. A phone
   meant to run on its own needs a plan for this, for example staying plugged in and on, with a
   computer ready to run `adb reboot recovery`.

## Sources

- Magisk official installation guide, sections "Samsung Devices", "Patching Images" and "Magisk in
  Recovery": `github.com/topjohnwu/Magisk/blob/master/docs/install.md` (read 2026-12-07).
- samloader-rs README and `--help` output: `github.com/topjohnwu/samloader-rs` (version 2.2.0).
- Our own run on 2026-12-07: the commands run, their output, the flash log, and the owner's
  photographs of each phone screen, transcribed word for word.

## How this guide was kept

Written by an observer lane while a separate lane drove the phone. The observer read the driving
session's log and files and never touched the phone. Each time the driving session moved, the status
line, the step that advanced and any new pitfall were updated and committed. The guide was finished
when root was confirmed at 22:27. P25, P26 and section 8 were added at 23:05 from the closing
note of the team that drove the phone.
