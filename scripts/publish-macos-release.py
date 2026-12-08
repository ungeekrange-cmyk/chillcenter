#!/usr/bin/env python3
"""Resume and verify an immutable macOS component release on GitHub."""

import argparse
import hashlib
import json
import re
import subprocess
import time
from pathlib import Path

REPO = "ungeekrange-cmyk/chillcenter"
RELEASES = f"repos/{REPO}/releases"
KEY = Path(__file__).resolve().parents[1] / "updates/release.pub"
COMMAND_FAILURE = (subprocess.CalledProcessError, subprocess.TimeoutExpired)


def gh(*arguments, timeout=60, body=None):
    return subprocess.check_output(
        ["gh", *arguments], input=body, text=True, timeout=timeout,
    )


def api(path):
    for attempt in range(3):
        try:
            return json.loads(gh("api", "-H", "Cache-Control: no-cache", path))
        except COMMAND_FAILURE:
            if attempt == 2:
                raise
            time.sleep(2 ** attempt)


def fingerprint(path):
    digest = hashlib.sha256()
    with path.open("rb") as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            digest.update(chunk)
    return path.stat().st_size, "sha256:" + digest.hexdigest()


def read_bundle(folder):
    manifest_path = folder / "mac-manifest.json"
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    version = manifest["version"]
    tag = f"mac-v{version}"
    source = manifest["source_commit"]
    if (manifest["component"] != "mac" or not re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", version)
            or manifest["release_tag"] != tag or not re.fullmatch(r"[a-f0-9]{40}", source)):
        raise ValueError("Invalid signed macOS release identity")

    archive = f"Chill-Center-{version}-macos-arm64.app.tar.gz"
    signed = [archive, f"Chill-Center-{version}-macos-arm64.dmg",
              f"Chill-Center-{version}-corresponding-sources.tar.gz", manifest_path.name]
    names = {*signed, *(name + ".minisig" for name in signed), "release.pub", "SOURCE-ACCESS.md"}
    if {entry.name for entry in folder.iterdir()} != names:
        raise ValueError("Unexpected or missing macOS release files")
    if any((folder / name).is_symlink() or not (folder / name).is_file() for name in names):
        raise ValueError("Assets must be regular files")
    if (folder / "release.pub").read_bytes() != KEY.read_bytes():
        raise ValueError("Release key differs from the pinned key")
    for name in signed:
        subprocess.run(["minisign", "-Vm", str(folder / name), "-p", str(KEY), "-q"], check=True)

    assets = manifest["assets"]
    expected = {name: fingerprint(folder / name) for name in names}
    url = f"https://github.com/{REPO}/releases/download/{tag}/{archive}"
    if len(assets) != 1 or (assets[0]["target"], assets[0]["url"],
                            assets[0]["byte_length"], "sha256:" + assets[0]["sha256"]) != (
            "darwin-aarch64", url, *expected[archive]):
        raise ValueError("Signed manifest does not describe the macOS update archive")
    return tag, version, source, expected


def inventory(release_id, expected):
    uploaded, incomplete, seen = set(), {}, set()
    for asset in api(f"{RELEASES}/{release_id}/assets?per_page=100"):
        name = asset["name"]
        if name not in expected or name in seen:
            raise ValueError(f"Unexpected or duplicate remote asset: {name}")
        seen.add(name)
        if asset["state"] == "starter" and asset["size"] == 0:
            incomplete[name] = asset["id"]
            continue
        if asset["state"] != "uploaded" or (asset["size"], asset.get("digest")) != expected[name]:
            raise ValueError(f"Remote asset does not match local bytes: {name}")
        uploaded.add(name)
    return uploaded, incomplete


def clear_empty_upload(release_id, asset_id, name):
    # GitHub can leave an empty starter after an upstream failure.
    if not api(f"{RELEASES}/{release_id}")["draft"]:
        raise RuntimeError("The release is already public")
    path = f"{RELEASES}/assets/{asset_id}"
    asset = api(path)
    if (asset["name"], asset["state"], asset["size"]) != (name, "starter", 0):
        raise RuntimeError(f"The remote asset changed before retry: {name}")
    gh("api", path, "--method", "DELETE")


def upload_asset(folder, name, tag, release_id, expected):
    # Budget one operation per file, with room for slow links.
    budget = 120 + (expected[name][0] + 131071) // 131072
    for attempt in range(3):
        uploaded, incomplete = inventory(release_id, expected)
        if name in uploaded:
            return
        if name in incomplete:
            clear_empty_upload(release_id, incomplete[name], name)
        try:
            gh("release", "upload", tag, "--repo", REPO, str(folder / name), timeout=budget)
        except COMMAND_FAILURE:
            print(f"{name}: upload interrupted; verifying GitHub before retrying.", flush=True)
        for delay in (1, 2, 4):
            time.sleep(delay)
            uploaded, _ = inventory(release_id, expected)
            if name in uploaded:
                print(f"{name}: verified.", flush=True)
                return
        if attempt == 2:
            raise RuntimeError(f"GitHub has not confirmed the upload of {name}")


def publish(folder, notes):
    tag, version, source, expected = read_bundle(folder)
    head = api(f"repos/{REPO}/git/ref/heads/main")["object"]["sha"]
    release = next((entry for entry in api(f"{RELEASES}?per_page=100")
                    if entry["tag_name"] == tag), None)
    if release is None and head != source:
        raise ValueError("The signed source is not the current main commit")
    if release is None:
        payload = {"tag_name": tag, "target_commitish": source, "name": f"Chill Center macOS {version}",
                   "body": notes, "draft": True, "prerelease": False, "make_latest": "false"}
        try:
            release = json.loads(gh("api", RELEASES, "--method", "POST", "--input", "-",
                                    body=json.dumps(payload)))
        except COMMAND_FAILURE:
            release = next((entry for entry in api(f"{RELEASES}?per_page=100")
                            if entry["tag_name"] == tag), None)
            if release is None:
                raise
    if release["target_commitish"] != source or release["prerelease"]:
        raise ValueError("The existing release has a different identity")

    release_id = release["id"]
    uploaded, _ = inventory(release_id, expected)
    if release["draft"]:
        for name in sorted(set(expected) - uploaded):
            upload_asset(folder, name, tag, release_id, expected)
        if inventory(release_id, expected)[0] != set(expected):
            raise RuntimeError("The draft inventory is incomplete")
        try:
            gh("release", "edit", tag, "--repo", REPO, "--draft=false", "--latest=false")
        except COMMAND_FAILURE:
            # A lost response can follow a successful publication.
            if api(f"{RELEASES}/{release_id}")["draft"]:
                raise

    public = api(f"{RELEASES}/tags/{tag}")
    ref = api(f"repos/{REPO}/git/ref/tags/{tag}")["object"]
    if ref["type"] == "tag":
        ref = api(f"repos/{REPO}/git/tags/{ref['sha']}")["object"]
    if (public["draft"] or public["prerelease"] or ref["sha"] != source
            or inventory(release_id, expected)[0] != set(expected)):
        raise RuntimeError("The public release could not be verified")
    print(f"{tag}: {len(expected)} assets verified — {public['html_url']}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("assets", type=Path)
    parser.add_argument("notes", type=Path)
    args = parser.parse_args()
    try:
        publish(args.assets.resolve(), args.notes.read_text(encoding="utf-8"))
    except (OSError, ValueError, RuntimeError, *COMMAND_FAILURE) as error:
        parser.exit(1, f"macOS publication incomplete: {error}\n")


if __name__ == "__main__":
    main()
