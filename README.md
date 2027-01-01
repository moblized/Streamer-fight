# Streamer Fight

Playable 2D browser fighting-game prototype. Two fighters, keyboard controls, a 20-character select screen, and a studio arena.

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
- Character select: WASD or arrows to browse the 5×4 grid, `Enter` or `J` to confirm
- `Esc`: back

**Player 1**
- Move: `A` / `D`
- Jump: `W`
- Crouch: `S`
- Light: `J`
- Heavy: `K`
- Special: `H`
- Block: `L` or Left Shift

**Player 2** (versus mode)
- Move: Left / Right arrows
- Jump: Up arrow
- Crouch: Down arrow
- Light: `U` or Numpad `1`
- Heavy: `I` or Numpad `2`
- Special: `P` or Numpad `4`
- Block: `O` or Numpad `3`

## Roster

| Fighter | Title | Unique ability |
| --- | --- | --- |
| Grubb | The Roach King | Crumb Swarm — multi-hit swarm |
| Vexa Quill | Frame Gremlin | Frame Skip — dash strike |
| Mute Mira | Silent Host | Mute Wave — traveling projectile |
| Ruckus Boone | Raid Tank | Raid Armor — armored slam |
| Nyx Vale | Clip Queen | Viral Arc — long staff sweep |
| Hexa Volt | Lag Witch | Packet Loss — delayed projectile |
| Brick Overlay | Donation Brick | Chargeback — unblockable grab |
| Lumen Peck | Ring Sniper | Key Light — extreme poke |
| Silt Modem | Dial-up Turtle | Handshake — counter stance |
| Juno Patch | Patch Medic | Hotfix — interruptible heal |
| Cobalt Drift | VOD Ghost | Scrub Through — phase dash |
| Marrow Mic | Podcast Bruiser | Hot Mic — shout shockwave |
| Pippa Loop | Timeline Editor | Undo — invulnerable backstep |
| Otto Buffer | Loading Spinner | Buffer Wheel — spinning multi-hit |
| Kite Ledger | Sheet Zoner | Bad Cell — floor trap |
| Nox Flood | Chat Flood | Caps Lock — rapid flurry |
| Vera Static | CRT Phantom | Channel Flip — blink strike |
| Dredge Collab | Puppet Host | Second Seat — delayed puppet hit |
| Solstice Ban | Mod Hammer | Final Warning — overhead slam |
| Wisp Donate | Hype Train | Hype Train — speed buff on hit |

## Prototype scope

Included: acceleration-based movement, jump, crouch, light/heavy/special, block, hitstop, hit reactions, health bars, timer, round win, 20-character select, vs CPU, local versus. Each fighter uses original illustrated full-body art with idle and attack poses, consistent lighting, faces, clothing, and props. The arena is an illustrated studio stage.

Not included yet: online play, photographed sprite sheets, or a full combo cancel system.
