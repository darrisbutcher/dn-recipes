# DN Recipes

A recipe box, meal planner and combined shopping list for a phone. Open it at https://darrisbutcher.github.io/dn-recipes/

- `docs/` is the app itself, served by GitHub Pages.
- `src/` and `build.py` make `docs/index.html` and `docs/cloud.js`. Run `npm install`, then `npm run build`.
- `firestore.rules` is a copy of the database rules published in Firebase. Each Google account can only reach its own data, and the data of accounts that invited its email (`shares/`). Publish changes to it in Firebase before merging app changes that need them.
- `docs/config.js` says which Firebase project to use. Those values are public by design.
- A scanned or pasted recipe is sorted into the form by `sortRecipe` in `src/original.html`, on the device. `node test/sort.mjs` checks it.
- A photo of a recipe is read in the page by [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache-2.0, in `docs/reader/`), so photos never leave the device.
- A photo of the finished dish is made smaller on the device and kept in the database, under the same rules as the recipe: a small copy in the recipe (`photo`) and a larger one in `photos/<recipe id>`.
- The rest of `test/` runs against the Firebase emulator, with a copy of `docs/` in `testsite/` that uses a demo config.

Recipes are stored in Firebase, never in this repository.
