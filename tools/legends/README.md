How the historical teams were researched, in order:

1. `raw.py` fetches pages politely from English Wikipedia and keeps them in a local cache (not in this repository).
2. `parse.py` reads every European Cup and Champions League season since 1955–56: the four semi-finalists, and both starting line-ups of each final.
3. `merge.py` adds `data/legends/semis.txt` (losing semi-finalists) and `data/legends/clubs.txt` (other dominant clubs). Those line-ups were drafted by hand.
4. `verify.py` opens each drafted player's own page. A player stays only if the page lists that club in that season. Otherwise the game shows an unnamed player in that position.
   `check.py` does the same from the cache only, and `alias.py` resolves players whose page has another name (Tita, Cris, Míchel).
5. `build.py` reads habits from the "Style of play" section where a page has one, adds `stars.txt`, `more.txt` (short habit lists written by hand), `eras.txt` and `pairs.txt`, uses `places.txt` where the page of a final gives only rough positions, places players in a formation and writes `game/legends-data.js`.

No sentences are copied from the pages. Only facts are used: names, positions, clubs, years, and which abilities a page mentions.
