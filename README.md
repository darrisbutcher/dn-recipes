# DN Recipes

A recipe box, meal planner and combined shopping list for a phone. Open it at https://darrisbutcher.github.io/dn-recipes/

- `docs/` is the app itself, served by GitHub Pages.
- `src/` and `build.py` make `docs/index.html` and `docs/cloud.js`. Run `npm install`, then `npm run build`.
- `firestore.rules` is a copy of the database rules published in Firebase. Each Google account can only reach its own data.
- `docs/config.js` says which Firebase project to use. Those values are public by design.
- `test/` runs against the Firebase emulator, with a copy of `docs/` in `testsite/` that uses a demo config.

Recipes are stored in Firebase, never in this repository.
