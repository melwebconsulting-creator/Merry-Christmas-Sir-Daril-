# How to Publish on GitHub Pages (Easy 3-File Folder!)

Your ready-to-upload website is now inside the **`docs/`** folder with the exact clean filenames:

- `docs/index.html`
- `docs/style.css`
- `docs/script.js`
- `docs/content.js` *(all your editable text & Taglish messages!)*
- `docs/.nojekyll`
- `docs/assets/audio/star-ng-pasko.mp3` *(and `.m4a` backup)*

---

## Easiest Way (No GitHub Actions Needed!)

1. Sync or push this project to GitHub (`Merry-Christmas-Sir-Daril-`).
2. On GitHub, go to: **Settings → Pages → Build and deployment**
3. Under **Source**, keep **Deploy from a branch**.
4. Under **Branch**, select **`main`** and change the folder from `/ (root)` to **`/docs`**, then click **Save**.
5. Wait ~1 minute and refresh your site — **all 3D animations, letters, and Star Ng Pasko music will play!**

To edit your messages directly on GitHub later: open **`docs/content.js`**, edit any text inside quotes, and click **Commit changes**. (Also update `public/content.js` if you ever rebuild from source.)

---

## Alternative: Automatic GitHub Actions Build

If you prefer automatic rebuilds from `public/content.js`:
1. Open **Settings → Pages → Source** and choose **GitHub Actions**.
2. Push any change to `main` (it automatically runs `npm run build` using Node 22).

---

## Alternative: Upload Files Directly to Repo Root

If you want `index.html`, `style.css`, and `script.js` at the very top of your GitHub repo:
1. Upload everything **inside `docs/`** (`index.html`, `style.css`, `script.js`, `content.js`, `.nojekyll`, and `assets/`) directly into your repository root.
2. Keep **Settings → Pages → Branch: `main` → `/ (root)`**.
