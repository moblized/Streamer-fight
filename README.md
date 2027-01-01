# Streamer Fight

Playable 2D browser fighting-game prototype. Two fighters, keyboard controls, character select, and a simple arena.

All characters are **original and fictional**. No real streamers, likenesses, catchphrases, or fan lore.

## Run locally

```bash
python3 -m http.server 8080
```

Then open [http://127.0.0.1:8080](http://127.0.0.1:8080). Click the canvas so it can receive keyboard input.

You can also run `npm start`.

## Controls

**Menus**
- `1` or `Enter`: vs CPU
- `2`: local versus
- Character select: `A`/`D` or arrows to browse, `Enter` or `J` to confirm
- `Esc`: back

**Player 1**
- Move: `A` / `D`
- Jump: `W`
- Crouch: `S`
- Light: `J`
- Heavy: `K`
- Block: `L` or Left Shift

**Player 2** (versus mode)
- Move: Left / Right arrows
- Jump: Up arrow
- Crouch: Down arrow
- Light: `U` or Numpad `1`
- Heavy: `I` or Numpad `2`
- Block: `O` or Numpad `3`

## Roster

| Fighter | Title | Style |
| --- | --- | --- |
| Grubb | The Roach King | Messy tank |
| Vexa Quill | Frame Gremlin | Rushdown |
| Mute Mira | Silent Host | Balanced |
| Ruckus Boone | Raid Tank | Heavy hitter |
| Nyx Vale | Clip Queen | Footsies |

## Prototype scope

Included: movement, jump, crouch, light/heavy attacks, block, health bars, timer, round win, character select, vs CPU, local versus.

Not included yet: special moves, supers, online play, animation sprites, or a full combo system.
