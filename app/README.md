# The installable apps

- **Android:** `build/TacticalChess.apk`, a small app with the whole game inside. It asks for no permissions, not even internet.
- **iPhone, iPad and computers:** `docs/app/`, a web app. Once it is on an https address, the browser can add it to the home screen, and it then opens without internet.

Build both after changing the game: `python3 tools/build_game.py`, then `python3 tools/build_app.py <version number> <keystore> <password file>`. Raise the version number each time. Check with `node test/installed.js`.

The signing key is private and is not in this repository. Android accepts an update only if it is signed with the same key.

The "Ask the coach" chat works only on claude.ai, so it stays hidden here. Fonts: Barlow, SIL Open Font License (`app/fonts/LICENSE`).
