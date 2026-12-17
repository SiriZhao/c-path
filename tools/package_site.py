"""Pack an already tested Vite build. No git operations or publication."""
from hashlib import sha256
from pathlib import Path
import json
import re
import zipfile

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
version = json.loads((root / "package.json").read_text(encoding="utf8"))["version"]
out = root / ".qa-artifact"
out.mkdir(exist_ok=True)
name = f"c-path-v{version}-pages"
site = out / (name + ".zip")
files = {f.relative_to(dist).as_posix(): f for f in sorted(dist.rglob("*")) if f.is_file()}
for path in ("index.html", "icon.svg", "notebook.svg", "THIRD_PARTY.txt", "sandrun/cc.wasm",
             "sandrun/runtime.wasm", "sandrun/XCC-LICENSE"):
    if path not in files:
        raise SystemExit(f"Missing {path}. Run npm run build first.")
html = files["index.html"].read_text(encoding="utf8")
for url in re.findall(r'(?:src|href)="([^"]+)"', html):
    if not url.startswith("/c-path/") or url.removeprefix("/c-path/") not in files:
        raise SystemExit(f"Invalid Pages URL: {url}")
entries = {}
with zipfile.ZipFile(site, "w") as archive:
    for path, file in files.items():
        if (not file.resolve().is_relative_to(dist.resolve()) or path.startswith(".")
                or path.endswith((".map", ".ts", ".json", ".c"))):
            raise SystemExit(f"Unexpected build input: {path}")
        data = file.read_bytes()
        entries[path] = sha256(data).hexdigest()
        header = zipfile.ZipInfo(path, (1980, 1, 1, 0, 0, 0))
        header.create_system = 3
        header.external_attr = 0o100644 << 16
        archive.writestr(header, data, compress_type=zipfile.ZIP_DEFLATED, compresslevel=9)

with zipfile.ZipFile(site) as archive:
    if archive.testzip() or {p: sha256(archive.read(p)).hexdigest() for p in archive.namelist()} != entries:
        raise SystemExit("Archive validation failed")
manifest = dict(version=version, name=site.name, bytes=site.stat().st_size,
                sha256=sha256(site.read_bytes()).hexdigest(), files=entries)
(out / (name + ".json")).write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf8")
print(f"Verified {len(entries)} files. {site.name}  {manifest['bytes']} bytes  SHA256 {manifest['sha256']}")
