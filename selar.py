"""Gives each file the address of its own content (?v=hash), from the inside out: a file that changed is never read from an old cache.
Called by build.py; the library in vendor/ keeps its plain address, because it does not change."""
import hashlib
import os
import re

HASH = {}


def digest(*paths):
    h = hashlib.sha256()
    for p in paths:
        with open(p, "rb") as file:
            h.update(file.read())
    return h.hexdigest()[:8]


def seal(path, trail=()):
    """Seals what the file asks for, then the file itself."""
    path = os.path.normpath(path)
    if path in HASH:
        return HASH[path]
    assert path not in trail, f"{path} asks for itself: {trail}"
    with open(path, encoding="utf-8") as file:
        old = file.read()

    def one(m):
        target = os.path.normpath(m[2].lstrip("/") if m[2].startswith("/") else os.path.join(os.path.dirname(path), m[2]))
        if target.startswith("vendor") :
            return f"{m[1]}{m[2]}{m[4]}"
        return f"{m[1]}{m[2]}?v={seal(target, (*trail, path))}{m[4]}" if os.path.exists(target) else m[0]
    new = re.sub(r"""(["'])([\w./-]+\.(?:js|css))(\?v=\w+)?(["'])""", one, old)
    pictures = sorted(os.path.join("telas", f) for f in os.listdir("telas"))
    new = re.sub(r"(\$\{name\}\.webp)(\?v=\w+)?", lambda m: f"{m[1]}?v={digest(*pictures)}", new)
    if new != old:
        with open(path, "w", encoding="utf-8") as file:
            file.write(new)
    HASH[path] = digest(path)
    return HASH[path]


def pages():
    for page in ("page.html", "apoio/index.html", "links/index.html"):
        seal(page)
