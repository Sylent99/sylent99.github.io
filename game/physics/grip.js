/*
 * Manca: the grip every ride shares
 * Copyright (c) 2026 Sylent99
 *
 * This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/.
 *
 * One pair of numbers for the cars, the skateboard, the snakeboard, the caster board and the skates (Beatrice, 28 Dec: "Weight and friction and speed are constants"; 29 Dec: "consistent wheel and
 * balance physics"). HOLD: how hard a wheel or an edge holds sideways while it rolls, in times the weight on it. LET: how much of that is left once it lets go and skids, in a car's drift, on its
 * handbrake and in a powerslide alike. BOARDS: 1, or OLD to put back the skateboard and the others the way they were until 29 Dec (Settings > Board grip).
 * Works both as a plain script (the skate practice page) and imported (the game), so it hands itself over through globalThis.
 */
globalThis.GRIP=globalThis.GRIP||{HOLD:1.3,LET:.45,G:9.8,OLD:2.15,BOARDS:1,
 get boards(){return this.HOLD*this.BOARDS},
 skid(hard=1){return this.HOLD*this.LET*this.G/hard}};   // how fast a wheel dragged square across takes speed off, m/s every second
