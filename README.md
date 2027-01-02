# Streamer Fight

Playable 2D browser fighting-game prototype. Two fighters, keyboard controls, a 20-character select screen, and a studio arena. Fighters are articulated low-poly rigs: elbows bend, hands reach, and a grab closes on the opponent through the lift, release, throw, and landing.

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
- Special: `H` (hold Forward or Down for extra specials)
- Grab: `G`
- Block: `L` or Left Shift

**Player 2** (versus mode)
- Move: Left / Right arrows
- Jump: Up arrow
- Crouch: Down arrow
- Light: `U` or Numpad `1`
- Heavy: `I` or Numpad `2`
- Special: `P` or Numpad `4`
- Grab: `Y` or Numpad `5`
- Block: `O` or Numpad `3`

## Fight systems

- Combo strings: land the fighter’s listed button string. After a connecting hit, a cancel window lets the next string button or Special come out early.
- Combo specials: during that cancel window, press Special to chain into the fighter’s combo special.
- Grabs and throws: press Grab at close range. Throws beat block. Both players grabbing at once is a throw tech.
- Fatalities: after a KO, **FINISH THEM** appears. Enter that fighter’s fatality input before the timer ends. The finisher tears off one rigged arm or leg; the remaining body stays readable, and the detached limb flies off as its own piece.
- Grabs show the reach, the elbow bend, and the hands closing on the opponent. The hold tracks a short struggle, then the throw lifts, releases, and lands without spinning the whole body.
- Brutalities: KO with the fighter’s listed brutality condition to skip the finish window and play a brutality.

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

## Grabs, fatalities, and brutalities

| Fighter | Grab / throw | Fatality | Brutality |
| --- | --- | --- | --- |
| Grubb | Dumpster Clutch / Alley Toss | Nest Feast — Down Down Forward Special | Swarm Finish |
| Vexa Quill | Input Grab / Frame Drop | TAS Execution — Forward Forward Light | Perfect Skip |
| Mute Mira | Mute Hold / Silence Slam | Permanent Mute — Back Forward Down Special | Far Mute |
| Ruckus Boone | Raid Collar / Furniture Toss | Raid Wipe — Down Forward Down Heavy | Armored Close |
| Nyx Vale | Staff Hook / Clip Toss | Viral Upload — Forward Down Forward Special | Long Clip |
| Hexa Volt | Cable Wrap / Packet Drop | Total Disconnect — Down Back Down Special | Late Packet |
| Brick Overlay | Overlay Grab / Rent Due | Account Closed — Forward Down Back Heavy | Unpaid Toss |
| Lumen Peck | Tripod Lock / Softbox Slam | Blinding Take — Back Back Forward Special | Long Light |
| Silt Modem | Cable Hitch / Modem Toss | Connection Lost — Down Down Down Heavy | Handshake End |
| Juno Patch | Restraint / Cart Flip | Flatline — Down Forward Light | Patched Out |
| Cobalt Drift | Phase Grip / Archive Drop | File Corrupt — Back Down Forward Special | Phase Out |
| Marrow Mic | Collar Mic / Stage Dive | Last Episode — Forward Forward Heavy | Hot Close |
| Pippa Loop | Timeline Grab / Hard Cut Toss | Final Cut — Back Forward Light | Undo Close |
| Otto Buffer | Wheel Lock / Spinner Toss | Infinite Load — Down Back Forward Special | Wheel End |
| Kite Ledger | Clipboard Clamp / Spreadsheet Slam | Divide by Zero — Down Forward Down Light | Bad Cell End |
| Nox Flood | Keyboard Clutch / Chat Toss | Chat Ban — Forward Down Down Special | Caps Close |
| Vera Static | Antenna Grab / CRT Toss | Signal Lost — Back Down Back Special | Flip End |
| Dredge Collab | Dual Hold / Puppet Toss | Off Script — Forward Back Forward Heavy | Second Seat End |
| Solstice Ban | Gavel Lock / Timeout Toss | Ban Hammer — Down Down Back Special | Overhead End |
| Wisp Donate | Train Hitch / Hype Toss | Last Donation — Forward Forward Special | Hype Close |

## Prototype scope

Included: acceleration-based movement, jump, crouch, light/heavy/special, block, hitstop, hit reactions, health bars, timer, round win, 20-character select, vs CPU, local versus, combo strings, cancel windows, combo specials, grabs/throws, fatalities, and brutalities. Each fighter is an articulated low-poly rig with elbow bends, reaching hands, and grips that track the opponent through the throw. The arena is an illustrated studio stage.

Not included yet: online play. Finisher animation reuses the rigged bodies, with cinematic spacing, FX, and fatality dismemberment.
