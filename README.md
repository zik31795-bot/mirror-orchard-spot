[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zik31795-bot/mirror-orchard-spot/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/zik31795-bot/mirror-orchard-spot/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Mirror Orchard — Spot the Difference

Two pictures of the same place, side by side. One is the orchard, the other
its mirror — and somewhere between them, a handful of details have quietly
changed. A sail turned yellow. A bird grew. A jar appeared where no jar was.
Find every difference before the light runs out.

![Harbor Dusk, three differences ringed, three still hiding](screenshots/1-cover.jpg)

## The five stops

The hunt travels through five hand-painted, code-drawn scenes, each denser
and less forgiving than the last:

1. **Dawn Orchard** — fruit trees, lanterns, a kite; 5 differences.
2. **Harbor Dusk** — sailboats, buoys, a lighthouse and a pier cat; 6 differences.
3. **Market Morning** — striped awnings, fruit piles, bunting; 7 differences.
4. **Observatory Night** — moon, ringed planet, lit windows, an owl; 8 differences.
5. **The Glasshouse** — potted plants, butterflies, hanging vines; 10 differences.

Differences are seeded, so every stop is reproducible, and they come in six
flavours: an object changes colour, vanishes, appears from nowhere, grows or
shrinks, shifts position, or changes its pattern (awning stripes, sail
stripes, sign glyphs, lit windows…). Later stops hide more of them, in
busier pictures, with a tighter click radius and less time per find.

## How to play

- **Click** a difference on either picture. Found differences are ringed on
  both sides and the big counter in the middle ticks down.
- **Wrong clicks** cost 5 seconds and 25 points, and break your combo.
- **Combos**: finds chained within 7 seconds multiply — ×2, ×3, ×4…
- **Hints** (3 per stop, −50 points) send an amber ring circling one
  remaining difference.
- **Keyboard**: arrow keys move the magnifier (mirrored on both pictures),
  `Enter`/`Space` confirms, `Tab` switches side, `H` hint, `P`/`Esc` pause,
  `R` restart, `M` mute.
- Finish a stop for a star rating based on accuracy and time left; run out
  of time and the amber rings show where the rest were hiding.

All art is drawn in code on canvas and every sound is synthesized with
WebAudio — there are no image or audio files and the game makes no network
requests. It is plain static files: serve `game/` with any static server
(`node serve.ts` for a quick local one) and open it in desktop Chrome.

## Layout

```
game/index.html        the page (fixed 1280×800 board)
game/src/config.js     board geometry, scoring, the five stops
game/src/random.js     seeded RNG — same seed, same pair of pictures
game/src/scenes.js     the five scene builders and their object casts
game/src/painters.js   every backdrop and object, drawn in code
game/src/differences.js the difference-maker: spread, mutate, record
game/src/render.js     HUD, twin pictures, markers, settlement cards
game/src/game.js       state and rules: guesses, combos, hints, the clock
game/src/input.js      mouse + keyboard wiring
game/src/audio.js      WebAudio-synthesized sound effects
game/src/shots.js      ?shot= staging for the screenshots below
game/src/main.js       boot, frame loop, test hook
main.ts                hands the entry in (copies game/ + screenshots/, writes dossier.json)
vendor/makefun-game.ts the kit's dossier library, unchanged
screenshots/           1-cover · 2-hint · 3-night · 4-victory (real renders)
```

## About this entry

Built for the make.fun bounty
[best-spot-the-difference-game-20261215-0400](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
("Make the best spot the difference game"). `main.ts` copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored library, as the kit prescribes. MIT licensed.
