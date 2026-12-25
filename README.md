# Pianetino

A daily app for one person: tick everyday things, earn coins and trophies, buy rewards with the points, and grow a small planet.
Plain files, no build step and no server. Everything is saved on the phone (localStorage key `pianetino`).

- `rules.js` days, points, trophies, home jobs, money limit, backup check
- `words.js` holds what Pip and the others say, the postcard texts and ideas for names
- `worlds.js` draws the places of the story (inside, village, space, ocean) and says when they open and grow
- `planet.js` draws the planet and the creature from what the rules counted
- `sources.js` reads Rep Coach, Pantry Planner, Binario and Week. It never writes to them.
- `ideas.js` suggested tasks and rewards, `icons.js` pictures, `app.js` screens
- `sw.js` offline copy. Raise the number in `CACHE` with every release.

Tests: `node --test tests/*.test.js`
One file for trying it out: `node scripts/single.mjs "path/pianetino.html"`

It has to be opened from the Week icon: an iPhone gives every Home Screen icon its own storage.
Outside github.io the app also shows sample data and a "Jump to tomorrow" button.
