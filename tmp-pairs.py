import re
from collections import defaultdict, Counter
import pathlib

text = pathlib.Path("src/data/combo-detail-kitchen.ts").read_text(encoding="utf-8")
keys = [
    "belsize-park", "crouch-end", "golders-green", "hampstead",
    "hampstead-garden-suburb", "highgate", "kentish-town", "kilburn",
    "maida-vale", "muswell-hill", "primrose-hill", "queens-park",
    "st-johns-wood", "swiss-cottage", "west-hampstead",
]
parts = re.split(r'\n  "([^"]+)": \{\n', text)
bodies = {}
i = 1
while i < len(parts) - 1:
    bodies[parts[i]] = parts[i + 1]
    i += 2

place_tokens = sorted({
    "Belsize Park", "Belsize Avenue", "Belsize Village", "Belsize",
    "Haverstock Hill", "Crouch End", "Golders Green", "Golders Hill Park",
    "Golders Hill", "Hampstead Garden Suburb", "West Hampstead",
    "West End Lane", "Fortune Green", "Holly Lodge Estate", "Holly Lodge",
    "Highgate Village", "Highgate", "Kentish Town Road", "Kentish Town",
    "Dartmouth Park", "Tufnell Park", "Kilburn High Road", "Kilburn",
    "Maida Vale", "Little Venice", "Clifton Road", "Muswell Hill",
    "Fortis Green", "Primrose Hill", "Chalcot Square", "Regent's Park Road",
    "Queen's Park Estate", "Queen's Park", "Salusbury Road", "Kensal Rise",
    "St John's Wood", "Wellington Road", "Prince Albert Road",
    "Swiss Cottage", "Avenue Road", "Finchley Road", "South Hampstead",
    "Frognal", "Heath Street", "Pond Square", "Central Square",
    "Broadway", "Camden", "Westminster", "Barnet", "Haringey", "Islington",
    "Brent", "NW3", "NW5", "NW6", "NW8", "NW11", "N6", "N8", "N10", "W9",
    "Lord's", "Unwin", "Lutyens", "Suburb",
}, key=len, reverse=True)


def extract_quoted_array(src, key):
    m = re.search(rf"{key}: \[", src)
    if not m:
        return []
    i = m.end()
    items = []
    while i < len(src):
        while i < len(src) and src[i] in " \n\r\t,":
            i += 1
        if i < len(src) and src[i] == "]":
            break
        if i < len(src) and src[i] == "{":
            depth = 1
            i += 1
            while i < len(src) and depth:
                if src[i] == "{":
                    depth += 1
                elif src[i] == "}":
                    depth -= 1
                elif src[i] == '"':
                    i += 1
                    while i < len(src) and src[i] != '"':
                        if src[i] == "\\":
                            i += 1
                        i += 1
                i += 1
            continue
        if i < len(src) and src[i] == '"':
            i += 1
            buf = []
            while i < len(src):
                ch = src[i]
                if ch == "\\":
                    buf.append(src[i : i + 2])
                    i += 2
                    continue
                if ch == '"':
                    items.append("".join(buf))
                    i += 1
                    break
                buf.append(ch)
                i += 1
            continue
        i += 1
    return items


def extract_objects(src, key):
    m = re.search(rf"{key}: \[", src)
    if not m:
        return []
    i = m.end()
    objs = []
    while i < len(src):
        while i < len(src) and src[i] in " \n\r\t,":
            i += 1
        if i < len(src) and src[i] == "]":
            break
        if src[i] != "{":
            i += 1
            continue
        depth = 1
        start = i
        i += 1
        while i < len(src) and depth:
            if src[i] == "{":
                depth += 1
            elif src[i] == "}":
                depth -= 1
            elif src[i] == '"':
                i += 1
                while i < len(src) and src[i] != '"':
                    if src[i] == "\\":
                        i += 1
                    i += 1
            i += 1
        chunk = src[start:i]
        fields = dict(re.findall(r'(title|text|q|a): "((?:\\.|[^"\\])*)"', chunk))
        objs.append(fields)
    return objs


def collapse(s):
    out = s
    for tok in place_tokens:
        out = re.sub(re.escape(tok), " AREA ", out, flags=re.I)
    words = re.findall(r"[a-z0-9']+", out.lower())
    return [w for w in words if w != "area"]


def ngrams(words, n=8):
    return [" ".join(words[i : i + n]) for i in range(0, max(0, len(words) - n + 1))]


new_index = defaultdict(list)
for k in keys:
    body = bodies[k]
    audience = extract_quoted_array(body, "audience")
    failures = extract_objects(body, "failures")
    faqs = extract_objects(body, "extraFaqs")
    last5 = faqs[-5:]
    blobs = audience + [f["title"] + " " + f["text"] for f in failures] + [f["q"] + " " + f["a"] for f in last5]
    for blob in blobs:
        for g in ngrams(collapse(blob), 8):
            new_index[g].append(k)

pair_counts = Counter()
pair_examples = defaultdict(list)
for g, slugs in new_index.items():
    uniq = sorted(set(slugs))
    if len(uniq) >= 2:
        for i in range(len(uniq)):
            for j in range(i + 1, len(uniq)):
                pair = (uniq[i], uniq[j])
                pair_counts[pair] += 1
                if len(pair_examples[pair]) < 4:
                    pair_examples[pair].append(g)

print("pairs by shared 8-gram count:")
for pair, n in pair_counts.most_common(20):
    print(f"  {n:3d}  {pair[0]} <-> {pair[1]}")
    for g in pair_examples[pair]:
        print(f"       {g}")
