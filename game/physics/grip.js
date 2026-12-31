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
 * handbrake and in a powerslide alike. BOARDS: how many times the cars' grip the skateboard and the others have. OLD is how they were until 29 Dec and, since 30 Dec, the normal setting again; 1 is the same as the cars (Settings > Board grip).
 * Works both as a plain script (the skate practice page) and imported (the game), so it hands itself over through globalThis.
 */
globalThis.GRIP=globalThis.GRIP||{HOLD:1.3,LET:.45,G:9.8,OLD:2.15,BOARDS:2.15,
 get boards(){return this.HOLD*this.BOARDS},
 skid(hard=1){return this.HOLD*this.LET*this.G/hard}};   // how fast a wheel dragged square across takes speed off, m/s every second
