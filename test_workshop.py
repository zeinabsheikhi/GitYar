from pathlib import Path
import re
root=Path(__file__).parent
read=lambda name:(root/name).read_text(encoding="utf-8-sig")
start=read("START.html")
lessons=read("LESSONS.html")
assert len(re.findall(r"^\d+\|",start,re.M))==70
assert all(f'id="s{i}"' in lessons for i in range(1,16))
assert all(f'id="t{i}"' in lessons for i in range(1,71))
for page in ["index.html","START.html","LESSONS.html"]:
    for link in re.findall(r'(?:src|href)="([\w.-]+\.(?:html|js))',read(page)):
        assert (root/link).exists(), link
print("Workshop structure OK")
