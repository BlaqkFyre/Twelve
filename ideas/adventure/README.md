# Adventure mode (parked)

An idea, not part of the game: nothing here is published. The previews are mock-ups drawn over the real game screens.

- The rules stay the same, but your match total is damage to your base. It breaks at 33 and 66 and is lost at 100.
- Two worlds: Shipwrecked (a pirate ship) and Cloudnine (a floating sky castle). Each player has a base, and the sky follows the worse one.
- Passing 33 or 66 lets you choose one of three powers, each used once and earned once.
  - 33: Spyglass (peek at a hidden tile of yours), Iron shield (cancel one doubling), Second wind (redraw once).
  - 66: Repair crew (10 off your total), Broadside (swap face-up tiles), Dead anchor (rival misses a turn).
- Powers must never touch the shuffle, and a peek must only reach the player who made it (`viewFor()`).
- Adventure results would be kept apart from normal statistics.

Still to decide: whether a rival sees which power you hold, the final powers, and number style A or B for each world.

Files: `art.cjs` bases and skies, `icons2.cjs` tile and power pictures, `tilecss.cjs` tile and number styling. With the local preview server running, `node stages.cjs`, `node nums.cjs` and `node game.cjs` draw the previews.
