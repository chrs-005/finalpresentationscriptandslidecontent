# The 3D deck

- **`index.html`**: the built deck, one self-contained file. Download it and open it in Chrome to present or preview, no internet needed.
  - Keys: ←/→ to move between slides, **F** for fullscreen, **H** to hide text, **E** to edit text.
  - Edits stay in your browser until you **export** them (see below).

## Edit visually (no code)
Press **E** in the deck. A toolbar appears at the bottom.
- **Click** any text or box to select it (violet outline). **Type** to change text.
- **A− / A+**: font size. **Narrower / Wider**: box width.
- **Arrows**: move by 8 px (Shift-click for 1 px). Or hold **Alt and drag**.
- **Select parent**: grab the whole box or card around a text.
- **Reset**: undo changes on the selected item.
- **Export edits**: downloads `edits.json`. Put it in `deck/` and commit it. The next `npm run build` bakes it into `index.html` for everyone.
- **Import**: loads someone else's `edits.json` into your browser.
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
