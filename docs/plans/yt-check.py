# Check YouTube video IDs exist: python3 -I docs/plans/yt-check.py ID [ID ...]
import json, sys, urllib.request
for vid in sys.argv[1:]:
    try:
        u = "https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=" + vid
        d = json.load(urllib.request.urlopen(u, timeout=10))
        print(vid, "|", d["title"], "|", d["author_name"])
    except Exception as e:
        print(vid, "| NOT FOUND", e)
