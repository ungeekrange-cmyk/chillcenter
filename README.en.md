# Chill Center

[Français](README.md) | **English**

Your video library, on your own network: a lightweight
Linux server and a macOS Apple Silicon client, written primarily in Rust,
plus a responsive web client.

**Published versions · Mac 0.7.19 · server 0.7.16 · web 0.7.24 · themes 0.7.1.**
The mobile web navigation groups Home, Movies, TV shows and available downloads. The icons follow the active palette.
Watch together tonight, library review, automatic next-episode downloads and intro/recap markers are available on the web and Mac.
Settings opens to Library with the scan and bulk tools for missing videos.
When enrichment is enabled, the first TMDB result is applied after a scan.
Your subtitle choice for a series is restored after reopening the app or tab.
Open a saga or playlist to manage it. The video picker sorts titles from A to Z.
Download a movie, episode, season or series before leaving. Play local copies
with subtitles while the server is unavailable. Over trusted HTTPS, Chill Center manages web copies and removes them after
watching by default. On the local HTTP address, files are
saved to browser downloads. [Release notes](docs/releases/REL-0.7.19.md).

### Currently published packages

**[Download the Apple Silicon Mac app v0.7.19 — DMG](https://github.com/ungeekrange-cmyk/chillcenter/releases/download/mac-v0.7.19/Chill-Center-0.7.19-macos-arm64.dmg)** · [FR/EN notes and packages](https://github.com/ungeekrange-cmyk/chillcenter/releases/tag/mac-v0.7.19)

[Mac corresponding sources and rebuild recipes](https://github.com/ungeekrange-cmyk/chillcenter/releases/download/mac-v0.7.19/Chill-Center-0.7.19-corresponding-sources.tar.gz): player libraries include FFmpeg under **GPL-3.0-or-later**. Licenses, signatures and instructions accompany the release.

Mac, server, web and themes are independently versioned in
[versions.json](versions.json). Installed versions and update policies appear
under **Settings → Server**. Mac always requires “Install now”; server/web/themes
can update at 02:00 local time, outside playback and active jobs.
[Theme packs](themes/README.en.md) document their calendar and precedence.

| Component and published version | Package and instructions |
| --- | --- |
| Apple Silicon Mac 0.7.19, build 29 | [DMG installer](https://github.com/ungeekrange-cmyk/chillcenter/releases/download/mac-v0.7.19/Chill-Center-0.7.19-macos-arm64.dmg), macOS 15+ |
| ARM64 Linux server 0.7.16 | [Archive with installers](https://github.com/ungeekrange-cmyk/chillcenter/releases/download/server-v0.7.16/Chill-Center-server-0.7.16-linux-aarch64.tar.gz), 64-bit systemd host |
| Web client 0.7.24 | [Package with installer](https://github.com/ungeekrange-cmyk/chillcenter/releases/download/web-v0.7.24/Chill-Center-web-0.7.24-install.zip), HTTP downloads with server 0.7.13 or later |
| Independent themes 0.7.1 | [Pack with installer](https://github.com/ungeekrange-cmyk/chillcenter/releases/download/v0.7.3/Chill-Center-themes-0.7.1-install.zip), requires renderer 2 |

Read the [verification/installation guide](docs/updates/GUIDE-EN.md) and
[release notes and limits](docs/releases/REL-0.7.19.md). Signed manifests are
published in each component's release. Publication does not update an existing
server directly; its update policy may detect it. v0.6 and previous packages
remain available. Do not run the initial installer on an existing installation:
it deliberately refuses to overwrite it.

## Features

- Home: Continue watching, Recently added, For you; twenty cards per shelf, grouped shows and season resume.
- Collection artwork from members, TMDB or a file; confirmed deletion keeps video files.
- Films, series, seasons, sagas and playlists.
- Mac server discovery with Bonjour, with manual entry as a fallback.
- Profiles with synchronized resume positions, history, watched status and personal ratings.
- Continue watching on Home, including legacy resumes; percentages require a measured duration.
- Native libmpv/FFmpeg player: audio, subtitles, playback speed and next episode.
- TMDB metadata using your own key, manual corrections and artwork imports.
- Genre and year filters, light/dark themes and seasonal ambiences.
- Client-side catalogue and artwork cache, with background differential synchronization.
- English or French interface, automatic detection and a choice in Settings.

The server supplies media over HTTPS from configured storage. **No server-side
transcoding**: the client decodes video without mounting the NAS. Raspberry Pi 3
is a target; smooth playback depends on the network and files. Two or three
users are a goal, not a throughput guarantee for every bitrate.

## Installation prerequisites

### Mac client

- **Apple Silicon (ARM64)** Mac; no Intel package is published.
- The **0.7.19 DMG requires macOS 15 Sequoia or newer**, covering macOS
  15, 26 and 27, with pinned Sequoia dependencies checked before signing.
  The 51 Mach-O minima, signature and DMG mount were verified.
  Physical macOS 15/26 execution has not yet been tested.
- Historical: the 0.7.2 DMG required macOS 27.0 because of its dependencies,
  even though its Rust executable targeted macOS 13.0; this is not the 0.7.3 floor.
- Network access to the Chill Center server; no NAS mount, Homebrew, Rust,
  libmpv or FFmpeg installation is needed to use the DMG. Ad hoc signature,
  without Apple notarization: read the installation guide's limitations.

### Linux server

- Published package **0.7.16 targets Linux ARM64/AArch64, a 64-bit system with
  glibc 2.28 or newer for the binaries**. Raspberry Pi 3 B/B+ running 64-bit Linux
  is the target; a 32-bit ARM OS or Alpine/musl cannot use this package.
  The verified real configuration is Debian 13; another compatible distribution
  needs validation, not just the minimum glibc version.
- **systemd**, administrator rights for installation, **Python 3.10+**,
  **Minisign**, **curl**, Bash, tar and standard Linux tools (including `useradd`,
  `sha256sum` and `systemd-analyze`). The server then runs unprivileged.
- Local library or NAS **already mounted and readable** by the service account.
  Linux handles mounting and its credentials, not Chill Center.
- Writable local storage for the SQLite database, artwork, certificates,
  backups and update/rollback slots. Allow the old version, new version and
  backup to coexist; requirements depend on the catalogue, so no universal
  minimum disk capacity is guaranteed.
- Synchronized clock, LAN access and access to the configured port (**8443/TCP**
  by default). Bonjour uses **5353/UDP multicast**; GitHub and TMDB require
  outbound HTTPS for their respective features. Do not open an inbound Internet
  port. Neither FFmpeg/libmpv nor a separate SQLite server is required.

Two or three concurrent 1080p streams are a target, not a guarantee: NAS/Wi-Fi
throughput and video bitrate remain decisive.
See the [installation guide](docs/updates/GUIDE-EN.md): never use the initial
installer to overwrite an existing installation.

## Security and privacy

Intended for a **trusted home LAN**. Profiles are not authenticated accounts.
Do not expose the server to the Internet. The Mac client asks you to accept
the self-generated certificate on first connection.

TMDB and optional Mac-client AI features use external services. Configure your
own keys; never add them to the repository or issues. AI features are not
offered in the web client.

## Development

Prerequisites: the Rust version in `rust-toolchain.toml`, platform build tools
and libmpv for development playback. Mac packaging uses Xcode tools, Python 3
and curl. It downloads official ARM64 Sequoia bottles pinned in the
[media lockfile](deploy/macos/media-sequoia.lock.json), verifies their hashes and
isolates them from installed Homebrew. Any library requiring newer than macOS
15.0 fails the build; no Mach-O minimum is forged. `CHILLCENTER_MEDIA_ROOT`
can reuse a verified input directory. This packaging change does not alter
previously published bundles.

```sh
cargo test --workspace --all-targets --locked
cargo run --locked -p chill-server -- --config /path/to/config.json
cargo run --locked -p chillcenter-desktop
```

Adapt configuration to your environment and keep it outside Git (for example,
the ignored `server.local.json`). No server address or NAS path is imposed.
The server defaults to loopback only, port `8443`; LAN listening must be
configured explicitly. Linux remains the product's server target.

Build a Mac application at a **new destination**, without overwriting a delivered bundle:

```sh
bash scripts/package-macos.sh /absolute/path/Chill-Center-test.app
python3 scripts/package-macos-dmg.py /absolute/path/Chill-Center-test.app /absolute/path/Chill-Center-test.dmg
```

Local bundles are ad hoc signed, not notarized. Licences for bundled libraries
must accompany them.

## Web client and PWA

```sh
node scripts/build-web.mjs
node --test ui/connected/*.test.js ui/connected/tests/*.test.js web/test/*.test.js
```

Generated files in `web/dist` are served by Chill Center on the same origin as
the API; they are not a standalone server. On iPhone, open the site in Safari,
then **Share → Add to Home Screen**; enable **Open as Web App** when offered.
On Android, use the browser’s installation action when PWA requirements are met.

The app still depends on the home server and browser capabilities. Safe areas
keep controls clear of notches and camera cutouts; Safari may still refuse
native fullscreen for canvas-rendered Xvid. Device tests remain separate from
Chromium tests. No native iOS/Android app or Face ID authentication is included.

## API and documentation

The sole HTTPS API is `/api/2026-10-14`. Compatible additions stay within that
version; since server0.7.1, the old `/api/v1` alias is retired (404).
Third-party clients must use the dated base.

- [OpenAPI contract](docs/api/openapi-2026-10-14.json)
- [Bilingual documentation](docs/README.en.md) and [API integration guide](docs/api/INTEGRATION-EN.md)
- [Contributing](CONTRIBUTING.en.md) and [security](SECURITY.en.md)
- [Preparing the public GitHub repository](docs/publication/GITHUB-REPOSITORY.en.md)
- [Preparing and verifying GitHub Pages](docs/publication/GITHUB-PAGES.en.md)

Architecture, decisions and working logs remain in `docs/`. They are **not**
automatically included in the public site. Making the repository and its
history public requires a separate audit.

## GitHub Pages (optional)

The main deliverable is the GitHub project repository and its README. A static
presentation site may later be hosted on GitHub Pages, without application
dependencies, tracking or access to the home server:

```sh
node --test scripts/test-public-site.mjs
node scripts/build-public-site.mjs
```

Open `dist/public/index.html` to preview it. The Pages workflow is manual:
commits and pull requests do not trigger deployment. Its presence is not
authorization to publish.

## Licence

Code is under the [MIT licence](LICENSE). Third-party libraries, media artwork
and external services retain their own licences and terms.
