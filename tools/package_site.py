"""Pack an already tested Vite build. No git operations or publication."""
from hashlib import sha256
from pathlib import Path
import gzip
import json
import re
import zipfile

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
version = json.loads((root / "package.json").read_text(encoding="utf8"))["version"]
out = root / ".qa-artifact"
out.mkdir(exist_ok=True)
name = f"code-trail-v{version}-pages"
site = out / (name + ".zip")
# Path ordering on Windows folds case. Sort the actual ZIP member names.
files = dict(sorted((f.relative_to(dist).as_posix(), f) for f in dist.rglob("*") if f.is_file()))
for path in ("index.html", "icon.svg", "notebook.svg", "summit.svg", "preview.png", "THIRD_PARTY.txt", "sandrun/cc.wasm",
             "sandrun/runtime.wasm", "sandrun/XCC-LICENSE"):
    if path not in files:
        raise SystemExit(f"Missing {path}. Run npm run build first.")
html = files["index.html"].read_text(encoding="utf8")
for url in re.findall(r'(?:src|href)="([^"]+)"', html):
    if not url.startswith("/code-trail/") or url.removeprefix("/code-trail/") not in files:
        raise SystemExit(f"Invalid Pages URL: {url}")
for engine in ("clang.wasm", "wasm-ld.wasm", "clang-fs.pack", "python-3.11.3.wasm",
             "python-3.11.3.pack", "ruby-3.2.0.wasm", "ruby-3.2.0.pack",
             "wasmedge_quickjs.wasm", "sqlite.wasm", "php-cgi-8.2.0.wasm"):
    path = f"engines/0.10.3-v2/{engine}.data"
    if path not in files:
        raise SystemExit(f"Missing engine {path}")
    packed = files[path].read_bytes()
    if packed[:10] != bytes.fromhex("1f8b08000000000000ff") or not gzip.decompress(packed):
        raise SystemExit(f"Invalid engine or platform-specific gzip header in {path}. Rebuild the site.")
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
    if (archive.namelist() != sorted(entries) or archive.testzip()
            or {p: sha256(archive.read(p)).hexdigest() for p in archive.namelist()} != entries):
        raise SystemExit("Archive validation failed")
manifest = dict(version=version, name=site.name, bytes=site.stat().st_size,
                sha256=sha256(site.read_bytes()).hexdigest(), files=entries)
digest = site.with_suffix(".json")
digest.write_bytes((json.dumps(manifest, indent=2) + "\n").encode("utf8"))
if json.loads(digest.read_text(encoding="utf8")) != manifest:
    raise SystemExit("Manifest read-back failed")
print(f"Verified {len(entries)} files. {site.name}  {manifest['bytes']} bytes  SHA256 {manifest['sha256']}")
