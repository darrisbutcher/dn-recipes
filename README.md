# DN Recipes

A recipe box, meal planner and combined shopping list for a phone. Open it at https://dn-recipes.web.app/

- `docs/` is the app itself. A push to `main` publishes it to Firebase Hosting (`.github/workflows/publish.yml`) and, through GitHub Pages, to the older address, https://darrisbutcher.github.io/dn-recipes/. There, the same files send any unsaved changes and then forward to the new address (`MOVED` in `docs/config.js`), so keep both published.
- Publishing uses no stored password or key. Google trusts this repository's `main` branch to act as `github-publish@dn-recipes.iam.gserviceaccount.com`, which may only change Firebase Hosting.
- An address the app runs on has to be listed in three places: Google Auth Platform > Clients (return address), the reCAPTCHA key "DN Recipes app" (domain), and Firebase Hosting or GitHub Pages.
- `src/` and `build.py` make `docs/index.html` and `docs/cloud.js`. Run `npm install`, then `npm run build`.
- `firestore.rules` is a copy of the database rules published in Firebase. Each Google account can only reach its own data, and the data of accounts that invited its email (`shares/`). Publish changes to it in Firebase before merging app changes that need them.
- `docs/config.js` says which Firebase project to use. Those values are public by design.
- A scanned or pasted recipe is sorted into the form by `sortRecipe` in `src/original.html`, on the device. `node test/sort.mjs` checks it.
- A photo of a recipe is read by Google's Gemini through Firebase AI Logic, on the free plan, when `docs/config.js` sets `window.PHOTO_READER`. Its `siteKey` is a public reCAPTCHA key for App Check; there is no secret key in this repository. Only signed-in people on this app's own address can use it.
- Without that, offline, or past the free daily limit, the photo is read in the page by [Tesseract.js](https://github.com/naptha/tesseract.js) (Apache-2.0, in `docs/reader/`).
- A photo of the finished dish is made smaller on the device and kept in the database, under the same rules as the recipe: a small copy in the recipe (`photo`) and a larger one in `photos/<recipe id>`.
- The rest of `test/` runs against the Firebase emulator, with a copy of `docs/` in `testsite/` that uses a demo config.

Recipes are stored in Firebase, never in this repository.
