const trainingButtons = moves.map((name,i) => {
  const button = document.createElement("button");
  button.textContent = keys[i].toUpperCase() + "  ·  " + name;
  button.title = gest[i];
  button.onclick = () => rehearse(i);
  $("moveList").append(button);
  return button;
});
$("backHome").onclick = intro;
$("train").onclick = () => {
  resetTactics();
  resetFighter(hero);
  guard = dodge = 0;
  state = "practice";
  candidate = -1;
  fist = -5000;
  $("home").hidden = true;
  $("practice").hidden = false;
  $("trainingTools").prepend($("cam"));
  $("cue").textContent = "Thử nắm bàn tay để đấm thẳng.";
  trainingButtons.forEach(b => b.classList.remove("activeMove"));
};
function leavePractice() {
  $("practice").hidden = true;
  $("test").before($("cam"));
  guard = dodge = 0;
  resetFighter(hero);
  candidate = -1;
  fist = -5000;
}
function rehearse(i) {
  hero.act = i;
  hero.age = 0;
  guard = i === 1 ? .85 : 0;
  dodge = i === 4 || i === 5 ? .48 : 0;
  trainingButtons.forEach((b,j) => b.classList.toggle("activeMove", i === j));
  $("cue").textContent = moves[i] + " · " + (i === 11 ? "Nắm rồi xòe trong 0,8 giây · Tập không tốn SYNC" : gest[i]);
}
function practiceFrame(dt) {
  lights(beatNow(), true);
  guard = max(0,guard-dt);
  dodge = max(0,dodge-dt);
  fightPose(hero,dt);
  const i = hero.act;
  const slide = (i === 4 ? -1 : i === 5 ? 1 : 0) * sin(pi*clamp(hero.age/.62)) ** 2;
  hero.root.position.x = .95*slide;
  hero.root.rotation.y = -.56;
  const narrow = innerWidth <= 680;
  const distance = narrow ? max(14, 9/camera.aspect) : max(10.6,12/camera.aspect);
  camera.position.set(0,2.6,distance);
  camera.lookAt(narrow ? 0 : -.145*distance*camera.aspect,narrow ? .05 : 2.35,0);
}
