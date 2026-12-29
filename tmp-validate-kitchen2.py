import re
from collections import defaultdict, Counter
from tmp_validate_kitchen import *  # may fail due to hyphen

# inline minimal: just import by running the functions from the other file via exec
ns = {}
code = open("tmp-validate-kitchen.py", encoding="utf-8").read()
# strip the printing loop's shared dump by re-executing with a flag? easier to duplicate import of helpers

exec(open("tmp-validate-kitchen.py", encoding="utf-8").read().split("print(\"\\n--- shared")[0], ns)

new_index = ns["new_index"]
pair_counts = Counter()
pair_examples = defaultdict(list)
for g, slugs in new_index.items():
    uniq = sorted(set(slugs))
    if len(uniq) >= 2:
        for i in range(len(uniq)):
            for j in range(i + 1, len(uniq)):
                pair = (uniq[i], uniq[j])
                pair_counts[pair] += 1
                if len(pair_examples[pair]) < 3:
                    pair_examples[pair].append(g)

print("pairs by shared 8-gram count:")
for pair, n in pair_counts.most_common(25):
    print(f"  {n:3d}  {pair[0]} <-> {pair[1]}")
    for g in pair_examples[pair]:
        print(f"       {g}")
