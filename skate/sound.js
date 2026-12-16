/*
 * Forbidden Fields: sound — wind, birds and footsteps
 * Copyright (c) 2026 Sylent99. MIT License (see LICENSE).
 *
 * The mixer from Forbidden Fields, kept whole, under the three sounds a body needs: the wind (its low body and a
 * whistle band over it), the grass round your knees, birds by day and crickets by night, and a footstep per stride on
 * whatever you're standing on. Every voice goes through one graph, so everything is processed together:
 *
 *   voice -> its unreal chain -> pan -> gain --+--> dry
 *                                              \-> room send -> convolver -> wet
 *   dry + wet -> the microphone (low cut, top roll-off) -> automatic gain -> limiter -> master
 *
 * The unreal chain is "how far outside your comfort bubble a sound is" (band-limited, bit-crushed, ring-modulated); the
 * microphone's automatic gain is what makes a phone video sound like the room it was shot in. The takes are the ones
 * Forbidden Fields already ships (Kenney CC0, listed in forbidden-fields/audio/CREDITS.md); the room, the wind, the
 * grass, the birds and the crickets are made here. src: Ironclad `skate_app::mixer_core.rs` (BusParams, the voice
 * chain), mixer.rs, sounds.rs; Forbidden Fields' browser port, cut down to a walk.
 */

const SND = (() => {
  const BUS = { master: .9, roomWet: .22, roomSize: .78, roomDamp: .35, micLow: 110, micHigh: 9000 };
  const WOBBLE = .04;                                  // pitch wobble per take, ± this share of playback speed
  const A = '../forbidden-fields/audio/';              // the field's takes, not a second copy of them
  const CUES = {
    step_hard: { dir: A + 'kenney/impact/', files: ['footstep_concrete_000.ogg', 'footstep_concrete_001.ogg', 'footstep_concrete_002.ogg', 'footstep_concrete_003.ogg', 'footstep_concrete_004.ogg'], volume: .5 },
    step_wood: { dir: A + 'kenney/impact/', files: ['footstep_wood_000.ogg', 'footstep_wood_001.ogg', 'footstep_wood_002.ogg', 'footstep_wood_003.ogg', 'footstep_wood_004.ogg'], volume: .5 },
    step_grass: { dir: A, files: ['footstep_grass_000.ogg', 'footstep_grass_001.ogg', 'footstep_grass_002.ogg', 'footstep_grass_003.ogg', 'footstep_grass_004.ogg'], volume: .55 },
    step_dirt: { dir: A + 'kenney/rpg/', files: ['footstep00.ogg', 'footstep01.ogg', 'footstep02.ogg', 'footstep03.ogg', 'footstep04.ogg'], volume: .5 },
    step_soft: { dir: A + 'kenney/rpg/', files: ['cloth1.ogg', 'cloth2.ogg', 'cloth3.ogg', 'cloth4.ogg'], volume: .4 },
  };
  const S = {
    ac: null, muted: false, started: false, t: 0, k: 0, stepDist: .72, hour: 16.5, night: 0, dawn: 0,
    takes: new Map(), last: new Map(),
  };

  /* a fixed hash of a counter, so the same session sounds the same */
  function mix32(k) { k = (k ^ 61) ^ (k >>> 16); k = (k + (k << 3)) | 0; k ^= k >>> 4; k = Math.imul(k, 0x27d4eb2d); k ^= k >>> 15; return k >>> 0 }

  function noiseBuf(ctx, sec, brown) {
    const b = ctx.createBuffer(2, Math.floor(ctx.sampleRate * sec), ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let l = 0;
      for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; if (brown) { l = (l + .02 * w) / 1.02; d[i] = l * 3.5 } else d[i] = w }
    }
    return b;
  }

  /* the room: a small room's reverb, made here — noise under a decaying envelope, darkening as it goes */
  function roomIR(ctx, size, damp) {
    const n = Math.floor(ctx.sampleRate * (.2 + 1.5 * size)), b = ctx.createBuffer(2, n, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = b.getChannelData(ch); let lp = 0;
      const k = .15 + .85 * Math.max(.05, 1 - damp * .9);
      for (let i = 0; i < n; i++) { lp += (Math.random() * 2 - 1 - lp) * k; const x = i / n; d[i] = lp * Math.pow(1 - x, 2.4) * (1 - .35 * damp) }
    }
    return b;
  }

  /* the bit depth the unreal chain crushes to: 16 bits clean down to 4 bits fully unreal */
  function crushCurve(u) {
    const n = 1024, c = new Float32Array(n), lv = Math.pow(2, 16 - 12 * u * u);
    for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = Math.round(x * lv) / lv }
    return c;
  }

  /* one voice: sample playback with the mixer's own chain on it */
  function voice(buf, o) {
    if (!S.ac || !buf) return null;
    const ac = S.ac; o = o || {};
    const t0 = ac.currentTime + (o.delay || 0), speed = o.speed || 1;
    const src = ac.createBufferSource();
    src.buffer = buf; src.loop = !!o.loop; src.playbackRate.value = speed;
    let node = src;
    const u = Math.max(0, Math.min(1, o.unreal || 0));
    if (u > .001) {
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 16000 * (1 - u) + 2200 * u;
      const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 20 * (1 - u) + 450 * u;
      const sh = ac.createWaveShaper(); sh.curve = crushCurve(u); sh.oversample = 'none';
      node.connect(lp); lp.connect(hp); hp.connect(sh);
      const ring = ac.createOscillator(); ring.type = 'square'; ring.frequency.value = 95;
      const amount = ac.createGain(); amount.gain.value = .6 * u * u;
      const rm = ac.createGain(); rm.gain.value = 1 - .6 * u * u;
      ring.connect(amount).connect(rm.gain); sh.connect(rm); node = rm;
      ring.start(t0); ring.stop(t0 + (o.loop ? 3.6e5 : buf.duration / Math.max(.05, speed) + 1));
    }
    const g = ac.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(o.vol == null ? 1 : o.vol, t0 + .01);      // the 10 ms ease
    const pn = ac.createStereoPanner ? ac.createStereoPanner() : null;
    node.connect(g);
    if (pn) { g.connect(pn); pn.connect(S.dry) } else g.connect(S.dry);
    const room = o.room == null ? .35 : o.room;
    if (room > 0) { const rs = ac.createGain(); rs.gain.value = room; (pn || g).connect(rs); rs.connect(S.roomSend) }
    src.start(t0);
    return { src, g, pn };
  }

  function loadCues() {
    const ac = S.ac;
    for (const name in CUES) {
      const c = CUES[name], list = [];
      S.takes.set(name, list);
      for (const f of c.files) fetch(c.dir + f).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b))
        .then(buf => list.push(buf)).catch(() => {});
    }
  }

  /* a cue: never the same take twice running, pitched a hair off so repeats don't sound copied */
  function play(cue, o) {
    if (!S.ac || S.muted) return;
    o = o || {};
    const spec = CUES[cue], takes = S.takes.get(cue);
    if (!spec || !takes || !takes.length) return;
    const k = ++S.k;
    let i = mix32(k) % takes.length;
    if (takes.length > 1 && i === S.last.get(cue)) i = (i + 1) % takes.length;
    S.last.set(cue, i);
    const wob = 1 + ((mix32(k * 7919) % 2000) / 1000 - 1) * WOBBLE;
    voice(takes[i], { vol: (o.vol == null ? 1 : o.vol) * (spec.volume == null ? 1 : spec.volume), speed: (o.speed || 1) * wob, room: o.room == null ? .3 : o.room });
  }

  /* a chirp: a sine whose pitch falls away, in one to five quick notes */
  function chirp(when, pan, kind) {
    const ac = S.ac, o = ac.createOscillator(), g = ac.createGain();
    const p = ac.createStereoPanner ? ac.createStereoPanner() : null;
    const f0 = 2400 + Math.random() * 2200;
    o.type = 'sine';
    const n = kind ? 1 : 2 + (Math.random() * 4 | 0);
    let t = when;
    for (let i = 0; i < n; i++) {
      const d = .05 + Math.random() * .09;
      o.frequency.setValueAtTime(f0 * (1 + Math.random() * .2), t);
      o.frequency.exponentialRampToValueAtTime(f0 * (kind ? .55 : 1.35 + Math.random() * .4), t + d);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(.045 + Math.random() * .04, t + .01);
      g.gain.exponentialRampToValueAtTime(.0005, t + d);
      t += d + .03 + Math.random() * .08;
    }
    o.connect(g);
    if (p) { p.pan.value = pan; g.connect(p).connect(S.master) } else g.connect(S.master);
    o.start(when); o.stop(t + .1);
  }

  /* the birds follow the day: a dawn chorus, steady by day, almost none at night */
  function birds() {
    if (!S.ac) return;
    if (!S.muted && Math.random() > S.night * .95) {
      const now = S.ac.currentTime, pan = Math.random() * 2 - 1, kind = Math.random() < .3;
      const reps = 1 + (Math.random() * 3 | 0) + (S.dawn > .5 ? 2 : 0);
      for (let i = 0; i < reps; i++) chirp(now + i * (.5 + Math.random() * .4), pan, kind);
    }
    setTimeout(birds, (1500 + Math.random() * 6000) / (1 + 2.5 * S.dawn));
  }

  /* night: crickets trilling in the grass, now and then an owl */
  function crickets() {
    if (!S.ac) return;
    if (!S.muted && S.night > .3) {
      const ac = S.ac, now = ac.currentTime, pan = Math.random() * 2 - 1, f = 4200 + Math.random() * 900;
      const o = ac.createOscillator(), g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : null;
      o.type = 'sine'; o.frequency.value = f; g.gain.value = 0;
      let t = now;
      const pulses = 3 + (Math.random() * 5 | 0), v = (.012 + Math.random() * .014) * S.night;
      for (let i = 0; i < pulses; i++) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.linearRampToValueAtTime(0, t + .028); t += .045 }
      o.connect(g);
      if (p) { p.pan.value = pan; g.connect(p).connect(S.master) } else g.connect(S.master);
      o.start(now); o.stop(t + .05);
    }
    setTimeout(crickets, S.night > .3 ? 120 + Math.random() * 500 : 3000);
  }

  /** Builds the graph and starts the wind. Call it from a click or a key press: browsers need a gesture. */
  S.start = function () {
    if (S.ac) return S;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return S;
    const ac = S.ac = new AC();
    S.master = ac.createGain();
    S.master.gain.value = 0;
    S.master.connect(ac.destination);
    S.master.gain.linearRampToValueAtTime(BUS.master, ac.currentTime + 3);
    // the automatic gain, and a limiter behind it so a swell can't clip
    S.agcGain = ac.createGain();
    const lim = ac.createDynamicsCompressor();
    lim.threshold.value = -6; lim.knee.value = 6; lim.ratio.value = 12; lim.attack.value = .003; lim.release.value = .25;
    S.agcGain.connect(lim).connect(S.master);
    S.probe = ac.createAnalyser(); S.probe.fftSize = 1024; S.probeBuf = new Float32Array(S.probe.fftSize);
    // the microphone: no deep bass, a soft top, and the gain that listens to what it hears
    const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = BUS.micLow; hp.Q.value = .7;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = BUS.micHigh; lp.Q.value = .6;
    hp.connect(lp); lp.connect(S.agcGain); lp.connect(S.probe);
    // the room, fed by every voice's own send
    S.conv = ac.createConvolver();
    S.conv.normalize = true;
    S.conv.buffer = roomIR(ac, BUS.roomSize, BUS.roomDamp);
    const wet = ac.createGain(); wet.gain.value = BUS.roomWet;
    S.roomSend = ac.createGain(); S.roomSend.gain.value = 1;
    S.roomSend.connect(S.conv); S.conv.connect(wet); wet.connect(hp);
    S.dry = ac.createGain(); S.dry.gain.value = 1; S.dry.connect(hp);
    // the wind: a low body the gust moves, a whistle band over it
    const w = ac.createBufferSource(); w.buffer = noiseBuf(ac, 8, true); w.loop = true;
    S.windF = ac.createBiquadFilter(); S.windF.type = 'lowpass'; S.windF.frequency.value = 500; S.windF.Q.value = .7;
    S.windG = ac.createGain(); S.windG.gain.value = .3;
    w.connect(S.windF).connect(S.windG).connect(S.dry); w.start();
    const wh = ac.createBufferSource(); wh.buffer = noiseBuf(ac, 6, false); wh.loop = true;
    S.whistle = ac.createBiquadFilter(); S.whistle.type = 'bandpass'; S.whistle.frequency.value = 900; S.whistle.Q.value = 6;
    S.whistleG = ac.createGain(); S.whistleG.gain.value = .01;
    wh.connect(S.whistle).connect(S.whistleG).connect(S.dry); wh.start();
    // the grass: bright noise, follows the gust
    const r = ac.createBufferSource(); r.buffer = noiseBuf(ac, 5, false); r.loop = true;
    const rh = ac.createBiquadFilter(); rh.type = 'highpass'; rh.frequency.value = 2600;
    const rp = ac.createBiquadFilter(); rp.type = 'peaking'; rp.frequency.value = 5200; rp.gain.value = 4;
    S.rustG = ac.createGain(); S.rustG.gain.value = .03;
    r.connect(rh).connect(rp).connect(S.rustG).connect(S.dry); r.start();
    loadCues();
    birds(); crickets();
    S.started = true;
    return S;
  };

  S.setMuted = function (on) {
    S.muted = on;
    if (S.master) S.master.gain.setTargetAtTime(on ? 0 : BUS.master, S.ac.currentTime, .3);
    if (typeof showTrick === 'function') showTrick('', on ? 'Sound off' : 'Sound on');
  };
  S.toggle = function () { S.setMuted(!S.muted) };

  /** A footstep on a surface role (the same words the house plans use: floor.pine, floor.wet, cladding.brick). */
  S.step = function (role) {
    const r = role || '';
    const cue = /carpet|rug|cloth/.test(r) ? 'step_soft'
      : /grass|lawn|green|mulch/.test(r) ? 'step_grass'
        : /dirt|gravel|earth|sand/.test(r) ? 'step_dirt'
          : /wood|deck|plank|pine|oak|tread|stair/.test(r) ? 'step_wood' : 'step_hard';
    if (S.ac && !S.muted) play(cue, { room: .28 });
  };

  /**
   * Once a frame. `o` = {dt, speed, role, hour, night}: speed in m/s of the body on foot (0 when it isn't walking),
   * role the surface under the foot. Footsteps come out of the speed, one a stride.
   */
  S.update = function (o) {
    if (!S.ac || !S.started) return;
    const ac = S.ac, now = ac.currentTime;
    S.t += o.dt || 0;
    const hour = o.hour == null ? S.hour : (S.hour = o.hour);
    S.night = o.night == null ? S.night : o.night;
    const sm = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) };
    S.dawn = sm(4.5, 5.5, hour) * (1 - sm(8, 9.5, hour));
    // the gust: a slow made-up weather, the same signal the grass leans on
    const g = .42 + .3 * Math.sin(S.t * .21) + .16 * Math.sin(S.t * .53 + 1.7) + .12 * Math.sin(S.t * 1.13 + .4);
    const gust = Math.max(.05, Math.min(1, g));
    S.windG.gain.setTargetAtTime(.14 + gust * .46, now, .4);
    S.windF.frequency.setTargetAtTime(220 + gust * 780, now, .5);
    S.whistleG.gain.setTargetAtTime(Math.max(0, gust - .7) * .07, now, .6);
    S.whistle.frequency.setTargetAtTime(700 + gust * 500 + Math.sin(S.t * .3) * 120, now, .8);
    S.rustG.gain.setTargetAtTime(.012 + gust * gust * .13, now, .25);
    // footsteps: one every stride, on whatever the foot is standing on
    const sp = o.speed || 0;
    if (sp > .35) {
      S.stepDist += sp * (o.dt || 0);
      const stride = sp > 4 ? 1 : sp > 2.4 ? .85 : .7;
      if (S.stepDist >= stride) { S.stepDist = 0; S.step(o.role) }
    } else S.stepDist = Math.min(S.stepDist, .6);
    // the automatic gain follows what it hears, the way a phone's microphone does
    S.probe.getFloatTimeDomainData(S.probeBuf);
    let sum = 0;
    for (let i = 0; i < S.probeBuf.length; i += 4) sum += S.probeBuf[i] * S.probeBuf[i];
    const rms = Math.sqrt(sum / (S.probeBuf.length / 4));
    const want = Math.min(2.2, Math.max(.55, .16 / Math.max(.02, rms)));
    S.agc = (S.agc || 1) + (want - (S.agc || 1)) * Math.min(1, (o.dt || 0) * .8);
    S.agcGain.gain.setTargetAtTime(S.agc, now, .5);
  };

  return S;
})();
