# TWELVE: guide for Claude
Personal two-player card game. Plain HTML/CSS/JS, no build step. See README.md for files, testing and publishing.

- The screen must only use `viewFor()` output. Never pass engine state to rendering code: it holds hidden cards.
- Never alter the shuffle to affect outcomes. The owner wants real-card randomness.
- Public name is TWELVE; don't use the original game's name or artwork.
- Run http://localhost:8793/tests/ after any rules, stats or room change, and add a test for new rules.
- `localhost:8793/?tabs` lets two tabs play each other without Firebase.
- The on-board round score (`tally`) is one turn behind on purpose, so it guides rather than decides a move.
- Don't wait on animation events alone: they stall when the page is in the background.
- If the shared record's fields change in `js/room.js`, update `firestore.rules` and tell the owner to publish it again.
- Two-phone play is live on Firebase project `twelve-game-fb3b2` (Firestore, anonymous sign-in). Simultaneous writes are refused by the rules as `permission-denied`, so `retryClash()` in `js/room.js` must stay.
- A two-phone player named Luke gets a hurry-up clock on the other player's turn (`nudgeInRoom`). The button is invisible for now but still works: it's the top right corner, beside the logo. It rides inside `state`, so it needs no rules change.
- To test real Firebase with two players on one computer, use `localhost:8793` and `127.0.0.1:8793` in two tabs: they count as separate devices.
- On touch screens every page goes full screen (`fullScreen()` in `js/app.js`). Browsers only allow that just after a tap, so it's tried on every tap. Computers are left alone.
- `tools/build.mjs` gathers the published site and fills in `sw.js`, which keeps a full copy on the device for offline play. A new top-level file or folder must be added to `SITE` there, or it never goes live. A new version takes over on the home page, never mid-game. Local previews (`tools/serve.py`) keep no copy. The manifest is the one file fetched fresh when online, because Chrome reads it as the app opens to look for a new icon.
- The app icons and install pictures in `icons/` are listed in `manifest.webmanifest`. Phones only update an installed app's icon when its file name changes, so each name ends in the first 8 characters of its file's SHA-256. New picture, new name (also in `index.html`). Chrome on Android also silently refuses a new icon that differs too much from the installed one, so run `node tools/icon-diff.mjs old.png new.png` on the maskable icons against the live version: it must be under 11%. A bigger redesign has to go out in steps.
- Themes are listed alphabetically by name in `THEMES`; keep them that way when adding one.
- Tile colours mean the same in every theme, each in its own shade: minus blue, 0 white, low green, middle yellow, high red. Only Brewtiful differs: its cups get stronger with the number (matcha, steamed milk, latte, mocha, black coffee).
- The figure between the piles (`js/mascots.js`) also stands on the home screen, if there's room under the buttons. In games it only moves when tapped, on a cleared column or at a win. Keep it to `transform` and `opacity`, with nothing running while it's still, so frame rate holds (the one exception is the flutter in the scarf of Pixcellent's cats, Boops and Sunshine: twelve ready-made pictures shown in turn, and still under "Less motion"). It hides behind a tile in hand and taps pass through it. Pixcellent's cats are drawn in layers (body, limbs, head, scarf). `POSES` and `ACTS` in `js/pixelart.js` say how they stand and when; the in-between pictures are made from those. Boops is heroic (fists on hips, one strong shape at a time), Sunshine joyful and carefree (always swaying, laughing); they should never move alike.
- Refreshing during a game returns to it (`twelveIn` in session storage). There's a refresh button in the top corner of the home page and in the game menu, not on the board (owner's choice). Touch screens also get their own pull to refresh (`pullToRefresh()`), because full screen turns off the browser's.
