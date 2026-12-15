let prev = 0,
  sec = 0,
  frames = 0,
  center = 0;
function frame(now) {
  let dt = min(0.05, (now - prev) / 1000);
  prev = now;
  frames++;
  if (now - sec >= 1000) {
    actualFPS = Math.round((frames * 1000) / (now - sec));
    sec = now;
    frames = 0;
    $("status").textContent = actualFPS + " FPS";
  }
  detect(now);
  time += dt;
  notice -= dt;
  if (notice <= 0) $("msg").textContent = "";
  if (state === "fight" && brain?.slow > 0) {
    brain.slow -= dt;
    dt *= 0.38;
  }
  let sim = dt;
  if (state === "fight") {
    if (showcase) {
      directFilm(dt);
      if (filmT > 18.9) {
        intro();
        requestAnimationFrame(frame);
        return;
      }
    }
    if (waitHit > 0) {
      waitHit -= dt;
      sim = 0;
    } else if (!filmEnd) {
      stepHit(dt);
      if (waitHit > 0) sim = 0;
      if (state === "fight" && !filmEnd) update(dt);
    }
    debris(dt);
  }
  if(state==="loadout"){
    previewRig(sim);
    renderer.render(scene,camera);
    requestAnimationFrame(frame);
    return;
  }
  if (state === "practice") {
    practiceFrame(dt);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
    return;
  }
  let show = state === "show",
    menu = !$("home").hidden || show;
  lights(beatNow(), menu);
  if (state === "fight" || menu) {
    pose(hero, sim);
    if (!menu) pose(enemy, waitHit > 0 ? 0 : sim);
    effects(dt);
  }
  if (camera.zoom !== 1) {
    camera.zoom = 1;
    camera.updateProjectionMatrix();
  }
  if (show) {
    showFrame();
  } else if (menu) {
    let dist = max(9.56, 14.83 / camera.aspect);
    camera.position.set(0.3 * sin(time * 0.29), 2.28, dist);
    camera.lookAt(-0.137 * camera.aspect * dist, 2.28, 0);
    hero.root.rotation.y = -0.41;
  } else {
    lens();
  }
  // Keep the camera inside the hangar on narrow displays.
  if (hangar.visible && camera.position.z > 14.2) {
    const target = new V();
    camera.getWorldDirection(target);
    const travel = (camera.position.z - 14.2) / max(0.01, -target.z);
    camera.zoom = 14.2 / camera.position.z;
    camera.position.addScaledVector(target, travel);
    camera.updateProjectionMatrix();
  }
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
function unpack(id) {
  let s = atob($("asset" + id).textContent),
    arr = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) arr[i] = s.charCodeAt(i);
  return arr;
}
intro();
requestAnimationFrame(frame);
