# Occasion — your guide

Your whole website is ONE file: `docs/index.html`. You do not need to install anything or type any commands.

## Publish it free on GitHub Pages
(A computer is easiest. GitHub's button names can change slightly over time.)

1. Go to https://github.com, choose **Sign up**, and confirm your email.
2. Press **+** (top right) → **New repository**.
3. Name it `occasion`, choose **Public**, press **Create repository**.
4. Press the **uploading an existing file** link.
5. Drag `index.html` into the box. The name must be exactly `index.html`. Press **Commit changes**.
6. Open **Settings** (of the repository) → **Pages**.
7. Under **Build and deployment**: Source = *Deploy from a branch*, Branch = **main**, folder = **/(root)**. Press **Save**.
8. Wait a few minutes, reload the page. Your address appears: `https://YOURNAME.github.io/occasion/`

## Publish an update
Repository page → **Add file** → **Upload files** → drag the new `index.html` → **Commit changes**. Wait a few minutes.
Old links keep working as long as the address stays the same.

## Try it before publishing
Double-click `index.html` on a computer. It opens in your browser. Links made this way only work on that computer.

## Use it
- **Dashboard:** your address followed by `#/dashboard`, or the Dashboard button at the top.
- **Create:** Create → choose a design → names and message → look → photos and music → preview → **Generate share link**.
- **Share:** Copy link, WhatsApp, or Share. Before sending, open the link in a private/incognito window to check it.
- **Back up:** Dashboard → **Back up all**. Bring it back with **Import**.
- **Language:** the top button switches the app. The greeting's own language is chosen in step 2.

## Limits you should know
- There is no database. The greeting is inside the link, so a sent link cannot be edited or cancelled.
- Anyone who has a link can read it. Never include private information.
- If you delete the repository or rename it, old links stop working.
- Embedded photos make links long (thousands of characters) and some apps may cut them. Web image addresses keep links short.
- Uploaded music is preview-only. Use a built-in tune or an https address of an audio file you have the right to use.
- Drafts live in one browser on one device. Clearing browser data erases them.
- There is no password. Visitors see only their own empty dashboard.
- Fonts come from Google Fonts; without internet access to it, the device's own fonts are used.
- Arabic on-screen instructions use the masculine form.
- A preview card in WhatsApp shows a general title, not the recipient's name.

## For a developer (you can ignore this)
Source is in `src/`. `npm install`, then `npm run build` writes `docs/index.html`; `npm run test` needs Python Playwright.
Templates: text and colours in `src/data/templates.json`, one opening scene per file in `src/templates/`.
