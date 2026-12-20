# Valinor - notes for Claude Code

Valinor is Stefan's personal Middle-earth game: a 3D platformer and Kingdom Hearts II-style action game in the browser, built on three.js. It's for playing at home only. It will never be released.

## Run it
- From the repo root (`C:\Users\Stefan\game`): `serve.cmd` (or `serve.ps1`), then http://localhost:8000/valinor/
- As its own Windows program: `valinor\app\bin\Valinor.exe` (WebView2, serves the folder at https://valinor.local/). Rebuild with `valinor\app\build.ps1` only after changing `app\Valinor.cs`.
- Jump straight into a level: `?play=moria` (a `loc` name, or a level name without spaces such as `OVERLORDCUP`) or `?play=12` (an index into `LEVELS`, counting from 0). Useful extras: `&sim=6` (plays 6 s first, invincible), `&waitmodels=1` (waits for your own models before the sim), `&at=160`, `&look=retro|hd`, `&models=balrog`, `&qa=1`, `&info=1`, `&prof=1`, `&cam=s,x,y,ls,lx,ly`, `&spawn=o,E,H`, `&autofight=1`. The full list is in `src/99-boot.js`.
- This laptop has no Python or Node. Check your work with serve.ps1 and headless Edge (screenshots, `--log-file` for console errors) and the smoke test below. Don't install anything to test.

## How the code is laid out
- `index.html`: markup only (screens, HUD, pause menu), plus the smoke-test hook and the loading screen's CSS in `<head>`. The game's scripts are `defer`red (same order, same shared scope), so the loading screen paints first.
- `src/loader.js`: the loading screen ("Awakening the Trees", `ui/loading.jpg`), loaded at the top of `<body>`, not deferred. The game reports its stages to it (`LOAD.set/end/skip/all`, in `99-boot.js` and `loadLocalAssets`); `LOAD_W` weights the bar by how long each stage takes (`&prof=1` logs the times). Off with `smoke=1`, `mapshot=`, `cam=` or `noload=1`; `?loadtest=1` holds it on screen; `?play=` hides it as the level starts.
- `css/valinor.css`: all styles.
- `lib/`: three.js r128 (global `THREE`), GLTFLoader, FBXLoader, SkeletonUtils, fflate, the font. Valinor uses this copy, not the root `lib/three` (r186). Don't upgrade three.js unless asked.
- `src/NN-name.js`: the game, as **classic scripts loaded in order** by `index.html`. They share one global scope, exactly as if they were one file. Each file starts with `'use strict';` and is grouped into sections under `// ====` banners.
- `src/98-levels-list.js`: the `LEVELS` list. It loads after every level file because its entries call their layout functions.
- `src/99-boot.js`: the only place top-level start-up code runs, and where the test options in the address are read.
- `tools/`: `smoke.html` and `smoke.ps1` (the smoke test), `smoke-baseline.txt`, `kitview.html` (looks through a UT2004 kit).

## Rules for changing code
- **No ES modules, no `import`/`export`, no bundler, no npm.** Classic scripts only.
- **Load order matters.** Top-level code in a file must not call a function, or read a `const`/`let`/`class`, from a later file while the page loads. Calls from inside functions that run later (`frame`, `step`, `startGame`, event handlers) are fine. A top-level `setTimeout` or promise can also fire between files, before later files exist. Start-up work goes in `99-boot.js`.
- **New system = new file.** Give it the next free number after the last level file and before `98`, add its `<script src>` to `index.html` in the right place, and start it with `'use strict';` and a banner.
- Keep files under about 1,300 lines. If one grows past that, say so and propose a split at a banner.
- Match the existing style: compact lines, short plain-English comments that say what something is in the game ("the Balrog's whip lash"), and named tables of data rather than code.
- Everything from another game (models, levels, textures, fx, sabers) is optional and git-ignored. **Every feature must still work when those files are missing**, falling back to Valinor's own shapes. Never commit anything in those folders except their READMEs.
- Stefan runs the Blender conversions himself (`C:\Users\Stefan\bfme\tools\Convert-*.ps1`). Prepare the files, then ask him to run them. Never run Blender.
- Work on a branch and land it as a pull request into `main`. Stefan merges.

## Design decisions (keep to these unless Stefan changes them)
- Keep the bright, saturated Kingdom Hearts colours. Don't drift towards grey, gritty or realistic grading. When another game's models or textures come in, re-tone them brighter to match (`toneTex`, `propTint` in `src/17-local-models.js`). Swap generic nature, not landmarks: keep each place's signature buildings and colours (Rivendell's pink, gold and sea-green trees).
- The benchmark is the hand-built Middle-earth levels: Weathertop, inside Orthanc, Helm's Deep, Bree, Minas Tirith, Mordor and Mount Doom. New places should match their paths, brickwork, stonework, buildings and colour.
- Build Hobbiton's houses in Valinor's own materials and shapes, not imported models. Only Overlord's plants and oaks are used there. For any visible building, check its front, sides and back in screenshots.
- Stefan's Beleriand concept paintings are the brief for the Beleriand places: match them. Always open every attachment Stefan sends before building.
- Each place gets a medium open map in the style and feel of its UT2004 map (materials, some models, particles, lighting), fitted to Middle-earth, with a target to reach. Not a copy of the map. Match each UT2004 map to the level it suits (see `levels/README.md`). Don't reuse one map's kit for an unrelated place. The mines may be darker. Everything else stays bright.
- The Bridge of Khazad-dum has one bridge, seen from the halls, and no lifts.
- Enemies come from Kingdom Hearts II and Overlord only. KH1, Re:CoM, Birth by Sleep and Fable were dropped. Never write a custom decoder for a game's file format.
- The Colosseum has one round per kind of foe, as a test bed for each enemy's moves.
- Extracted assets stay on this computer (see the rule above).

## Where things live
| What | Table / function | File |
| --- | --- | --- |
| The list of every level | `LEVELS` | `src/98-levels-list.js` |
| Level building helpers and content | `crateList`, level layouts | `src/08-levels.js` and each place's own file (below) |
| Colosseum trials and cups | `ARENA_TRIALS`, `KH2_FOES`, `OV_FOES`, `KH_CUPS` | `src/08-levels.js` |
| Each place's look (sky, fog, textures, scenery) | `THEMES` | `src/06-themes.js` |
| Map stops and the painted map | `NODES`, `WORLD_PIC` | `src/15-worldmap.js` |
| Own-model slots, local asset loading, re-toning | `MODEL_SLOTS`, `LOCAL_ASSETS`, `toneTex` | `src/17-local-models.js` |
| Scenery model turns | `PROP_TURN` | `src/17-local-models.js` |
| Beleriand UT kits | `BEL_KITS`, `BEL_UT` | `src/23-war-of-wrath.js` |
| Whole UT2004 maps | `UT_PLACES` | `src/27-ut-maps.js` |
| KH-style combat, powers, techniques | `KH`, `KH_POWERS`, `KH_TECHS` | `src/32-kh-combat.js` |
| Game state and cheats | `gs`, `cheats`, `state` | `src/09-state-input.js` |
| Starting a level | `startGame()` | `src/10-player.js` |
| Per-frame update order | `step()`, `frame()` | `src/16-main-loop.js` |
| The QA scan (`&qa=1`) | `qaScan()` | `src/32-kh-combat.js` |

### Places and bosses: which file
The file names follow the old sections, so many places live in a file named after something else. Search for the place's layout function (`shireLayout`, `breeLayout`, ...) to be sure.
| Place or boss | File |
| --- | --- |
| Minas Tirith's circles (the first levels) | `src/05-geometry.js`, `src/08-levels.js` |
| The platformer Balrog (whip lash, fire), dragons, orcs, Shelob | `src/11-foes.js` |
| Weathertop and the Witch-king duel, the Nazgul in Hobbiton, the Fellowship, Mount Doom's lava | `src/12-weathertop.js` |
| Sauron and the White Tree (platformer) | `src/13-sauron.js` |
| Oakvale, Rivendell in the Fable gorge | `src/18-fable-levels.js` |
| Mirkwood (Tokara version) | `src/19-mirkwood.js` |
| Edoras | `src/20-edoras.js` |
| Helm's Deep, Hobbiton, Mordor, Mount Doom, the Escape | `src/22-helms-deep.js` |
| The War of Wrath, Beleriand's inside levels, the old Angband (`?layout=anfauglith`) | `src/23-war-of-wrath.js` |
| The old Gondolin, its Fall (`?layout=fall`), the Watcher, Bree, Mirkwood (primeval), the Colosseum, the Pass of Cirith Ungol, Rivendell, the Ford of Bruinen | `src/25-gondolin.js` |
| Erebor and the Treasure Hall, the Colosseum's own foes and their attacks, the Barrow-King, the Deeping Wall, Balin's Chamber, the Stairs of Cirith Ungol, Osgiliath, the Mines of Moria | `src/26-erebor.js` |
| The Kingdom Hearts II Balrog boss (its whip, charges, You Shall Not Pass) | `src/28-game-fx.js` |
| Isengard, the March of the Ents | `src/30-isengard.js` |
| The Bridge of Khazad-dum, the Fall; the KH-style Witch-king, Sauron and Saruman; wargs | `src/31-moria-bridge.js` |
| KH fighting, its effects, the Uruk-hai | `src/32-kh-combat.js` |
| Menegroth's inside, the Thousand Caves: one level of winding banks either side of the Esgalduin's gorge, zig-zagging over its bridges to Thingol's hall (each bank pinched off by the cave wall: `MG.PINCH`), after `concept/menegroth-caves.png`. The cave homes line both banks wherever the wall allows a front: where it curves, the front stands where the rock comes furthest out, carved returns back into it | `src/34-menegroth.js` |
| Nargothrond's climb from the bridge to the doors (the courtyard, the rampart walks, the high path, the three tiers in the cave mouth: `NG_WALKS`, `ngPadExact`), after `concept/nargothrond-gate.png`; the doors themselves after `concept/nargothrond-doors.png` (`?layout=adara`: the old one on the UT2004 map). Its broad trees are Rivendell's birches (`elfBirches`), the pines on the west rocks UT2004's (the nature kit's own online), no bushes: flat lawn, a tuft or two | `src/33-nargothrond.js` |
| The nature kit, shared by the outdoor places: rounded boulders (`nkBoulderGeo`, `nkStack`), rock outcrops in one mass each (`nkOutcrop`: Nargothrond's rock, as Stefan doesn't like boulders stacked up), rock with moss on its tops (`nkRockMat`), ivy curtains, cloud-crowned trees, weeping willows (`nkWillows`), reed beds (`nkReeds`), bushes, grass, flowers, draped moss, rounded blocks | `src/35-nature-kit.js` |
| The Beleriand kit: a place built the Nargothrond way from a table of its own (`BK_PLACES`: ways as curves, oval courts, the land falling away from them, the three fights; paving in courses, swept walls, round towers with conical caps, bridges, outcrops, firs, water, falls, smoke columns `smokeCol`, plank catwalks on posts or hung `catwalk`; a cavern roof with openings to the sky `cavern`, light shafts with drifting dust `shaft`; the dwarven pieces: chamfered blocks `dblock`, stepped arches (`arch: 'step'`), carved fronts `carve`, stepped gables, tiered halls `facade`, portcullises, iron sconces); the land dressed the way Nargothrond's is (`S.dress`: clumps of trees on the ledges near the route, trees along the ways, woods further out, tufts; never within 14 m of the start). The trees everywhere (the places' own `fir` and `utFir` too) are Rivendell's: Overlord's birches with tinted leaves (`elfBirches`, colours `S.leaf`), then UT2004's Antalus trees, then the nature kit's; snowy pines where it snows. `bkLayout` / `bkBuild` / `belkUpdate`; `?layout=<old>` (`BK_OLD`) gives a place as it was; `&bkdbg=s,x` logs the walls and ground at a spot (testing) | `src/36-bel-kit.js` |
| Tol Sirion after `concept/tolsirion.jpg`: the cliff path, the long bridge, the S-bend up the isle's face to the gatehouse, the bailey under the white tower (`TS`; `?layout=goopgod`: the old one) | `src/37-tolsirion.js` |
| Vinyamar after `concept/vinyamar.jpg`: the clifftop bastion, the cliff path and its bridge over the stream, the cove and quays, the quay stair to the tower square, the grand stair in two flights to Turgon's forecourt; spiral-wound towers, snail-shell scrolls (`VN`; `?layout=desertisle`: the old one) | `src/38-vinyamar.js` |
| Hithlum as Eithel Sirion after `concept/hithlum.jpg`: the snowy cliff road, the causeway on two arches to the outer gate, the barbican yard, the wall road and its bend, the middle ward, the last ramp through the inner gate to the upper ward before the keep; snow instead of moss everywhere (`HL`; `?layout=grassyknoll`: the old one) | `src/39-hithlum.js` |
| Angband after `concept/angband-fortress.png` (Stefan's second painting; `concept/angband.jpg` was the first): from the gargoyle's rock over the long bridge on its arches (gothic lamp spires along both parapets) high over the lava river's gorge, the lava pouring down the cliff beside its end; the forecourt before the great pointed gate in the fortress's black front, lava running down its stone in bright cracks (`TX.anFort` / `TX.anFortGlow`), slender spired towers crowding up the cliff; through the gate into the inner ward, up the ramp to the terrace before the keep's burning door. The poison valley glowing acid green to the west, jagged crags (`crag`) all round, a crimson sky. Lava burns and throws you back (`AN`; `?layout=anfauglith`: the old road and gate, `angbandLayout` / `buildAngband`) | `src/40-angband.js` |
| Himring after `concept/himring.jpg`: the cobbled path up the hill's south-east face in an S-bend to the ledge, on up to the gatehouse in the curtain ring, the bailey, the ramp to the inner ward before the keep's round tower (`HM`; `?layout=arctic`: the old one) | `src/41-himring.js` |
| The Havens of Sirion after `concept/sirion.jpg`: in at the land gate's swan-neck arches to the market, along the long quay past the moored swan ships, over the footbridge and the reed isle's boardwalk, the little stone bridge to the willow isle, the footbridge to the far bank and Elwing's quay before her hall (`SR`; `?layout=dawn`: the old one). The swan ships are `belShip` (`src/23-war-of-wrath.js`) | `src/42-sirion.js` |
| Belegost after `concept/belegost.jpg`, laid out round the painter's view from the grand stair's foot: from the cave's mouth up to the round bastion, over the great bridge on one arch across the chasm, through the twin-pinnacled gatehouse, up the cliff stairs and over the little bridge above the ravine's fall to the stair's foot, up the grand stair between the tiered halls to the royal forecourt; the rock between the chasm and the stair kept low (`BG.LOW`) so the bridge is seen from there; a cavern open to the sky, mist rising from the chasm, snow falling through the openings and drifting under them (`BG`; `?layout=frostbite`: the old one) | `src/43-belegost.js` |
| Nogrod after `concept/nogrod.jpg`: from the barred door along the catwalk on its brackets, up the stair in the rock to the forge forecourt, over the stone bridge with its braziers to the watchtower terrace, up the cliff stair to the balcony, back over the high bridge to the furnace terrace among the smelters. Two side ways for a reward (`crates` in its table, placed by the level's `content()`): down under the stone bridge over bracket platforms, and along a ledge and a fallen beam onto the watchtower's roof (`NG2`; `?layout=antalus`: the old one) | `src/44-nogrod.js` |
| Gondolin at peace, a place to explore with no foes, after `concept/gondolin-*.jpeg`: its ways, its land and its pictures. In by the caves under the mountains (`GC_CUT`, `gcCut`: the old workings, the plank bridge over the chasm, the crystal cavern, two tunnels that meet again, the cart shaft, the last hall), the ravine with the Seven Gates, the lookout, the road down to Tumladen, the round pool, the causeway (a sloping bridge: `gcCause`), the gatehouse and wall, the streets of the Fountain and the Harp, the grand stair's two lanes, the King's Square and the hall's portal (the goal). No banners here: Stefan doesn't want pop-ups as you reach places (`GC`: the numbers to tune; `GD_FALL` in `src/08-levels.js`; `?layout=fall`: the old one). A place with no fights is `peaceful` in the kit (`peaceUpdate`: checkpoints, the goal, putting you back) | `src/49-gondolin.js` |
| The white city kit, for Gondolin and any white city to come, after `concept/gondolin-kit.jpeg`: six kinds of house in variants (`WC_HOUSES`; 7 is a plain one for back streets), the curved townhouse that follows its street (`WC_BAYS`, `town` in `wcStreetFront`), the street's pieces (`WC_PIECES`, `wcSwan`), the street-front filler (`wcStreetFront`). One material for all of it (`wcMat`; what a face is made of goes with its corners: `WC_LOOK`), each kind one draw near and one far (`wcCity`: `put`, `st`, `piece`, `flush`, `update`) | `src/50-white-city.js` |
| Gondolin's caves, in the style of the Mines of Moria (Stefan asked for that): shoring, lamps, crystals, the waterfall and stream, rails and carts (`gcCaves`), their light and haze (`gcCaveLight`) | `src/51-gondolin-caves.js` |
| Gondolin's building (`gcBuild`): the Seven Gates, the causeway, the wall, the streets (closed in by the houses' fronts, `fronts`: keep them without a gap), the squares, the hall and tower, the city over the roofs. Its trees are Rivendell's birches (`elfBirches`, lifted a little as the light is low), Glingal's and Belthil's leaves gold and silver The canals (`GC_CANAL`, `gcCanals` in 49) run out to the wall, with a bridge where a street crosses (`canalGap`); the other Houses' halls are landmarks over the roofs (`hall`) | `src/52-gondolin-city.js` |
| Gondolin's great pieces: the causeway's ribbons and gatehouse, the grand stair's cascade, swans and terraces (`GC_TERR`), the King's Square with its fountain, Glingal and Belthil and the arcades, the hall's front and Turgon's tower (`gcCausewayDress`, `gcGrandStair`, `gcKingsSquare`, `gcKingsHall`; `wcHang`: a great banner) | `src/53-gondolin-heroes.js` |
| Ancalagon the Black in the air (`?layout=fly`; the arena, Vingilot and his look are shared with the fight on foot) (`ANC`: the numbers to tune): he rises from the waist out of the middle peak's crater and never leaves it (his hips pinned there, turning from the waist up to `TURN`); you fly only in the air in front of him (`ARC`, `RMIN` to `RMAX`) with the camera always behind you looking in (`ancFly`, `ancDash`, `ancCam`, which tries a few spots for the clearest view past his wings); his body is solid (`ancBody`: round masses on his bones; `ancCloud`: points off your own model's skin; `ancSolid`); the arena (`ancBuild`), Vingilot your ally sweeping before him (`ancUpdate`). Hooks into the old fight's code in `23-war-of-wrath.js` (`buildWrath`, `updateWrath`), `10-player.js`, `14-hud.js` and `32-kh-combat.js`, each behind `ancOn()`; `?layout=ring`: the old fight on Vingilot's ring | `src/45-ancalagon.js` |
| Ancalagon's fight (`ANCB`: the numbers to tune): his weak points on his skin's surface on your side (`ancPoints`), harm only at open ones (`ancHarm`), the air combo closing in to just outside him (`ancAttack`), magic (`ancCast`), his attacks (`ancStart` / `ancFight`), lava rocks, bats, the reaction commands (`ancReact`), the finish (`ancCine`); seeing it: rings on his weak points (`ancMarks`), each blow's burst and numbers (`ancHitFx`), his warnings in a line under his bar (`ancSay`); `&autofight=1` (`ancAuto`), `&ancatk=breath` forces an attack (testing) | `src/46-ancalagon-fight.js` |
| Ancalagon on foot, the default (`ANCG`: the numbers to tune): the crown of Thangorodrim as a heightfield (`ancgLayout`, `ancgLand`: the crater, the rim open towards him, rock walls round the rest, ledges and pillars as blocks), dressed by `ancgBuild` (his talons gripping the lip); him smaller (`ANCG.SC`), hips held in the crater at the rim's height, bowing from the waist to bring his head down; his weak points are foes of their own in `URUKS` (`AG.parts`: head, heart, two claws) so the usual combo, magic and reaction scan reach them, harm through `ancgHarm`; his attacks (`ancgStart` / `ancgFight`), lava rocks (`ancgRock`), the reaction commands (`ancgReact`, routed from `ancReact`), the finish (`ancgCine`), the camera (`ancgCam`), `&autofight=1` (`ancgAuto`, its keys through `AG.press`). Hooks behind `ancGround()` in `10-player.js`, `14-hud.js`, `32-kh-combat.js`, `09-state-input.js`, `23-war-of-wrath.js` (`wrathLayout`) and `45-ancalagon.js` | `src/48-ancalagon-ground.js` |
| Each place's air, round you as you go (`ATMOS` by theme, `ATMOS_BEL` / `ATMOS_IN` for Beleriand by place): pollen, dust, leaves, fireflies, mist, sea haze, ash, embers, drips, snow, wind, distant flocks of birds or gulls; `updateAtmos` from the main loop | `src/47-atmosphere.js` |

## Before you say it's done
1. No console errors on the map or in the level you changed (headless Edge `--log-file`).
2. Run the smoke test (`powershell -ExecutionPolicy Bypass -File valinor\tools\smoke.ps1`, about 40 minutes, or `-Only 3,7` for a few levels; or http://localhost:8000/valinor/tools/smoke.html). No level that passed in `tools/smoke-baseline.txt` may fail. Update the baseline only when asked.
3. For anything visual, take a headless Edge screenshot of the level and look at it.
4. If you changed how something plays or which keys do what, update `valinor/README.md` in the same plain style.

## Known traps
- Hoisting across files (see "Load order matters"). The split needed three statements moved to load late: the `LEVELS` list (now `98-levels-list.js`), `buildBeleriand();` and `setTimeout(syncPauseBtns);` (both at the top of `99-boot.js`).
- BFME models face sideways: their `MODEL_SLOTS` entries need `turn: -Math.PI / 2`. BFME files often carry spare corpse or skeleton meshes (a rainbow grid means a missing texture) and stray clips: list the glb's mesh and clip names and set `hide` / `anims` in `MODEL_SLOTS` instead of asking for a reconvert.
- Every level's scenery is built at once at its own world offset (`CX:` in `LEVELS`). A new level needs a `CX` no other level uses.
- `&sim=` runs before your own models finish loading, so their animations don't play in it. Add `&waitmodels=1`.
- Many lines are very long. Never add a `// comment` after a statement you changed mid-line (it swallows the rest of the line). Use `/* */` or a line of its own. A syntax error only shows as "Unexpected end of input".
- Headless Edge: run it from bash and wait for it, because from PowerShell it hands itself off and returns at once. Don't use `--virtual-time-budget` for long runs (a pending download freezes its clock). `smoke.ps1` passes `--disable-background-timer-throttling` and friends, or a headless page's timers crawl and timeouts never fire.
- `serve.ps1` serves one request at a time and can hang on a half-closed connection under the smoke test's load. `smoke.ps1` restarts it. If it hangs in normal play, say so rather than working around it. It can also stop answering after the laptop sleeps: start it again.
- PowerShell: `${...}` inside double-quoted strings is expanded, so write JS template literals with single-quoted here-strings or the Edit tool. Commit messages go through `git commit -F file`.
- Outdoor places: Stefan wants curved, organic shapes. No rectangular terraces, straight cut faces of the heightfield or grid-aligned paving, and no fluted columns or vertical-streak rock. Round the edges, and let moss grow on surfaces facing upwards. Use the nature kit (`src/35-nature-kit.js`) for rock and foliage.
- (Stefan: add anything else Claude Code keeps getting wrong here.)
