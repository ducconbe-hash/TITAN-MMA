let stream,
  tracker,
  busy = false,
  lastFrame = 0,
  lastSeen = 0,
  candidate = -1,
  since = 0,
  fired = false,
  fist = -5000,
  rows = [],
  target = 0,
  trialStart = 0,
  detMs = 0,
  actualFPS = 0,
  neutral = false;
function classify(p) {
  const dist = (i, j) => Math.hypot((p[i].x - p[j].x) * 1.333, p[i].y - p[j].y),
    wide = dist(5, 17);
  if (wide < 0.035) return -1;
  let mask = 0;
  [8, 12, 16, 20].forEach((i, k) => {
    if (dist(i, 0) > dist(i - 2, 0) * 1.12 && dist(i, i - 3) > dist(i - 2, i - 3) * 1.45) mask |= 1 << k;
  });
  let thumb = dist(4, 5) > wide * 0.64 && dist(4, 17) > wide * 1.21;
  if (mask === 0) return thumb && p[4].y < p[3].y - 0.02 ? 7 : thumb ? -1 : 0;
  if (mask === 1) {
    let x = p[8].x - p[5].x,
      y = p[8].y - p[5].y;
    if (abs(x) > abs(y) * 1.05) return x > 0 ? 4 : 5;
    if (y > 0) return -1;
    return thumb ? 9 : 2;
  }
  return mask === 15 ? (thumb ? 1 : 10) : mask === 3 ? 3 : mask === 7 ? 6 : mask === 9 ? 8 : -1;
}
function accept(i, now) {
  if (candidate !== i) {
    candidate = i;
    since = now;
    fired = false;
    return;
  }
  if (i < 0 || fired || now - since < 150) return;
  fired = true;
  if (i === 0) fist = now;
  if (
    i === 1 &&
    now - fist < 800 &&
    (state === "practice" || (state === "lab" && target === 11) || (state === "fight" && energy >= 100))
  ) {
    i = 11;
    fist = -5000;
  }
  if (i === 0 && state === "lab" && target === 11) return;
  if (state === "practice") rehearse(i);
  else if (lab) trial(i, true);
  else if (state === "fight") action(i);
}
function stopCam() {
  camOn = false;
  stream?.getTracks().forEach((t) => t.stop());
  $("feed").srcObject = null;
  $("handbox").hidden = true;
  $("cam").textContent = "◎  Bật camera tay";
  candidate = -1;
  fist = -5000;
}
async function toggleCam() {
  if (camOn) return stopCam();
  if (busy) return;
  busy = true;
  $("cam").disabled = true;
  $("cam").textContent = "Đang mở…";
  try {
    stream = await navigator.mediaDevices.getUserMedia({
      video: { width: 640, height: 480 },
      audio: false,
    });
    let video = $("feed");
    video.srcObject = stream;
    await video.play();
    if (!tracker) {
      const blob = (id, type) => URL.createObjectURL(new Blob([unpack(id)], { type })),
        { HandLandmarker } = await import(blob(2, "text/javascript"));
      tracker = await HandLandmarker.createFromOptions(
        { wasmLoaderPath: blob(3, "text/javascript"), wasmBinaryPath: blob(4, "application/wasm") },
        {
          baseOptions: { modelAssetBuffer: unpack(5) },
          runningMode: "VIDEO",
          numHands: 1,
          minHandDetectionConfidence: 0.6,
          minTrackingConfidence: 0.55,
        },
      );
    }
    camOn = true;
    lastSeen = performance.now();
    $("cam").textContent = "Tắt camera";
    $("handbox").hidden = false;
  } catch (e) {
    stopCam();
    alert(
      "Không mở được camera (" +
        e.name +
        "). Kiểm tra webcam, quyền truy cập và trình duyệt. Vẫn có thể chơi bằng bàn phím.",
    );
  } finally {
    busy = false;
    $("cam").disabled = false;
    if (state === "pause") pausedMenu();
  }
}
function detect(now) {
  if (!camOn || now - lastFrame < 52 || $("feed").readyState < 2) return;
  lastFrame = now;
  let g = $("preview").getContext("2d"),
    p;
  try {
    let t = performance.now();
    p = tracker.detectForVideo($("feed"), t).landmarks[0];
    detMs = performance.now() - t;
  } catch (err) {
    stopCam();
    pauseGame();
    alert("Lỗi xử lý camera. " + err.message);
    return;
  }
  g.save();
  g.scale(-1, 1);
  g.drawImage($("feed"), -240, 0, 240, 180);
  g.restore();
  let i = -1;
  if (p) {
    lastSeen = now;
    g.fillStyle = "#7bfff6";
    g.strokeStyle = "#7bfff6";
    for (let [j, l] of p.entries()) {
      let x = 240 * (1 - l.x),
        y = 180 * l.y;
      g.fillRect(x - 2, y - 2, 4, 4);
      if (j) {
        let h = p[j % 4 === 1 ? 0 : j - 1];
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(240 * (1 - h.x), 180 * h.y);
        g.stroke();
      }
    }
    i = classify(p);
    if (state==="fight" && duel) {
      handStep = i===4||i===5 ? (p[5].y<.32 ? -1 : p[5].y>.68 ? 1 : 0) : 0;
      lastStep=now;
      if(handStep)i=-1;
    }
  } else if (state === "fight" && now - lastSeen > 2200) pauseGame();
  $("cameraInfo").textContent =
    (p ? moves[i] || "Thả lỏng" : "Chưa thấy tay") + " · " + Math.round(detMs) + " ms";
  accept(i, now);
}
$("cam").onclick = toggleCam;
let labCam = false;
function showLab() {
  lab = true;
  state = "lab";
  labCam = camOn;
  trialStart = performance.now();
  fist = -5000;
  modal(
    "Kiểm tra 12 lệnh",
    "<p>" +
      (camOn
        ? "Dùng bàn tay trước camera. Giữ từng cử chỉ rồi thả lỏng."
        : "Mô phỏng lệnh bằng bàn phím hoặc nhấn nút bên dưới. Không đo độ chính xác webcam.") +
      "</p><div id=goal></div><p id=result></p><div id=pad class=row></div><br>",
    [
      ["Xong", endLab],
      ["Bỏ qua", () => trial(-1, labCam)],
      ["Xuất CSV", csv],
    ],
  );
  if (!camOn)
    moves.forEach((m, i) => {
      let b = document.createElement("button");
      b.textContent = keys[i].toUpperCase() + " · " + m;
      b.onclick = () => trial(i);
      $("pad").append(b);
    });
  goal();
}
function goal() {
  $("goal").innerHTML =
    "<small>Lệnh " + (target + 1) + " / 12</small><h3>" + moves[target] + "</h3>" + gest[target];
  trialStart = performance.now();
}
function trial(i, fromCam = false) {
  if (!lab || fromCam !== labCam) return;
  rows.push({
    target,
    i,
    fromCam,
    duration: Math.round(performance.now() - trialStart),
    fps: actualFPS,
    det: fromCam ? Math.round(detMs) : 0,
  });
  let data = rows.filter((r) => r.fromCam === fromCam),
    correct = data.filter((r) => r.i === r.target).length;
  let f1 =
    moves.reduce((sum, _, k) => {
      let tp = data.filter((r) => r.i === k && r.target === k).length;
      return (
        sum +
        (2 * tp) /
          max(1, data.filter((r) => r.i === k).length + data.filter((r) => r.target === k).length)
      );
    }, 0) / 12;
  $("result").textContent =
    "Vừa nhận: " +
    (moves[i] || "Bỏ qua") +
    " · Đúng " +
    correct +
    "/" +
    data.length +
    (fromCam
      ? " · Accuracy " + ((100 * correct) / data.length).toFixed(1) + "% · Macro-F1 " + f1.toFixed(2)
      : "");
  target = (target + 1) % 12;
  goal();
}
function csv() {
  let a = document.createElement("a");
  a.download = "Titan-test.csv";
  a.href = URL.createObjectURL(
    new Blob(
      [
        "\uFEFFmode,target,predicted,response_ms,fps,inference_ms\n" +
          rows
            .map((r) =>
              [
                r.fromCam ? "camera" : "simulation",
                moves[r.target],
                moves[r.i] || "skip",
                r.duration,
                r.fps,
                r.det,
              ].join(","),
            )
            .join("\n"),
      ],
      { type: "text/csv" },
    ),
  );
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function endLab() {
  lab = false;
  intro();
}
$("test").onclick = showLab;
