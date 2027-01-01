# TWELVE

A two-player card game for phones, tablets and computers. Lowest score wins. Play by sharing one device, or live on two phones.

Plain HTML, CSS and JavaScript: no build step and nothing to install.

## Run it
`python tools/serve.py`, then open http://localhost:8793

## Test it
- In a browser: http://localhost:8793/tests/
- With Node: `node tests/run.mjs` (GitHub runs this before every publish; a failure stops the publish)
- Two-phone play without Firebase: open http://localhost:8793/?tabs in two tabs and play one against the other (localhost only)

## Publish it
1. Push to the `main` branch of the GitHub repository.
2. Once only: repository Settings → Pages → Source → **GitHub Actions**.
3. Each push after that tests and publishes the site. All paths are relative, so it works from `/<repository>/`.

## Switch on two-phone play
1. In the Firebase console, create a project on the free Spark plan.
2. Build → Firestore Database → Create database (production mode).
3. Firestore → Rules: paste in `firestore.rules`, then Publish.
4. Build → Authentication → Sign-in method: enable **Anonymous**.
5. Authentication → Settings → Authorised domains: add your `github.io` address.
6. Project settings → Your apps → Web app: copy the settings into `js/firebase-config.js`.

## How it fits together
| File | What it does |
|---|---|
| `js/engine.js` | Cards, shuffle, turns, scoring. No screen code. `viewFor()` is the only thing the screen sees |
| `js/room.js` | Two-phone games: codes, joining, moves, Firebase |
| `js/stats.js` | Match history, statistics, highlights, export and import |
| `js/app.js` | Screens, taps and animation |
| `js/themes.js`, `css/themes.css` | The eighteen looks, their tile shapes, and the order "Surprise me" uses them in |
| `js/logos.js` | The picture above the name, one per theme |
| `js/aloft.js` | What hangs at the top of each background: lamps, moons, flags, leaves |
| `js/pixelart.js` | Paints Pixcellent's 16-bit pictures, pixel by pixel |
| `js/mascots.js` | How each theme's figure reacts to a tap, a cleared column, a win and an "oh no" |
| `js/charts.js`, `js/sound.js`, `js/util.js` | Charts, sounds, small helpers |
| `IDEAS.md` | Ideas parked for later, such as an adventure mode |
| `manifest.webmanifest`, `icons/` | The app's name, icons and preview pictures for installing it to a Home screen |
| `tools/icon-diff.mjs` | Checks a new app icon is close enough to the old one for installed phones to accept it |
| `sw.js`, `tools/build.mjs` | Offline play: the published site keeps a full copy on the device |
| `css/fonts/` | Each theme's numerals and the letters for its TWELVE, cut down from free fonts (names and licences in `LICENSE.txt`) |
| `js/sounds/` | Voices, instruments and everyday noises (credits below) |

### Sound credits
Voices ("Ho ho ho!", "Sew good!"): Kokoro text-to-speech (Apache 2.0). "Hurry up!" and "Go, go, go!" are voice actors Jeffrey M. Smith and Giselle, from [Kenney](https://kenney.nl)'s Voiceover Pack (CC0), and the cups, plates and breaking china are from Kenney's Impact Sounds and the cloth from Kenney's RPG Audio (both CC0). These recordings from Freesound are all CC0:
- Stadium crowds for Touchdown and Cromulant: Millerntor stadium "Goal 01" (829455) and "Excited 01" (829453) by itmightgetloud, "19 Football Crowd - Reaction To Goal" (528799) by D.jones, Crowd Cheer (397434) by FoolBoyMedia, crowd 'oh' - disappointed (619007) by mrrap4food, Soccer stadium Oehh (494362) by Sandermotions
- Referee's whistle (538422) by Rosa-Orenes256 and (218318) by SpliceSound; football hits (276600, 517744, 575418), player grunt (397276)
- Australian ravens (555187) by dbache, Australian magpies (319767) by DangerLaef, kookaburra (841979) by soundofsong
- Sewing Machine Short 01 (699196) by Rudmer_Rotteveel
- Sewing Pin Through Fabric (456772) by WavJunction.com
- Hand Crank Music Box, G5 (732943) by moodyfingers
- coffeegrinder (56563) by guitarguy1985, CoffeeMachine (824112) by derjuli, steam wand (538894) by AGFX, Coffee_espresso machine (504961) by Andra4
- Egg Timer, Ticking, Ringing (468081) and Bicycle Bell Ringing (431320) by Kinoton
- Shop door bell (494565) by 775noise, pouring boiling water into large cup 1 (740116) by FOSSarts, Stirring Cup Of Coffee (848940) by IENBA, Tea cup set down (460242) by TheHiraHira, MugClinks (547489) by sidequesting, mugs-clinking (835819) by BogumilaMerc
- All the music (`all-`, `boom-`, `elf-`, `footy-song`, `fort-`, `gum-`, `jazz-`, `mobile-`, `sea-`, `sew-tag`, `snow-`, `swank-`, `xmas-`): arranged for TWELVE and played on instruments from [VSCO 2 Community Edition](https://github.com/sgossner/VSCO-2-CE) by Versilian Studios (CC0). The tunes are traditional or out of copyright, such as Joplin, Offenbach, Rossini, Grieg, Strauss, Brahms, Mozart and "Waltzing Matilda", or original

The Ctrlfreak keyboard is from [Ben Burnes' Keyboard Sounds](https://abstractionmusic.com) (CC0).

Some of the café clips came ready trimmed from the [timer-coffee](https://github.com/antonkarliner/timer-coffee) (MIT) and [wise-motion](https://github.com/WiseWong6/wise-motion) (Apache 2.0) projects.

## Fairness
- The 150 cards are shuffled in full before each round (Fisher-Yates, using the browser's cryptographic random numbers), dealt alternately, and the order never changes afterwards.
- Nothing adjusts the cards for score, player or anything else. If the draw pile runs out, the discards (except the top one) are shuffled to refill it.
- Face-down tiles and the draw pile are never put on the page, even in a hidden form.
- **Limit:** the device or the shared game record has to store the whole deck, so someone technical could look it up with developer tools. Preventing that needs a paid server.

## Rules where published versions differ
- A swapped-out tile goes on the discard pile first, then any cleared column on top of it.
- If the player who ended the round ties for lowest, their positive score is doubled.
- The match ends when anyone reaches 100. Equal totals are a draw.

## Where things are saved
Finished matches, names, settings and an unfinished shared game are kept in the browser on each device. Clearing browser data removes them; choose Export JSON on the Statistics page to keep a copy, and Import to bring it back or move it to another device. A two-phone result is saved on both phones.
