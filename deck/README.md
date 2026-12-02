# The 3D deck

- **`index.html`**: the built deck, one self-contained file. Download it and open it in Chrome to present or preview, no internet needed.
  - Keys: ←/→ to move between slides, **F** for fullscreen, **H** to hide text, **E** to edit text.
  - Edits made with **E** stay only in your browser and are not shared.
- **`src/slides.js`**: **all slide text lives here** (titles, bullets, numbers, timing). This is the file to edit.
- `src/sets.js`: the 3D scenes. `src/main.js`: renderer and transitions. `index.tpl.html`: the CSS.

## Change the slides yourself
```
cd deck
npm install          # first time only (needs Node 18+)
# edit src/slides.js
npm run build        # rebuilds index.html
```
Open `index.html` to check, then commit `src/slides.js` and `index.html`.

If you'd rather not touch code, edit `../SLIDES.md` and Christophe (or Claude) will update the deck.
