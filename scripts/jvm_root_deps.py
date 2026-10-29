#!/usr/bin/env python3
"""Count dependencies between the JVM source roots of SonarGraph's Core-JVM module, from the source code.
Usage (from the repo root):  python3 scripts/jvm_root_deps.py [--split] [--lang java,scala,groovy]
                                                       [--no-dup] [--detail FROM TO] [--inherit]

Elements: one per module (default) or one per source directory (--split: src/main/java and src/main/scala
are separate elements, as SonarGraph lists them as separate source roots).
A dependency A -> B is counted when a file of A
  - imports a type or package member declared in B (wildcard imports count only if a type of B is used),
  - names a type of B by its fully qualified name in the code, or
  - uses by simple name a type declared in B in the same package (no import needed).
Kinds: import, wildcard, fqn, same-package, duplicate-fqn (the imported FQN is declared in both A and B,
so a tool that loads both roots into one module can resolve it to B; the build never does).
Output: edge table (files, references, kinds, first example), 2-cycles, levels (1 = bottom; a cycle is one
level), FQNs declared in more than one element.  --no-dup drops duplicate-fqn and same-package edges whose
name is declared in both elements.  --detail prints every reference of one edge.  --inherit lists
extends/implements of a type declared only in another element."""
import collections
import os
import re
import sys

REPO = os.path.abspath("bbb-source")
args = sys.argv[1:]
langs = set(args[args.index("--lang") + 1].split(",")) if "--lang" in args else {"java", "scala", "groovy"}
detail = (args[args.index("--detail") + 1], args[args.index("--detail") + 2]) if "--detail" in args else None

WEB = ["bigbluebutton-web/grails-app/controllers", "bigbluebutton-web/grails-app/services",
       "bigbluebutton-web/grails-app/init", "bigbluebutton-web/src/main/groovy"]
MODULES = ["bbb-common-web", "bbb-common-message", "akka-bbb-apps", "akka-bbb-fsesl", "bbb-fsesl-client",
           "bbb-recording-imex"]
if "--split" in args:
    ROOTS = {d: [d] for d in WEB}
    for m in MODULES:
        for sub in ("java", "scala"):
            d = f"{m}/src/main/{sub}"
            if os.path.isdir(os.path.join(REPO, d)):
                ROOTS[d] = [d]
else:
    ROOTS = {"bigbluebutton-web": WEB, **{m: [f"{m}/src/main"] for m in MODULES}}

PKG = re.compile(r"^\s*package\s+([\w.]+)\s*;?\s*$")
TYPE = re.compile(r"^(?:(?:public|private|protected|final|abstract|sealed|static|case|implicit|private\[\w+\])\s+)*"
                  r"(?:class|interface|enum|trait|object|@interface)\s+(\w+)")
IMP = re.compile(r"^\s*import\s+(?:static\s+)?(.+?)\s*;?\s*$")
HEADER = re.compile(r"^\s*(import|class|object|trait|abstract|case|final|sealed|public|@|interface|enum)\b")

files = []  # (element, path, ext, package, lines)
for elem, dirs in ROOTS.items():
    for d in dirs:
        for dp, _, fns in os.walk(os.path.join(REPO, d)):
            for fn in sorted(fns):
                ext = fn.rsplit(".", 1)[-1]
                if ext not in langs:
                    continue
                p = os.path.join(dp, fn)
                lines = open(p, encoding="utf-8", errors="replace").read().split("\n")
                parts = []
                for ln in lines:  # Scala allows chained package clauses
                    m = PKG.match(ln)
                    if m:
                        parts.append(m.group(1))
                    elif HEADER.match(ln):
                        break
                files.append((elem, os.path.relpath(p, REPO), ext, ".".join(parts), lines))

types = collections.defaultdict(set)                                           # fqn -> elements
pkgs = collections.defaultdict(set)                                            # package -> elements
in_pkg = collections.defaultdict(lambda: collections.defaultdict(set))         # package -> simple name -> elements
for elem, path, ext, pkg, lines in files:
    pkgs[pkg].add(elem)
    for ln in lines:
        m = TYPE.match(ln)  # top-level declarations only (column 0)
        if m:
            types[pkg + "." + m.group(1)].add(elem)
            in_pkg[pkg][m.group(1)].add(elem)


def resolve(fqn):
    parts = fqn.split(".")
    for i in range(len(parts), 0, -1):
        cand = ".".join(parts[:i])
        if cand in types:
            return types[cand]
        if i == len(parts) and pkgs.get(cand):
            return pkgs[cand]
    return set()


def expand(spec):
    m = re.match(r"([\w.]+)\.\{(.*)\}", spec)
    if m:
        items = [i.strip().split("=>")[0].strip() for i in m.group(2).split(",")]
        return [m.group(1) if i in ("_", "*") else m.group(1) + "." + i for i in items]
    return [re.sub(r"\.(_|\*)$", "", spec)]


edges = collections.defaultdict(list)  # (from, to) -> [(path:line, text, kind)]
for elem, path, ext, pkg, lines in files:
    body = "\n".join(l for l in lines if not IMP.match(l))
    for no, ln in enumerate(lines, 1):
        m = IMP.match(ln)
        if m:
            for fq in expand(m.group(1)):
                rs = resolve(fq)
                if not rs and ext == "scala" and pkg:  # relative Scala import
                    rs = resolve(pkg + "." + fq) or resolve(pkg.rsplit(".", 1)[0] + "." + fq)
                if fq in pkgs and fq not in types:  # wildcard: keep only elements whose types are used
                    for r in rs - {elem}:
                        used = [n for n, nrs in in_pkg[fq].items()
                                if r in nrs and elem not in nrs and re.search(r"\b" + n + r"\b", body)]
                        if used:
                            edges[(elem, r)].append((f"{path}:{no}", f"{ln.strip()}  [uses {','.join(used)}]", "wildcard"))
                    continue
                kind = "duplicate-fqn" if elem in rs else "import"
                for r in rs - {elem}:
                    edges[(elem, r)].append((f"{path}:{no}", ln.strip(), kind))
            continue
        for fq in re.findall(r"\b(org\.(?:bigbluebutton|freeswitch)\.[\w.]*\.[A-Z]\w*)", ln):
            if not PKG.match(ln):
                for r in resolve(fq) - {elem}:
                    edges[(elem, r)].append((f"{path}:{no}", ln.strip(), "fqn"))
    for n, rs in in_pkg.get(pkg, {}).items():
        if rs - {elem}:
            for no, ln in enumerate(lines, 1):
                if re.search(r"\b" + n + r"\b", ln) and not (PKG.match(ln) or IMP.match(ln) or TYPE.match(ln)):
                    kind = "duplicate-fqn" if elem in rs else "same-package"
                    for r in rs - {elem}:
                        edges[(elem, r)].append((f"{path}:{no}", ln.strip(), f"{kind}:{n}"))
                    break

if "--no-dup" in args:
    edges = {k: [e for e in v if not e[2].startswith("duplicate-fqn")] for k, v in edges.items()}
    edges = {k: v for k, v in edges.items() if v}

if detail:
    for ev in edges.get(detail, []):
        print("\t".join(ev))
    sys.exit()

if "--inherit" in args:
    owner = collections.defaultdict(set)
    for fq, rs in types.items():
        owner[fq.rsplit(".", 1)[-1]] |= rs
    out = collections.defaultdict(list)
    decl = re.compile(r"^\s*(?:[\w\[\]]+\s+)*(?:class|object|trait|interface)\s+(\w+)")
    for elem, path, ext, pkg, lines in files:
        for no, ln in enumerate(lines, 1):
            m = decl.match(ln)
            if not m or ln.lstrip().startswith(("//", "*", "import")):
                continue
            # the header may span lines (Scala constructor parameters): read up to the body's "{" or 15 lines
            header = []
            for j, h in enumerate(lines[no - 1:no + 14]):
                if j and (decl.match(h) or h.lstrip().startswith(("/", "*", "@")) or not h.strip()):
                    break  # the next declaration, comment or blank line ends a body-less header
                header.append(h.split("{")[0])
                if "{" in h:
                    break
            text = " ".join(header)
            k = re.search(r"\b(?:extends|implements)\b", text)
            if not k:
                continue
            supers = text[k.start():]
            for _ in range(5):  # drop superclass constructor arguments and type arguments
                supers = re.sub(r"\([^()]*\)|\[[^\[\]]*\]", " ", supers)
            for n in re.findall(r"\b([A-Z]\w*)\b", supers):
                if owner.get(n) and elem not in owner[n]:
                    for r in owner[n]:
                        out[(elem, r)].append(f"{path}:{no}  {m.group(1)} -> {n}")
    for (a, b), v in sorted(out.items()):
        print(f"{a}\t{b}\t{len(v)}")
        for e in v:
            print(f"    {e}")
    sys.exit()

print("from\tto\tfiles\trefs\tkinds\texample")
for (a, b), evs in sorted(edges.items()):
    nfiles = len({e[0].rsplit(":", 1)[0] for e in evs})
    kinds = dict(collections.Counter(e[2].split(":")[0] for e in evs))
    print(f"{a}\t{b}\t{nfiles}\t{len(evs)}\t{kinds}\t{evs[0][0]}  {evs[0][1][:90]}")

es = set(edges)
print("\n2-cycles:", sorted({tuple(sorted(e)) for e in es if (e[1], e[0]) in es}))

# levels: condense strongly connected components, level 1 = no outgoing dependency
succ = collections.defaultdict(set)
for a, b in es:
    succ[a].add(b)
nodes = sorted(ROOTS)
reach = {n: {n} for n in nodes}
changed = True
while changed:
    changed = False
    for n in nodes:
        new = set().union(*(reach[s] for s in succ[n])) | reach[n]
        if new != reach[n]:
            reach[n], changed = new, True
scc = {n: frozenset(m for m in nodes if n in reach[m] and m in reach[n]) for n in nodes}
level = {}


def lvl(c):
    if c not in level:
        out = {scc[s] for n in c for s in succ[n]} - {c}
        level[c] = 1 + max((lvl(o) for o in out), default=0)
    return level[c]


print("\nlevels (1 = bottom):")
for c in sorted(set(scc.values()), key=lambda c: (lvl(c), sorted(c))):
    print(f"  L{lvl(c)}  {' + '.join(sorted(c))}" + ("   (cycle)" if len(c) > 1 else ""))

dups = {k: v for k, v in types.items() if len(v) > 1}
print("\nFQNs declared in more than one element:")
for k, v in sorted(dups.items()):
    print(" ", k, sorted(v))
