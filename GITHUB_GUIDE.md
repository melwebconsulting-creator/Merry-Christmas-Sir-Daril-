# How to Edit Text & Publish on GitHub Pages

No browser edit mode, database, or login is needed. Every single message on the website is stored inside **`content.js`** so you can edit it directly!

---

## Option A (Recommended): Automatic Deploy with GitHub Actions

Use this if you pushed or synced the **entire project folder** to GitHub. GitHub will automatically build all 3D animations, letters, and the **Star Ng Pasko** background music for you.

1. Make sure your repository includes these files:
   - `.github/workflows/deploy.yml`
   - `public/.nojekyll`
   - `public/content.js`
   - `public/assets/audio/star-ng-pasko.mp3` (and `.m4a` fallback)
2. On GitHub, open your repository and go to:
   **Settings → Pages → Build and deployment → Source → GitHub Actions**
3. Push any change to `main` (or click **Actions → Deploy to GitHub Pages → Run workflow**).
4. Wait ~1 minute for the green checkmark — your site will be live with **all 3D animations, letters, and music working**!
5. Whenever you want to edit any text later, open **`public/content.js`** right on GitHub, change the wording inside the quotes, and commit — GitHub Pages automatically rebuilds and updates your live site.

---

## Option B: Direct Upload (`dist/` folder only)

Use this only if you prefer uploading pre-built files instead of using GitHub Actions.

1. Run `npm run build` on your computer (or download the `dist/` folder).
2. Upload **everything inside `dist/`** directly to the root of your GitHub repository:
   - `index.html`
   - `content.js`
   - `.nojekyll`
   - `assets/` (includes the compiled CSS, JavaScript, and the *Star Ng Pasko* MP3/M4A audio files)
3. On GitHub, go to **Settings → Pages → Source: Deploy from a branch** and select `main` / `(root)`.
4. Edit **`content.js`** directly on GitHub anytime to update your messages instantly!

---

## Where to Edit Your Text

Inside `content.js`, every section is clearly numbered and labeled:

1. **Section 1** — Website title, **Teacher's Name** (`teacherName`), **Signature** (`signature`), and **Credit** (`footerCredit`).
   - Using `{TEACHER}` anywhere in a greeting automatically inserts the teacher's name!
2. **Section 2** — Loading screen message, music title, and music file paths (`.mp3` primary + `.m4a` fallback).
3. **Section 3** — Page labels and tap hints.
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
