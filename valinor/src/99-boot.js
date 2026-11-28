'use strict';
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
    ...belLayout(c), floors: [], pillars: [], bars: [], dz: [], balrogs: [], content() { } },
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
    straight: true, roam: true, kh: true, name: "HELM'S DEEP", sub: 'THE HORNBURG', loc: 'helm', theme: 'helms', next: 'RETURN TO THE MAP', R: 40, Y0: 0, CX: 55000, CZ: 0, base: -4, wallH: 0,
    ...helmsLayout(),
    floors: [], pillars: [], bars: [], dz: [], balrogs: [],
    content() { helmsContent(this); },
  },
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

buildBeleriand();

setTimeout(syncPauseBtns);   // (the hero's buttons, once LOCAL_ASSETS is known)

// boot: Oakvale, Rivendell's gorge, Mirkwood and the scenery models first if they're there (they change how levels are built), then everything else
(async () => {
await Promise.all([loadOakvale(), loadRivendell(), loadMirkwood(), loadProps(), loadUTKit('gondolin'), loadUTKit('rivendell'), loadUTPics('shireground', ['ArboreaTerrain.ground.moss01ar', 'ArboreaTerrain.ground.flr10ar', 'AbaddonTerrain.ground.dirt01GO', 'FarEast.Rockage.Rock_Moss2']), loadUTPics('mdground', ['ArboreaTerrain.ground.flr10ar', 'FarEast.Rockage.Rock_Moss2']), loadMoriaUT(), loadUTPlaces(), ...BEL_KITS.map(loadUTKit)]);   // (each changes how its level is built)
{ const before = new Set(scene.children); buildStatic(); for (const o of scene.children) if (!before.has(o)) o.userData.stat = true; }   // (the levels' scenery, not Gandalf or anything shared: see sceneryFor)
renderer.shadowMap.enabled = !RETRO; moon.castShadow = !RETRO; softTex();
setupEntities();
loadLocalAssets();
newGame(0); state = 'map'; iris.mode = 'none';
showScreen(null); syncPauseBtns();
if (window.SMOKE) SMOKE({ smoke: 'booted', levels: LEVELS.length, names: LEVELS.map(L => L.name || L.loc) });   /* (tools/smoke.html) */
// ?play=shire (or riv, moria, rohan, mt, ungol, mordor, doom, weather) opens a place straight away, for testing
{
  const q = new URLSearchParams(location.search), li = /^\d+$/.test(q.get('play') || '') ? Number(q.get('play')) : (LEVELS.findIndex(L => L.loc === q.get('play')) + 1 || LEVELS.findIndex(L => q.get('play') && (L.name || '').replace(/ /g, '').includes(q.get('play').toUpperCase())) + 1) - 1;   // or ?play=2 for the third level in the list
  if (q.get('swaphero')) setTimeout(() => setHero(HERO === 'sora' ? 'gandalf' : 'sora'), +q.get('swaphero') * 1000);   // (testing: change hero after that many seconds)
  if (q.get('belguide')) { const w = setInterval(() => { if (BOARD || MODELS_DONE && !MAP_LOADING) { clearInterval(w); buildBeleriand(true); } }, 300); }   // (?belguide=1: Beleriand's frame, to repaint as models/beleriand.jpg)
  if (q.get('foes') && LEVELS[li] && LEVELS[li].theme === 'arena') Object.assign(LEVELS[li], arenaLayout(-1, { name: 'TEST', rounds: [q.get('foes').split(',')] }));   // (testing: ?play=THEORCTRIAL&foes=B, any foes in the arena)
  if (q.get('from') && LEVELS[li] && LEVELS[li].cup !== undefined) Object.assign(LEVELS[li], cupLayout(LEVELS[li].cup, +q.get('from')));   // (&from=3 with a cup: start at its fourth seed, for testing)
  if (q.get('look')) setLook(q.get('look') === 'retro');   // ?look=retro or ?look=hd
  if (q.get('mapat')) { const w = setInterval(() => { const n = NODES.find(n => n.loc === q.get('mapat')); if (!n || !BELG && n.bel || !(MODELS_DONE && !MAP_LOADING)) return; clearInterval(w); backToMap(q.get('mapat')); console.log('mapat ' + n.loc + ' on land ' + mapPass(tok.p.x, tok.p.z)); if (q.get('mapgo')) { const g = NODES.find(m => m.loc === q.get('mapgo')); tok.dest = { x: g.x, z: g.z + .6 }; let k = 0; const iv = setInterval(() => { for (let q = 0; q < 30; q++) updateMap(1 / 30); const d = Math.hypot(tok.p.x - g.x, tok.p.z - g.z); if (++k % 8 === 0 || d < 1) console.log('mapgo ' + g.loc + ' ' + d.toFixed(1) + ' away, dest ' + !!tok.dest + ' state ' + state + ' chap ' + !!CHAP + ' at ' + tok.p.x.toFixed(1) + ',' + tok.p.z.toFixed(1) + ' pass ' + mapPass(tok.p.x, tok.p.z) + ' T ' + T.toFixed(1)); if (d < 1 || k > 80) clearInterval(iv); }, 500); } }, 300); }   // ?mapat=helm: the map, with Gandalf at that place (testing; &mapgo=balar walks him to another)
  if (q.get('cup')) { backToMap('rohan'); openSeeds(LEVELS.findIndex(L => L.cup === +q.get('cup'))); if (q.get('seed')) { const k = KH_CUPS[+q.get('cup')].seeds.findIndex(s => s.n === +q.get('seed')); if (k >= 0) { seedSel(k); seedKey('Enter'); } } }   // ?cup=3: the Hades Cup's seeds; &seed=30: straight into seed 30 (testing)
  if (q.get('chap')) { backToMap(q.get('chap')); openChap(q.get('chap')); }   // ?chap=moria: that place's level menu (testing)   // ?mapat=helm: the map, with Gandalf at that place (testing)
  if (q.get('mappick')) setTimeout(() => { const [px, py] = q.get('mappick').split(',').map(Number), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2), mapCam); const h = rc.intersectObjects(mapScene.children, true)[0]; console.log('mappick', h ? h.point.toArray().map(v => v.toFixed(2)).join(',') : 'none', NODES.map(nd => nd.loc + ':' + (() => { const v = new V3(nd.x, 0, nd.z).project(mapCam); return Math.round((v.x + 1) / 2 * innerWidth) + '/' + Math.round((1 - v.y) / 2 * innerHeight); })()).join(' ')); }, 9000);   // ?mappick=x,y: where on the board that screen point is (testing)
  if (q.get('soramotion')) { const ids = q.get('soramotion').split(',').map(Number), fr = +(q.get('soraf') ?? .5); const go = async () => { if (!LOADED.gandalf || !hob.skin || !hob.skin.obj) { setTimeout(go, 200); return; } await loadSora(ids); const K = hob.skin, clip = LOADED.gandalf.animations.find(a => a.name === 'kh' + ids[0]); if (!clip) { console.log('soramotion: no clip'); return; } K.mixer.stopAllAction(); const act = K.mixer.clipAction(clip); act.play(); act.paused = true; act.time = clip.duration * fr; K.mixer.update(0); K.holdT = 1e9; console.log('soramotion', ids[0], clip.duration.toFixed(2) + 's', clip.tracks.length + ' tracks'); const cv = q.get('soracam') === 'front' ? [3.2, .6] : [.4, 3.2]; DEBUG_CAM = { p: tw(P.s + cv[0], P.x + cv[1], P.y + 1.3), l: tw(P.s, P.x, P.y + .9) }; }; setTimeout(go, 500); }   // &soramotion=604&soraf=.4: one of Sora's moves on Gandalf, held still at that point (testing)
  if (li >= 0) {
    startGame(li);
    if (q.get('at')) { gs.cp.s = Number(q.get('at')); respawn(true); }   // &at=160 starts 160 along the level
    if (q.get('plaza') && LV.kh) { const Y = LV.layout, n = Number(q.get('plaza')); Y.plazas.forEach((p, i) => { p.done = i < n; }); const p = Y.plazas[Math.min(n, Y.plazas.length) - 1] || Y.plazas[0]; Object.assign(gs.cp, { s: p.s, x: p.x, y: p.y }); respawn(true); }   // &plaza=3: Edoras with the first 3 squares won, at the third
    if (q.get('propview')) { const n = q.get('propview'), sz = +(q.get('size') || 10); const pr = propOne(n, 8, 0, groundBelow(8, 0, 40), +(q.get('turn') || 0), sz); console.log('propview', n, pr && pr.size.toArray().map(v => v.toFixed(1)).join('x')); DEBUG_CAM = { p: tw(8 - sz * 1.3, sz * .6, sz * .7), l: tw(8, 0, sz * .25) }; }   // &propview=sbbagend&size=12: one scenery model alone, to look at
    if (q.get('pos')) { const [s, x, y] = q.get('pos').split(',').map(Number); Object.assign(gs.cp, { s, x, y: y || 0 }); respawn(true); }   // &pos=s,x,y starts there (open levels)
    if (q.get('spring') && LV.springs && LV.springs[+q.get('spring')]) { const sp = LV.springs[+q.get('spring')]; Object.assign(gs.cp, { s: sp.s, x: sp.x, y: sp.y }); respawn(true); console.log('spring', JSON.stringify(sp)); }   // &spring=0 starts on that web spring
    if (q.get('walkto')) WALKTO = q.get('walkto').split(',').map(Number);
    const ROUTE = (q.get('route') || '').split(';').filter(Boolean).map(r => r.split(',').map(Number));   // &route=t,s,x;t,s,x: at t seconds into &sim, walk to s,x (testing)
    if (q.get('autofight')) AUTOFIGHT = { next: () => { const p = LV.layout.plazas.find(p => !p.done), W_ = LV.layout.path;
      if (W_ && p && p.pi !== undefined && (Math.hypot(P.s - p.s, P.x - p.x) > p.r - 2 || Math.abs(P.y - p.y) > 3)) { let bi = 0, bd = 1e9; for (let i = 0; i < W_.length; i += 2) { const d = Math.hypot(W_[i][0] - P.s, W_[i][1] - P.x) + Math.abs(W_[i][2] - P.y) * 3; if (d < bd) { bd = d; bi = i; } } const ti = Math.min(p.pi, bi + 8); if (ti < p.pi - 1) return [W_[ti][0], W_[ti][1]]; }   // (along the way, at Helm's Deep)
      const dr = LV.layout.hall && LV.layout.hall.door; return p ? [p.s, p.x] : dr ? [dr.s, dr.x] : [P.s, P.x]; } };
    if (q.get('aimt') && LV.bow) BOW.aim = true;
    const runTests = () => {
    if (q.get('qa')) qaScan(q.get('qa'));   // &qa=1: the level looked over for invisible walls, gaps under the way and bridges you can't walk (testing)
    const PROF = q.get('prof') ? { n: 0, sum: 0, max: 0, slow: 0 } : null;
    if (q.get('sim')) { cheats.god = !q.get('mortal'); SIMMING = true; for (let i = 0; i < Number(q.get('sim')) * 60; i++) { const pt0 = PROF && performance.now(); for (const r of ROUTE) if (Math.round(r[0] * 60) === i) { WALKTO = [r[1], r[2]]; console.log('route t=' + r[0] + ' at ' + P.s.toFixed(0) + ',' + P.x.toFixed(0) + ' y ' + P.y.toFixed(1) + (DECK ? ' deck ' + deckAt(P.s, P.x).toFixed(1) : '') + ' foes ' + URUKS.map(u => u.state + '@' + u.s.toFixed(0) + ',' + u.x.toFixed(0)).join(' ')); } step(1 / 60, true); if (PROF && i > 120) { const d = performance.now() - pt0; PROF.n++; PROF.sum += d; PROF.max = Math.max(PROF.max, d); if (d > 8) PROF.slow++; } } if (q.get('film')) { const N = +q.get('film'), every = Math.round(+(q.get('filmdt') || .25) * 60), W = 480, H = 270, cv = document.createElement('canvas'); cv.width = W * 4; cv.height = H * Math.ceil(N / 4); const g = cv.getContext('2d');   // (testing: ?film=8 lays that many frames, a quarter-second apart, side by side)
      for (let f = 0; f < N; f++) { for (let i = 0; i < every; i++) step(1 / 60, i < every - 1); g.drawImage(renderer.domElement, (f % 4) * W, Math.floor(f / 4) * H, W, H); g.fillStyle = '#ff0'; g.font = '16px sans-serif'; g.fillText((f * every / 60).toFixed(2) + 's ' + URUKS.map(u => u.state + (u.m.skin && u.m.skin.curAct ? '/' + u.m.skin.curAct.getClip().name.replace(/^\d+_/, '') : '')).join(' '), (f % 4) * W + 4, Math.floor(f / 4) * H + 18); }
      cv.style.cssText = 'position:fixed;left:0;top:0;z-index:999;width:' + cv.width + 'px;height:' + cv.height + 'px'; document.body.appendChild(cv); }
    if (q.get('tris')) { const L = []; scene.traverse(o => { if (!(o.isMesh || o.isPoints) || !o.visible) return; let v = true, p = o; while (p) { if (!p.visible) v = false; p = p.parent; } if (!v) return; const g = o.geometry, n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1); let top = o; while (top.parent && top.parent !== scene) top = top.parent; L.push([n, o.name || o.type, top.name || top.type, o.isInstancedMesh ? o.count : 1, o.castShadow]); }); L.sort((a, b) => b[0] - a[0]); console.log('TRIS total ' + Math.round(L.reduce((s, q) => s + q[0], 0) / 1000) + 'k: ' + L.slice(0, 14).map(q => Math.round(q[0] / 1000) + 'k ' + q[1] + ' in ' + q[2] + ' x' + q[3] + (q[4] ? ' shadow' : '')).join(' | ')); }
    if (LV.wrath) console.log('wrath: Ancalagon ' + (WR.boss ? WR.boss.state + ' hp ' + Math.round(WR.boss.hp) : 'none') + ', ship at angle ' + WR.ang.toFixed(2) + ' radius ' + WR.rad.toFixed(0) + ' height ' + WR.y.toFixed(0) + ', HP ' + Math.round(KH.hp) + ', lowest ' + Math.round(WR.low) + ', hurt ' + (WR.hurts || 0) + ' times, blows while invincible ' + (KH.godHits || 0));
    if (PROF) console.log(`PROF game logic per frame: average ${(PROF.sum / PROF.n).toFixed(2)} ms, slowest ${PROF.max.toFixed(1)} ms, ${PROF.slow} of ${PROF.n} frames over 8 ms`); if (q.get('castone') && LV.kh) { KH.mp = 100; KH.magicCD = 0; KH.atk = null; khCast(q.get('castone')); for (let i = 0; i < +(q.get('castt') || 12); i++) step(1 / 60, true); }   // (testing: one spell, a moment after)
    if (q.get('cast') === 'all' && LV.kh) { const bad = []; for (const p of KH_POWERS) { try { KH.mp = 100; KH.magicCD = 0; KH.atk = null; if (!khCast(p.id)) bad.push(p.id + ' (not cast)'); for (let i = 0; i < 90; i++) step(1 / 60, true); } catch (e) { bad.push(p.id + ': ' + e.message); } } console.log('castall ' + KH_POWERS.length + ' powers, problems: ' + (bad.join('; ') || 'none') + ', kills ' + gs.kills); }   // (&cast=all: every power in turn, for testing)
    if (q.get('cutnow') && KH.boss) { bossFall(KH.boss); for (let i = 0; i < Number(q.get('cutnow')) * 60; i++) step(1 / 60, true); }   // (&cutnow=2: the bridge's ending, 2 seconds in, for testing)
    if (q.get('aimt') && LV.bow) BOW.aim = true;   // (testing: &aimt=1 starts with the sight up)
    if (q.get('powers') && LV.kh) setTimeout(() => { KH_PMENU.page = q.get('powers') === 'tech' || q.get('powers') === 'keys' ? q.get('powers') : 'magic'; khPowersMenu(true); }, 3000);
    if (q.get('techs') && LV.kh) { KH_POWER_SET.tech = KH_TECHS.map(t => t.id); const bad = []; try { for (let i = 0; i < 240; i++) { KH.mp = 100; step(1 / 60, true); } P.ground = true; KH.atk = null; khBattleCharge(); for (let i = 0; i < 40; i++) step(1 / 60, true); P.vy = 9; P.ground = false; khForceJump(); for (let i = 0; i < 30; i++) step(1 / 60, true); KH.mp = 50; for (let i = 0; i < 60; i++) step(1 / 60, true); } catch (e) { bad.push(e.message); } console.log('techs: problems ' + (bad.join('; ') || 'none') + ', MP drained to ' + KH.mp.toFixed(1) + ' in a second, shield ' + (KH.shield || 0).toFixed(1) + ', kills ' + gs.kills); }   // (&techs=1: every technique on, for testing)   // (&powers=1: the powers menu, for testing)
    if (q.get('drive') && LV.kh) { KH.drive = 100; khDrive(); }   // (&drive=1: the White Wizard, for testing)
    if (q.get('menu') && LV.kh) { KH.sub = q.get('menu'); KH.cur = KH_MENU.findIndex(c => c.sub === KH.sub); }   // (&menu=magic: that list open, for testing)
    if (q.get('cast') && q.get('cast') !== 'all' && LV.kh) { KH.mp = 100; KH.magicCD = 0; KH.atk = null; khCast(q.get('cast')); for (let i = 0; i < 12; i++) step(1 / 60, true); }   // (&cast=thunder: a spell just before the picture)
    if (q.get('dbg') && hob.skin && hob.skin.obj) { scene.updateMatrixWorld(true); let smin = 9, smax = 0, nan = 0; hob.skin.obj.traverse(o => { if (o.isSkinnedMesh) for (const bn of o.skeleton.bones) { const s = bn.getWorldScale(new THREE.Vector3()).x; if (isNaN(s)) nan++; else { smin = Math.min(smin, s); smax = Math.max(smax, s); } } }); console.log('HERO bone scales ' + smin.toFixed(5) + '..' + smax.toFixed(5) + ' nan ' + nan + ' acts ' + hob.skin.mixer._actions.filter(a => a.isRunning()).map(a => a.getClip().name + ':' + a.getEffectiveWeight().toFixed(2)).join(',')); const b = new THREE.Box3(); hob.skin.obj.traverse(o => { if (o.isBone) b.expandByPoint(new THREE.Vector3().setFromMatrixPosition(o.matrixWorld)); }); console.log('HERO clip ' + (hob.skin.curAct ? hob.skin.curAct.getClip().name + ' w' + hob.skin.curAct.getEffectiveWeight().toFixed(2) + ' t' + hob.skin.curAct.time.toFixed(2) : '-') + ' bones ' + b.min.toArray().map(v => v.toFixed(1)) + ' .. ' + b.max.toArray().map(v => v.toFixed(1)) + ' P ' + tw(P.s, P.x, P.y).toArray().map(v => v.toFixed(1)) + ' root vis ' + hob.root.visible + ' body vis ' + hob.body.visible + ' scale ' + hob.root.scale.x.toFixed(2)); }
    if (DBGF) for (const u of URUKS) if (u.m.skin && u.m.skin.obj) { scene.updateMatrixWorld(true); const b = new THREE.Box3(), v = new V3(); let vis = 0, nm = 0; u.m.skin.obj.traverse(o => { if (o.isBone) b.expandByPoint(v.setFromMatrixPosition(o.matrixWorld)); if (o.isMesh) { nm++; let p = o, ok = true; while (p) { if (!p.visible) ok = false; p = p.parent; } if (ok) vis++; } }); console.log(`NOW ${u.kind} ${u.state} at ${u.s.toFixed(1)},${u.x.toFixed(1)},${u.y.toFixed(1)} root ${u.m.root.position.toArray().map(q => q.toFixed(1))} bones ${b.min.toArray().map(q => q.toFixed(1))}..${b.max.toArray().map(q => q.toFixed(1))} meshes ${vis}/${nm} visible pivot ${u.m.skin.obj.position.toArray().map(q => q.toFixed(2))} scale ${u.m.skin.obj.children[0].scale.x.toFixed(4)} cam ${camera.position.toArray().map(q => q.toFixed(1))}`); }
    if (DBGF) for (const k in DBGF) { const R = DBGF[k]; console.log(`FOE ${k}: drift ${R.dr.toFixed(2)} (${R.drc}) height ${R.hmin.toFixed(2)}..${R.hmax.toFixed(2)} of ${R.H} feet ${R.bmin.toFixed(2)} (${R.bminc}) .. ${R.bmax.toFixed(2)} (${R.bmaxc}) n${R.n}`); }
    if (LV.kh) console.log(`${LV.name} after ${q.get('sim')}s: walkto ${WALKTO ? WALKTO.map(v => v.toFixed(1)).join(',') : '-'},${KH.boss ? ` boss ${KH.boss.state}${KH.boss.a ? '/' + KH.boss.a.type + '/' + KH.boss.a.ph : ''} hp ${Math.round(KH.boss.hp)} phase ${KH.boss.phase},` : ''} drive ${Math.round(KH.drive)} form ${KH.form.toFixed(1)}, reactions ${JSON.stringify(KH.rx || {})}, hits on Gandalf ${KH.godHits || 0}, squares done ${LV.layout.plazas.filter(p => p.done).length}/${LV.layout.plazas.length}, in ${KH.plaza ? LV.layout.plazas.indexOf(KH.plaza) : '-'} wave ${KH.plaza ? KH.plaza.wave : '-'}, uruks ${URUKS.length} (${URUKS.map(u => u.state + ':' + Math.round(u.hp)).join(' ')}), HP ${Math.round(KH.hp)} MP ${Math.round(KH.mp)}, kills ${gs.kills}, at ${P.s.toFixed(0)},${P.x.toFixed(0)},${P.y.toFixed(1)} (ground ${TERR ? terrainAt(P.s, P.x).toFixed(1) : 'none'}, on ${P.ground} ${P.standOn ? P.standOn.kind + ' ' + [P.standOn.y0, P.standOn.y1].map(v => v && v.toFixed(1)) : ''}), state ${state}`);
      console.log(`camera at ${camera.position.toArray().map(v => v.toFixed(1)).join(",")} looking ${camera.getWorldDirection(new V3()).toArray().map(v => v.toFixed(2)).join(",")}, Gandalf at ${tw(P.s, P.x, P.y).toArray().map(v => v.toFixed(1)).join(",")}`);
      if (LV.flyers && q.get('autorun')) setTimeout(() => { const f0 = FLY.list.find(f => f.state !== 'wait'); if (f0) { const p = tw(f0.s, f0.x, f0.y); DEBUG_CAM = { p: p.clone().add(new V3(14, 4, 14)), l: p }; let n = 0, nm = []; const so = f0.m.skin && f0.m.skin.obj, inS = new Set(); if (so) so.traverse(o => inS.add(o)); f0.m.root.traverse(o => { if (o.isMesh && o.visible) { n++; if (!inS.has(o) && nm.length < 6) nm.push(o.name || o.geometry.type); else if (inS.has(o) && nm.length < 12) nm.push('S:' + o.name); } }); console.log('autorun flyer visible meshes ' + n + ' skin ' + !!so + ' insc ' + inS.size + ' ' + nm.join(',') + ' state ' + f0.state + ' names ' + (so ? (() => { const a = []; so.traverse(o => { if (o.isMesh) a.push(o.name + (o.visible ? '' : '(hid)')); }); return a.join(','); })() : '')); } }, 14000);
      if (q.get('autorun')) console.log('autorun after ' + q.get('sim') + 's: s ' + P.s.toFixed(1) + ' y ' + P.y.toFixed(1) + ' of end ' + END_S.toFixed(0) + ', falls ' + (gs.falls || 0));
      if (q.get('pos') || q.get('spring')) console.log(`after ${q.get('sim')}s: s ${P.s.toFixed(1)} x ${P.x.toFixed(1)} y ${P.y.toFixed(1)} ground ${P.ground}`); }   // &sim=6 plays 6 seconds first (invincible)
    if (q.get('info')) setTimeout(() => { renderer.info.autoReset = false; renderer.info.reset(); renderer.setRenderTarget(rt); renderer.render(scene, camera); console.log('scene: ' + renderer.info.render.calls + ' draw calls, ' + renderer.info.render.triangles + ' triangles'); renderer.info.autoReset = true; }, 500);   // &info=1 logs how much one frame draws
    if (q.get('spawn')) { const pl = { s: P.s, x: P.x, y: P.y, r: 6, near: true, wave: 0, waveT: 0, done: false, waves: [[]] }; q.get('spawn').split(',').forEach((k, i, A) => { const u = spawnUruk(k, pl, i / A.length * TAU, 0); u.t = .9; }); LV.layout.plazas.push(pl); }   // &spawn=o,E,H: those foes around Gandalf (testing)
    if (q.get('pick')) setTimeout(() => { const [px, py] = q.get('pick').split(',').map(Number), rc = new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(px, py), camera); if (LV && LV.layout && LV.layout.ramps) console.log('autorun ramps ' + JSON.stringify(LV.layout.ramps.map(r => [r.sb, r.xb, r.sa, r.xa, r.ya].map(v => +v.toFixed(1))))); console.log('autorun skin ' + URUKS.filter(u => u.boss).map(u => { const O = u.m.skin && u.m.skin.obj; if (!O) return u.state + ':noobj'; const bx = new THREE.Box3().setFromObject(O); return u.state + ':' + u.m.skin.cur + ' root ' + u.m.root.visible + ' ' + u.m.root.position.toArray().map(v => v.toFixed(0)) + ' scale ' + O.scale.x.toFixed(3) + ' box ' + bx.min.toArray().map(v => v.toFixed(1)) + ' .. ' + bx.max.toArray().map(v => v.toFixed(1)); }).join(' | ') + ' hob ' + hob.root.visible + ' ' + hob.root.position.toArray().map(v => v.toFixed(1)) + ' P ' + P.y.toFixed(1)); console.log('autorun pick ' + rc.intersectObjects(scene.children, true).slice(0, 5).map(h => [h.object.type, h.distance.toFixed(1), h.object.name, h.object.material && h.object.material.type, h.object.material && h.object.material.color && h.object.material.color.getHexString(), h.object.parent && h.object.parent.type, h.object.parent && h.object.parent.parent && h.object.parent.parent.type].join(':')).join(' | ')); }, 15000);   // &pick=x,y (-1..1): what's on the screen there (testing)
    if (q.get('cam')) { const [s, x, y, ls, lx, ly] = q.get('cam').split(',').map(Number); DEBUG_CAM = { p: tw(s, x, y), l: tw(ls, lx, ly) }; }   // &cam=s,x,y,ls,lx,ly: a fixed camera in the level
    if (q.get('home') && LV.layout.homes) { const [i, u, v, y] = q.get('home').split(',').map(Number), h = LV.layout.homes[i], cf = Math.cos(h.f), sf = Math.sin(h.f), p = (u, v, y) => tw(h.s + cf * v - sf * u, h.x + sf * v + cf * u, h.y + y); console.log('QA ' + LV.layout.homes.length + ' houses'); DEBUG_CAM = { p: p(u, v, y), l: p(0, -3, 1.2) }; }   // &home=2,9,6,3: look at a hobbit house from along, out and up (testing)
    if (q.get('peek') && balrogs[0]) { const r = balrogs[0].m.root, [x, y, z] = q.get('peek').split(',').map(Number); r.updateMatrixWorld(true); DEBUG_CAM = { p: r.localToWorld(new V3(x, y, z)), l: r.localToWorld(new V3(0, 5, 0)) }; }   // &peek=8,7,12 looks at the Balrog from there
    if (window.SMOKE) SMOKE({ smoke: 'done', li, name: LEVELS[li].name || LEVELS[li].loc });   /* (tools/smoke.html: this level played its seconds) */
    }; const runT = () => { const Z = LEVELS[li].utLazy; if (LOCAL_ASSETS && !UTP_READY || Z && !Z.done) { if (Z && !Z.busy) startGame(li); setTimeout(runT, 200); return; } iris.mode = 'none'; runTests(); };   // (a place on a UT2004 map: once it's made)
    q.get("waitmodels") ? whenModels(() => Promise.all(Object.values(KH_WANT)).then(runT)) : runT();   // (&waitmodels=1: the rest only once your own models are in)
  }
}
requestAnimationFrame(frame);
})();
