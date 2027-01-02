'use strict';
// =====================================================================
//  THE LEVELS: every level in the game, in order (?play=N counts from 0 here). This file loads after
//  the level files and just before 99-boot.js, because each entry calls its place's layout function.
// =====================================================================
const LEVELS = [
  {
    name: 'THE FIRST CIRCLE', sub: 'RIDE OF SHADOWFAX', loc: 'mt', next: 'CLIMB TO THE SECOND CIRCLE', R: 50, Y0: 0, base: -26, wallH: 12, fog: 0x2c1a48, ride: true,
    floors: [[-16.6, 46, -3.5], [50.5, 80, -3.5], [80, 98, .4], [98, 124, -3.5], [128.5, 140, -3.5], [144.5, 205, -3.5], [205, 222, -.4], [227, 258, -3.5], [262.5, 1e9, -3.5]],
    pillars: [],
    bars: [[18, -3.5, .3], [26, -.3, 3.5], [34, -3.5, 3.5], [40, .8, 3.5], [58, -3.5, -.5], [64, .5, 3.5], [72, -3.5, 3.5], [104, -3.5, .2], [110, -.2, 3.5], [117, -3.5, 3.5], [133, -3.5, 3.5],
      [152, -1.5, 3.5], [160, -3.5, .8], [168, -3.5, 3.5], [180, -.5, 3.5], [190, -3.5, -.3], [212, .9, 3.5], [233, -3.5, 3.5], [240, -3.5, .3], [247, -.3, 3.5], [270, -3.5, .5], [277, -.5, 3.5], [284, -3.5, 3.5]],
    dz: [{ s0: 48, s1: 100, int: 2.7 }, { s0: 205, s1: 286, int: 2.3, multi: 240 }], d3: 222,
    balrogs: [{ r0: 146, r1: 203, seq: ['smash', 'crack', 'smash', 'sweep', 'smash', 'crack'] }],
    content() {
      crateList([
        ['b', 8, 0], ['b', 10, 0], ['b', 12, 0], ['q', 22, 2.2], ['r', 30, -2.4], ['b', 37, -2], ['b', 37, 2], ['p', 44, 0],
        ['b', 53, -2], ['b', 55, -2], ['b', 61, 2], ['c', 68, 0], ['t', 76, 1.5], ['b', 76, -1.5],
        ['b', 84, 2.4], ['b', 88, 2.4], ['q', 92, 2.4], ['l', 95, 2.8], ['b', 101, 2], ['n', 114, -2], ['b', 114, 2], ['b', 121, 0],
        ['r', 136.5, 2], ['c', 148, 0], ['b', 156, 2], ['b', 164, -2], ['q', 174, 0], ['t', 185, -2], ['b', 186, 2], ['p', 196, 0],
        ['b', 208, 2.4], ['b', 216, 2.6], ['q', 219, 1.6], ['c', 230, 0], ['b', 236.5, 2], ['b', 244, -2], ['b', 255, -1.5], ['b', 255, 1.5],
        ['n', 268, 2], ['r', 273, -2], ['b', 281, 2], ['q', 288, 0], ['b', 292, -2], ['b', 292, 2],
      ]);
      aLine(3, 6.5, 0, .8, 5); aLine(14, 16, 0, .8, 3); aArc(30.5, 37.5, -.5, .8, 2.6, 7); aArc(42.5, 52, 0, .8, 3, 8);
      aLine(56, 62, 0, .8, 6); aArc(68.5, 75.5, 0, .8, 2.6, 6); aLine(82, 96, 1.2, .8, 10); aArc(113.5, 120.5, -.8, .8, 2.6, 6);
      aArc(121.5, 129, 0, .8, 3, 7); aArc(130, 136, 0, .8, 2.6, 5); aArc(137.5, 146, 0, .8, 3, 7);
      aLine(150, 155, -2.5, .8, 5); aArc(164.5, 171.5, .5, .8, 2.6, 6); aLine(176, 183, -1.2, .8, 6); aLine(192, 202, 1, .8, 7);
      aLine(206, 211, .2, .8, 4); aArc(218, 228.5, .5, .8, 3, 8); aArc(229.5, 236.5, 0, .8, 2.6, 6); aLine(241, 243.5, 1.5, .8, 3); aLine(248, 251, -1.5, .8, 3);
      aArc(253.5, 264, 0, .8, 3.2, 8); aArc(280.5, 287.5, 0, .8, 2.6, 6); aLine(289, 295, 0, .8, 5);
      addOrc('grunt', 24, -2);
      addOrc('archer', 54, 2.8);
      addOrc('grunt', 61, -1.4, { patrol: { ax: 'x', amp: 1.4, sp: 1.6 } });
      addOrc('grunt', 100, -3, { ladder: true }); addOrc('archer', 106, 2.8); addOrc('grunt', 120, -3, { ladder: true });
      addOrc('grunt', 156, -2.6);
      addOrc('grunt', 164, 2, { patrol: { ax: 'x', amp: 1.2, sp: 1.8 } });
      addOrc('grunt', 175, -3, { ladder: true }); addOrc('grunt', 195, -3, { ladder: true });
      addOrc('archer', 210, 3);
      addOrc('grunt', 244, 1, { patrol: { ax: 'x', amp: 1.2, sp: 2 } });
      addOrc('archer', 266, -2.8);
      addOrc('grunt', 289, 0, { patrol: { ax: 'x', amp: 2, sp: 1.8 } });
    },
  },
  {
    name: 'THE SECOND CIRCLE', loc: 'mt', next: 'CLIMB TO THE CITADEL', R: 33, Y0: 22, base: -10, wallH: 12, fog: 0x34183e,
    floors: [[-16.6, 40, -3.5], [50, 92, -3.5], [104, 128, -3.5], [128, 140, .6], [140, 158, -3.5], [161.5, 1e9, -3.5]],
    pillars: [[42.6, 44.4, -1.6, 1.2, 0], [46.4, 48.2, .2, 3.0, .8]],
    dz: [{ s0: 15, s1: 50, int: 2.6 }, { s0: 88, s1: 140, int: 2.2, multi: 112 }, { s0: 142, s1: 180, int: 2.8 }], d3: 80,
    balrogs: [
      { r0: 52, r1: 92, seq: ['smash', 'crack', 'sweep', 'smash', 'sweep', 'crack'] },
      { chase: true, r0: 142, r1: 180 },
    ],
    content() {
      addPlat(95, 0, 0, { ax: 1.9, sp: 1.4 });
      addPlat(99, .2, 0, { crumble: true });
      addPlat(102, 0, -.4, { ay: .8, sp: 1.8, ph: .5 });
      crateList([
        ['b', 6, -1.5], ['b', 6, 0], ['b', 6, 1.5], ['q', 10, 2.4], ['bo', 13, -2.2], ['t', 17, 0], ['b', 18, -2], ['b', 18, 2],
        ['r', 22, 2.4], ['b', 26, -2.5], ['b', 26, -2.5, 1], ['q', 26, -2.5, 2], ['n', 30, 1], ['b', 31, -1], ['c', 35, 0],
        ['b', 43.5, -.2], ['q', 47.3, 1.6],
        ['b', 53, 1], ['b', 54, 1], ['t', 58, -2], ['b', 62, 2.4], ['b', 63, 2.4], ['p', 67, 0], ['i', 72, 1.8], ['i', 72, 1.8, 1],
        ['b', 77, -2], ['bo', 81, 0], ['b', 85, 2.4], ['n', 88, -1],
        ['c', 106, -1.5], ['b', 110, 2], ['b', 111, 2], ['t', 114, -2], ['r', 118, 0], ['b', 122, -2.5], ['b', 122, 2.5], ['q', 126, 2.6],
        ['b', 131, 2.2], ['n', 134, 1.4], ['b', 137, 2.6], ['c', 141, 1.5], ['p', 143, -1.5],
        ['b', 148, 1.5], ['b', 152, -1.5], ['n', 155, 0], ['q', 165, 0], ['b', 169, -2], ['b', 172, 2], ['n', 175, 0], ['t', 178, -1.5],
        ['q', 183, 0], ['ib', 186, -2.5], ['l', 186, -2.5, 4.6], ['b', 188, 2],
      ]);
      aLine(2, 5, 0, .7, 4); aLine(13, 13, -2.2, 3.6, 1); aLine(13, 13, -2.2, 4.5, 1); aLine(13, 13, -2.2, 5.4, 1);
      aLine(20, 24, 0, .7, 5); aArc(40, 42.6, 0, .7, 2, 4); aArc(44.4, 46.4, .7, .7, 2, 3); aArc(48.2, 50.2, 1.5, 1.6, 1.5, 3);
      aLine(55, 60, 0, .7, 6); aLine(81, 81, 0, 4.4, 1); aLine(81, 81, 0, 5.3, 1); aArc(92, 94, 0, .7, 2, 3); aArc(96, 98, 0, .7, 2, 3);
      aArc(100, 101, 0, .7, 1.5, 2); aArc(103, 104.5, 0, .7, 1.5, 3); aLine(128.5, 139.5, 2, .7, 9); aLine(143, 147, 0, .7, 5);
      aArc(158, 161.5, 0, .7, 2.3, 5); aLine(166, 170, 1, .7, 5); aLine(180, 185, 0, .7, 6);
      addOrc('grunt', 9, 0, { patrol: { ax: 'x', amp: 2, sp: 1.5 } });
      addOrc('archer', 20, 2.6);
      addOrc('grunt', 28, 0, { patrol: { ax: 's', amp: 1.6, sp: 1.2 } });
      addOrc('grunt', 37, -3, { ladder: true });
      addOrc('grunt', 52, 0, { patrol: { ax: 'x', amp: 2.2, sp: 1.8 } });
      addOrc('grunt', 57, -3, { ladder: true }); addOrc('grunt', 64, -3, { ladder: true });
      addOrc('archer', 70, -2.4); addOrc('archer', 72, 1.8, { y: 2 });
      addOrc('grunt', 78, 1, { patrol: { ax: 'x', amp: 1.8, sp: 2 } });
      addOrc('grunt', 84, -3, { ladder: true });
      addOrc('grunt', 110, 0, { patrol: { ax: 'x', amp: 2, sp: 2.2 } });
      addOrc('archer', 116, 2.6); addOrc('grunt', 121, 0);
      addOrc('grunt', 124, -3, { ladder: true });
      addOrc('grunt', 133, 2.2, { patrol: { ax: 's', amp: 1.5, sp: 1.3 } });
      addOrc('archer', 146, -2.4);
      addOrc('grunt', 150, 0, { patrol: { ax: 'x', amp: 2, sp: 2.4 } });
      addOrc('grunt', 163, 1, { patrol: { ax: 'x', amp: 1.6, sp: 2.6 } });
      addOrc('grunt', 171, 0);
      addOrc('archer', 187, 2.4);
    },
  },
  {
    // a Kingdom Hearts boss fight with Sauron in the Court of the Fountain at the top of the city (on a straight frame laid over the old round court)
    straight: true, roam: true, kh: true, name: 'THE CITADEL', sub: 'BEWARE THE DARK LORD', loc: 'mt', theme: 'citadel', next: 'RETURN TO THE MAP', R: 40, Y0: 44, CX: -40, CZ: 21, base: -10, wallH: 0, fog: 0x3a1424, winTitle: 'SAURON IS OVERTHROWN!',
    field: [-14.5, 14.5, -14.5, 14.5], start: [-10, 0],
    layout: { blocks: [[-1, 1, -1, 1, 12], ...Array.from({ length: 40 }, (_, k) => { const a = k / 40 * TAU, s = Math.cos(a) * 14.6, x = Math.sin(a) * 14.6; return [s - 1.2, s + 1.2, x - 1.2, x + 1.2, 6]; })],
      plazas: [{ s: 0, x: 0, y: 0, r: 13, waves: [['X']], title: 'THE COURT OF THE FOUNTAIN', boss: true, last: true, breach: [0, 0], bossHp: 1150, noAdds: true }] },
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { for (const [k, s, x] of [['q', -11, 5], ['su', -11, -5], ['b', 11, 0]]) addCrate(k, s, x, 0, 4); },
  },
  // ---- one level for each of the other places on the map; each ring sits far out on its own so they never see each other ----
  {
    // a Kingdom Hearts level like Helm's Deep: up the lane through Hobbiton, over the Water, round the Party Field to Bag End (see HOBBITON)
    straight: true, roam: true, kh: true, stepUp: true, camWalls: true, name: 'HOBBITON', sub: 'THE BLACK RIDERS', loc: 'shire', theme: 'shirekh', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 5000, CZ: 0, base: -6, wallH: 0, winTitle: 'KHAMÛL FLEES THE SHIRE!',
    ...shireLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { shireContent(this); },
  },
  {
    // the hidden valley, rebuilt like the film's model: over the gorge, up the terraces to the Last Homely House; find the
    // other eight of the Fellowship, who follow Gandalf once found (see RIVENDELL)
    straight: true, roam: true, stepUp: true, camWalls: true, name: 'RIVENDELL', sub: 'THE FELLOWSHIP OF THE RING', loc: 'riv', theme: 'rivkh', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 10000, CZ: 0, base: -6, wallH: 0,
    ...rivLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { rivContent(this); },
  },
  {
    // Rivendell's second level: the race to the Ford of Bruinen on Shadowfax, the Nine riding him down (see THE FORD OF BRUINEN)
    straight: true, curve: raceCurve, roam: true, ride: true, race: true, name: 'THE FORD OF BRUINEN', sub: 'RACE THE NINE', loc: 'riv', theme: 'ford', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 80000, CZ: 0, base: -6, wallH: 0,
    ...raceLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { raceContent(this); },
  },
  {
    // the Watcher in the Water before the Doors of Durin: cut down its tentacles, then strike the thing itself (see the Watcher)
    straight: true, roam: true, kh: true, name: 'THE WATCHER IN THE WATER', sub: 'BEFORE THE DOORS OF DURIN', loc: 'moria', theme: 'watcher', next: 'ENTER THE MINES', R: 40, Y0: 0, CX: 115000, CZ: 0, base: -6, wallH: 0, winTitle: 'THE DOORS OF DURIN OPEN!',
    ...watcherLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { watcherContent(); },
  },
  {
    // Moria's first level, a Kingdom Hearts level: caverns and tunnels in the spirit of Unreal Tournament 2004's Rrajigar mines (see the Mines of Moria)
    straight: true, roam: true, kh: true, stepUp: true, camWalls: true, name: 'THE MINES OF MORIA', sub: "DURIN'S BANE AWAKES", loc: 'moria', theme: 'minekh', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 15000, CZ: 0, base: -30, wallH: 0, winTitle: 'THE WAY TO THE BRIDGE IS OPEN!',
    ...mineLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { mineContent(this); },
  },
  {
    // Moria's second level: Balin's Chamber, goblins through the door in waves and then a cave troll (see BALIN)
    straight: true, roam: true, kh: true, balin: true, name: "BALIN'S CHAMBER", sub: 'DRUMS IN THE DEEP', loc: 'moria', theme: 'balin', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 100000, CZ: 0, base: -4, wallH: 0, winTitle: 'THE TROLL IS SLAIN!',
    ...balinLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { balinContent(this); },
  },
  {
    // Moria's second part: the goblins on the ledge, then the Balrog head on at the far end of the bridge; it ends with the
    // bridge breaking and both of them falling into the abyss (see THE BRIDGE OF KHAZAD-DÛM)
    straight: true, roam: true, kh: true, name: 'THE BRIDGE OF KHAZAD-DÛM', sub: "DURIN'S BANE", loc: 'moria', theme: 'khazad', next: 'THE FALL', R: 40, Y0: 0, CX: 65000, CZ: 0, base: -4, wallH: 0, bridge: true,
    ...khazadLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { khazadContent(this); },
  },
  {
    // Moria's third part: falling down the shaft with the Balrog, fighting as you fall
    straight: true, roam: true, kh: true, name: 'THE FALL', sub: 'INTO THE DEEP', loc: 'moria', theme: 'fall', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 70000, CZ: 0, base: -4, wallH: 0, winTitle: 'THE BALROG IS SLAIN!',
    ...fallLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() {},
  },
  ...ARENA_TRIALS.map((T, k) => ({
    // the Colosseum of Rohan, where Edoras stood: pick a trial and fight it round by round (see the Colosseum)
    straight: true, roam: true, kh: true, camRing: 17, name: T.name, sub: T.sub, loc: 'rohan', theme: 'arena', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 20000, CZ: 0, base: -4, wallH: 0, winTitle: T.name.replace('THE ', '') + ' WON!',
    ...arenaLayout(k),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { arenaContent(); },
  })),
  ...KH_CUPS.map((C, ci) => ({
    // Kingdom Hearts' Olympus Coliseum cups, in the same arena: choose a seed and fight on from it to the cup's champion (see openSeeds)
    straight: true, roam: true, kh: true, camRing: 17, cup: ci, name: C.name, sub: `${C.game} · A ROUND FOR EACH OF ITS ${C.seeds.length} KINDS OF FOE`, loc: 'rohan', theme: 'arena', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 20000, CZ: 0, base: -4, wallH: 0, winTitle: C.name + ' WON!',
    ...cupLayout(ci),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { arenaContent(); },
  })),
  {
    // the plain of Gorgoroth on foot, a Kingdom Hearts level: war camps of all Mordor's kinds, the Eye searching the ground, the far gate to reach (see Mordor)
    straight: true, roam: true, kh: true, stepUp: true, camWalls: true, name: 'MORDOR', sub: 'THE EYE IS SEARCHING', loc: 'mordor', theme: 'mordorkh', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 25000, CZ: 0, base: -6, wallH: 0, winTitle: 'YOU HAVE CROSSED GORGOROTH!',
    ...mordorLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { mordorContent(this); },
  },
  {
    straight: true, name: 'THE PASS OF CIRITH UNGOL', sub: "SHELOB'S LAIR", loc: 'ungol', theme: 'ungol', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 30000, CZ: 0, base: -30, wallH: 26,
    floors: [[-16.6, 44, -3.5], [47.5, 82, -3.5], [82, 98, .3], [98, 128, -3.5], [131.5, 166, -3.5], [166, 182, -3.5, -.2], [185.5, 1e9, -3.5]],
    pillars: [], bars: [],
    webs: [[24, -3.5, .2], [34, -.2, 3.5], [58, -3.5, 3.5], [68, -3.5, .4], [106, -.4, 3.5], [114, -3.5, 3.5], [122, -3.5, 0], [140, 0, 3.5], [150, -3.5, 3.5], [158, -3.5, .2], [196, -3.5, 3.5], [204, -.3, 3.5], [212, -3.5, .3]],
    shelob: { r0: 8, r1: 222 },   // she drops in behind you near the start and chases you all the way down the pass
    dz: [], balrogs: [],
    content() {
      crateList([
        // during the chase you can't see far ahead, so the crates sit at the sides: grab them or leave them
        ['b', 16, -2.4], ['b', 16, 2.4], ['q', 30, 2.4], ['b', 40, 2.4], ['c', 52, 2.4], ['r', 63, 2.4], ['b', 76, -2.4], ['q', 90, 2.4], ['b', 102, -2.4],
        ['c', 118, -2.4], ['b', 136, 2.4], ['l', 146, -2.4], ['b', 162, -2.4], ['c', 176, -2.4], ['q', 192, 2.4], ['b', 200, -2.4], ['b', 218, 2.4],
      ]);
      aLine(3, 7, 0, .8, 5); aArc(22.5, 25.5, -1.6, .8, 2.2, 4); aArc(32.5, 35.5, 1.6, .8, 2.2, 4); aArc(42.5, 49, 0, .8, 3, 6); aArc(56.5, 59.5, 0, .8, 2.2, 4);
      aLine(84, 96, 2, .8, 8); aArc(104.5, 107.5, 1.6, .8, 2.2, 4); aArc(112.5, 115.5, 0, .8, 2.2, 4); aArc(126.5, 133, 0, .8, 3, 6); aArc(148.5, 151.5, 0, .8, 2.2, 4);
      aLine(168, 180, -2, .8, 8); aArc(183.5, 187.5, -1, .8, 2.6, 4); aArc(194.5, 197.5, 0, .8, 2.2, 4); aLine(224, 232, 0, .8, 6);
    },
  },
  {
    // a lightsaber duel with the Witch-king inside the ruined ring on Weathertop
    straight: true, roam: true, kh: true, stepUp: true, camRing: 15.2, name: 'WEATHERTOP', sub: 'THE WITCH-KING OF ANGMAR', loc: 'weather', theme: 'weathertop', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 45000, CZ: 0, base: -26, wallH: 0, winTitle: 'THE WITCH-KING IS DRIVEN OFF!',
    field: [-25.5, 25.5, -25.5, 25.5], start: [-10.5, 0], layout: { ...weathertopLayout(), plazas: [{ s: 0, x: 0, y: 0, r: 12.8, waves: [['W']], title: 'AMON SÛL', boss: true, last: true, breach: [0, 0], bossHp: 760, noAdds: true }] },   // (a Kingdom Hearts boss fight now: see the Witch-king)
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { for (const [k, s, x] of [['q', -10, 4.4], ['su', -10, -4.4], ['b', 11, 0]]) addCrate(k, s, x, 0, 4); },
  },
  {
    // Cirith Ungol's second level: the stairs, run into the screen like Mount Doom (see the Stairs of Cirith Ungol)
    straight: true, curve: ungolCurve, run: 'ungol', name: 'THE STAIRS OF CIRITH UNGOL', sub: 'THE LONG CLIMB', loc: 'ungol', theme: 'ungolrun', next: 'RETURN TO THE MAP', R: UNG_R, Y0: 0, CX: 105000, CZ: 0, base: -14, wallH: 8, wallTop: 90, open: [[-1.6, TAU * UNG_R - 16.5]],
    floors: [[-16.6, 6.5, -2.6]],
    pillars: runC('ungol').pillars,
    bars: [], dz: [], balrogs: [],
    lava: { fixed: true },
    content() {
      const C = runC('ungol');
      for (const p of C.plats) addPlat(p.s, p.x, p.y, { stone: true, w: p.w, l: p.l, ax: p.ax, ay: p.ay, sp: p.sp, ph: p.ph, crumble: p.crumble });
      for (const [k, s, x] of C.crates) addCrate(k, s, x, 0, 60);
      for (const [t, s, x, y] of C.orcs) addOrc(t, s, x, t === 'grunt' ? { y, patrol: { ax: 'x', amp: .8, sp: 1.5 } } : { y });
      for (const [a0, a1, x, y, n] of C.apples) aLine(a0, a1, x, y, n);
    },
  },
  {
    // a climb up the side of the mountain on spires of rock, with the lava rising underneath
    straight: true, curve: doomCurve, name: 'MOUNT DOOM', sub: 'THE WAY UP THROUGH THE FIRE', loc: 'doom', theme: 'doom', next: 'FLY OUT ON THORONDOR', R: DOOM_R, Y0: 0, CX: 35000, CZ: 0, base: -14, wallH: 8, wallTop: 90, open: [[-1.6, TAU * DOOM_R - 16.5]],
    floors: [[-16.6, 6.5, -3.5]],
    pillars: doomC().pillars,
    bars: [], dz: [], balrogs: [],
    lava: { fixed: true },
    content() {
      const C = doomC();
      for (const p of C.plats) addPlat(p.s, p.x, p.y, { stone: true, w: p.w, l: p.l, ax: p.ax, ay: p.ay, sp: p.sp, ph: p.ph, crumble: p.crumble });
      for (const [k, s, x] of C.crates) addCrate(k, s, x, 0, 60);
      for (const [t, s, x, y] of C.orcs) addOrc(t, s, x, t === 'grunt' ? { y, patrol: { ax: 'x', amp: 1, sp: 1.5 } } : { y });
      for (const [a0, a1, x, y, n] of C.apples) aLine(a0, a1, x, y, n);
    },
  },
  {
    // the Ring in the fire: out of the burning Mountain on the back of Thorondor (see The Escape)
    straight: true, roam: true, kh: true, name: 'THE ESCAPE FROM MOUNT DOOM', sub: 'ON THE WINGS OF THORONDOR', loc: 'doom', theme: 'eaglelv', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 120000, CZ: 0, base: -30, wallH: 0, winTitle: 'OUT OF THE FIRE!',
    ...eagleLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { eagleContent(); },
  },
  {
    // the War of Wrath: on Vingilot with Eärendil, against Ancalagon the Black over Thangorodrim (see THE WAR OF WRATH)
    straight: true, roam: true, kh: true, wrath: true, name: 'ANCALAGON THE BLACK', sub: 'THE WAR OF WRATH · ON VINGILOT WITH EÄRENDIL', loc: 'ancalagon', theme: 'wrath', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 140000, CZ: 0, base: -30, wallH: 0, winTitle: 'ANCALAGON IS FALLEN!',
    ...wrathLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { },
  },
  // Beleriand's places, each a level of its own (see BELERIAND'S PLACES)
  ...BELV.flatMap((c, i) => [{ straight: true, roam: true, kh: true, name: c.name, sub: c.sub, loc: c.loc, theme: 'bel_' + c.loc, next: 'INTO ' + BELIN[c.loc].name, R: 40, Y0: 0, CX: 150000 + i * 5000, CZ: 0, base: -4, wallH: 0, winTitle: c.win,
    ...belLayout(c), floors: [], pillars: [], bars: [], dz: [], balrogs: [], content() { const S = this.layout.bk; if (S && S.crates) crateList(S.crates); } },   // (a place's own rewards: Nogrod's side ways)
    // and inside, its second level (see BELIN): built the first time you go in
    { straight: true, roam: true, kh: true, name: BELIN[c.loc].name, sub: BELIN[c.loc].sub, loc: c.loc, theme: 'belin_' + c.loc, next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 150000 + i * 5000, CZ: 9000, base: -4, wallH: 0, winTitle: BELIN[c.loc].winT,
      utLazy: { name: BELIN[c.loc].name.replace(/^THE /, '').toLowerCase().replace(/(^|\s)\S/g, m => m.toUpperCase()), file: null, more: {} }, ...belInLayout(c), floors: [], pillars: [], bars: [], dz: [], balrogs: [], content() { } }]),
  {
    // Bree by starlight: through the lanes to The Prancing Pony, keeping out of sight of the Nazgûl (see Bree)
    straight: true, roam: true, kh: true, name: 'BREE', sub: 'THE NINE IN THE LANES', loc: 'bree', theme: 'bree', camGrid: true, next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 125000, CZ: 0, base: -4, wallH: 0, winTitle: 'SAFE AT THE PRANCING PONY!',
    ...breeLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { breeContent(this); },
  },
  {
    // the dark forest to roam, floor and walkways high in the giant trees: slay the spiders hunting there.
    // Built by applyMirkwood (on Tokara Forest when levels/mirkwood.json is there: see levels/README.md)
    straight: true, roam: true, stepUp: true, camWalls: true, camBlocks: true, name: 'MIRKWOOD', sub: 'THE SPIDERS OF MIRKWOOD', loc: 'mirk', theme: 'mirkwood', hunt: 'spider', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 50000, CZ: 0, base: -6, wallH: 0,
    field: [-60, 60, -60, 60], start: [0, 0], layout: { blocks: [] }, nazgul: [],
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { },
  },
  {
    // a Kingdom Hearts level: down the ramp from the Hornburg's broken gate in the storm, landing by landing, each with
    // wave after wave of orcs, Uruk-hai and berserkers coming over the parapet; at the
    // bottom the Deeping Wall is breached, and a Balrog comes out of the fire (see HELM'S DEEP)
    // by day (HELM_STORM off): the whole fortress to explore, after Stefan's concepts, built with the Beleriand kit (see HELM'S DEEP BY DAY)
    straight: true, roam: true, kh: true, name: "HELM'S DEEP", sub: 'THE HORNBURG', loc: 'helm', theme: HELM_STORM ? 'helms' : 'helmsday', next: HELM_STORM ? 'RETURN TO THE MAP' : "GO INTO THE HORNBURG'S GREAT HALL", R: 40, Y0: 0, CX: 55000, CZ: 0, base: -4, wallH: 0,
    ...(HELM_STORM ? helmsLayout() : hdLayout()),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { if (HELM_STORM) helmsContent(this); else for (const [t, s, x] of BK_PLACES.helm.crates) addCrate(t, s, x, 0, 200); },   // (looking down from high: one chest is on the tall tower's top)
  },
  // by day, behind the keep's door: the great hall, the last refuge (see THE HORNBURG'S GREAT HALL); won, on to the Deeping Wall
  ...(HELM_STORM ? [] : [{ straight: true, roam: true, kh: true, name: "THE HORNBURG'S GREAT HALL", sub: 'THE LAST REFUGE', loc: 'helm', theme: 'helmshall', next: 'GO ON TO THE DEEPING WALL', R: 40, Y0: 0, CX: 55000, CZ: 9000, base: -4, wallH: 0,
    ...hhLayout(), floors: [], pillars: [], bars: [], dz: [], balrogs: [], content() { } }]),
  {
    // Helm's Deep's second level: the Deeping Wall blows up, and wave after wave comes through the breach (see DEEP)
    straight: true, roam: true, kh: true, deeping: true, horde: true, name: 'THE DEEPING WALL', sub: 'THE BREACH', loc: 'helm', theme: 'deeping', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 95000, CZ: 0, base: -4, wallH: 0, winTitle: 'THE BREACH IS HELD!',
    ...deepLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { deepContent(this); },
  },
  {
    // a Kingdom Hearts level like Helm's Deep: from the foot of Orthanc up the stair winding round it, fighting on its balconies,
    // to Saruman on the top (see ISENGARD)
    straight: true, roam: true, kh: true, name: 'ISENGARD', sub: 'THE TOWER OF ORTHANC', loc: 'isen', theme: 'isen', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 60000, CZ: 0, base: -4, wallH: 0, winTitle: 'SARUMAN IS DEFEATED!',
    ...isenLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { isenContent(this); },
  },
  {
    // Isengard's second level: on Treebeard's shoulder across the plain to Orthanc, shooting down the orcs and wargs that come at him (see THE MARCH OF THE ENTS)
    straight: true, roam: true, kh: true, bow: true, bowU: true, bow360: true, ent: true, name: 'THE MARCH OF THE ENTS', sub: "ON TREEBEARD'S SHOULDER TO ORTHANC", loc: 'isen', theme: 'isen', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 135000, CZ: 0, base: -4, wallH: 0, winTitle: 'ISENGARD IS TAKEN!',
    ...entLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { },
  },
  {
    // Erebor, the first level: on the ramparts before the Gate with a bow, the dragon wheeling over the valley (see EREBOR)
    straight: true, roam: true, kh: true, bow: true, bowU: true, startH: Math.PI, startY: 12, name: 'EREBOR', sub: 'THE RAMPARTS · SMAUG!', loc: 'erebor', theme: 'erebor', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 85000, CZ: 0, base: -20, wallH: 0, winTitle: 'THE DRAGON FLEES INTO THE MOUNTAIN!',
    ...ereborLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { ereborContent(this); },
  },
  {
    // Erebor, the second level: the dragon in the treasure hall under the Mountain, the Kingdom Hearts way (see EREBOR)
    straight: true, roam: true, kh: true, name: 'THE TREASURE HALL', sub: 'THE HOARD OF THRÓR', loc: 'erebor', theme: 'hoard', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 90000, CZ: 0, base: -20, wallH: 0, winTitle: 'SMAUG IS SLAIN!',
    ...hoardLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { hoardContent(this); },
  },
  {
    // Osgiliath: the top of a round tower in the ruins, shooting down the Nine on their fell beasts (see Osgiliath)
    straight: true, roam: true, kh: true, bow: true, bow360: true, flyers: true, name: 'OSGILIATH', sub: 'THE NINE ON THE WING', loc: 'osgil', theme: 'osg', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 110000, CZ: 0, base: -30, wallH: 0,
    ...osgLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { osgContent(this); },
  },
];

for (const L of LEVELS) if (L.lava) L.endY = L.pillars[L.pillars.length - 1][4];   // the climb's last gate stands on the top spire
