# Versions and updates

[Français](GUIDE-FR.md) | **English**

Mac release `mac-v0.7.16` provides Mac0.7.16/build26; `server-v0.7.14` publishes server0.7.14 and `web-v0.7.21` publishes web0.7.21 separately. Themes0.7.1 remain in `v0.7.3`. Publication performs no direct installation on an existing server.

## Four components

| Component | Source version | Release tag | Installation |
| --- | --- | --- | --- |
| Apple Silicon Mac | `versions.json.mac` | `mac-vX.Y.Z` | Manual DMG; launch check and click “Install now” |
| Linux server | `versions.json.server` | `server-vX.Y.Z` | Local administrator installer, non-root service |
| Web/PWA client | `versions.json.web` | `web-vX.Y.Z` | Static server files, without replacing its binary |
| Themes | `versions.json.themes` | `themes-vX.Y.Z` | Data/image pack, without rebuilding the application |

The sole API remains `/api/2026-10-14`; `/api/v1` is retired since server0.7.1.
Product versions are
not API versions. Packs also declare format and renderer versions. See the
[theme calendar](../../themes/README.en.md).

## Settings

**Versions and updates**, in General, shows actual installed client, server,
theme and API versions. The Mac also shows the web version installed on the
server. An older server remains usable: only unsupported update controls are disabled.

- Manual: no scheduled check; use Check now.
- Automatic checks: check at the selected time, without installing.
- Automatic installation: check then install a compatible signed release.
  This choice is unavailable for the Mac.

Server/web/themes default to automatic at **02:00 server local time**. The
timezone is Linux's, not the browser's. One scheduled attempt per local date
prevents duplicates during daylight-saving changes. Mac checks run while the
application is open; an explicit install installs and restarts without a second
dialog. No hidden Mac task runs while the application is closed.

The catalogue remains usable during checks/downloads. Playback and active jobs
defer installation; no LAN button can forcibly interrupt them. Reload the page
after a web update to use the new interface; an already-open tab retains its
previous-version resources. Theme changes are detected in the background.

## Installation and trust

An initial 0.7 installation is required to enable the mechanism: the 0.6 client
cannot silently add a new trust key to itself. Artifacts include a signed
manifest, signature and provenance. Verify before execution; never use
`curl | sudo sh`.

Inspectable scripts: [install-server.sh](../../scripts/install-server.sh),
[install-web.sh](../../scripts/install-web.sh),
[install-themes.sh](../../scripts/install-themes.sh). The first refuses to
overwrite an existing installation and requires explicit library location,
listen address and TLS name. It neither mounts nor modifies the NAS. The other
two require the configured helper and replace only their own component.
[ENGINE.md](ENGINE.md) describes units, privilege boundaries and testing limitations.

Mac packages remain ad-hoc signed and unnotarized: update signatures authenticate
bytes but are not Apple notarization. The release public key is
[release.pub](../../updates/release.pub), identity `18FD790B48C202F8`. The private
key is never distributed or stored in Git.

### Download and verify

Use the complete distribution archives: mac-v0.7.16 for Mac, server-v0.7.14 for the server, web-v0.7.21 for web, with themes0.7.1 in v0.7.3, not GitHub's automatically
generated source ZIP. Download the matching `.minisig` alongside each archive.
Verify with an independently installed Minisign and the pinned public key below;
do not establish trust merely from a key inside the downloaded archive.

```sh
minisign -Vm Chill-Center-server-0.7.14-linux-aarch64.tar.gz \
  -P 'RWT4AsJIC3n9GIPorIeouS7Ycc5ROkeCsMXypDtOGnikR2Jvm6cuxeQA'
tar -xzf Chill-Center-server-0.7.14-linux-aarch64.tar.gz
```

The same verification applies to the Mac DMG, web install ZIP and themes install
ZIP using their respective filenames. The Mac distribution is Apple Silicon
only and the 0.7.16 DMG **requires macOS 15 Sequoia or newer**. Dependencies use
pinned Sequoia inputs, and all 51 Mach-O minima were verified. Physical macOS
15/26 execution has not yet been tested; static checks do not replace it.
Historical: the 0.7.2 DMG required macOS 27+, despite its Rust 13.0 floor.
Never just lower Info.plist to bypass a dependency minimum. The release also
provides corresponding player sources and rebuild recipes, including FFmpeg
under GPL-3.0-or-later, with their signatures and licenses.
The [full prerequisites](../../README.en.md#installation-prerequisites) distinguish
using the package from building it; Homebrew is not needed at runtime. Open the DMG,
quit the old app, then drag **Chill Center** onto the **Applications** shortcut.
Eject the disk and open the app from Applications. Keep the previous bundle for
local rollback. This first install is manual, not an update from v0.6. The signed
`.app.tar.gz` remains the internal updater payload; a DMG does not change trust
keys, consent or update protocols.

The server archive contains both ARM64 binaries, signed manifest/public key,
`scripts/` and `deploy/updates/`. Keep that layout. A fresh Linux installation
requires a 64-bit ARM64 OS using glibc, systemd, Python 3.10+, Minisign, curl,
Bash, tar and standard Linux tools. The 0.7.14 binaries have a glibc 2.28 minimum
according to their provenance; this alone does not guarantee OS/systemd-unit
compatibility. Debian 13 is the verified real configuration; ARM32 OSes and musl
are not covered by this package. Allow administrator rights, a synchronized
clock, local storage for data/backups/slots and an already-mounted readable
library; the helper does not mount storage. Neither FFmpeg/libmpv nor a separate
SQLite server is required. Inspect the script, then
run it from the extracted root with your own absolute paths and LAN settings:

```sh
sudo ./scripts/install-server.sh \
  --server "$PWD/chill-server" --updater "$PWD/chill-update" \
  --release-pub "$PWD/release.pub" --manifest "$PWD/server-manifest.json" \
  --manifest-signature "$PWD/server-manifest.json.minisig" \
  --version 0.7.14 --library /absolute/read-only-library \
  --listen LAN_ADDRESS:8443 --tls-name LAN_DNS_OR_IP
```

Replace the placeholders; no household address is built in. **Do not run this
bootstrap against an existing installation.** Migration of a legacy server
requires an administrator-controlled backup and separately planned installation.

After a verified 0.7 server/helper installation, verify and extract the web or
themes install ZIP and run its inspectable `scripts/install-web.sh` or
`scripts/install-themes.sh` with sudo. These wrappers fetch the corresponding
signed component stream and refuse active work; they do not replace the server
binary or its configuration. A bundled payload ZIP can also be retained for
audit; the wrapper does not take arbitrary local paths or release URLs.

## Maintainer publication

Before publication: independent review, tests, clean committed source, verified
packages and licenses. Increment the component in `versions.json` and reserve
its strictly increasing sequence in [sequences.json](../../updates/sequences.json).
[component-release.mjs](../../scripts/component-release.mjs) verifies published
signed receipts from the fixed repository and refuses equal/lower sequences,
version collisions and network failures. A corrected system clock therefore
cannot decrease the sequence. It signs locally and does not publish anything.
Never modify a stable release in place; publish a new version.

To upload a signed Mac release, run
[publish-macos-release.py](../../scripts/publish-macos-release.py) with the asset
directory and release notes. The script resumes the draft and verifies existing
assets by size and SHA-256. The timeout is set individually for each file based
on its size.

Accepted sequences remain recorded after installation failure. A faulty package
requires a new corrective release or verified local administrator recovery,
not disabled signatures. Preserve old packages and private backups. Back up the
signing key offline: losing it prevents signing new updates with that identity.

References: [contract](CONTRACT.md), [ADR0029](../architecture/decisions/ADR-0029-component-releases-updates.md),
[third-party API](../api/INTEGRATION-EN.md).


## Offline downloads

Mac 0.7.16 and web 0.7.21 can keep managed copies inside Chill Center.
This web mode requires trusted HTTPS. On the local HTTP address, server 0.7.13 or later
and web 0.7.21 save files to the browser’s downloads. Season and series pages
list the individual files.
[Release notes](../releases/REL-WEB-0.7.21.md).

## Home, collections and playback

Home replaces Entire library with Continue watching, Recently added and For you:
up to20 entries per horizontal shelf, with one card per show. Continue watching
requires a started, unfinished season. Local recommendations use recent dated
watched entities; historical views receive no invented dates. Empty shelves are
hidden; search and categories remain available.

Saga/playlist artwork can use a member, an explicit TMDB search or an import.
Selection requires confirmation and never changes member metadata. Management
and named deletion confirmation are visible and keep video files. Playback hides
the pointer with its controls and restores it on movement, pause or closure.

Update results stay live while a policy field is focused; obsolete server cards
are removed. The helper publishes its availability snapshot0640 despite UMask0077.
The signed server package includes the new helper; the current mechanism does
not replace an older helper itself. Existing installations require verified
administrator replacement; the first-install-only wrapper must not be reused.
Publication performs no direct Pi/NAS installation or settings change.

## Mac0.7.8 / server-web0.7.7

Continue watching: file-based percentages, trials below5 % excluded, watched/total season episodes, film/season checkbox with fade and slide after saving. No history or NAS file is deleted.


Installation on the Mac and Pi verified on9November2026: Mac0.7.8/build18, server/web0.7.7, positions and ratings preserved. See [REL-0.7.8](../releases/REL-0.7.8.md).


## Web client0.7.8 — 20November2026

Published and installed through the Pi normal signed updater. A revoked screen wake lock is recovered during playback with bounded retries. Pause/stop/hidden pages release it. A recognized secure context and browser support are required; power policies remain authoritative. Reload an existing tab or reopen the PWA after updating. [Notes](../releases/REL-WEB-0.7.8.md).


## Web client0.7.9 — native playback and PWA

Published and installed on the Pi on20November2026. Fixed MP4/MKV resume and keyframe eviction; short startup prime with background buffering. PWA install action, icons and device guidance; trusted HTTPS required. Chrome and Vivaldi macOS verified; physical iPhone/Pixel retesting remains pending. [PWA guide](PWA-EN.md) · [Notes](../releases/REL-WEB-0.7.9.md).

## Web client0.7.10 — native subtitles

Published and installed on the Pi on20November2026. Native MKV text and lease-bound external SRT/VTT/ASS/SSA captions, language/Off and safe seeks. Install button removed; no HTTPS/DNS/OS-trust changes. Reload the client. [Notes](../releases/REL-WEB-0.7.10.md).

## Server 0.7.8 / web 0.7.11

Server 0.7.8/sequence9 and web 0.7.11/sequence12 published and installed on the Pi on 20 November 2026. Fresh watched/completed playback starts from zero; partial resumes and ongoing transfers are preserved. Single untagged captions selected when preferred, Off respected. Existing Mac0.7.8 is compatible without a new Mac package. Reload web tabs. Identity, history, ratings and NAS are preserved.

[Serveur / Server](../releases/REL-SERVER-0.7.8.md) · [Web](../releases/REL-WEB-0.7.11.md).

## Web 0.7.12

Web 0.7.12 displays the Chill Center browser tab icon and was installed on the Pi on 21 November 2026. Reload the page. [Notes](../releases/REL-WEB-0.7.12.md).
