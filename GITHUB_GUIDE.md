# How to Edit Text & Publish on GitHub Pages

No browser edit mode, database, or login is needed. Every single message on the website is stored inside **`content.js`** so you can edit it directly!

---

## Where to Edit Your Text

- **Before building (source code):** `public/content.js`
- **In the ready-to-upload GitHub Pages folder (`dist/`):** `dist/content.js`

Inside `content.js`, every section is clearly numbered and labeled:

1. **Section 1** — Website title, **Teacher's Name** (`teacherName`), and **Signature** (`signature`).
   - Using `{TEACHER}` anywhere in a greeting automatically inserts the teacher's name!
2. **Section 2** — Loading screen message, music title, and music file path.
3. **Section 3** — Chapter titles and tap hints.
4. **Section 4** — Opening greeting & button text.
5. **Section 5** — Post Office mailbox message.
6. **Section 6** — All three magical letters (headings, salutations, paragraphs, closings).
7. **Section 7** — The 6 hidden Wishing Tree ornament messages.
8. **Section 8** — Snow Globe quote & labels.
9. **Section 9** — Midnight Clock 2027 transition text.
10. **Section 10** — Fireworks Finale greeting.
11. **Section 11** — Final Letter & closing signature.

### How to Add or Remove Paragraphs

Every letter stores paragraphs inside square brackets `[ ... ]`. To add a paragraph, add a new quoted line ending with a comma:

```js
paragraphs: [
  "First paragraph goes here.",
  "Second paragraph goes here.",
  "Third paragraph goes here.",
],
```

To remove a paragraph, simply delete that line.

---

## Publishing on GitHub Pages

1. Run `npm run build` (or download the `dist/` folder).
2. Upload **everything inside `dist/`** to your GitHub repository:
   - `index.html`
   - `content.js`
   - `assets/` (includes the compiled CSS, JavaScript, and the *Star Ng Pasko* audio track)
3. On GitHub, go to **Settings → Pages → Source: Deploy from a branch** and select your branch root (`/`).
4. Whenever you want to change any message later, edit **`content.js` right on GitHub** and save — the published site updates immediately!
