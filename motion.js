// Original score, 128 BPM. Audio sample positions and motion share the same beat grid.
const beatSec = 60 / 128,
  beats = 64;
function score(ctx) {
  const rate = 32000,
    n = rate * beatSec * beats,
    buf = ctx.createBuffer(2, n, rate),
    L = buf.getChannelData(0),
    R = buf.getChannelData(1),
    tau = 2 * pi;
  let rs = 123456;
  function noise() {
    rs = (rs * 16807) % 2147483647;
    return rs / 1073741824 - 1;
  }
  function note(start, len, hz, vol, kind, pan = 0) {
    let off = Math.round(start * beatSec * rate),
      num = Math.round(len * beatSec * rate),
      prev = 0;
    for (let i = 0; i < num; i++) {
      let t = i / rate,
        u = i / num,
        ph = hz * t * tau,
        x = 0,
        q = noise(),
        hp = q - prev;
      prev = q;
      if (kind === 0)
        x =
          sin(tau * (47 * t + 2.4 * (1 - Math.exp(-41 * t)))) * Math.exp(-10 * t) +
          hp * 0.28 * Math.exp(-160 * t);
      if (kind === 1)
        x = (0.7 * hp + 0.45 * sin(1194 * t)) * Math.exp(-17 * t) + q * 0.37 * Math.exp(-10 * t);
      if (kind === 2) x = hp * Math.exp(-6 * u);
      if (kind === 3)
        x =
          Math.tanh(1.65 * sin(ph) + 0.63 * sin(ph * 2) + 0.41 * sin(ph * 3) + 0.12 * sin(ph * 7)) *
          min(1, t * 155) *
          (1 - u ** 4);
      if (kind === 4)
        x =
          (sin(ph) + 0.45 * sin(ph * 2.007) + 0.34 * sin(ph * 0.994) + 0.13 * sin(ph * 3.01)) *
          min(1, t * 95) *
          Math.exp(-3.7 * u);
      if (kind === 5)
        x =
          (sin(ph) + sin(ph * 1.006) + 0.36 * sin(ph * 2.004)) *
          sin(pi * u) *
          (0.78 - 0.22 * cos((tau * t) / beatSec));
      if (kind === 6) x = (hp * 0.46 + sin(1840 * t + 1300 * t * u) * 0.27) * u * u;
      if (kind === 7)
        x =
          (sin(ph + 0.6 * sin(2 * ph)) + sin(ph * 1.004) + 0.35 * sin(ph * 2)) *
          min(1, t * 38) *
          (1 - u ** 2);
      let j = (off + i) % n;
      x *= vol * min(1, (num - i) / 125);
      L[j] += x * (1 - pan);
      R[j] += x * (1 + pan);
    }
  }
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  for (let bar = 0; bar < 16; bar++) {
    let b = bar * 4,
      p = [38, 34, 41, 36, 38, 34, 36, 33][bar % 8],
      minor = [38, 33].includes(p),
      ch = [p, p + (minor ? 3 : 4), p + 7, p + 14];
    ch.forEach((m, i) => note(b, 4.3, hz(m + 12), 0.046, 5, (i - 1.5) * 0.38));
    for (let i = 0; i < 4; i++) {
      let j = b + i,
        drop = bar >= 4 && bar !== 7 && bar !== 15;
      if (i % 2 === 0 || drop || bar === 7 || bar === 15) note(j, 0.91, 55, 0.86, 0);
      if (i % 2 === 1) note(j, 0.58, 180, 0.35, 1);
      note(j + 0.5, 0.32, 0, 0.098, 2, i % 2 ? 0.35 : -0.35);
      if (drop) {
        note(j + 0.25, 0.16, 0, 0.052, 2, -0.6);
        note(j + 0.75, 0.16, 0, 0.065, 2, 0.6);
      }
      note(j + 0.02, 0.68, hz(p - 12), 0.275, 3);
      if (drop) note(j + 0.69, 0.29, hz(p), 0.168, 3);
      for (let k = 0; k < 2; k++) {
        let a = j + k * 0.5,
          m = ch[[0, 2, 1, 3, 2, 1, 0, 2][i * 2 + k]] + 24;
        note(a, 0.68, hz(m), 0.086, 4, k ? 0.46 : -0.46);
        note(a + 0.75, 0.63, hz(m), 0.034, 4, k ? -0.52 : 0.52);
      }
    }
    if ([3, 7, 11, 15].includes(bar)) {
      note(b + 2, 2, 0, 0.21, 6);
      for (let j = 0; j < 7; j++) note(b + 3 + j / 8, 0.14, 120, 0.055 + j * 0.02, 1);
    }
    if (bar >= 4) {
      let lead = [
        [74, 77, 81, 79],
        [77, 74, 72, 69],
        [69, 72, 77, 81],
        [79, 76, 72, 69],
      ][bar % 4];
      lead.forEach((m, i) => {
        let s = b + [0, 1.5, 2, 3.5][i];
        note(s, i % 2 ? 0.45 : 1.35, hz(m), 0.088, 7);
        note(s + 0.75, 1, hz(m - 12), 0.063, 4, 0.36);
      });
    }
    if (bar % 4 === 0) {
      note(b, 2.6, 0, 0.15, 2);
      note(b, 2.7, hz(p), 0.18, 7);
    }
  }
  for (let j = 0; j < n; j++) {
    L[j] = 0.89 * Math.tanh(L[j] * 1.26);
    R[j] = 0.89 * Math.tanh(R[j] * 1.26);
  }
  return buf;
}
let track,
  master,
  trackStart = 0,
  scoreBuffer,
  pausedBeat = 0,
  recordBus;
function stopMusic() {
  if (track) {
    track.stop();
    track.disconnect();
    track = null;
  }
}
function startMusic(offset = 0) {
  initAudio();
  stopMusic();
  if (!audio) return;
  scoreBuffer ??= score(audio);
  if (!master) {
    master = audio.createGain();
    mixer();
    master.connect(mix);
  }
  master.gain.value = sound ? 0.32 : 0;
  track = audio.createBufferSource();
  track.buffer = scoreBuffer;
  track.loop = true;
  track.connect(master);
  trackStart = audio.currentTime + 0.065 - offset * beatSec;
  track.start(trackStart + offset * beatSec, (offset * beatSec) % scoreBuffer.duration);
}
function beatNow() {
  return track ? max(0, (audio.currentTime - trackStart) / beatSec) : time / beatSec;
}
function beatEnvelope(b, at, length) {
  return sin(pi * clamp((b - at) / length)) ** 2;
}
const stage = group(scene),
  strobe = obj(scene, new T.PointLight(0x55dfff, 0, 10), 1, 2, 3);
const back = texture((g, n) => {
  let bg = g.createLinearGradient(0, 0, 0, n);
  bg.addColorStop(0, "#040818");
  bg.addColorStop(0.58, "#1e3655");
  bg.addColorStop(0.73, "#456284");
  bg.addColorStop(1, "#07162d");
  g.fillStyle = bg;
  g.fillRect(0, 0, n, n);
}, 512);
let backing = mesh(
  stage,
  new T.CylinderGeometry(19, 19, 34, 64, 1, true),
  new T.MeshBasicMaterial({ map: back, side: T.BackSide, fog: false }),
  0,
  7,
  0,
);
cyl(stage, 0x152138, 0, -0.12, 0, 18, 0.2).geometry = new T.CylinderGeometry(1, 1, 1, 96);
for (let r of [2.55, 2.62, 3.48, 3.62, 4.84, 6, 7.8])
  ring(stage, r === 3.48 ? "#50cafa" : 0x476883, 0, 0.008, 0, r, 0.017);
for (let i = 0; i < 48; i++) {
  let a = group(stage);
  a.rotation.y = (i * pi) / 24;
  box(a, i % 4 ? 0x7193ab : "#ffa855", 0, 0.008, 3.1, 0.055, 0.01, i % 4 ? 0.19 : 0.44);
  if (i % 4 === 0) {
    box(a, metal, 0, 0.006, 6, 0.036, 0.008, 4.6);
    box(a, 0x142337, 0, 3, -10, 1.35, 7, 1);
    box(a, "#a3e7ff", 0.52, 3.3, -9.48, 0.072, 5.74, 0.069);
    glow(a, "#76cfff", 0.52, 4, -9.34, 3);
    for (let j = 0; j < 4; j++) box(a, 0x3a5366, 0, 1 + j * 0.16, -9.48, 0.68, 0.054, 0.09);
  }
}
batch(stage);
let rim = ring(scene, "#62e3ff", 0, 0.05, 0, 1, 0.017);
let motes = new T.BufferGeometry(),
  dust = [];
for (let i = 0; i < 420; i++) dust.push(rand() * 18, rand() * 10, rand() * 14 - 3);
motes.setAttribute("position", new T.Float32BufferAttribute(dust, 3));
let pollen = obj(
  scene,
  new T.Points(
    motes,
    new T.PointsMaterial({ color: 0x90d7ff, size: 0.023, transparent: true, opacity: 0.5 }),
  ),
  0,
  3,
  0,
);

const timings = [0.18, 0.14, 0.32, 0.265, 0.24, 0.24, 0.4, 0.4, 0.35, 0.36, 0.46, 0.53];
const closeMoves = [0, 2, 3, 9, 10, 11];
function ease01(v) {
  v = clamp(v);
  return v * v * (3 - 2 * v);
}
function resetFighter(r) {
  r.base.rotation.set(0, 0, 0);
  r.root.position.z = 0;
  r.body.position.y = 0.06;
  Object.assign(r, {
    fallAge: -1,
    out: false,
    hit: 0,
    act: -1,
    age: 5,
    walk: 0,
    move: 0,
    stagger: 0,
    lean: 0,
    slip: 0,
    fallPower: 0,
    block: 0,
    phase: 0,
  });
}
function dropMech(r, ko = false) {
  if (r.fallAge >= 0) {
    r.out ||= ko;
    return;
  }
  r.dropStart = [
    r.base,
    r.body,
    ...r.limbs.flatMap((l) => [l.hip, l.k, l.f, l.arm.upper, l.arm.elbow, l.arm.wrist]),
  ].map((o) => [o, o.position.clone(), o.quaternion.clone()]);
  r.fallAge = 0;
  r.out = ko;
  r.move = 0;
  r.walk = 0;
  r.act = -1;
  r.age = 4;
  r.hit = 0;
  winding = 0;
  counter = 2.52;
  if (!r.bad) {
    guard = 0;
    pendingHit = null;
    dodge = 0;
  }
}
function matPose(r, dt) {
  const { bad, base, body, limbs } = r,
    dir = bad ? -1 : 1,
    age = r.fallAge,
    at = min(age, 1.02);
  let rise = r.out ? 0 : ease01((age - 1.02) / 1.08),
    back = ease01((at - 0.09) / 0.52) * (1 - ease01((age - 1.04) / 0.63)),
    sink = ease01(at / 0.52) * (1 - ease01((age - 1.37) / 0.73));
  let bounce = sin(pi * clamp((age - 0.6) / 0.24)) * 0.115;
  let height = bad ? 2.81 : 2.39;
  base.position.set(
    0,
    height - (height - 1.04) * sink + bounce,
    -(bad ? 1.92 : 1.7) * ease01(at / 0.65) * (1 - rise),
  );
  base.rotation.set(-1.53 * back, dir * 0.22 * back, dir * 0.047 * back);
  body.rotation.set(0.12 * rise + 0.34 * sin(pi * rise) - 0.15 * sin(at * pi) * (1 - rise), 0, 0);
  for (let [i, { hip, k, f, s, arm }] of limbs.entries()) {
    let pull = sin(pi * rise),
      theta = base.rotation.x;
    let dy = 0.34 - base.position.y + back * (i ? 0.13 : 0.02) + bounce,
      dz = (s === -dir ? 0.49 : -0.52) * (1 - sink) + (i ? 1.94 : 2.29) * sink - 0.47 * pull;
    let depth = -sin(theta) * dy + cos(theta) * dz,
      h = -cos(theta) * dy - sin(theta) * dz;
    let bend = Math.acos(clamp((h * h + depth * depth - 1.42 ** 2 - 1.33 ** 2) / (2 * 1.42 * 1.33), -1, 1));
    hip.rotation.set(
      -Math.atan2(depth, h) - Math.atan2(1.33 * sin(bend), 1.42 + 1.33 * cos(bend)),
      0,
      s * 0.13,
      "ZXY",
    );
    k.rotation.x = bend;
    f.quaternion.copy(base.quaternion).multiply(hip.quaternion).multiply(k.quaternion).invert();
    f.rotateX(-0.6 * back);
    arm.upper.rotation.set(
      -0.49 + 0.52 * back + 0.5 * pull - (s === -dir ? 0.094 : 0) * rise,
      -s * 0.51 * rise,
      s * (0.17 + 0.6 * back - 0.08 * rise),
    );
    arm.elbow.rotation.x = -1.52 + back * (i ? 0.97 : 0.58) + 0.88 * pull - 0.17 * rise;
    arm.wrist.rotation.set(0.21, s * 0.14, 0);
  }
  if (age < 0.24)
    for (let [part, pos, q] of r.dropStart) {
      let fac = 1 - ease01(age / 0.24);
      part.position.lerp(pos, fac);
      part.quaternion.slerp(q, fac);
    }
  r.shield.visible = false;
  if (age < 0.59 && age + dt >= 0.59) {
    let x = r.root.position.x - dir * 2;
    mechSound("crash", 1.25);
    mechSound("step", 1.16, 0.081);
    shock = 1.02;
    shockSide = dir;
    puff(x, 0.19, 0, 1.7, dir, 26);
    sparks(x, 0.17, "#ffbd73", 19);
  }
  r.fallAge += dt;
  if (!r.out && r.fallAge >= 2.1) {
    r.fallAge = -1;
    r.dropStart = null;
    mechSound("servo", 0.6);
  }
}
function fightPose(r, dt) {
  const { base, body, limbs, bad } = r,
    dir = bad ? -1 : 1;
  if (r.fallAge >= 0) return matPose(r, dt);
  r.age += dt;
  let id = r.act,
    t = r.age / (timings[id] || 0.2),
    load = sin(pi * clamp(t / 0.62)),
    drive = ease01((t - 0.4) / 0.6) * (1 - ease01((t - 1.045) / 0.97)),
    attackNow = closeMoves.includes(id) ? drive : 0;
  let old = r.phase;
  r.walk += (r.move - r.walk) * (1 - Math.exp(-15 * dt));
  let walk = r.walk;
  r.phase += dt * (walk * (bad ? 6.7 : 8.25) + (bad && brain.retreat > 0 ? 8 : 0));
  if (Math.floor(old / pi) !== Math.floor(r.phase / pi)) mechSound("step", 0.59);
  r.hit = max(0, r.hit - dt * 2.95);
  r.block = max(0, r.block - dt * 3.8);
  let recoil = ease01(r.hit),
    brace = bad ? max(r.block, clamp(brain.cover * 6)) : clamp(guard * 5),
    slip = !bad && [4, 5].includes(id) ? sin(pi * clamp(t / 2)) : 0;
  let hook = id === 2,
    knee = id === 9,
    sweep = id === 10,
    uppercut = id === 11,
    rear = id === 3 || uppercut;
  let lead = dir,
    turn = (rear ? -1 : 1) * dir;
  let weight = attackNow * (sweep ? 0.39 : knee ? 0.52 : uppercut ? 0.55 : hook ? 0.29 : 0.32);
  const special = !bad && state==="fight" && duel && technique;
  if(special==="Xung kích") weight+=.42*attackNow;
  let shift = 0.135 * walk * sin(r.phase) + dir * 0.39 * slip + (knee || sweep ? dir * 0.37 * attackNow : 0);
  let squat =
    (bad ? 2.83 : 2.41 + .038 * sin(time * 2.6)) -
    (r.hitZone === "CHÂN" ? 0.37 : 0.18) * recoil -
    (bad ? brain.crack : brain.stun) * 0.35 -
    0.14 * brace -
    0.31 * slip -
    0.11 * walk * abs(sin(r.phase)) -
    (uppercut ? 0.47 : 0.14) * load -
    0.16 * (sweep ? drive : 0);
  base.position.set(shift, squat, weight - 0.29 * recoil - 0.19 * load);
  base.rotation.set(0, 0, 0);
  body.rotation.set(
    0.12 +
      0.115 * attackNow -
      (r.hitZone === "CHÂN" ? 0.08 : r.hitZone === "ĐẦU" ? 0.52 : 0.32) * recoil +
      0.15 * slip -
      0.25 * (uppercut || knee ? drive : 0),
    (special==="Móc hồi mã" ? .45*(drive-load) : 0) + turn * ((hook ? 0.49 : sweep ? 0.61 : rear ? 0.69 : 0.32) * attackNow - 0.245 * load) +
      dir * 0.32 * recoil -
      dir * 0.21 * slip,
    dir * (0.25 * recoil + 0.21 * slip + 0.12 * load - 0.11 * attackNow),
  );
  r.helmet.rotation.set(.06 * load - .09 * attackNow, -.54 * body.rotation.y, -.32 * body.rotation.z);
  if (!bad && [6,7,8].includes(id)) {
    const u = sin(pi * clamp(t / 2.5)) ** 2;
    body.rotation.x += (id === 7 ? .23 : -.16) * u;
    r.helmet.rotation.x += (id === 8 ? -.46 : .26) * u;
  }
  r.shield.visible = false;
  for (let [i, { s, hip, k, f, arm }] of limbs.entries()) {
    let front = s === -lead,
      phase = r.phase + i * pi,
      kick = front && (knee || sweep) ? attackNow : 0;
    let fore =
      (front ? 0.49 : -0.52) +
      0.59 * cos(phase) * walk -
      base.position.z +
      kick * (knee ? (bad && !wave ? 1.21 : 0.84) : 1.89);
    let height =
      squat -
      ((bad && brain.retreat > 0) || (!bad && dodge > 0)
        ? 0.24 * max(0, sin(phase + (bad ? 0 : t * pi)))
        : 0) -
      0.334 -
      0.36 * max(0, sin(phase)) * walk -
      kick * (knee ? 1.45 : 1.12);
    let side = 0.34 - s * shift - 0.47 * kick,
      vert = Math.hypot(height, side),
      dist = clamp(Math.hypot(vert, fore), 0.24, 2.749);
    let bend = Math.acos(clamp((dist * dist - 1.42 ** 2 - 1.33 ** 2) / (2 * 1.42 * 1.33), -1, 1));
    hip.rotation.set(
      -Math.atan2(fore, vert) - Math.atan2(1.33 * sin(bend), 1.42 + 1.33 * cos(bend)),
      0,
      s * Math.atan2(side, height),
      "ZXY",
    );
    k.rotation.x = bend;
    f.quaternion.copy(hip.quaternion).multiply(k.quaternion).invert();
    f.rotateY(s * (0.15 + 0.29 * attackNow));
    f.rotateX(kick * (knee ? 0.89 : -0.3));
    let a = front !== rear && !knee && !sweep ? attackNow : 0;
    let guardAngle = 0.27 * brace + 0.19 * (attackNow - a) - 0.18 * recoil;
    let shoulder = r.shoulders[i];
    shoulder.rotation.set(0, 0, 0);
    shoulder.position.z = -0.113 + 0.16 * a - 0.15 * load;
    let { upper, elbow, wrist, digits } = arm;
    let angle =
      -0.46 - (front ? 0.124 : 0) - guardAngle + 0.23 * load + 0.112 * cos(phase) * walk + 0.22 * recoil;
    let reach = bad ? -1.14 : uppercut ? -1.38 : hook ? -1.42 : -1.61;
    upper.rotation.set(
      angle + (reach - angle) * a,
      -s * (0.51 + (hook ? 0.11 : rear ? -0.49 : 0.12) * a + 0.19 * brace),
      s * (0.09 + (hook ? 0.36 : 0.015) * a + 0.22 * recoil + 0.17 * load),
      "YZX",
    );
    elbow.rotation.x =
      (-1.69 - 0.24 * brace - 0.13 * load) * (1 - a) - (uppercut ? 0.94 : hook ? 0.88 : 0.16) * a;
    wrist.rotation.set(0.09 - 0.13 * a, s * (0.31 + (uppercut ? -0.85 : 0.86) * a), 0);
    if (!bad && [6,7,8].includes(id)) {
      const u = sin(pi * clamp(t / 2.5)) ** 2;
      if (id === 6) { upper.rotation.z += s*.82*u; elbow.rotation.x += .96*u; }
      if (id === 7) { upper.rotation.y -= s*.61*u; wrist.rotation.x += .68*u; }
      if (id === 8 && front) { upper.rotation.x -= 1.93*u; elbow.rotation.x += 1.23*u; }
    }
    for (let [j, finger] of digits.entries())
      finger.rotation.z = s * (0.39 - j * 0.042) * (1 - clamp(a * 3 + brace + load));
  }
}

function pose(r, dt) {
  if (state === "fight") return fightPose(r, dt);
  r.helmet.rotation.set(0,.12*sin(time*1.25),0);
  const { base, body, limbs, bad } = r;
  r.hit = max(0, r.hit - dt * 3.35);
  r.age += dt;
  r.land += dt;
  let moving = state === "fight" ? r.move : 0,
    old = r.phase;
  r.phase += dt * moving * (bad ? 5.3 : 6.66);
  if (Math.floor(old / pi) !== Math.floor(r.phase / pi)) {
    mechSound("step", 0.51);
    r.land = 0;
    puff(r.root.position.x, 0.14, 0.61, 0.63, bad ? -1 : 1, 3);
  }
  let duration = r.act === 3 ? 0.29 : r.act === 11 ? 0.31 : 0.209,
    t = r.age / duration;
  let x =
    state === "fight"
      ? t < 0.46
        ? -0.16 * sin((pi * t) / 0.46)
        : t < 1
          ? Math.pow((t - 0.46) / 0.54, 1.5)
          : 1 - clamp((t - 1) / 1.25) ** 0.67
      : 0;
  let prep = bad && winding > 0 && state === "fight" ? clamp(1 - winding / windTime) ** 2 : 0;
  let thrust = r.act === 0 ? x : 0,
    cross = r.act === 3 ? x : 0,
    brace = r.act === 6 ? x : 0,
    burst = [2, 8, 9, 10, 11].includes(r.act) ? x : 0;
  let shift = 0.076 * moving * sin(r.phase);
  base.position.set(shift, (bad ? 2.988 : 2.46) - 0.146 * r.hit - 0.084 * brace, 0);
  base.position.z += 0.1 * thrust + 0.13 * cross - 0.38 * r.hit - 0.24 * prep;
  body.rotation.set(
    0.052 * thrust - 0.22 * r.hit + 0.062 * moving + 0.057 * cross,
    (bad ? -1 : 1) * (0.245 * thrust - 0.43 * cross) - (bad && winding > 0 && state === "fight" ? 0.23 : 0),
    0.17 * r.hit + 0.07 * cross + 0.042 * moving * sin(r.phase),
  );
  r.shield.visible = !bad && state === "fight" && guard > 0;
  for (let [i, { s, hip, k, f }] of limbs.entries()) {
    let phase = r.phase + i * pi,
      fore = (bad ? 0.067 : 0.119) * s + 0.487 * cos(phase) * moving - base.position.z,
      height = base.position.y - 0.337 - 0.415 * max(0, sin(phase)) * moving,
      side = (bad ? 0.317 : 0.301) - s * shift;
    let vert = Math.hypot(height, side),
      dist = clamp(Math.hypot(vert, fore), 0.23, 2.749);
    let bend = Math.acos(clamp((dist * dist - 1.42 ** 2 - 1.33 ** 2) / (2 * 1.42 * 1.33), -1, 1));
    hip.rotation.order = "ZXY";
    hip.rotation.z = s * Math.atan2(side, height);
    hip.rotation.x = -Math.atan2(fore, vert) - Math.atan2(1.33 * sin(bend), 1.42 + 1.33 * cos(bend));
    k.rotation.x = bend;
    f.quaternion.copy(hip.quaternion).multiply(k.quaternion).invert();
    f.rotateY(s * 0.113);
    let arm = r.shoulders[i],
      { upper, elbow, wrist } = limbs[i].arm;
    let front = bad ? i === 1 : i === 0,
      a = front ? thrust : cross,
      block = r.shield.visible ? 1 : 0;
    let ready = state === "fight" ? 0.32 : 0,
      flex = block * 0.97 + ready;
    let closeHand = clamp(max(0, a) * 3.3 + block + prep * 1.6);
    for (let [j, finger] of limbs[i].arm.digits.entries())
      finger.rotation.z = state === "fight" ? s * (0.59 - 0.067 * j) * (1 - closeHand) : 0;
    arm.rotation.x = -0.11 * burst;
    arm.position.z = -0.113 + 0.17 * a - 0.12 * burst;
    arm.rotation.y = -s * 0.12 * brace;
    upper.rotation.order = "YZX";
    upper.rotation.set(
      0.135 -
        0.22 * ready -
        0.2 * block +
        moving * 0.125 * cos(phase) -
        a * (bad ? 1.21 : 1.62) +
        0.15 * prep,
      0.0 - s * (0.22 + 0.19 * block + 0.23 * a),
      s * (0.17 + 0.09 * ready - 0.22 * a),
    );
    elbow.rotation.x = -0.83 - flex - (front ? 0.09 : 0) + a * (front ? 1.03 : 0.81);
    wrist.rotation.y = s * (0.22 + 0.95 * a + 0.19 * block);
    wrist.rotation.x = 0.07 - 0.05 * a;
  }
}
stage.visible = false;
const hangar = group(scene);
const ground = coat(0x31363e, 0.56, 0.54);
box(hangar, ground, 0, -0.086, 0, 60, 0.16, 60);
for (let i = -8; i <= 8; i++) {
  box(hangar, joint, i * 2.6, -0.006, 0, 0.012, 0.009, 40);
  box(hangar, joint, 0, -0.006, i * 2.6, 40, 0.009, 0.012);
  for (let s of [-1, 1]) {
    box(hangar, safety, i * 0.88, 0.001, s * 2.41, 0.49, 0.007, 0.046);
    box(hangar, iron, i * 0.88, -0.001, s * 2.58, 0.69, 0.007, 0.098);
  }
}
for (let s of [-1, 1])
  for (let i = -3; i <= 3; i++) {
    let pier = group(hangar, s * 7.9, 0, i * 4.3);
    box(pier, iron, 0, 4, 0, 0.667, 8, 0.952);
    for (let j of [-1, 1]) box(pier, rimsteel, -0.179 * s, 4, j * 0.48, 0.819, 8, 0.081);
    for (let h of [1.43, 5.6]) {
      box(pier, iron, -0.406 * s, h, 0, 1.533, 0.13, 4.305);
      for (let n = 0; n < 9; n++)
        box(pier, bronze, -1.14 * s, h + 0.191, -2.16 + n * 0.54, 0.018, 0.384, 0.021);
      for (let v of [0.19, 0.38]) box(pier, bronze, -1.14 * s, h + v, 0, 0.025, 0.019, 4.3);
      box(pier, "#ffce7f", -0.629 * s, h - 0.157, 0, 0.075, 0.049, 1.06);
      glow(pier, "#ff912a", -0.68 * s, h - 0.17, 0, 1.28);
    }
    brace(pier, metal, [0, 5.4, 0], [-s * 3, 8, 0], 0.198);
    box(pier, metal, 1.45 * s, 4, 0, 0.07, 8.5, 4.35);
    rung(pier, -s * 0.565, 0, 0.624, 0.31, 5.64, 27);
    box(pier, iron, -s * 4, 8.1, 0, 8.1, 0.47, 0.311);
  }
for (let z of [-9.3, 17.9]) {
  let facade = group(hangar, 0, 0, z);
  for (let s of [-1, 1]) {
    box(facade, iron, 6.48 * s, 4, 0, 3.68, 8, 0.34);
    for (let j = 0; j < 12; j++) box(facade, metal, (4.7 + j * 0.29) * s, 4, 0, 0.054, 8, 0.49);
    box(facade, metal, s * 4.58, 3.5, 0, 0.4, 7, 0.69);
    box(facade, safety, s * 4.3, 3.5, 0, 0.048, 7, 0.712);
  }
  box(facade, iron, 0, 7.43, 0, 12, 1.262, 0.67);
  box(facade, bronze, 0, 6.88, 0, 11, 0.44, 0.71);
  for (let s of [-1, 1]) pipe(facade, dark, [s * 0.12, 6.88, 0], [s * 0.045, 5.67, 0], 0.021);
  box(facade, safety, 0, 5.603, 0, 0.265, 0.298, 0.244);
  for (let j = 0; j < 36; j++) {
    let h = 0.32 + rng() * 1.06;
    box(facade, iron, rng() * 21 - 10.5, h * 0.5, Math.sign(z) * (4 + rng() * 4), 0.318 + rng(), h, 0.97);
  }
  for (let s of [-1, 1]) {
    let crane = group(facade, s * 3.89, 0, Math.sign(z) * 5);
    for (let j of [-1, 1]) brace(crane, metal, [j * 0.51, 0, 0], [j * 0.088, 3.48, 0], 0.064);
    brace(crane, metal, [-1.08, 2.7, 0], [s * 1.92, 4.151, 0], 0.11);
    for (let j = 0; j < 9; j++) box(crane, "#ffd68d", j * 0.51 - 2, 0.86, 0.31, 0.052, 0.04, 0.053);
  }
}
for (let s of [-1, 1]) {
  let tech = group(hangar, s * 6.24, 0, s * 1.5);
  for (let j of [-1, 1]) {
    box(tech, dark, j * 0.037, 0.092, 0, 0.051, 0.188, 0.061);
    box(tech, bronze, j * 0.073, 0.221, 0, 0.031, 0.134, 0.051).rotation.z = 0.13 * j;
  }
  box(tech, bronze, 0, 0.227, 0, 0.119, 0.149, 0.076);
  box(tech, ivory, 0, 0.207, 0, 0.123, 0.016, 0.08);
  orb(tech, dark, 0, 0.338, 0, 0.046);
  shaft(tech, ivory, 0, 0.373, 0, 0.052, 0.035, "y");
}
for (let s of [-1, 1]) {
  let lane = group(hangar, 0, 0, s < 0 ? -7.24 : 16.4);
  for (let j = -4; j <= 4; j++) {
    box(lane, iron, j * 1.28, 6.31, 0, 0.07, 1.64, 0.12);
    brace(lane, iron, [1.28 * j, 5.47, 0], [1.28 * (j + 1), 6.84, 0], 0.094);
    for (let q of [5.47, 6.77]) box(lane, metal, j * 1.28, q, 0, 1.33, 0.117, 0.27);
    for (let z of [-1, 1]) box(lane, "#ffd593", j * 1.28, 5.38, z * 0.159, 0.393, 0.039, 0.016);
  }
  for (let j of [-1, 1]) {
    let col = group(lane, j * 5.03, 0, 0);
    for (let y of [1.08, 3.79]) {
      box(col, iron, 0, y, 0, 2.52, 0.107, 1.09);
      for (let v = 0; v < 13; v++)
        box(col, bronze, -1.17 + 0.202 * v, y + 0.213, -0.5 * s, 0.016, 0.39, 0.019);
      for (let v of [0.24, 0.395]) box(col, bronze, 0, y + v, -0.5 * s, 2.45, 0.019, 0.019);
      box(col, "#fff1b7", 0, y - 0.083, -0.5 * s, 1.46, 0.024, 0.02);
      glow(col, "#ffb652", j * -0.78, y - 0.12, -0.612 * s, 1.07);
    }
    rung(col, -0.678 * j, 0, -0.68 * s, 0.242, 5.44, 29);
  }
}
let gates = group(hangar, 0, 0, -10.6);
box(gates, joint, 0, 4, 0, 18, 9, 0.25);
for (let s of [-1, 1]) {
  for (let j = 0; j < 17; j++) box(gates, iron, 2.32 * s, 0.204 + j * 0.406, 0.185, 4.55, 0.39, 0.168);
  for (let i = 0; i < 4; i++) {
    let x = s * (0.23 + i * 1.29);
    box(gates, joint, x, 3.5, 0.36, 0.22, 7, 0.18);
    for (let y of [1.4, 4.8]) {
      box(gates, "#ffbd6a", x, y, 0.49, 0.038, 0.99, 0.024);
      glow(gates, "#f16e1a", x, y, 0.54, 1.35);
    }
  }
  for (let j = 0; j < 4; j++) {
    box(gates, "#ffcc82", s * (0.5 + j * 0.98), 0.21, 0.48, 0.82, 0.051, 0.041);
    glow(gates, "#ff6814", s * (0.5 + j * 0.98), 0.31, 0.65, 1.86);
  }
}
weld(hangar);
obj(hangar, new T.PointLight(0xff7323, 115, 14), 0, 1, -6);
obj(hangar, new T.PointLight(0xff8036, 56, 9), 4, 4, -3);
obj(hangar, new T.PointLight(0x45baff, 53, 9), -4, 4, -3);
const hangarSky = texture((g, n) => {
  let f = g.createLinearGradient(0, 0, 0, n);
  f.addColorStop(0, "#263342");
  f.addColorStop(0.31, "#5881ac");
  f.addColorStop(0.51, "#ffe7c6");
  f.addColorStop(1, "#313443");
  g.fillStyle = f;
  g.fillRect(0, 0, n, n);
}, 512);
mesh(
  hangar,
  new T.CylinderGeometry(21, 21, 34, 64, 1, true),
  new T.MeshBasicMaterial({ map: hangarSky, side: T.BackSide, fog: false }),
  0,
  -2,
  0,
);
const glint = obj(scene, new T.PointLight(0xffae63, 12, 6), -3, 1.1, 1.98),
  glint2 = obj(scene, new T.PointLight(0xffbe71, 14, 7), 4, 1.35, 2.27);
let originalLights = scene.children.filter((o) => o.isLight && o !== glint && o !== glint2);
let soft = obj(scene, new T.HemisphereLight(0xc8d7f5, 0x806953, 1.07)),
  keyLight = obj(scene, new T.DirectionalLight(0xffedce, 3.48), -4, 8, 3),
  edgeLight = obj(scene, new T.DirectionalLight(0xc4dcff, 3.85), 4, 5, -7);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
Object.assign(keyLight.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.3, far: 28 });
keyLight.shadow.camera.updateProjectionMatrix();
keyLight.shadow.normalBias = 0.012;
keyLight.shadow.bias = -0.00014;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.09;
const bayFog = new T.FogExp2(0x282023, 0.038);
let lastMenu = null;
function lights(b, menu) {
  let inGame = !menu;
  pit.visible = !!duel && inGame;
  menu = menu || lvl === 0;
  if (lastMenu !== menu) {
    hangar.visible = menu;
    deck.visible = city.visible = sky.visible = !menu;
    originalLights.forEach((l) => (l.visible = !menu));
    glint.visible = glint2.visible = soft.visible = keyLight.visible = edgeLight.visible = menu;
    if (menu) scene.fog = bayFog;
    else atmosphere(lvl);
    lastMenu = menu;
  }

  if (menu) scene.fog = bayFog;
  strobe.intensity = track && inGame ? 1 + Math.exp(-7 * (b % 1)) * 6 : 0;
  rim.visible = false;
  rim.scale.setScalar(0.62 + (b % 2) * 2.15);
  pollen.visible = inGame;
  scenery();
  rim.visible = false;
}
let selected = 0,
  azimuth = 0,
  polar = -0.047,
  dolly = 1,
  spin = false,
  dragPt;
function choose(index) {
  selected = index;
  azimuth = 0;
  polar = -0.047;
  dolly = 1;
  $("phase").textContent = [
    "VORTEX   /   COLOSSUS",
    "VX–09   /   VORTEX",
    "CL–27   /   COLOSSUS",
    "VORTEX   /   CHẮN XUNG",
  ][index];
  document.querySelectorAll("[data-pick]").forEach((b, i) => b.classList.toggle("active", index === i));
}
const showdown = group(scene);
showdown.visible = false;
let arcLight = obj(showdown, new T.PointLight(0xff6116, 12, 5), -0.88, 2.91, 0.96);
obj(showdown, new T.PointLight(0x21bcff, 9, 4), -2, 2.56, 1.12);
let origin = new V(1.49, 3.23, 1.65),
  endPoint = new V(-0.92, 2.82, 0.94);
for (let [r, opacity, col] of [
  [0.044, 1, 0xfff9ce],
  [0.085, 0.74, 0xff7811],
  [0.155, 0.245, 0xff4604],
  [0.285, 0.103, 0xff3505],
]) {
  let ray = mesh(
    showdown,
    new T.CylinderGeometry(r, r, origin.distanceTo(endPoint), 16),
    new T.MeshBasicMaterial({
      color: col,
      transparent: true,
      opacity,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    0,
    0,
    0,
  );
  ray.position.lerpVectors(origin, endPoint, 0.5);
  ray.quaternion.setFromUnitVectors(new V(0, 1, 0), origin.clone().sub(endPoint).normalize());
}
for (let p of [origin, endPoint]) glow(showdown, "#ff781b", p.x, p.y, p.z, 1.7);
for (let i = 1; i <= 64; i++) {
  let t = i * 2.4,
    r = 0.13 + 0.014 * i,
    x = r * cos(t),
    y = r * sin(t);
  let shard = box(
    showdown,
    i % 3 ? "#ffab45" : "#fff7ca",
    -0.92 + x,
    2.82 + y,
    1.08 + 0.33 * sin(i),
    0.012,
    0.047 + 0.137 * sin(i) ** 2,
    0.013,
  );
  shard.rotation.z = t - pi / 2;
}
function showFrame() {
  let clash = selected === 3;
  showdown.visible = clash;
  pose(hero, 0);
  hero.shield.visible = clash;
  if (clash) {
    if (spin) azimuth += 0.002;
    hero.root.visible = enemy.root.visible = true;
    hero.root.position.set(-3.79, 0, 0);
    enemy.root.position.set(3.42, 0, 0);
    hero.root.rotation.y = 1.01;
    enemy.root.rotation.y = -1.03;
    enemy.root.scale.setScalar(1);
    pose(enemy, 0);
    for (let bot of [hero, enemy])
      for (let { arm, s } of bot.limbs) {
        let attackArm = bot === enemy && s === 1;
        arm.upper.rotation.set(attackArm ? -1.05 : -0.17, -s * (attackArm ? 0.49 : 0.44), s * 0.056);
        arm.elbow.rotation.x = attackArm ? -0.36 : -1.96;
      }
    hero.body.rotation.x = 0.136;
    let radius = dolly * max(12.56, 22.41 / camera.aspect);
    camera.position.set(
      radius * sin(azimuth) * cos(polar),
      2.65 + radius * sin(polar),
      radius * cos(azimuth) * cos(polar),
    );
    camera.lookAt(0, 2.65, 0);
    return;
  }
  if (spin) azimuth += 0.002;
  let both = selected === 0;
  hero.root.visible = selected !== 2;
  enemy.root.visible = selected !== 1;
  hero.root.position.set(both ? -2.93 : 0, 0, 0);
  enemy.root.position.set(both ? 2.74 : 0, 0, 0);
  enemy.root.scale.setScalar(1);
  hero.root.rotation.y = both ? 0.53 : -0.48;
  enemy.root.rotation.y = both ? -0.51 : -0.39;
  pose(enemy, 0);
  let aim = both ? 2.51 : selected === 1 ? 2.33 : 2.79;
  let radius =
    dolly *
    (both
      ? max(12.13, 19.5 / camera.aspect)
      : selected === 1
        ? max(9.75, 10.28 / camera.aspect)
        : max(11.86, 10.56 / camera.aspect));
  camera.position.set(
    radius * sin(azimuth) * cos(polar),
    aim + radius * sin(polar),
    radius * cos(azimuth) * cos(polar),
  );
  camera.lookAt(0, aim, 0);
}
function playShow() {
  intro();
  if (camOn) stopCam();
  state = "show";
  $("home").hidden = true;
  $("concert").hidden = false;
  choose(0);
  spin = false;
  $("spin").textContent = "Tự xoay";
}
for (let btn of document.querySelectorAll("[data-pick]")) btn.onclick = () => choose(+btn.dataset.pick);
$("world").onpointerdown = (e) => {
  if (state === "show") {
    dragPt = [e.clientX, e.clientY];
    $("world").setPointerCapture(e.pointerId);
  }
};
$("world").onpointermove = (e) => {
  if (!dragPt || state !== "show") return;
  azimuth -= (e.clientX - dragPt[0]) * 0.008;
  polar = clamp(polar + (e.clientY - dragPt[1]) * 0.006, -0.145, 1.13);
  dragPt = [e.clientX, e.clientY];
};
$("world").onlostpointercapture = () => (dragPt = null);
$("world").onwheel = (e) => {
  if (state === "show") dolly = clamp(dolly * Math.exp(e.deltaY * 0.001), 0.51, 1.45);
};
$("spin").onclick = () => {
  spin = !spin;
  $("spin").textContent = spin ? "Dừng xoay" : "Tự xoay";
};
$("demo").onclick = playShow;
$("exit").onclick = intro;
$("replay").onclick = () => choose(selected);

// All sources, including the recorder, share one limited mix.
let mix,
  foley,
  waitHit = 0,
  pendingHit = null,
  showcase = false,
  filmT = 0,
  scriptIndex = 0,
  filmEnd = false,
  flashLife = 0;
function mixer() {
  if (mix || !audio) return;
  mix = audio.createDynamicsCompressor();
  mix.threshold.value = -10;
  mix.knee.value = 8;
  mix.ratio.value = 8;
  mix.attack.value = 0.003;
  mix.release.value = 0.21;
  mix.connect(audio.destination);
  foley = audio.createGain();
  foley.gain.value = 0.82;
  foley.connect(mix);
}
const bank = {};
function mechSound(kind, power = 1, delay = 0) {
  if (!sound || !audio) return;
  mixer();
  if (!bank[kind]) {
    const sr = 32000,
      n = Math.floor(
        sr *
          ({
            clash: 1.44,
            guard: 1.25,
            servo: 0.38,
            step: 0.46,
            alarm: 0.74,
            charge: 1.06,
            crash: 2,
            slide: 0.65,
          }[kind] || 0.7),
      );
    let soundBuf = audio.createBuffer(1, n, sr),
      v = soundBuf.getChannelData(0),
      tau = 2 * pi,
      lp = 0,
      lo = 0,
      pr = 0,
      env = 0;
    let metalModes = [179, 311, 473, 731, 1049, 1321, 2077, 3511, 5221],
      tones = metalModes.map((x, i) => [
        x * (kind === "guard" ? 1.52 : 1),
        0.16 / (1 + i * 0.19),
        2.6 + i * 0.93,
      ]);
    for (let j = 0; j < n; j++) {
      let t = j / sr,
        u = j / n,
        r = 2 * rand(),
        hi = r - pr;
      pr = r;
      lp += 0.26 * (r - lp);
      lo += 0.032 * (lp - lo);
      let y = 0,
        osc = (f) => sin(tau * f * t),
        decay = (f) => Math.exp(-t * f);
      if (kind === "clash" || kind === "crash" || kind === "guard") {
        let total = kind === "crash",
          block = kind === "guard";
        y =
          (0.9 * sin(tau * ((block ? 82 : 43) * t + 2.06 * (1 - decay(48)))) + lo * 2.1) *
          decay(total ? 4.7 : 9.5);
        y += lp * 1.96 * decay(24) + hi * 0.34 * decay(104);
        for (let [freq, vol, d] of tones) y += vol * osc(freq) * decay(d);
        if (t > 0.055) y += 0.22 * osc(94) * Math.exp(-16 * (t - 0.055));
        if (total) y += lo * 2.3 * decay(1.6) + 0.34 * sin(172 * t + 5 * sin(t * 9)) * decay(1.7);
        if (t > 0.06 && Math.random() < 0.00088) env = 0.28 * decay(1.98);
        y += env * (hi * 0.68 + osc(1683) + osc(2412));
        env *= 0.997;
      } else if (kind === "servo" || kind === "slide") {
        let vel = sin(pi * u) ** 0.75,
          phase = tau * (86 * t + 235 * (t / 2 - (n / (sr * 4 * pi)) * sin(tau * u)));
        y =
          (0.17 * sin(phase) + 0.063 * sin(phase * 3.06) + 0.11 * osc(69) + lp * 0.64 + hi * 0.063) * vel +
          0.33 * lo;
        if (kind === "slide") y += 0.55 * lp * vel + 0.13 * hi * vel;
      } else if (kind === "alarm" || kind === "charge") {
        let p = tau * ((kind === "alarm" ? 96 : 54) * t + 133 * t * t + 2.5 * sin(6 * t));
        y =
          sin(pi * u) ** 0.65 *
          (0.26 * sin(p + 0.94 * sin(2 * p)) +
            0.146 * sin(p * 1.024) +
            0.095 * sin(3.08 * p) +
            0.135 * osc(55) +
            0.18 * lp);
      } else {
        y =
          (0.73 * sin(tau * (43 * t + 1.43 * (1 - decay(57)))) + 1.36 * lo) * decay(11) +
          (0.34 * osc(233) + lp) * decay(25) +
          0.086 * hi * decay(19);
      }
      v[j] = Math.tanh(y) * min(1, t * 1900, (1 - u) * 25);
    }
    bank[kind] = soundBuf;
  }
  let src = audio.createBufferSource(),
    gain = audio.createGain();
  src.buffer = bank[kind];
  src.playbackRate.value = 0.98 + rand() * 0.125;
  gain.gain.value = power;
  src.connect(gain);
  gain.connect(foley);
  src.start(audio.currentTime + delay);
}
const flareLight = obj(scene, new T.PointLight(0xff8021, 0, 8), 0, 3, 0);
const blaze = glow(scene, "#ff9524", 0, 0, 0, 1),
  arc = glow(scene, "#fff5b0", 0, 0, 0, 1);
blaze.visible = arc.visible = false;
const bits = [],
  streak = new T.InstancedMesh(
    cube,
    new T.MeshBasicMaterial({
      blending: T.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    }),
    1350,
  );
scene.add(streak);
streak.frustumCulled = false;
streak.count = 0;
const dustMap = texture((g, n) => {
  for (let i = 0; i < 220; i++) {
    let a = 2 * pi * rng(),
      rr = 87 * rng(),
      x = 128 + cos(a) * rr,
      y = 128 + sin(a) * rr,
      h = g.createRadialGradient(x, y, 0, x, y, 21 + 32 * rng());
    h.addColorStop(0, "#ffffff48");
    h.addColorStop(1, "#ffffff00");
    g.fillStyle = h;
    g.fillRect(0, 0, n, n);
  }
});
let fumes = [],
  sparkObj = new T.Object3D(),
  unitAxis = new V(0, 0, 1),
  sparkTint = new T.Color(),
  shock = 0.01,
  shockSide = 1;
function puff(x, y, z, power, direction, count = 6) {
  for (let i = 0; i < count; i++) {
    let spr = obj(
      scene,
      new T.Sprite(
        new T.SpriteMaterial({
          map: dustMap,
          transparent: true,
          opacity: 0.01,
          color: i % 2 ? 0x87827c : 0x383b40,
          depthWrite: false,
          rotation: rand() * 5,
        }),
      ),
      x + rand() * 0.43,
      y + rand() * 0.3,
      z + rand() * 0.4,
    );
    fumes.push({
      spr,
      v: new V(rand() * 1.66 + direction * 0.43, 0.38 + Math.random() * 0.9, rand() * 0.88),
      age: 0,
      len: 0.67 + Math.random() * 1.04,
      size: power * (0.6 + Math.random() * 0.77),
    });
  }
}
function contact(x, y, z, side, kind = "clash", power = 1) {
  let blue = kind === "guard",
    big = kind === "crash";
  flashLife = 0.19;
  shock = max(shock, power);
  shockSide = side;
  flareLight.position.set(x, y, z + 0.48);
  blaze.position.copy(flareLight.position);
  arc.position.copy(blaze.position);
  flareLight.color.set(blue ? 0x42cbff : 0xff8423);
  blaze.material.color.set(blue ? "#62dfff" : "#ff8927");
  arc.material.color.set(blue ? "#f0ffff" : "#fff3a2");
  waitHit = max(waitHit, big ? 0.074 : blue ? 0.028 : 0.042);
  mechSound(kind, power);
  mechSound("step", 0.32 * power, 0.076);
  mechSound("slide", 0.22 * power, 0.126);
  puff(x, y, z, power, side, big ? 14 : 6);
  let count = Math.round(($("quality").value === ".68" ? 74 : 175) * power);
  for (let i = 0; i < count; i++) {
    let a = rand() * pi * 2,
      speed = (0.64 + Math.random() ** 2 * 11.7) * sqrt(power),
      life = 0.22 + Math.random() * 0.73;
    let v = new V((cos(a) + side * 0.24) * speed, (sin(a) + 0.31) * speed, rand() * speed * 0.79 + 0.76);
    bits.push({
      p: new V(x + rand() * 0.34, y + rand() * 0.24, z + rand() * 0.27),
      v,
      life,
      t: life,
      w: 0.009 + Math.random() * 0.022,
      blue,
    });
  }
}
function debris(dt) {
  flashLife = max(0, flashLife - dt);
  shock *= Math.exp(-dt * 11);
  let f = flashLife / 0.19;
  flareLight.intensity = f * f * 59;
  blaze.visible = arc.visible = f > 0;
  blaze.scale.setScalar(2.16 * f);
  arc.scale.set(3.3 * f, 0.33 * f, 1);
  blaze.material.opacity = f;
  arc.material.opacity = f * f;
  let j = 0;
  for (let i = bits.length - 1; i >= 0; i--) {
    let b = bits[i];
    b.t -= dt;
    if (b.t <= 0 || j >= 1350) {
      bits.splice(i, 1);
      continue;
    }
    b.v.y -= 15 * dt;
    b.v.multiplyScalar(Math.exp(-dt * 1.75));
    b.p.addScaledVector(b.v, dt);
    if (b.p.y < 0.036) {
      b.p.y = 0.037;
      b.v.y = abs(b.v.y) * 0.38;
      b.v.x *= 0.72;
      b.t *= 0.79;
    }
    let k = b.t / b.life;
    sparkObj.position.copy(b.p);
    sparkObj.quaternion.setFromUnitVectors(unitAxis, b.v.clone().normalize());
    sparkObj.scale.set(b.w * k, b.w * k, 0.025 + 0.039 * b.v.length() * k);
    sparkObj.updateMatrix();
    streak.setMatrixAt(j, sparkObj.matrix);
    if (b.blue) sparkTint.setRGB(k * k, 1.41 * k, 3 * k);
    else sparkTint.setRGB(3.3 * k, 0.91 * k * k, 0.32 * k ** 5);
    streak.setColorAt(j++, sparkTint);
  }
  streak.count = j;
  streak.instanceMatrix.needsUpdate = true;
  if (streak.instanceColor) streak.instanceColor.needsUpdate = true;
  fumes = fumes.filter((o) => {
    o.age += dt;
    let u = o.age / o.len;
    if (u >= 1) {
      scene.remove(o.spr);
      o.spr.material.dispose();
      return false;
    }
    o.spr.position.addScaledVector(o.v, dt);
    o.spr.scale.setScalar(o.size * (0.21 + 2.39 * sqrt(u)));
    o.spr.material.rotation += dt * 0.32;
    o.spr.material.opacity = 0.48 * min(1, u * 12) * (1 - u) ** 1.6;
    return true;
  });
}
function resetHits() {
  resetFighter(hero);
  resetFighter(enemy);
  endRound = null;
  pendingHit = null;
  waitHit = shock = flashLife = 0;
  bits.length = 0;
  for (let o of fumes) o.age = 10;
  debris(0);
  for (let o of fx) {
    scene.remove(o.m);
    if (o.size) o.m.geometry.dispose();
  }
  fx = [];
  hero.hit = enemy.hit = hero.move = enemy.move = 0;
}
let endRound = null;
// Test in the side view's fighting plane. Depth is for the staggered stance.
function testContact(r, i) {
  const dir = r.bad ? -1 : 1,
    other = r.bad ? hero : enemy;
  let l = r.limbs.find((x) => x.s === ([3, 11].includes(i) ? dir : -dir));
  let knee = i === 9,
    leg = knee || i === 10;
  let p = (leg ? (knee ? l.k : l.f) : l.arm.wrist).localToWorld(leg ? new V(0, 0, 0.43) : new V(0, -0.48, 0));
  let zones = [];
  function zone(part, y, z, label, radius) {
    zones.push({ q: part.localToWorld(new V(0, y, z)), label, rad: radius * other.root.scale.x });
  }
  zone(other.body, other.bad ? 2.2 : 1.84, 0.48, "ĐẦU", 0.8);
  zone(other.body, other.bad ? 1.11 : 0.93, 0.41, "THÂN", 1.15);
  zone(other.base, 0.1, 0.14, "HÔNG", 0.96);
  for (let limb of other.limbs) {
    zone(limb.k, 0, 0.12, "CHÂN", 0.64);
    zone(limb.f, 0.36, 0, "CHÂN", 0.59);
    if (!leg) zone(limb.arm.elbow, -0.16, 0.13, "GIÁP TAY", 0.65);
  }
  let best = Infinity,
    point = p,
    label = "";
  for (let { q, rad, label: name } of zones) {
    let distance = Math.hypot(q.x - p.x, q.y - p.y, (q.z-p.z)*.55);
    let score = distance - rad;
    if (score < best) {
      best = score;
      label = name;
      point = q.clone().lerp(p, clamp(rad / max(0.01, distance)));
    }
  }
  let reach = [4.18, 0, 3.97, 4.26, 0, 0, 0, 0, 0, 3.95, 4.16, 4.24][i];
  return {
    point,
    label,
    best,
    touches: best <= (leg ? 0.85 : 0.74) && Math.hypot(other.root.position.x-r.root.position.x,other.root.position.z-r.root.position.z) <= reach + (r===hero && technique==="Xung kích" ? .45 : 0),
  };
}
function impactFrom(r, i, kind, power) {
  let { point: p } = testContact(r, i);
  contact(p.x, p.y, p.z, r.bad ? 1 : -1, kind, power);
}
function reactToAttack(i) {
  if (showcase || brain.opening > 0 || brain.crack > 0 || winding || brain.wait > 0 || enemy.hit > 0.45)
    return;
  let style = opponentStyle();
  if (brain.repeats >= 2 || Math.random() < style.def * (duel ? [.27,.68,.87,1.1,1.36][rank] : .68)) {
    if ((style === opponentStyles[2] || brain.repeats >= 2) && enemy.root.position.x < 4.42) {
      brain.retreat = 0.39;
      counter = 0.14;
    } else {
      brain.cover = 0.63;
      counter = 0.2;
    }
    brain.wait = 1.14;
  }
}
function hitDamage(dmg, i) {
  if (enemy.fallAge >= 0) return;
  hero.age = timings[i];
  fightPose(hero, 0);
  let check = testContact(hero, i);
  enemy.hitZone = check.label;
  if (!check.touches && !showcase) {
    combo = 0;
    brain.feel = 0.48;
    counter = min(counter, 0.14);
    flash("HỤT  /  D ÁP SÁT", 0.42);
    return;
  }
  let crush = brain.cover > 0 && ([9,10,11].includes(i) || technique==="Móc hồi mã");
  if (brain.cover > 0 && !crush) {
    impactFrom(hero, i, "guard", 0.62);
    combo = 0;
    flash("BỊ ĐỠ   /   W HOẶC Q", 0.49);
    enemy.block = 1;
    return;
  }
  let punish = brain.opening > 0;
  let countered = winding > 0 && winding < 0.4;
  if (i === 9 || i === 10 || i === 11 || crush || punish || (countered && !showcase)) {
    winding = 0;
    counter = crush ? 1.41 : 1.07;
    enemy.age = 3;
    brain.follow = false;
  }
  if (!showcase) {
    if (crush) {
      brain.cover = 0;
      brain.crack = 0.8;
      dmg *= 1.3;
    }
    if (punish) {
      dmg *= 1.5;
      brain.opening = 0;
      brain.slow = 0.16;
    } else if (countered) dmg *= 1.25;
    flash(
      (crush ? "PHÁ THỦ" : punish ? "PHẢN CÔNG ×1.5" : countered ? "CHẶN ĐÒN ×1.25" : check.label) +
        "   −" +
        Math.round(dmg * (1 + 0.2 * up[1])),
      0.44,
    );
  }
  combo = clock - lastHit < 1.3 ? combo + 1 : 1;
  lastHit = clock;
  roundStats.hits++;
  roundStats.best = max(combo, roundStats.best);
  if (i === 0 || i === 3) energy = min(100, energy + 13);
  hurt(dmg, i);
}
function enemyBlow(kind) {
  if (hero.fallAge >= 0 || enemy.fallAge >= 0) return;
  enemy.act = kind;
  enemy.age = timings[kind];
  fightPose(enemy, 0);
  if (dodge > 0 || (!showcase && !testContact(enemy, kind).touches)) {
    brain.opening = 0.72;
    brain.chain = false;
    flash("NÉ THÀNH CÔNG", 0.38);
    return;
  }
  let heavy = [3, 9, 10].includes(kind);
  if (guard > 0) {
    let perfect = brain.parry > 0;
    energy = min(100, energy + (perfect ? 30 : 12));
    impactFrom(enemy, kind, "guard", perfect ? 1.04 : 0.59);
    hero.block = 1;
    if (perfect) {
      roundStats.perfect++;
      brain.opening = 0.94;
      brain.slow = 0.21;
      brain.chain = false;
      lock = 0;
      cd[1] = 0.45;
      brain.defend = 0;
      brain.poise = min(100, brain.poise + 22);
      mechSound("charge", 0.57);
      flash("ĐỠ CHUẨN", 0.42);
      return;
    }
    brain.poise = max(0, brain.poise - (heavy ? 43 : 26));
    brain.defend++;
    if (brain.poise > 0) {
      flash("ĐÃ ĐỠ", 0.26);
      return;
    }
    guard = 0;
    lock = 0.84;
    hero.hit = 1;
    brain.stun = 0.83;
    flash("VỠ THỦ", 0.75);
  }
  let damage = ((wave ? 16 : 10) + 3 * lvl + (heavy ? 7 : 0)) * (brain.feel > 0 ? 1.4 : 1);
  life -= Math.round(damage);
  roundStats.taken++;
  combo = 0;
  hero.hitZone = testContact(enemy, kind).label;
  hero.hit = 1;
  pendingHit = null;
  queuedMove = null;
  hero.age = 4;
  impactFrom(enemy, kind, "clash", kind === 0 ? 0.71 : 1.04);
  if (life <= 0 || kind === 10) {
    dropMech(hero, life <= 0);
    if (life <= 0) endRound = { won: false, t: 1.62 };
  }
}
function stepHit(dt) {
  if (pendingHit && (pendingHit.time -= dt) <= 0) {
    let p = pendingHit;
    pendingHit = null;
    hitDamage(p.dmg, p.i);
  }
}
function hurt(dmg, i = -1) {
  if (enemy.fallAge >= 0) return;
  foehp -= dmg * (1 + 0.2 * up[1]);
  enemy.hit = 1;
  if (i >= 0)
    impactFrom(hero, i, foehp <= 0 || i === 11 ? "crash" : "clash", i === 11 ? 1.23 : i === 0 ? 0.62 : 0.92);
  if (foehp <= 0 || i === 10 || i === 11 || (!showcase && combo >= 3 && i === 3)) {
    roundStats.down++;
    dropMech(enemy, foehp <= 0);
    if (foehp <= 0) endRound = { won: true, t: 1.65 };
    else flash("ĐÁNH NGÃ", 0.65);
  }
}
// Short sets with separate score and AI memory. Campaign saves are untouched.
const opponentStyles = [
  {
    name: "BLITZ",
    label: "Áp sát",
    tip: "Ra đòn kép rất nhanh. Đỡ cú đầu rồi né cú tiếp theo.",
    weights: [5, 2, 3, 3, 1],
    pace: 0.78,
    def: 0.16,
  },
  {
    name: "BASTION",
    label: "Phòng thủ",
    tip: "Khép giáp khi bị ép. Đánh gối hoặc quét chân để phá thủ.",
    weights: [2, 3, 4, 1, 3],
    pace: 1.14,
    def: 0.56,
  },
  {
    name: "VIPER",
    label: "Phản công",
    tip: "Lùi để nhử đòn và trừng phạt lối đánh lặp. Đổi chiêu, canh lúc áp sát.",
    weights: [3, 4, 2, 2, 3],
    pace: 0.96,
    def: 0.33,
  },
];
let duel = null,
  brain,
  roundStats,
  queuedMove;
const arenaPaint = [0xf05228, 0xd1a340, 0x7952d9].map((hex) => {
  let m = rust.clone();
  m.color.setHex(hex);
  return m;
});
enemy.root.traverse((o) => {
  if (o.material === rust) o.userData.arenaPlate = true;
});
function paintOpponent(type) {
  enemy.root.traverse((o) => {
    if (o.userData.arenaPlate) o.material = arenaPaint[type] || rust;
  });
}
function resetTactics() {
  brain = {
    poise: 100,
    stun: 0,
    last: -1,
    repeats: 0,
    cover: 0,
    retreat: 0,
    previous: -1,
    chain: false,
    follow: false,
    opening: 0,
    parry: 0,
    crack: 0,
    slow: 0,
    feel: 0,
    flash: 0,
    defend: 0,
    wait: 0,
  };
  queuedMove = null;
}
function opponentStyle() {
  return opponentStyles[duel ? duel.type : (lvl + wave) % 3];
}
function chooseArena() {
  const chosen = kit;
  intro();
  equip(chosen);
  $("home").hidden=true;
  initAudio();
  state = "brief";
  modal(
    "Đấu trường MMA", arenaControls() +
    '<p>Thắng hai hiệp để giành trận. Mỗi hiệp 60 giây. Hết giờ, bên còn nhiều giáp hơn thắng.</p><div class="rivals">' +
      opponentStyles
        .map(
          (s, n) =>
            '<button data-rival="' +
            n +
            '"><small>0' +
            (n + 1) +
            " / " +
            s.label +
            "</small><strong>" +
            s.name +
            "</strong><span>" +
            s.tip +
            "</span></button>",
        )
        .join("") +
      "</div><p>Chọn đối thủ để bắt đầu · Mũi tên di chuyển · A / D lướt · F thủ<br>D → J xung kích · A → K móc hồi mã · Nối trong 1,12 giây.<br>Webcam: trỏ ngang ở phần trên / dưới khung để bước sâu / gần.</p>",
    [["Về căn cứ", intro]],
  );
  state="loadout";
  bindArena();
  for (let b of document.querySelectorAll("[data-rival]"))
    b.onclick = () => {
      duel = { type: +b.dataset.rival, us: 0, them: 0, round: 1 };
      startRound();
    };
}
function startRound() {
  lvl = 0;
  up = [0, 0, 0];
  begin();
  wave = 1;
  spawn();
  paintOpponent(duel.type);
  hero.root.position.x = -3.15;
  enemy.root.position.x = 3.15;
  center = 0;
  life = limit = rigs[kit][2];
  foehp = total = 185;
  energy = 55;
  counter = 0.94;
  $("foe").textContent = opponentStyle().name;
  flash("HIỆP " + duel.round + "   /   " + opponentStyle().label.toUpperCase(), 0.9);
}
function finishRound(won, decision = false) {
  stopMusic();
  state = "result";
  if (won !== null) duel[won ? "us" : "them"]++;
  let done = max(duel.us, duel.them) === 2;
  let title =
    won === null ? "Hòa hiệp" : done ? (won ? "Thắng trận" : "Thua trận") : won ? "Thắng hiệp" : "Thua hiệp";
  let stats =
    '<div class="score8">' + rigs[kit][0] + ' &nbsp; ' +
    duel.us +
    " — " +
    duel.them +
    " &nbsp; " +
    opponentStyle().name +
    "</div><p>" +
    (decision ? "Hết giờ" : "Knockout") +
    " · " +
    clock.toFixed(1) +
    ' giây</p><div class="summary8">' +
    [
      [roundStats.hits + "/" + roundStats.tries, "Đòn trúng"],
      [roundStats.perfect, "Đỡ chuẩn"],
      [roundStats.down, "Đánh ngã"],
      [roundStats.best, "Combo cao nhất"],
    ]
      .map(([n, l]) => "<div><strong>" + n + "</strong>" + l + "</div>")
      .join("") +
    "</div><p>" +
    opponentStyle().tip +
    "</p>";
  modal(title, stats, [
    [
      done ? "Tái đấu" : "Hiệp tiếp theo",
      () => {
        if (done) {
          duel.us = duel.them = 0;
          duel.round = 1;
        } else duel.round++;
        startRound();
      },
    ],
    ["Đổi đối thủ", chooseArena],
    ["Về căn cứ", intro],
  ]);
}
function chooseStrike() {
  let types = [0, 2, 3, 9, 10],
    style = opponentStyle();
  let weights = style.weights.map(
    (v, j) =>
      v *
      (types[j] === brain.previous ? 0.1 : 1) *
      (j === 4 && brain.defend >= 2 ? 3 : 1) *
      (j === 3 && brain.repeats > 1 ? 1.6 : 1),
  );
  let roll = Math.random() * weights.reduce((a, b) => a + b);
  for (let j = 0; j < types.length; j++) if ((roll -= weights[j]) < 0) return types[j];
  return 3;
}
function rival(dt, gap) {
  if (hero.fallAge >= 0 || enemy.fallAge >= 0) return;
  let style = opponentStyle();
  if (
    !showcase &&
    brain.cover <= 0 &&
    brain.retreat <= 0 &&
    brain.opening <= 0 &&
    brain.crack <= 0 &&
    gap < 4.18 &&
    !winding &&
    (counter -= dt) <= 0
  ) {
    attack++;
    let chained = brain.follow;
    brain.follow = false;
    enemy.next = brain.feel > 0 ? 0 : chained ? (brain.previous === 0 ? 3 : 0) : chooseStrike();
    brain.previous = enemy.next;
    brain.chain = !chained && style === opponentStyles[0] && attack % 3 === 1;
    windTime = max(
      timings[enemy.next] + 0.13,
      (chained ? 0.51 : 0.96 - 0.045 * lvl - 0.05 * wave) +
        (camOn ? 0.22 : 0) +
        (enemy.next === 10 ? 0.13 : 0),
    );
    if(duel) windTime=max(timings[enemy.next]+.09,windTime*[1.4,1,.88,.76,.65][rank]);
    winding = windTime;
    mechSound("alarm", 0.37);
  }
  if (winding) {
    let move = enemy.next,
      duration = timings[move];
    winding = max(0, winding - dt);
    if (winding <= duration) {
      enemy.act = move;
      enemy.age = max(0, duration - winding - dt);
    }
    if (!winding) {
      enemyBlow(move);
      brain.follow = brain.chain && brain.opening <= 0 && hero.fallAge < 0;
      counter = brain.follow ? 0.11 : (0.8 + Math.random() * 0.41) * style.pace * (wave ? 0.9 : 1.15);
      if(duel) counter*=[1.45,1,.87,.74,.6][rank];
      if (foehp < total * 0.4) counter *= 0.82;
    }
  }
}
function updateTactics(dt) {
  brain.poise = min(100, brain.poise + (guard > 0 || brain.stun > 0 ? 0 : dt * 5));
  for (let key of ["stun", "feel", "cover", "opening", "parry", "crack", "retreat", "flash", "wait"])
    brain[key] = max(0, brain[key] - dt);
  if (!showcase && brain.retreat > 0 && enemy.fallAge < 0 && hero.fallAge < 0)
    enemy.root.position.x = min(4.52, enemy.root.position.x + dt * 2.35);
  if (queuedMove) {
    queuedMove.ttl -= dt;
    if (queuedMove.ttl <= 0) queuedMove = null;
    else if (lock <= 0 && cd[queuedMove.i] <= 0) {
      let i = queuedMove.i;
      queuedMove = null;
      action(i);
    }
  }
  if (duel && clock >= 60 && !endRound) {
    finishRound(life === foehp ? null : life > foehp, true);
    return true;
  }
  return false;
}
function updateFightDisplay() {
  $("poise8").style.width = brain.poise + "%";
  $("range8").textContent =
    Math.hypot(enemy.root.position.x - hero.root.position.x,enemy.root.position.z-hero.root.position.z) > 4.16
      ? "NGOÀI TẦM  ·  D ÁP SÁT"
      : brain.stun > 0
        ? "VỠ THỦ"
        : "TRONG TẦM";
  let warn = $("warn"),
    bar = $("tell8"),
    caption = $("action8");
  let p = winding ? 1 - winding / windTime : 0;
  let ready = winding > 0 && winding <= (camOn ? 0.41 : 0.24);
  bar.style.setProperty("--w", 100 * p + "%");
  bar.hidden = !winding;
  bar.classList.toggle("perfect8", ready);
  warn.textContent = winding
    ? ready
      ? "F  /  ĐỠ NGAY"
      : moves[enemy.next].toUpperCase() + (brain.chain ? "  ×2" : "")
    : brain.opening > 0
      ? "PHẢN CÔNG  ×1.5"
      : brain.cover > 0
        ? "ĐANG THỦ   /   W hoặc Q"
        : brain.retreat > 0
          ? "ĐỐI THỦ LÙI"
          : enemy.fallAge >= 0
            ? "ĐỐI THỦ NGÃ"
            : hero.fallAge >= 0
              ? "ĐANG ĐỨNG DẬY"
              : "";
  warn.classList.toggle("ready8", !!ready);
  caption.textContent =
    clock - lastHit < 1.32 && combo > 1
      ? combo + " HIT   /   " + (combo === 2 ? "L  KẾT THÚC" : "LIÊN HOÀN")
      : "";
  if (duel)
    $("chapter").innerHTML =
      "<small>"+ranks[rank]+" · HIỆP " +
      duel.round +
      "</small><br>" +
      duel.us +
      "　<b>" +
      Math.ceil(max(0, 60 - clock)) +
      "</b>　" +
      duel.them;
  $("hud").classList.toggle("danger8", life / limit < 0.26);
}
$("arena8").onclick = chooseArena;

const pit = group(scene);
pit.visible = false;
{
  const mat = document.createElement("canvas");
  mat.width = mat.height = 1536;
  const g = mat.getContext("2d");
  g.translate(768, 768);
  g.fillStyle = "#151e28";
  g.fillRect(-768, -768, 1536, 1536);
  for (let j = 0; j < 68000; j++) {
    g.fillStyle = j % 2 ? "#ffffff0c" : "#00000028";
    g.fillRect(Math.random() * 1536 - 768, Math.random() * 1536 - 768, Math.random() * 4, 1);
  }
  for (let [radius, color, width] of [
    [724, "#8694a1", 7],
    [690, "#566071", 2],
    [330, "#627482", 4],
    [280, "#546673", 2],
  ]) {
    g.beginPath();
    for (let i = 0; i < 8; i++) {
      let t = ((i + 0.5) * pi) / 4;
      g.lineTo(radius * cos(t), radius * sin(t));
    }
    g.closePath();
    g.lineWidth = width;
    g.strokeStyle = color;
    g.stroke();
  }
  g.textAlign = "center";
  g.font = "italic 900 143px Arial";
  g.fillStyle = "#81909b";
  g.fillText("TITAN", 0, 32);
  g.font = "bold 32px Arial";
  g.fillText("M M A    /    0 9", 0, 100);
  for (let side of [-1, 1]) {
    g.fillStyle = side < 0 ? "#47dcc8" : "#f27646";
    for (let i = 0; i < 9; i++) g.fillRect(493 * side, -195 + 45 * i, side * 45, 21);
  }
  const map = new T.CanvasTexture(mat);
  map.anisotropy = min(8, renderer.capabilities.getMaxAnisotropy());
  let floor = mesh(
    pit,
    new T.PlaneGeometry(15.2, 15.2),
    new T.MeshStandardMaterial({ map, metalness: 0.22, roughness: 0.67 }),
    0,
    0.009,
    0,
  );
  floor.rotation.x = -pi / 2;
  floor.receiveShadow = true;
  const rig = group(pit);
  for (let j = 0; j < 8; j++) {
    let t = ((j + 0.5) * pi) / 4,
      x = 7.22 * cos(t),
      z = 7.22 * sin(t),
      col = x < 0 ? "#42fbea" : "#ff6230";
    if (z > 3) continue;
    cover(rig, joint, x, 1.49, z, 0.43, 3, 0.43);
    box(rig, col, x, 1.7, z + 0.222, 0.126, 2.45, 0.024);
    glow(rig, col, x, 2.7, z + 0.3, 1.02);
    let t1 = t + pi / 4,
      nx = 7.22 * cos(t1),
      nz = 7.22 * sin(t1);
    if (nz > 3) continue;
    for (let i = 0; i < 4; i++)
      brace(rig, i === 3 ? rimsteel : iron, [x, 0.46 + i * 0.68, z], [nx, 0.46 + i * 0.68, nz], 0.06);
    for (let i = 0; i < 18; i++) {
      let u = i / 18,
        v = (i + 1) / 18;
      for (let y = 0; y < 7; y++)
        brace(
          rig,
          iron,
          [x + (nx - x) * u, 0.3 + y * 0.32, z + (nz - z) * u],
          [x + (nx - x) * v, 0.3 + (y + (i % 2 ? 1 : -1)) * 0.32, z + (nz - z) * v],
          0.012,
        );
    }
  }
  weld(rig);
  obj(pit, new T.PointLight(0x26dfff, 65, 8), -3.9, 3.4, -2.2);
  obj(pit, new T.PointLight(0xff5219, 73, 8), 3.9, 3.4, -2.2);
}
// A repeatable demonstration, using the playable combat and damage functions.
function fightFilm() {
  intro();
  if (camOn) stopCam();
  lvl = 0;
  up = [0, 0, 0];
  showcase = true;
  filmT = 0;
  scriptIndex = 0;
  filmEnd = false;
  sound = true;
  $("sound").textContent = "Âm thanh · Bật";
  begin();
  wave = 1;
  spawn();
  total = foehp = 360;
  energy = 100;
  life = limit = 220;
  counter = 1.15;
  hero.root.position.x = -3.43;
  enemy.root.position.x = 3.43;
  $("hud").hidden = true;
  $("filmExit").hidden = false;
  flash("");
  center = 0;
}
const cues = [
  [1.08, 0],
  [1.58, 3],
  [2.11, -2],
  [2.43, 1],
  [3.39, 2],
  [4.04, 9],
  [4.91, -11],
  [7.99, 0],
  [8.56, 10],
  [11.32, -4],
  [11.62, 4],
  [12.6, 5],
  [13.03, 3],
  [13.76, 2],
  [14.31, -1],
  [15.44, 9],
  [16.62, 11],
];
function directFilm(dt) {
  filmT += dt;
  if (scriptIndex >= cues.length || filmEnd) return;
  if (filmT >= cues[scriptIndex][0]) {
    let i = cues[scriptIndex++][1];
    if (i < 0) {
      enemy.next = i === -2 ? 2 : -i - 1;
      windTime = winding = 0.63;
      return;
    }
    if (i === 11) {
      energy = 100;
      foehp = min(foehp, 110);
    }
    action(i);
  }
}
function lens() {
  let x = hero.root.position.x,
    y = enemy.root.position.x;
  let drop = (r) =>
    r.fallAge < 0 ? 0 : ease01(r.fallAge / 0.63) * (r.out ? 1 : 1 - ease01((r.fallAge - 1.04) / 1.04));
  let left = drop(hero),
    right = drop(enemy),
    floor = left + right;
  center += ((x + y) * 0.5 + 1.32 * (right - left) - center) * 0.16;
  let angle = showcase ? 0.19 * sin(filmT * 0.83) : duel ? 0.115 * sin(clock * 0.41) : 0.076;
  let dist = max(
    (showcase ? 12.54 : duel ? 13.12 - 0.67 * clamp(brain.opening * 2) : 13.7) + floor * 0.75,
    ((y - x + 6.22 + 2.25 * floor) * 1.7) / camera.aspect,
  );
  let j = shock * shock;
  camera.position.set(
    center + dist * sin(angle) + 0.14 * j * shockSide,
    (showcase ? 2.46 + 0.68 * cos(filmT * 0.97) : 3.15) + 2.74 * floor + rand() * 0.127 * j,
    (dist - 0.19 * j) * cos(angle),
  );
  const followZ=duel?(hero.root.position.z+enemy.root.position.z)*.5:0;
  camera.position.z+=followZ;
  camera.lookAt(center, 2.61 - 0.43 * floor + rand() * 0.066 * j, followZ);
}
$("film").onclick = fightFilm;
$("filmExit").onclick = intro;
