# Your own character models (only on your computer)

Put a `.glb` file here with one of these names and Valinor uses it instead of its built-in model:

| File | Who it replaces | Where you meet them |
| --- | --- | --- |
| `gandalf.glb` | Gandalf (his staff and lightsaber stay) | Every level |
| `balrog.glb` | The Balrog (and Hellkeep's, when it's copied into `hellkeep/models/` too) | Moria (boss, giant and waist-deep in the abyss) and the First Circle chase |
| `witchking.glb` | The Witch-king (his red lightsaber stays) | Weathertop |
| `shelob.glb` | Shelob, and (smaller) Mirkwood's spiders | The Pass of Cirith Ungol, and Mirkwood |
| `nazgul.glb` | The nine Nazgûl | Hobbiton |
| `orc.glb` | Orcs and goblins | Most levels |
| `eagle.glb` | Thorondor (Battle for Middle-earth's great eagle) | The Escape from Mount Doom |
| `tentacle.glb` | The Watcher's tentacles | The Watcher in the Water |
| `watcher.glb` | The Watcher's head, peering out of its pool (Battle for Middle-earth II's `mulrkr`) | The Watcher in the Water |
| `ent.glb` | Treebeard, Gandalf riding on his shoulder (Battle for Middle-earth II's `rutreeberd`) | The March of the Ents |
| `caldera.glb` | The crater of broken slabs and churning water it bursts up into (`excauldera`) | The Watcher in the Water |
| `cavetroll.glb` | The unarmoured cave troll (falls back on `troll.glb`) | Balin's Chamber |
| `armtroll.glb` | The armoured attack troll (falls back on `troll.glb`) | The Deeping Wall, Mordor |
| `orcarch.glb`, `orcpike.glb`, `orcbrute.glb`, `easterling.glb`, `haradrim.glb` | Mordor's own soldiers (each falls back on the nearest Uruk-hai model) | Mordor |
| `fellbeast.glb` | The fell beasts (a Nazgûl on a winged beast) | Minas Tirith |
| `horse.glb` | Shadowfax | The First Circle |
| `uruk.glb`, `lurtz.glb`, `theoden.glb` | The Uruk-hai, Lurtz and Théoden | Edoras (and the Uruk-hai at Helm's Deep) |
| `berserker.glb` | The Uruk berserkers with their torches | Helm's Deep |
| `saruman.glb`, `warg.glb` | Saruman and the wargs | Isengard |
| `gandalfw.glb` | Gandalf the White, while the White Wizard drive form lasts | Edoras and Helm's Deep |
| `frodo.glb`, `sam.glb`, `merry.glb`, `pippin.glb`, `aragorn.glb`, `legolas.glb`, `gimli.glb`, `boromir.glb` | The Fellowship | Rivendell |
| `livingmap.glb` + `livingmap.json` | The map: BFME II's War of the Ring board instead of the little diorama (make them with `Prep-Map.ps1`, then `Convert-Chars.ps1 livingmap`) | The world map, where you pick a place |

**Everything in this folder stays on your computer.** Git ignores it, so it's never pushed to GitHub or the public website. Only this README is in the repository.

## Scenery: `props/` (Battle for Middle-earth's trees, hobbit holes, Rivendell and Mirkwood)

`props/` holds Battle for Middle-earth's own scenery for the open levels, one `.glb` per model, and `props/index.json` lists them:

- **Hobbiton:** Bag End, hobbit holes, the Green Dragon, the mill, the Shire bridge, Shire trees, hedges, fences, bushes, flowers, grass and stones.
- **Rivendell:** the Last Homely House, elven houses, towers, the gazebo, the bridge, ruined walls, waterfalls, cliffs, mallorns and elven woods.
- **Mirkwood:** its dark trees, webbed trees, undergrowth, webs, egg sacs, the spider lair and Dol Guldur's tower.
- **Edoras:** Meduseld, the rocks breaking through its hill, the palisade, the gatehouse and its watchtowers, and the well. (The town's longhouses are Valinor's own: Battle for Middle-earth's Edoras pieces are all rocks. The trees are the Shire's.)
- **Minas Tirith:** the White Tree in the Citadel.
- **Isengard:** the warg pit, forge and watchtowers on the plain and along the cliffs of the ring, Saruman's statue, and the gate. Orthanc and its stair are Valinor's own. (BFME's ring wall pieces are too tall and thin to make a wall from, and its wall tower has only a placeholder picture.)
- **Helm's Deep:** the Deeping Wall with its culvert, Rohan towers at the gate, a hall of Rohan's by the top court, and Isengard's siege ladders. The Hornburg's courts, stairs, walls, Great Hall and tower and the causeway are Valinor's own. (Battle for Middle-earth's ramp is a short piece made for its own map; `eb_torch` and `rbcastfloor` are flat pieces it doesn't use.)

Each level uses whichever are there and builds its own shapes for the rest. Add `?props=none` to the address to compare with the built ones.

To make them (Blender and the W3D add-on, as for the characters):

```powershell
& C:\Users\Stefan\bfme\tools\Prep-Props.ps1      # pulls the models and their textures out of BFME II / RotWK
& C:\Users\Stefan\bfme\tools\Convert-Props.ps1   # turns each into props/<name>.glb and writes props/index.json
```

`Convert-Props.ps1` skips what's already converted, so it's quick to run again. Give it names to redo just those. If a model faces the wrong way, ask Claude to set its turn in `PROP_TURN` in `src/17-local-models.js`.

## How it works

- It only works when you start the game with `serve.cmd`. Browsers won't load models into a page opened straight from your files, and the public website never asks for them.
- The model is scaled to the right height and stood on the ground automatically. If it faces the wrong way, is the wrong size, or is too dark, ask Claude to change its `turn`, `height` or `glow` in `MODEL_SLOTS` in `src/17-local-models.js`. BFME models face sideways, so their slots already have `turn: -Math.PI / 2`.
- Bodies are drawn solid (BFME keeps its team-colour mask in the transparency channel). Parts named like fire, flame, cloud, flare, glow, light or eyes are drawn as glowing see-through effects instead.
- Other options in `MODEL_SLOTS`: `sink` (how much of it stays below the ground: the Balrog stands in the abyss), `fx` (the colour its fire and glow cards shine), `hide` (parts to leave out by name, like the Gandalf that comes riding BFME's Shadowfax) and `anims` (which clip to use where the usual names pick the wrong one).
- To test one model on its own, add `&models=balrog` (or a list, `&models=balrog,gandalf`) to the address.
- Animations are picked by name, so name your animations (Blender's Action editor) with these words in them:
  - **idle** (or stand, breath, ready): standing still
  - **walk** (or run, move, gallop, and BFME's `wala`): moving
  - **attack** (or smash, swing, slash, strike): attacking
  - **hurt** (or damage, stun): being hit
  - **die** (or death, dead, and BFME's `dtha`): dying (played once)
  - **jump** (or fall): in the air (Gandalf)

  Missing ones fall back to idle. Exact names don't matter otherwise: `Balrog_Smash_01` counts as an attack.
- To check it worked, open the browser's console (F12). Valinor lists the files it's using and the animation names it found.

## Getting a model out of BFME2

1. Open the game's `.big` archives with **FinalBIG** and search for the character (for example "balrog"). Extract its model `.w3d` files (skin and skeleton), its animation `.w3d` files, and its textures (`.tga` or `.dds`).
2. In **Blender**, install the **W3D import add-on** (from the OpenSAGE project). Import the skeleton, then the skin, then the animations.
3. Connect the textures if they didn't come through, and check each animation plays.
4. **File → Export → glTF 2.0**, format **glTF Binary (.glb)**, with **Animation** ticked. Save it here with the name from the table.

These models belong to EA and the Tolkien rights holders, so keep them for playing at home and don't share them.

## Sora's moves: `sora/` (Kingdom Hearts II's own animations for Gandalf)

In Edoras and Helm's Deep, Gandalf fights with Sora's own moves from Kingdom Hearts II (the Epic Games PC release): his ground and air combos, guard, dodge roll, spell casts, battle stance, run, jump and flinch. They're fitted onto Battle for Middle-earth's Gandalf (and Gandalf the White) when the level loads, so they need `gandalf.glb` too. To make them (with OpenKH in `C:\Users\Stefan\bfme\openkh`, the .NET 8 runtime and PowerShell 7):

```powershell
& C:\Users\Stefan\bfme\tools\Export-Sora.ps1
```

Kingdom Hearts belongs to Square Enix and Disney: like everything here, keep it for playing at home.

## The Colosseum's cups: `kh/` and `ov/`

The Colosseum has two lists: **Kingdom Hearts II** and **Overlord**, each a round for every kind of foe (choose the round to start from). Kingdom Hearts II's Heartless, Nobodies and the Coliseum's champions come from `kh/`, each with its own model and every move. Make them with OpenKH (no Blender needed):

```powershell
pwsh C:\Users\Stefan\bfme\tools\Export-Heartless.ps1
```

The same script makes **Sora** (`P_EX100.fbx`) and his Kingdom Key (`W_EX010_10.fbx`). With them in `kh/`, press **H** on the map or in the pause menu to play as Sora instead of Gandalf (the game starts again with him). His model is big (about 140 MB), so the first load takes a while.

The Overlord list uses Overlord's own characters, with every move, from `ov/`. Make them with Blender and the Overlord ripper, then copy the models the cups use (`OV_FOES` in `src/08-levels.js` lists them) from `C:\Users\Stefan\bfme\overlord\out\chars\<pack>\` into `ov/`:

```powershell
& C:\Users\Stefan\bfme\tools\Convert-Overlord.ps1 chars
```

## Your own map: `worldmap.png`

A painted map of the whole west, Beleriand and Middle-earth in one picture, saved here as `worldmap.png` (or `.jpg`), takes the War of the Ring board's place. The game darkens and deepens its colours, blends out its own lettering and writes the names again in dark letters, and raises its mountains from the picture itself. Where each place sits on it, where its own lettering is, and the names, are in `WORLD_PIC` in `src/15-worldmap.js` (set for the 1731 × 908 map); another picture can bring its own in `worldmap.json`. `?mapshot=1` shows the whole map from above.

## Beleriand on the board: `beleriand.jpg`

West of Ered Luin the map goes on into Beleriand. With the War of the Ring board in, it's painted from the board's own ground pictures. To use your own painting instead, start from `beleriand-guide.jpg` (open the game with `?belguide=1` to see it again): it is Beleriand's exact frame, 1680 × 1320, with Middle-earth's land shaded grey where it covers it. Paint over it keeping everything where it is, and save it here as `beleriand.jpg` (or `.png`). Only the land is used: the coastline, rivers and names come from the picture, and the hills from the game.

These Colosseum models are big, so the game only fetches them when a cup starts. A foe whose model isn't here fights in Valinor's own stand-in shape. Overlord belongs to Codemasters and Triumph Studios: keep it at home too.
