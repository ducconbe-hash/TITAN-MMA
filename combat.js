const moves = [
    "Đấm thẳng",
    "Thủ",
    "Móc ngang",
    "Đấm chéo",
    "Lướt trái",
    "Lướt phải",
    "Nạp lõi",
    "Sửa giáp",
    "Drone",
    "Lên gối",
    "Quét chân",
    "Móc ngược",
  ],
  keys = "jfkladshewqr",
  gest = [
    "Nắm bàn tay",
    "Xòe cả 5 ngón",
    "Chỉ ngón trỏ lên",
    "Trỏ và giữa chữ V",
    "Ngón trỏ hướng trái trên hình",
    "Ngón trỏ hướng phải trên hình",
    "Trỏ, giữa và áp út",
    "Chỉ ngón cái hướng lên",
    "Ngón trỏ và út",
    "Ngón cái và trỏ chữ L",
    "Bốn ngón, gập ngón cái",
    "Nắm rồi xòe trong 0,8 giây khi đủ 100 SYNC",
  ],
  cool = [0.34, 0.94, 0.85, 0.72, 0.58, 0.58, 2, 10, 11, 2, 6, 3],
  cost = [0, 0, 12, 0, 0, 0, 0, 25, 25, 15, 35, 100],
  levels = [
    ["Thức tỉnh", "Bảo vệ phòng thí nghiệm và đánh thức lõi Titan.", "Sentinel"],
    ["Thành phố thất thủ", "Giữ cầu phía Đông cho đoàn sơ tán vượt sông.", "Iron Crusher"],
    ["Vùng đất chết", "Mở đường vào trạm điều khiển giữa bão bụi.", "Sand Leviathan"],
    ["Phòng tuyến cuối", "Phá giáp Omega và cắt liên kết với Nexus.", "Omega Titan"],
  ];
let state = "home",
  lvl = 0,
  wave = 0,
  up = [0, 0, 0],
  life,
  limit,
  energy,
  heat,
  foehp,
  total,
  cd = [],
  guard,
  dodge,
  drone,
  shot,
  clock,
  combo,
  lastHit,
  winding,
  counter,
  attack,
  lock,
  windTime,
  shake = 0,
  elapsed = 0,
  time = 0,
  notice = 0,
  fx = [],
  audio,
  sound = true,
  fps = 0,
  camOn = false,
  lab = false;
const npc = group(scene);
orb(npc, metal, 0, 0, 0, 0.23);
box(npc, cyan, 0, 0, 0.2, 0.26, 0.075, 0.05);
for (let s of [-1, 1]) ring(npc, cyan, 0.36 * s, 0, 0, 0.2, 0.045);
npc.visible = false;
function tone(hz = 110, d = 0.12, v = 0.05, type = "sawtooth") {
  if (!sound || !audio) return;
  let o = audio.createOscillator(),
    g = audio.createGain(),
    t = audio.currentTime;
  o.type = type;
  o.frequency.value = hz;
  o.frequency.exponentialRampToValueAtTime(hz * 0.28, t + d);
  g.gain.value = v;
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  mixer();
  g.connect(foley);
  o.start();
  o.stop(t + d);
}
function initAudio() {
  try {
    audio ??= new AudioContext();
    audio.resume();
  } catch {}
}
function flash(text, d = 1) {
  if (showcase) text = "";
  $("msg").textContent = text;
  notice = d;
}
function sparks(x, y, c, n = 12) {
  for (let i = 0; i < n; i++) {
    let m = box(scene, c, x, y, rand(), 0.039, 0.039, 0.05 + Math.random() * 0.31);
    let v = new V(rand() * 9, rand() * 8 + 2, rand() * 6);
    m.lookAt(m.position.clone().add(v));
    fx.push({ m, v, t: 0.22 + Math.random() * 0.38 });
  }
}
function pulse(x, c, size = 4) {
  let m = ring(scene, c, x, 0.1, 0, 1, 0.026);
  fx.push({ m, t: 0.4, size });
}
function beam(x, y, z, to, c) {
  let a = new V(x, y, z),
    b = new V(to, 2.96, 0),
    m = box(scene, c, 0, 0, 0, 0.12, 0.12, a.distanceTo(b));
  m.position.lerpVectors(a, b, 0.5);
  m.lookAt(b);
  fx.push({ m, t: 0.14 });
}
function effects(dt) {
  fx = fx.filter((f) => {
    f.t -= dt;
    if (f.t <= 0) {
      scene.remove(f.m);
      if (f.size) f.m.geometry.dispose();
      return false;
    }
    if (f.v) {
      f.m.position.addScaledVector(f.v, dt);
      f.v.y -= 13 * dt;
    } else if (f.size) f.m.scale.setScalar((1 - f.t / 0.4) * f.size + 0.1);
    else f.m.scale.y = f.t;
    return true;
  });
  shake = max(0, shake - dt * 0.86);
}
function modal(title, html, buttons) {
  $("panel").hidden = false;
  $("card").innerHTML =
    "<small>TITAN &nbsp; // &nbsp; VX–09</small><h3>" +
    title +
    "</h3>" +
    html +
    "<div class=row id=buttons></div>";
  buttons.forEach(([name, fun], i) => {
    let b = document.createElement("button");
    b.textContent = name;
    if (!i) b.className = "prime";
    b.onclick = fun;
    $("buttons").append(b);
  });
}
function intro() {
  clearSteps();equip(0);
  camera.clearViewOffset();
  $("panel").classList.remove("selecting");
  if (state === "practice") leavePractice();
  duel = null;
  paintOpponent(-1);
  showdown.visible = false;
  showcase = false;
  filmEnd = false;
  resetHits();
  $("filmExit").hidden = true;
  stopMusic();
  $("concert").hidden = true;
  state = "home";
  lab = false;
  $("home").hidden = false;
  $("panel").hidden = $("hud").hidden = true;
  hero.root.visible = true;
  hero.root.scale.setScalar(1);
  hero.root.position.set(0, 0, 0);
  hero.hit = enemy.hit = 0;
  enemy.move = 0;
  enemy.age = 5;
  hero.root.rotation.y = -0.57;
  hero.move = 0;
  hero.age = 5;
  enemy.root.visible = npc.visible = false;
  atmosphere(0);
  flash("");
  try {
    $("resume").hidden = !localStorage.titanSave;
  } catch {}
}
function guide(back) {
  modal(
    "Điều khiển Titan",
    "Chiến dịch tự áp sát. Đấu trường dùng A lùi, D tiến. Bấm phím hoặc nhấn trực tiếp vào ô hành động. Số màu vàng là SYNC tiêu hao. Đỡ bằng F khi thanh đòn chuyển xanh để phản công ×1,5. Thủ sớm hao thanh thủ. Nối ba đòn cách nhau dưới 1,3 giây và kết thúc bằng L để đánh ngã. Q quét chân. Đánh trúng lúc đối thủ chuẩn bị ra đòn để phản công. Nhiệt đạt 100 sẽ khóa đòn đánh đến khi nguội dưới 65.<div id=guide>" +
      moves
        .map(
          (m, i) =>
            "<div><kbd>" + keys[i].toUpperCase() + "</kbd>" + m + "<span>" + gest[i] + "</span></div>",
        )
        .join("") +
      "</div>Giữ tay ổn định 0,15 giây, thả lỏng giữa hai lệnh. Đưa tay vào giữa khung, lòng bàn tay hướng camera.<p></p>",
    [["Quay lại", back]],
  );
}
function pauseGame() {
  clearSteps();
  if (showcase) {
    intro();
    return;
  }
  if (state !== "fight") return;
  pausedBeat = beatNow();
  stopMusic();
  state = "pause";
  pausedMenu();
}
function pausedMenu() {
  modal(
    "Tạm dừng",
    duel
      ? "<p>" + opponentStyle().name + " · Hiệp " + duel.round + " · " + duel.us + " — " + duel.them + "</p>"
      : "<p>Chương " +
          (lvl + 1) +
          " · " +
          levels[lvl][0] +
          " &nbsp; / &nbsp; " +
          clock.toFixed(1) +
          " giây</p>",
    [
      ["Tiếp tục", unpause],
      ["Điều khiển", () => guide(pausedMenu)],
      [
        camOn ? "Tắt camera" : "Bật camera",
        () => {
          toggleCam();
          pausedMenu();
        },
      ],
      ["Về căn cứ", intro],
    ],
  );
}
function unpause() {
  startMusic(pausedBeat);
  state = "fight";
  $("panel").hidden = true;
  lastSeen = performance.now();
}
function briefing() {
  state = "brief";
  initAudio();
  modal(
    "0" + (lvl + 1) + " / " + levels[lvl][0],
    "<p>" +
      levels[lvl][1] +
      "</p><p>Hạ đội tiền vệ trước khi đối đầu " +
      levels[lvl][2] +
      ".<br>J đấm · L đấm chéo · K móc ngang · W lên gối · Q quét chân · R móc ngược · F thủ · A/D né · Esc tạm dừng.</p>",
    [
      ["Xuất kích", begin],
      ["Xem 12 lệnh", () => guide(briefing)],
      ["Quay lại", intro],
    ],
  );
}
function begin() {
  camera.clearViewOffset();hero.root.scale.setScalar(1);
  $("panel").classList.remove("selecting");
  clearSteps();
  roundStats = { hits: 0, tries: 0, down: 0, best: 0, perfect: 0, taken: 0 };
  resetHits();
  pausedBeat = 0;
  clock = 0;
  wave = 0;
  limit = 135 + up[0] * 35;
  life = limit;
  energy = 45;
  heat = combo = guard = dodge = drone = shot = lock = 0;
  lastHit = -3;
  over = false;
  cd = moves.map(() => 0);
  $("home").hidden = $("panel").hidden = true;
  $("hud").hidden = false;
  atmosphere(lvl);
  hero.root.position.x = -3.7;
  hero.root.rotation.y = 1.214;
  hero.age = 3;
  spawn();
  unpause();
}
let over = false;
function spawn() {
  resetTactics();
  combo = 0;
  lastHit = -3;
  resetFighter(enemy);
  enemy.root.visible = true;
  enemy.root.position.x = 4.5;
  enemy.root.rotation.y = -1.214;
  enemy.age = 3;
  enemy.root.scale.setScalar(wave ? 0.96 + 0.014 * lvl : 0.72);
  foehp = total = wave ? 175 + 60 * lvl : 60 + 25 * lvl;
  winding = 0;
  counter = 1.7;
  attack = 0;
  $("foe").textContent = (
    wave ? levels[lvl][2] : ["Trinh sát", "Hộ vệ", "Truy kích", "Cận vệ"][lvl]
  ).toUpperCase();
  flash(wave ? "CẢNH BÁO   /   " + levels[lvl][2] : "CHƯƠNG 0" + (lvl + 1) + "   /   " + levels[lvl][0], 1.5);
}
function finish(won) {
  if (duel) return finishRound(won);
  if (showcase) {
    filmEnd = true;
    enemy.move = hero.move = 0;
    return;
  }
  stopMusic();
  state = "result";
  let details = "<p>" + clock.toFixed(1) + " giây · " + Math.ceil(max(0, life)) + " giáp còn lại</p>";
  if (!won)
    modal("Mất liên kết", details + "<p>Đợi tín hiệu tấn công rồi dùng F để đỡ hoặc A để lùi.</p>", [
      ["Thử lại", begin],
      ["Về căn cứ", intro],
    ]);
  else if (lvl === 3) {
    try {
      localStorage.removeItem("titanSave");
    } catch {}
    modal(
      "Thành phố đã an toàn",
      details + "<p>Nexus đã ngừng hoạt động. Đoàn sơ tán cuối cùng trở về dưới ánh bình minh.</p>",
      [["Về căn cứ", intro]],
    );
  } else
    modal(
      "Đã giữ vững phòng tuyến",
      details + "<p>Chọn nâng cấp cho các chương tiếp theo.</p>",
      ["Giáp +35", "Sức mạnh +20%", "Tản nhiệt +30%"].map((name, i) => [
        name,
        () => {
          up[i]++;
          lvl++;
          try {
            localStorage.titanSave = JSON.stringify({ lvl, up });
          } catch {}
          briefing();
        },
      ]),
    );
}
function strike(who, i) {
  who.act = i;
  who.age = 0;
}
function action(i) {
  if (state === "practice" && i >= 0) return rehearse(i);
  if (i < 0) return;
  if (lab && state === "lab") {
    trial(i);
    return;
  }
  if (endRound || hero.fallAge >= 0 || enemy.fallAge >= 0) return;
  if (state !== "fight") return;
  if (lock > 0 || cd[i] > 0) {
    if (!showcase && max(lock, cd[i]) < 0.22) queuedMove = { i, ttl: 0.24 };
    return;
  }
  let x = hero.root.position.x,
    y = enemy.root.position.x;
  if (cost[i] > energy) return flash("Cần " + cost[i] + " SYNC", 0.6);
  if (over && [0, 2, 3, 9, 10].includes(i)) return flash("Lõi đang hạ nhiệt", 0.5);
  if (closeMoves.includes(i) && y - x > 4.16 && !duel) return flash("Đang áp sát", 0.45);
  if (i !== 1) guard = 0;
  queuedMove = null;
  chainMove(i);
  strike(hero, i);
  mechSound(i === 6 || i === 11 ? "charge" : i === 4 || i === 5 ? "slide" : "servo", 0.68);
  lock = i === 3 ? 0.42 : 0.21;
  cd[i] = cool[i];
  energy -= cost[i];

  if (i === 1) {
    guard = 0.65;
    brain.parry = camOn ? 0.3 : 0.17;
    return;
  }
  if (i === 4 || i === 5) {
    dodge = 0.48;
    hero.dash = (i === 4 ? -1.24 : 1.18)*(duel ? rigs[kit][3] : 1);
    lock = 0.48;
    return;
  }
  if (i === 6) {
    energy = min(100, energy + 30);
    heat = max(0, heat - 22);
    pulse(x, cyan);
    return;
  }
  if (i === 7) {
    life = min(limit, life + 40);
    sparks(x, 1, "#70ff91", 25);
    return;
  }
  if (i === 8) {
    drone = 7;
    shot = 0.3;
    return;
  }
  roundStats.tries++;
  brain.repeats = brain.last === i ? brain.repeats + 1 : 0;
  brain.last = i;
  reactToAttack(i);
  heat = clamp(heat + (i === 11 ? 0 : i === 0 ? 16 : 23), 0, 100);
  if (heat >= 100) over = true;
  if (i === 11) {
    heat = 0;
    over = false;
    guard = 1.5;
    flash("TITAN   /   OVERDRIVE");

    shake = 0.25;
  }
  let delay = timings[i];
  lock = max(lock, delay + 0.113);
  pendingHit = {
    time: delay,
    i,
    dmg:
      (duel ? rigs[kit][4] : 1)*(technique ? 1.38 : 1)*[14, 0, 24, 23, 0, 0, 0, 0, 0, 18, 53, 125][i] *
      (1 + 0.055 * min(clock - lastHit < 1.3 ? combo : 0, 6)),
  };
}
function update(dt) {
  if (endRound) {
    if ((endRound.t -= dt) <= 0) {
      let won = endRound.won;
      endRound = null;
      if (won && !wave) {
        wave = 1;
        energy = min(100, energy + 30);
        life = min(limit, life + 22);
        spawn();
      } else finish(won);
    }
    return;
  }
  clock += dt;
  if (dodge > 0 && hero.dash) {
    let delta = ease01((0.48 - dodge + dt) / 0.48) - ease01((0.48 - dodge) / 0.48);
    hero.root.position.x = clamp(
      hero.root.position.x + hero.dash * delta,
      -4.5,
      min(1.1, enemy.root.position.x - 3.35),
    );
  }

  cd = cd.map((n) => max(0, n - dt));
  guard -= dt;
  dodge -= dt;
  drone -= dt;
  lock -= dt;
  if (updateTactics(dt)) return;
  heat = max(0, heat - dt * 14 * (1 + 0.3 * up[2]));
  if (heat < 65) over = false;
  let x = hero.root.position.x,
    y = enemy.root.position.x,
    gap = y - x;
  let upright = hero.fallAge < 0 && enemy.fallAge < 0;
  hero.move = !duel && upright && gap > 3.88 && dodge <= 0 && !pendingHit ? 1 : 0;
  enemy.move = upright && brain.retreat <= 0 && brain.opening <= 0 && gap > 3.76 && !winding ? 1 : 0;
  hero.root.position.x += hero.move * dt * 2.05;
  manualMove(dt,upright);
  enemy.root.position.x -= enemy.move * dt * (duel ? 2.46 : 1.56);
  if (upright && gap < 3.55) enemy.root.position.x = min(4.55, enemy.root.position.x + dt * 2);
  npc.visible = drone > 0;
  if (npc.visible) {
    npc.position.set(x - 1, 4.8 + 0.24 * sin(time * 4), 0.6);
    shot -= dt;
    if (shot <= 0) {
      shot = 1.2;
      beam(x - 1, 4.8, 0.6, y, cyan);
      hurt(9);
      if (state != "fight") return;
    }
  }
  rival(dt, gap);
  $("hp").style.width = (100 * max(0, life)) / limit + "%";
  $("enemyHP").style.width = (100 * max(0, foehp)) / total + "%";
  if(!duel) $("chapter").innerHTML = "<small>0" + (lvl + 1) + " / 04</small><br>" + levels[lvl][0];
  $("stats").textContent =
    "SYNC " + Math.floor(energy) + " · " + (over ? "QUÁ NHIỆT " : "NHIỆT ") + Math.ceil(heat);
  $("enemyState").textContent =
    (duel ? opponentStyle().label.toUpperCase() : wave ? "BOSS" : "TIỀN VỆ") +
    " / " +
    Math.ceil(max(0, foehp)) +
    " HP";
  updateFightDisplay();
  Array.from($("dock").children).forEach((b, i) => {
    b.disabled = cd[i] > 0 || energy < cost[i];
    b.classList.toggle("on", hero.act === i && hero.age < 0.35);
    b.lastChild.textContent = cd[i] > 0 ? cd[i].toFixed(1) : cost[i] || "";
  });
}
moves.forEach((m, i) => {
  let b = document.createElement("button");
  b.innerHTML = "<kbd>" + keys[i].toUpperCase() + "</kbd>" + m + "<em></em>";
  b.title = gest[i];
  b.onclick = () => action(i);
  $("dock").append(b);
});
$("start").onclick = () => {
  lvl = 0;
  up = [0, 0, 0];
  briefing();
};
$("resume").onclick = () => {
  let save = JSON.parse(localStorage.titanSave);
  lvl = save.lvl;
  up = save.up;
  briefing();
};
$("pause").onclick = pauseGame;
$("help").onclick = () => guide(intro);
$("sound").onclick = () => {
  sound = !sound;
  if (master) master.gain.value = sound ? 0.32 : 0;
  $("sound").textContent = "Âm thanh · " + (sound ? "Bật" : "Tắt");
  initAudio();
  tone(600);
};
$("full").onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
onkeydown = (e) => {
  if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === "Escape") {
    if (state === "pause") unpause();
    else if (state === "fight") pauseGame();
    else if (state === "lab") endLab();
    else intro();
    return;
  }
  if (showcase) return;
  action(keys.indexOf(e.key.toLowerCase()));
};
document.onvisibilitychange = () => {
  if (document.hidden) pauseGame();
};
