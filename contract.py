# { "Depends": "py-genlayer:1jb45aa8ynh2a9c9xn3b7qqh8sm5q93hwfp7jqmwsfhh8jpz09h6" }
from genlayer import *
import json


def require(ok, reason):
    if not ok:
        raise gl.UserError(reason)


def source(url):
    response = gl.nondet.web.get(url)
    require(response.status == 200, "source unavailable")
    return json.loads(response.body.decode("utf-8"))


BASE = "https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/"
ENGINES = ["chrome", "firefox", "safari"]
FEATURES = ["gap.flex_context", "aspect-ratio", "container-type", "text-wrap", "accent-color"]


def threshold(entry):
    # Restrict evidence to unconditional, exact desktop releases.
    entries = entry if isinstance(entry, list) else [entry]
    candidates = []
    for row in entries:
        if not isinstance(row, dict) or any(row.get(k) for k in
                ["flags", "prefix", "alternative_name", "partial_implementation", "version_removed"]):
            continue
        v = row.get("version_added")
        if isinstance(v, str):
            parts = v.split(".")
            if len(parts) <= 2 and all(p.isascii() and p.isdigit() for p in parts):
                candidates.append([int(parts[0]), int(parts[1]) if len(parts)>1 else 0])
    return min(candidates) if candidates else None


def evidence(features):
    result = {}
    for feature in features:
        name, _, context = feature.partition(".")
        doc = source(BASE + name + ".json")["css"]["properties"][name]
        support = (doc[context] if context else doc)["__compat"]["support"]
        result[feature] = [threshold(support[k]) for k in ENGINES]
    return json.dumps(result, sort_keys=True)


def audit(matrix, floors):
    require(type(floors) is list and len(floors) == 3 and
            all(type(n) is int and 1 <= n <= 999 for n in floors), "invalid floors")
    gaps = {}
    for name, row in matrix.items():
        for engine, v, minimum in zip(ENGINES, row, floors):
            if v is None or v > [minimum, 0]:
                gaps.setdefault(name, []).append(engine)
    return dict(matrix=matrix, floors=floors, fallback=gaps, ready=not gaps)


class CssFloor(gl.Contract):
    reviews: TreeMap[str, str]

    def __init__(self):
        pass

    @gl.public.write
    def review(self, selection: str, targets: str) -> None:
        require(len(selection) <= 96 and len(targets) <= 24, "oversized")
        names = sorted(selection.split(","))
        require(1 <= len(names) <= 3 and len(set(names)) == len(names)
                and all(n in FEATURES for n in names), "invalid manifest")
        floors = json.loads(targets)
        audit({}, floors)

        def fetch():
            return evidence(names)

        report = audit(json.loads(gl.eq_principle.strict_eq(fetch)), floors)
        owner = gl.message.sender_address.as_hex.lower()
        key = owner + "/" + ",".join(names)
        old = json.loads(self.reviews.get(key, '{}'))
        report["previous"] = old.get("fallback")
        report["revision"] = old.get("revision", 0) + 1
        self.reviews[key] = json.dumps(report, sort_keys=True)

    @gl.public.view
    def latest(self, owner: str, selection: str) -> str:
        return self.reviews.get(owner.lower()+"/"+",".join(sorted(selection.split(","))), '{}')
