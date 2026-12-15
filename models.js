const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(40, 1, 0.08, 210);
let renderer;
try {
  renderer = new T.WebGLRenderer({
    canvas: $("world"),
    antialias: true,
    powerPreference: "high-performance",
  });
} catch (e) {
  $("home").innerHTML = "Cần WebGL 2. Hãy bật tăng tốc đồ họa hoặc mở bằng trình duyệt khác.";
  throw e;
}
function resize() {
  renderer.setPixelRatio(min(devicePixelRatio, +$("quality").value));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
onresize = $("quality").onchange = resize;
resize();
const V = T.Vector3,
  metal = 0x25384a,
  dark = 0x0d1827,
  silver = 0x728699,
  ivory = 0xdce7e6,
  gold = 0xff983a,
  cyan = "#62ffff",
  red = "#ff492a";
let mats = {},
  cube = new T.BoxGeometry(),
  cylinder = new T.CylinderGeometry(1, 1, 1, 12),
  ball = new T.SphereGeometry(1, 16, 12);
function mat(c) {
  return typeof c == "object"
    ? c
    : (mats[c] ??
        (mats[c] =
          typeof c == "string"
            ? new T.MeshBasicMaterial({ color: c })
            : new T.MeshStandardMaterial({ color: c, roughness: 0.39, metalness: 0.44 })));
}
function obj(p, o, x = 0, y = 0, z = 0) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
function group(p, x, y, z) {
  return obj(p, new T.Group(), x, y, z);
}
function mesh(p, g, c, x, y, z, w = 1, h = 1, d = 1) {
  let m = obj(p, new T.Mesh(g, mat(c)), x, y, z);
  m.scale.set(w, h, d);
  return m;
}
function box(p, c, x, y, z, w, h, d) {
  return mesh(p, cube, c, x, y, z, w, h, d);
}
function cyl(p, c, x, y, z, r, h) {
  return mesh(p, cylinder, c, x, y, z, r, h, r);
}
function orb(p, c, x, y, z, r) {
  return mesh(p, ball, c, x, y, z, r, r, r);
}
function ring(p, c, x, y, z, r, t) {
  let a = mesh(p, new T.TorusGeometry(r, t, 6, 56), c, x, y, z);
  a.rotation.x = pi / 2;
  return a;
}
function plate(p, c, x, y, z, w, h, d, b = 0.16) {
  let s = new T.Shape(),
    k = min(w, h) * b;
  s.moveTo(-w / 2 + k, h / 2);
  for (let [i, j] of [
    [w / 2 - k, h / 2],
    [w / 2, h / 2 - k],
    [w / 2, -h / 2 + k],
    [w / 2 - k, -h / 2],
    [-w / 2 + k, -h / 2],
    [-w / 2, -h / 2 + k],
    [-w / 2, h / 2 - k],
  ])
    s.lineTo(i, j);
  s.closePath();
  return mesh(
    p,
    new T.ExtrudeGeometry(s, { depth: d, bevelThickness: 0.028, bevelSize: 0.026, bevelSegments: 1 }),
    c,
    x,
    y,
    z - d / 2,
  );
}
function texture(draw, n = 256) {
  let a = document.createElement("canvas");
  a.width = a.height = n;
  draw(a.getContext("2d"), n);
  let t = new T.CanvasTexture(a);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
const haze = texture((g, n) => {
  let f = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  f.addColorStop(0, "white");
  f.addColorStop(0.32, "#ffffff66");
  f.addColorStop(1, "#ffffff00");
  g.fillStyle = f;
  g.fillRect(0, 0, n, n);
});
function glow(p, c, x, y, z, s) {
  let o = obj(
    p,
    new T.Sprite(
      new T.SpriteMaterial({
        map: haze,
        color: c,
        blending: T.AdditiveBlending,
        transparent: true,
        depthWrite: false,
      }),
    ),
    x,
    y,
    z,
  );
  o.scale.set(s, s, 1);
  return o;
}
const sky = mesh(
  scene,
  new T.SphereGeometry(135, 40, 30),
  new T.ShaderMaterial({
    side: T.BackSide,
    uniforms: { zen: { value: new T.Color() }, hor: { value: new T.Color() } },
    vertexShader:
      "varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader:
      "varying vec3 v;uniform vec3 zen,hor;void main(){vec3 n=normalize(v);float d=distance(n,normalize(vec3(.26,.19,-1.)));vec3 c=mix(hor,zen,smoothstep(.01,.56,n.y));c+=vec3(1.,.63,.32)*(.18/(d+.09)+1.-smoothstep(.096,.098,d));gl_FragColor=vec4(c,1.);}",
  }),
  0,
  0,
  0,
);
function atmosphere(l) {
  sky.material.uniforms.zen.value.setHex([0x071931, 0x162351, 0x39203a, 0x060728][l]);
  sky.material.uniforms.hor.value.setHex([0x86c3d2, 0xf37b53, 0xffbb68, 0x6971da][l]);
  scene.fog = new T.FogExp2([0x86b4ca, 0xc58b94, 0xc88a66, 0x675e91][l], 0.023);
}
atmosphere(0);
scene.add(new T.HemisphereLight(0xe4f7ff, 0x7487a6, 1.85));
obj(scene, new T.DirectionalLight(0xffe5c8, 2.6), 6, 9, 5);
obj(scene, new T.DirectionalLight(0x78edff, 3.8), -5, 5, -6);
obj(scene, new T.DirectionalLight(0xff9258, 3), 4, 4, -7);
const city = group(scene),
  deck = group(scene);
let seed = 61;
function rng() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
let windowsTex = texture((g, n) => {
    g.fillStyle = "#21344a";
    g.fillRect(0, 0, n, n);
    for (let x = 2; x < n; x += 12)
      for (let y = 2; y < n; y += 8) {
        g.fillStyle = rng() < 0.12 ? (rng() < 0.8 ? "#8bdeed" : "#ffb177") : "#385169";
        g.fillRect(x, y, 8, 3);
      }
  }),
  building = new T.MeshBasicMaterial({ map: windowsTex });
for (let i = 0; i < 86; i++) {
  let x = rng() * 100 - 50,
    z = -15 - rng() * 48,
    h = 3 + rng() * 18,
    w = 1 + rng() * 4;
  if (abs(x) < 9) h *= 0.53;
  box(city, building, x, h / 2 - 6, z, w, h + 12, w);
  box(city, metal, x, h + 0.4, z, w * 0.7, 0.8, w * 0.65);
  if (i % 3 == 0) {
    cyl(city, silver, x, h + 1, z, 0.07, 3);
    orb(city, red, x, h + 2.5, z, 0.12);
    box(city, cyan, x + w * 0.39, h - 2, z + w / 2, 0.07, 4, 0.06);
  }
}
for (let j of [-1, 1]) {
  for (let i = 0; i < 5; i++) {
    let x = j * (9 + i * 2.7);
    box(deck, metal, x, 3, -10, 0.65, 8, 1).rotation.z = j * 0.12;
    box(deck, cyan, x - j * 0.2, 3, -9.46, 0.1, 6, 0.08).rotation.z = j * 0.12;
    box(deck, dark, x, 7, -10, 1.5, 0.4, 1.1);
    glow(deck, cyan, x, 7, -9.35, 2);
  }
}
cyl(deck, dark, 0, -0.49, 0, 14, 0.9);
let floor = cyl(deck, 0x354655, 0, -0.08, 0, 13.7, 0.16);
floor.geometry = new T.CylinderGeometry(1, 1, 1, 96);
for (let r of [3.8, 6.5, 6.6, 8.8, 11, 12.5])
  ring(deck, r == 6.5 || r == 11 ? cyan : dark, 0, 0.008, 0, r, 0.022);
for (let i = 0; i < 64; i++) {
  let g = group(deck);
  g.rotation.y = (i * pi) / 32;
  box(g, i % 4 ? silver : gold, 0, 0.015, 7, 0.095, 0.02, i % 4 ? 0.23 : 0.58);
  if (i % 4 === 0) {
    box(g, dark, 0, 0.012, 10, 0.044, 0.016, 6);
    box(g, metal, 0, 0.19, 13, 4.92, 0.38, 0.6);
    box(g, cyan, 0, 0.39, 12.97, 2, 0.03, 0.35);
  }
}
function batch(root) {
  let dict = new Map();
  root.updateWorldMatrix(true, true);
  root.traverse((o) => {
    if (o.isMesh && (o.geometry == cube || o.geometry == cylinder || o.geometry == ball)) {
      let k = o.geometry.id + "_" + o.material.id;
      if (!dict.has(k)) dict.set(k, []);
      dict.get(k).push(o);
    }
  });
  for (let a of dict.values()) {
    if (a.length < 3) continue;
    let ins = new T.InstancedMesh(a[0].geometry, a[0].material, a.length);
    a.forEach((o, i) => {
      ins.setMatrixAt(i, o.matrixWorld);
      o.removeFromParent();
    });
    root.add(ins);
  }
}
batch(city);
batch(deck);

// VX-09. Loft a stack of chamfered armour cross sections.
// Each station is [height,width,depth,forward offset,lateral offset].
function shell(p, c, x, y, z, rows, cut = 0.24) {
  let points = [],
    tri = [];
  rows.forEach(([h, w, d, f = 0, a = 0], i) => {
    let k = Math.min(w, d) * cut;
    for (let [u, v] of [
      [-w / 2 + k, d / 2],
      [w / 2 - k, d / 2],
      [w / 2, d / 2 - k],
      [w / 2, -d / 2 + k],
      [w / 2 - k, -d / 2],
      [-w / 2 + k, -d / 2],
      [-w / 2, -d / 2 + k],
      [-w / 2, d / 2 - k],
    ])
      points.push(a + u, h, f + v);
    if (i)
      for (let j = 0; j < 8; j++) {
        let b = 8 * (i - 1) + j,
          n = 8 * (i - 1) + ((j + 1) % 8);
        tri.push(b, n, n + 8, b, n + 8, b + 8);
      }
  });
  let end = points.length / 3 - 8;
  for (let j = 1; j < 7; j++) tri.push(0, j + 1, j, end, end + j, end + j + 1);
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setIndex(tri);
  g = g.toNonIndexed();
  g.computeVertexNormals();
  return mesh(p, g, c, x, y, z);
}
const ceramic = new T.MeshStandardMaterial({ color: 0xe3e9f0, metalness: 0.24, roughness: 0.32 }),
  carbon = new T.MeshStandardMaterial({ color: 0x101929, roughness: 0.46, metalness: 0.53 }),
  bronze = 0xc56d28,
  chromeMetal = 0x8da1b8;
const env = texture((g, n) => {
  g.fillStyle = "#354259";
  g.fillRect(0, 0, n, n);
  g.fillStyle = "#a8c4dc";
  g.fillRect(0, 0, n, 96);
  for (let x of [2, 54, 102, 163, 210]) {
    g.fillStyle = "#ffffff";
    g.fillRect(x, 56, 19, 69);
    g.fillStyle = "#080f1a";
    g.fillRect(x + 19, 55, 10, 99);
  }
});
env.mapping = T.EquirectangularReflectionMapping;
scene.environment = env;
function shaft(p, c, x, y, z, r, h, axis = "x") {
  let o = cyl(p, c, x, y, z, r, h);
  if (axis === "x") o.rotation.z = pi / 2;
  if (axis === "z") o.rotation.x = pi / 2;
  return o;
}
function hub(p, x, y, z, s, r) {
  for (let [a, b, c] of [
    [0, 1, carbon],
    [0.12, 0.89, chromeMetal],
    [0.17, 0.73, metal],
    [0.22, 0.48, bronze],
    [0.27, 0.35, carbon],
    [0.32, 0.21, chromeMetal],
  ])
    shaft(p, c, x + s * r * a, y, z, r * b, 0.11);
  for (let i = 0; i < 6; i++)
    shaft(
      p,
      dark,
      x + s * r * 0.23,
      y + r * 0.76 * sin((i * pi) / 3),
      z + r * 0.76 * cos((i * pi) / 3),
      r * 0.064,
      0.09,
    );
}
function stencil(p, txt, x, y, z, w, h) {
  let t = texture((g, n) => {
    g.fillStyle = "#152032";
    g.font = "900 130px Arial";
    g.textAlign = "center";
    g.fillText(txt, 128, 175);
  });
  return mesh(
    p,
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }),
    x,
    y,
    z,
  );
}
function conduit(p, c, pts, r) {
  let path = new T.CatmullRomCurve3(pts.map((v) => new V(...v)));
  return mesh(p, new T.TubeGeometry(path, 14, r, 7, false), c, 0, 0, 0);
}

// Weathering atlas. Dust, vertical rain stains, paint flakes and scribed service joints.
const weather = texture((g, n) => {
  g.fillStyle = "#dedede";
  g.fillRect(0, 0, n, n);
  for (let i = 0; i < 4300; i++) {
    let x = rng() * n,
      y = rng() * n,
      r = 1 + rng() ** 4 * 74;
    g.fillStyle = rng() < 0.56 ? "#140e0820" : "#ffffff35";
    g.globalAlpha = 0.12 + rng() * 0.45;
    g.beginPath();
    g.ellipse(x, y, r * (0.12 + rng()), r, 0, 0, 2 * pi);
    g.fill();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 1500; i++) {
    let x = rng() * n,
      y = rng() * n;
    g.fillStyle = "#21190f18";
    g.fillRect(x, y, 1 + rng() * 3, rng() ** 3 * 105);
  }
  for (let i = 0; i < 17500; i++) {
    let x = rng() * n,
      y = rng() * n,
      w = rng() ** 6 * 3 + 0.5;
    g.fillStyle = rng() < 0.55 ? "#332e2580" : "#ffffff99";
    g.fillRect(x, y, w, w * rng() * 1.65);
    if (i % 8 === 0) {
      g.strokeStyle = i % 16 ? "#22232278" : "#fff9";
      g.lineWidth = rng() + 0.3;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + rng() ** 4 * 33, y - rng() * 9);
      g.stroke();
    }
  }
  for (let i = 0; i < 16; i++) {
    let x = rng() * n,
      y = rng() * n;
    g.strokeStyle = "#3b3937aa";
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 26, y + 22);
    g.lineTo(x + 156, y + 22);
    g.stroke();
    for (let k = 0; k < 5; k++) {
      g.fillStyle = "#3a342b";
      g.fillRect(x + 36 + 24 * k, y + 26, 3, 3);
    }
  }
  let px = g.getImageData(0, 0, n, n);
  for (let i = 0; i < px.data.length; i += 4) {
    let d = (rng() - 0.5) * 36;
    for (let j = 0; j < 3; j++) px.data[i + j] += d;
  }
  g.putImageData(px, 0, 0);
}, 1024);
weather.wrapS = weather.wrapT = T.RepeatWrapping;
weather.anisotropy = 4;
function coat(color, m = 0.49, r = 0.72) {
  return new T.MeshStandardMaterial({
    color,
    map: weather,
    metalness: m,
    roughness: r,
    roughnessMap: weather,
    bumpMap: weather,
    bumpScale: 0.008,
  });
}
const bone = coat(0xe7e0ce, 0.33),
  rust = coat(0x9b4125, 0.36),
  iron = coat(0x45484e),
  joint = coat(0x27282b),
  safety = coat(0xedaa40, 0.28),
  rimsteel = coat(0x89919c, 0.65),
  glass3 = new T.MeshStandardMaterial({
    color: 0x1b3650,
    metalness: 0.82,
    roughness: 0.095,
    envMapIntensity: 2.01,
  }),
  nickel = new T.MeshStandardMaterial({ color: 0xa8b3c2, metalness: 0.84, roughness: 0.25 });
function brace(p, c, a, b, w, h = w, circle = false) {
  let from = new V(...a),
    to = new V(...b),
    len = from.distanceTo(to),
    o = circle ? cyl(p, c, 0, 0, 0, w, len) : box(p, c, 0, 0, 0, w, len, h);
  o.position.lerpVectors(from, to, 0.5);
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), to.sub(from).normalize());
  return o;
}
function pipe(p, c, a, b, r) {
  return brace(p, c, a, b, r, r, true);
}
function ram(p, a, b, r) {
  let A = new V(...a),
    B = new V(...b),
    point = (t) => A.clone().lerp(B, t).toArray();
  pipe(p, nickel, a, b, r * 0.67);
  pipe(p, iron, a, point(0.51), r);
  for (let i of [0.04, 0.13, 0.44, 0.51, 0.88, 0.97])
    pipe(p, i === 0.51 ? safety : joint, point(i - 0.025), point(i + 0.025), r * 1.12);
}
function port(p, x, y, z, w, h, count = 7) {
  box(p, carbon, x, y, z, w, h, 0.06);
  for (let k = 0; k < count; k++)
    box(
      p,
      iron,
      x,
      y - h * 0.45 + (h * 0.9 * (k + 0.5)) / count,
      z + 0.043,
      w * 0.91,
      0.029,
      0.069,
    ).rotation.x = -0.24;
}
function cover(p, c, x, y, z, w, h, d, cut = 0.15) {
  return shell(
    p,
    c,
    x,
    y,
    z,
    [
      [-h / 2, w * 0.89, d * 0.89],
      [-h * 0.41, w, d],
      [h * 0.41, w, d],
      [h / 2, w * 0.89, d * 0.89],
    ],
    cut,
  );
}
function tags(p, x, y, z, w, t = "09", darkPaint = true) {
  let map = texture((g, n) => {
    g.fillStyle = darkPaint ? "#202630" : "#eee2c7";
    g.font = "bold 118px Arial";
    g.fillText(t, 10, 123);
    g.font = "bold 20px monospace";
    g.fillText("TITAN   //   " + t, 12, 161);
    for (let k = 0; k < 4; k++) g.fillRect(12, 178 + k * 9, 70 + (k % 3) * 28, 4);
    g.fillStyle = "#e89424";
    for (let k = 0; k < 4; k++) g.fillRect(170 + k * 18, 30, 10, 90);
  });
  return mesh(
    p,
    new T.PlaneGeometry(w, w * 0.81),
    new T.MeshBasicMaterial({
      map,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    x,
    y,
    z,
  );
}
function rung(p, x, y, z, w, h, num) {
  for (let s of [-1, 1]) pipe(p, safety, [x + (s * w) / 2, y, z], [x + (s * w) / 2, y + h, z], 0.014);
  for (let i = 0; i <= num; i++)
    pipe(p, rimsteel, [x - w / 2, y + (i * h) / num, z], [x + w / 2, y + (i * h) / num, z], 0.011);
}
function studs(p, x, y, z, w, h, c = joint) {
  for (let i of [-1, 1])
    for (let j of [-1, 1]) shaft(p, c, x + i * w * 0.46, y + j * h * 0.46, z, 0.016, 0.027, "z");
}
function plateEdge(p, c, x, y, z, w, h, d) {
  cover(p, joint, x, y, z, w + 0.024, h + 0.024, d);
  cover(p, c, x, y, z + 0.017, w, h, d);
  studs(p, x, y, z + 0.5 * d + 0.022, w, h);
}
// Merge static surfaces inside each moving assembly, keeping the articulation tree.
function weld(p) {
  let groups = new Map();
  p.updateWorldMatrix(true, true);
  let inv = p.matrixWorld.clone().invert();
  p.traverse((m) => {
    if (!m.isMesh || m.material.transparent || m.userData.keep) return;
    let mat = m.material;
    if (!groups.has(mat)) groups.set(mat, []);
    groups.get(mat).push(m);
  });
  for (let [mat, objects] of groups) {
    let pos = [],
      normal = [],
      uv = [],
      colors = [],
      vec = new V(),
      norm = new V();
    for (let m of objects) {
      let xf = inv.clone().multiply(m.matrixWorld),
        nm = new T.Matrix3().getNormalMatrix(xf),
        g = m.geometry,
        a = g.attributes.position,
        n = g.attributes.normal;
      let seed = rng() * 5,
        shade = 0.86 + rng() * 0.14;
      for (let i = 0; i < (g.index ? g.index.count : a.count); i++) {
        let j = g.index ? g.index.getX(i) : i;
        vec.fromBufferAttribute(a, j).applyMatrix4(xf);
        norm.fromBufferAttribute(n, j).applyMatrix3(nm).normalize();
        pos.push(vec.x, vec.y, vec.z);
        normal.push(norm.x, norm.y, norm.z);
        let ax = abs(norm.x),
          az = abs(norm.z);
        uv.push(
          (ax > az ? vec.z : vec.x) * 0.57 + seed,
          (abs(norm.y) > max(ax, az) ? (ax > az ? vec.x : vec.z) : vec.y) * 0.57 + seed,
        );
        let sh = shade * (0.84 + 0.16 * norm.y);
        colors.push(sh, sh, sh);
      }
      m.removeFromParent();
    }
    let g = new T.BufferGeometry();
    for (let [attr, list, size] of [
      ["position", pos, 3],
      ["normal", normal, 3],
      ["uv", uv, 2],
      ["color", colors, 3],
    ])
      g.setAttribute(attr, new T.Float32BufferAttribute(list, size));
    if (mat.map === weather) mat.vertexColors = true;
    let final = mesh(p, g, mat, 0, 0, 0);
    final.castShadow = true;
    final.receiveShadow = true;
  }
}
function buildArm(module, s, heavy) {
  const upper = group(module, s * (heavy ? 0.49 : 0.29), heavy ? -0.48 : -0.31, 0.02),
    enamel = heavy ? rust : bone;
  upper.scale.setScalar(heavy ? 1.26 : 1);
  shaft(upper, joint, 0, 0, 0, 0.31, 0.64);
  hub(upper, s * 0.31, 0, 0, s, 0.26);
  cover(upper, iron, 0, -0.45, 0, 0.43, 0.83, 0.39);
  for (let sign of [-1, 1]) {
    ram(upper, [sign * 0.19, -0.12, 0.19], [sign * 0.19, -0.84, 0.15], 0.068);
    conduit(
      upper,
      joint,
      [
        [sign * 0.18, -0.01, -0.18],
        [sign * 0.23, -0.33, -0.34],
        [sign * 0.18, -0.75, -0.24],
        [sign * 0.16, -0.9, 0],
      ],
      0.048,
    );
  }
  shell(upper, enamel, s * 0.166, -0.4, 0, [
    [-0.28, 0.19, 0.37, 0.03],
    [-0.14, 0.31, 0.54],
    [0.12, 0.34, 0.56],
    [0.24, 0.27, 0.46],
  ]);
  for (let n = 0; n < 3; n++) box(upper, joint, s * 0.33, -0.33 - n * 0.062, 0, 0.021, 0.033, 0.32);
  shaft(upper, joint, 0, -0.92, 0, 0.245, 0.55);
  hub(upper, 0.28 * s, -0.92, 0, s, 0.225);
  weld(upper);
  const elbow = group(upper, 0, -0.92, 0);
  cover(elbow, joint, 0, -0.49, 0, 0.46, 0.91, 0.48);
  shaft(elbow, nickel, 0, -0.7, 0, 0.255, 0.54, "y");
  shell(elbow, iron, 0, 0, 0, [
    [-0.86, 0.52, 0.5],
    [-0.66, 0.68, 0.63],
    [-0.31, 0.73, 0.72, -0.04],
    [-0.12, 0.55, 0.46, -0.08],
  ]);
  shell(elbow, enamel, s * 0.145, 0, -0.05, [
    [-0.83, 0.33, 0.51, 0.03],
    [-0.68, 0.51, 0.66],
    [-0.32, 0.55, 0.79],
    [-0.09, 0.43, 0.64, -0.09],
    [0.045, 0.29, 0.33, -0.23],
  ]);
  shell(elbow, enamel, -s * 0.15, 0, 0.238, [
    [-0.79, 0.26, 0.14],
    [-0.61, 0.35, 0.21],
    [-0.26, 0.36, 0.19],
    [-0.18, 0.23, 0.13],
  ]);
  cover(elbow, joint, s * 0.414, -0.456, -0.038, 0.047, 0.31, 0.5);
  for (let j = 0; j < 5; j++)
    box(
      elbow,
      j === 0 ? safety : rimsteel,
      s * 0.445,
      -0.464,
      -0.211 + j * 0.086,
      0.028,
      0.215,
      0.033,
    ).rotation.x = -0.22;
  for (let j of [-1, 1]) shaft(elbow, nickel, s * 0.403, -0.29, j * 0.255, 0.032, 0.066);
  plateEdge(elbow, joint, 0, -0.508, 0.35, 0.49, 0.19, 0.042);
  for (let i = -1; i <= 1; i++)
    box(elbow, safety, i * 0.106, -0.51, 0.379, 0.063, 0.132, 0.014).rotation.z = -0.32;
  for (let i = 0; i < 4; i++)
    shaft(elbow, [joint, rimsteel, joint, nickel][i], 0, -0.84 - 0.06 * i, 0, 0.315 - i * 0.019, 0.054, "y");
  weld(elbow);
  const digits = [],
    knuckles = group(elbow, 0, -1.04, 0);
  const wrist = group(elbow, 0, -1.04, 0);
  cover(wrist, joint, 0, -0.18, 0, 0.47, 0.376, 0.64);
  shell(wrist, enamel, s * 0.195, -0.18, 0, [
    [-0.19, 0.156, 0.636],
    [-0.11, 0.22, 0.7],
    [0.091, 0.194, 0.62],
    [0.17, 0.13, 0.46],
  ]);
  for (let i = 0; i < 4; i++) {
    let z = 0.249 - i * 0.166,
      y = -0.373 + (i === 3 ? 0.056 : i === 2 ? 0.019 : 0);
    cover(wrist, iron, s * 0.131, y, z, 0.28, 0.205, 0.152);
    shaft(wrist, nickel, s * 0.18, y, z, 0.061, 0.157, "z");
    cover(wrist, heavy ? rimsteel : bone, s * 0.193, y - 0.064, z, 0.177, 0.174, 0.141);
    let pivot = group(knuckles);
    pivot.position.set(s * 0.124, y - 0.084, z);
    let curl = group(pivot, -s * 0.124, -y + 0.084, -z);
    digits.push(pivot);
    cover(curl, joint, -s * 0.015, y - 0.12, z, 0.214, 0.153, 0.148);
    cover(curl, rimsteel, -s * 0.155, y - 0.087, z, 0.117, 0.164, 0.136).rotation.z = -s * 0.46;
    cover(curl, iron, -s * 0.176, y + 0.023, z, 0.112, 0.125, 0.142);
    weld(curl);
    box(wrist, rimsteel, s * 0.309, -0.186, z, 0.023, 0.152, 0.046);
  }
  cover(wrist, iron, -s * 0.183, -0.149, 0.295, 0.196, 0.24, 0.198).rotation.z = -s * 0.56;
  cover(wrist, enamel, -s * 0.274, -0.288, 0.194, 0.165, 0.196, 0.303).rotation.x = 0.59;
  shaft(wrist, nickel, -s * 0.355, -0.25, 0.213, 0.054, 0.025);
  weld(wrist);
  wrist.add(knuckles);
  knuckles.position.set(0, 0, 0);
  return { upper, elbow, wrist, digits };
}
const rescueBlue = coat(0x135570,0.64,0.34), rescueOrange = coat(0xff5721,0.42,0.39);
function mech(heavy) {
  let root = group(scene),
    base = group(root, 0, 2.5, 0),
    body = group(base, 0, 0.06, 0),
    limbs = [],
    shoulders = [];
  const paint = heavy ? iron : bone;
  let core = group(body);
  if (!heavy) {
    // Vortex. The cockpit sits inside the fuselage instead of above it.
    shell(core, joint, 0, 0, 0, [
      [-0.21, 0.98, 1.14],
      [0.02, 1.99, 1.92],
      [0.49, 2.36, 2.12],
      [0.89, 1.91, 1.64, -0.21],
      [1.12, 1.2, 1.05, -0.38],
    ]);
    shell(core, rescueBlue, 0, 0, 0.45, [
      [-0.1, 1.09, 1.32],
      [0.08, 1.84, 1.79],
      [0.39, 2.12, 1.91],
      [0.48, 1.85, 1.78],
    ]);
    shell(
      core,
      glass3,
      0,
      0,
      0.72,
      [
        [0.424, 1.47, 1.36],
        [0.53, 1.46, 1.32],
        [1.1, 1.08, 0.97, -0.38],
        [1.15, 0.93, 0.72, -0.47],
      ],
      0.16,
    );
    shell(core, iron, 0, 0, 0.33, [
      [1.087, 1.16, 1.03],
      [1.16, 1, 0.96, -0.04],
      [1.21, 0.81, 0.78, -0.06],
    ]);
    for (let s of [-1, 1]) {
      for (let k of [0.16, 0.52])
        brace(core, metal, [s * k, 0.43, 1.474], [s * k * 0.74, 1.104, 0.886], 0.03, 0.063);
      brace(core, bone, [s * 0.745, 0.43, 1.19], [s * 0.53, 1.095, 0.665], 0.102, 0.126);
      brace(core, iron, [s * 0.78, 0.39, 1.3], [s * 1.06, 0.67, 0.4], 0.13, 0.19);
      box(core, safety, s * 0.848, 0.574, 0.981, 0.044, 0.056, 0.25);
      studs(core, s * 0.444, 0.246, 1.39, 0.24, 0.165);
      cover(core, iron, s * 0.72, 0.42, -0.805, 0.63, 1.05, 0.77);
      port(core, s * 0.68, 0.75, -0.978, 0.42, 0.37);
      for (let i = 0; i < 4; i++) box(core, carbon, s * 0.71, 0.28 + i * 0.15, -1.227, 0.53, 0.061, 0.125);
      conduit(
        core,
        carbon,
        [
          [s * 1.69, 0.33, 0.55],
          [s * 1.45, -0.197, 0.59],
          [s * 0.95, -0.218, 0.55],
          [s * 0.753, 0.16, 0.89],
        ],
        0.038,
      );
    }
    brace(core, metal, [-0.648, 0.752, 1.201], [0.648, 0.752, 1.201], 0.026, 0.024);
    port(core, 0, 0.065, 1.34, 0.37, 0.153, 3);
    tags(core, 0.1, 0.296, 1.427, 0.298, "09");
    box(core, "#ffe7b0", -0.369, 0.275, 1.415, 0.186, 0.03, 0.031);
  } else {
    // Colossus. A recessed vertical cab and independent asymmetric armour blocks.
    shell(core, joint, 0, 0, 0, [
      [-0.29, 1.28, 1.33],
      [0.19, 2.19, 1.92],
      [1.73, 2.31, 1.95],
      [2.18, 1.93, 1.58],
    ]);
    shell(core, iron, 0, 0, 0.51, [
      [-0.16, 0.91, 1.33, 0.015],
      [0.47, 1.53, 1.6],
      [1.96, 1.56, 1.55],
      [2.3, 1.31, 1.34],
    ]);
    plateEdge(core, joint, 0, 1.318, 1.307, 0.94, 1.43, 0.105);
    plateEdge(core, glass3, 0, 1.315, 1.385, 0.752, 1.202, 0.048);
    for (let s of [-1, 1]) {
      brace(core, iron, [s * 0.39, 0.647, 1.454], [s * 0.39, 1.94, 1.454], 0.043, 0.055);
      pipe(core, safety, [s * 0.552, 0.799, 1.347], [s * 0.552, 1.253, 1.347], 0.021);
      for (let k = 0; k < 5; k++) box(core, rimsteel, s * 0.58, 1.4 + 0.112 * k, 1.28, 0.094, 0.043, 0.077);
      ram(core, [s * 0.93, 0.26, 0.801], [s * 1.37, 1.77, 0.634], 0.085);
      for (let i = 0; i < 6; i++) box(core, metal, s * 0.635, 0.635 + 0.206 * i, -0.968, 0.634, 0.123, 0.24);
    }
    box(core, iron, 0, 1.535, 1.448, 0.773, 0.037, 0.067);
    box(core, carbon, 0, 2.062, 1.307, 0.738, 0.121, 0.112);
    box(core, "#ffb458", 0, 2.066, 1.375, 0.566, 0.038, 0.022);
    glow(core, "#ff9239", 0, 2.066, 1.398, 0.36);
    port(core, 0, 0.344, 1.307, 0.63, 0.34, 8);
    cover(core, iron, 0, 1.04, -1.04, 1.05, 1.89, 0.57);
    rung(core, 0, 0.274, -1.362, 0.28, 1.66, 13);
  }

  // Hull construction: seams, hinges, cable looms and recessed access ports
  for (let s of [-1, 1]) {
    if (!heavy) {
      let fair = group(core, 0.811 * s, 0.278, 0.978);
      fair.rotation.y = s * 0.5;
      plateEdge(fair, bone, 0, 0.033, 0.095, 0.328, 0.228, 0.133);
      for (let j = 0; j < 5; j++)
        box(core, joint, s * (0.36 + 0.058 * j), 0.124, 1.38 - j * 0.012, 0.021, 0.12, 0.027);
      for (let i = 0; i < 3; i++)
        conduit(
          core,
          i === 0 ? nickel : joint,
          [
            [1.58 * s, 0.384, 0.34 + i * 0.081],
            [1.34 * s, -0.143 + i * 0.048, 0.42 + i * 0.063],
            [0.971 * s, -0.108, 0.44 + i * 0.097],
            [0.869 * s, 0.26, 0.617 + i * 0.092],
          ],
          0.021,
        );
      for (let i = 0; i < 6; i++) box(core, iron, s * 0.31, -0.124, -0.46 + 0.163 * i, 0.49, 0.17, 0.065);
      pipe(core, safety, [s * 0.667, 0.71, 0.958], [s * 0.607, 1.061, 0.593], 0.019);
      brace(core, bone, [s * 0.77, 0.44, 1.13], [s * 1.177, 0.368, 1.012], 0.122, 0.126);
      brace(core, iron, [s * 0.71, 0.4, 1.308], [s * 0.473, 1.134, 0.841], 0.045, 0.049);
      for (let j = 0; j < 3; j++) shaft(core, joint, s * (0.29 + 0.084 * j), 0.375, 1.405, 0.018, 0.034, "z");
    } else {
      for (let j = 0; j < 4; j++) {
        pipe(core, safety, [s * 0.504, 1.11 + j * 0.204, 1.29], [s * 0.504, 1.11 + j * 0.204, 1.358], 0.018);
        box(core, joint, s * 0.66, 1.17 + j * 0.2, 1.233, 0.092, 0.035, 0.164);
      }
      for (let j = 0; j < 5; j++) box(core, iron, s * 0.81, 0.312 + j * 0.087, 1.023, 0.275, 0.019, 0.167);
      for (let j = 0; j < 3; j++)
        conduit(
          core,
          joint,
          [
            [s * 0.57, 0.11, -0.5],
            [s * 0.517, -0.479, -0.246 + j * 0.058],
            [s * 0.365, -0.485, 0.105 + j * 0.047],
            [s * 0.372, 0.23, 0.716],
          ],
          0.032,
        );
      box(core, nickel, s * 0.52, 2.093, 1.27, 0.08, 0.132, 0.087);
      plateEdge(core, iron, s * 0.864, 1.256, 0.974, 0.203, 0.649, 0.266);
      box(core, metal, s * 0.248, 1.273, 1.445, 0.019, 1.169, 0.027);
    }
  }
  core.scale.set(heavy ? 0.95 : 0.86, heavy ? 0.72 : 0.94, heavy ? 0.76 : 0.69);
  core.position.y = heavy ? 0.14 : 0.35;
  let helmet = group(body, 0, heavy ? 1.86 : 1.5, heavy ? 0.52 : 0.4);
  let tint = heavy ? "#ff7024" : "#55efff",
    armor = heavy ? iron : bone;
  helmet.scale.setScalar(heavy ? 1.12 : 0.94);
  shaft(helmet, joint, 0, 0, 0, 0.325, 0.39, "y");
  shell(helmet, armor, 0, 0, 0, [
    [0.02, 0.49, 0.59, 0.12],
    [0.28, 0.86, 0.81, 0.059],
    [0.58, 0.83, 0.84],
    [0.73, 0.52, 0.58, -0.06],
  ]);
  cover(helmet, joint, 0, 0.385, 0.429, 0.747, 0.226, 0.154);
  cover(helmet, iron, 0, 0.174, 0.451, 0.398, 0.223, 0.171);
  for (let i = -1; i <= 1; i++) box(helmet, carbon, i * 0.078, 0.163, 0.542, 0.042, 0.154, 0.016);
  for (let j of [-1, 1]) {
    hub(helmet, j * 0.411, 0.353, -0.035, j, 0.192);
    cover(helmet, armor, j * 0.281, 0.213, 0.422, 0.129, 0.246, 0.174).rotation.z = -j * 0.34;
    box(helmet, tint, j * 0.162, 0.386, 0.514, 0.298, 0.062, 0.024).rotation.z = j * 0.141;
    glow(helmet, tint, j * 0.17, 0.392, 0.531, 0.205);
    cover(helmet, heavy ? iron : bone, j * 0.207, 0.548, 0.418, 0.409, 0.119, 0.25).rotation.z = j * 0.151;
    let chest = group(core, j * 0.522, heavy ? 1.51 : 0.812, heavy ? 1.374 : 1.184);
    chest.rotation.z = j * 0.24;
    chest.rotation.y = j * 0.31;
    shell(chest, armor, 0, 0, 0, [
      [-0.316, 0.62, 0.219],
      [-0.196, 0.936, 0.348],
      [0.22, 1.033, 0.426],
      [0.328, 0.812, 0.252],
    ]);
    cover(chest, joint, 0, 0.075, 0.203, 0.712, 0.165, 0.055);
    box(chest, tint, 0, 0.086, 0.237, 0.584, 0.047, 0.017);
    for (let n = 0; n < 4; n++) box(chest, iron, j * (0.12 + 0.071 * n), -0.108, 0.19, 0.032, 0.122, 0.03);
  }
  cover(helmet, heavy ? rust : iron, 0, 0.692, 0.085, 0.17, 0.109, 0.581);
  // VX-09 Hải Đăng: split sensor crown and recessed cheek guards.
  if (!heavy) {
    for (const s of [-1, 1]) {
      cover(helmet, rescueBlue, s*.41,.36,.28,.16,.55,.49).rotation.z = -s*.18;
      cover(helmet, rescueOrange, s*.44,.65,-.09,.096,.49,.17).rotation.x = -.34;
      box(helmet, tint, s*.44,.81,.008,.102,.062,.037);
      brace(core, rescueOrange,[s*.38,.7,1.48],[s*.93,1.06,.94],.12,.08);
    }
    cover(helmet, rescueBlue,0,.16,.55,.36,.17,.09);
  }
  weld(helmet);
  cover(core, joint, 0, -0.19, 0, 1.46, 0.65, 1.35);
  for (let n = 0; n < 3; n++) cover(core, iron, 0, -0.369 + n * 0.155, 0.718, 0.94 + n * 0.131, 0.119, 0.27);
  let heart = group(core, 0, heavy ? 1.116 : 0.633, 1.48);
  heart.scale.set(heavy ? 1 : 0.78, heavy ? 1.32 : 0.78, 1);
  for (let [z, r, c] of [
    [0, 0.446, joint],
    [0.09, 0.385, rimsteel],
    [0.132, 0.342, iron],
    [0.153, 0.284, tint],
    [0.168, 0.247, carbon],
    [0.198, 0.153, tint],
    [0.213, 0.084, "#fff5de"],
  ])
    shaft(heart, c, 0, 0, z, r, 0.044, "z");
  for (let i = 0; i < 12; i++) {
    let t = (i * pi) / 6;
    box(heart, joint, 0.326 * sin(t), 0.326 * cos(t), 0.167, 0.034, 0.127, 0.038).rotation.z = -t;
  }
  glow(heart, tint, 0, 0, 0.26, 0.87);
  weld(core);
  for (let s of [-1, 1]) {
    let module = group(body, s * (heavy ? 1.44 : 1.561), heavy ? 1.35 : 1.012, -0.113),
      pod = group(module);
    shoulders.push(module);
    if (!heavy) {
      shell(pod, joint, 0, 0, 0, [
        [-0.57, 0.89, 1.225],
        [-0.31, 1.185, 1.814],
        [0.164, 1.075, 1.883],
        [0.6, 0.75, 1.08, -0.24],
      ]);
      shell(pod, rescueBlue, 0, 0, 0, [
        [-0.331, 1.231, 1.996],
        [0.136, 1.244, 2.022],
        [0.548, 0.85, 1.654, -0.128, -s * 0.11],
        [0.735, 0.62, 1.01, -0.245, -s * 0.163],
      ]);
      for(let j=0;j<3;j++)
        cover(pod, j===2 ? rescueOrange : bone, s*(.36-j*.15),.18,1.003,.092,.26,.046).rotation.z=-s*.34;
      port(pod, s * 0.02, -0.063, 1.012, 0.53, 0.267, 5);
      studs(pod, 0, -0.06, 1.057, 0.69, 0.369);
      brace(pod, safety, [s * 0.42, 0.147, 0.962], [s * 0.02, 0.553, 0.714], 0.131, 0.063);
      for (let i = 0; i < 3; i++) box(pod, iron, s * 0.599, -0.008, -0.65 + i * 0.165, 0.076, 0.169, 0.092);
      let hatch = group(pod, s * 0.35, 0.49, -0.1);
      hatch.rotation.z = -s * 0.64;
      cover(hatch, rescueOrange, 0, 0, 0, 0.218, 0.226, 1.37);
      plateEdge(pod, iron, 0, -0.39, 0.229, 0.695, 0.244, 1.21);
      tags(pod, s * 0.348, -0.081, 1.02, 0.132, "V");
      hub(pod, s * 0.506, -0.292, -0.28, s, 0.213);
      for (let j = 0; j < 3; j++) box(pod, carbon, -s * 0.176, 0.736, -0.48 + 0.165 * j, 0.34, 0.033, 0.059);
    } else if (s > 0) {
      shell(pod, rust, 0, 0, 0, [
        [-0.485, 0.931, 1.22, 0.017, -0.118],
        [-0.083, 1.541, 1.93],
        [0.864, 1.542, 1.982],
        [1.027, 1.307, 1.681],
      ]);
      plateEdge(pod, rust, 0.047, 0.449, 0.996, 0.886, 0.729, 0.051);
      tags(pod, 0.205, 0.459, 1.05, 0.35, "27", false);
      rung(pod, -0.315, 0.044, 1.104, 0.164, 0.606, 4);
      for (let i = 0; i <= 5; i++) {
        let z = -0.75 + 0.3 * i;
        pipe(pod, safety, [0.626, 1, z], [0.626, 1.356, z], 0.014);
        if (i % 2 === 0)
          pipe(
            pod,
            safety,
            [-0.55 + (0.39 * i) / 2, 1, 0.784],
            [-0.55 + (0.39 * i) / 2, 1.356, 0.784],
            0.014,
          );
      }
      for (let h of [1.19, 1.36]) {
        pipe(pod, safety, [0.626, h, -0.75], [0.626, h, 0.788], 0.016);
        pipe(pod, safety, [-0.59, h, 0.787], [0.626, h, 0.787], 0.016);
      }
      for (let j = 0; j < 5; j++) box(pod, carbon, 0.782, 0.17 + j * 0.083, 0.056, 0.048, 0.044, 0.771);
      plateEdge(pod, joint, 0, -0.147, 0.864, 0.75, 0.222, 0.062);
    } else {
      cover(pod, joint, 0, 0.019, 0, 1.219, 1.492, 1.71);
      for (let j of [0, 1]) {
        let h = j * 0.639 - 0.184;
        plateEdge(pod, iron, 0, h, 0.56, 1.258, 0.598, 0.831);
        box(pod, carbon, 0, h, 1.013, 1.088, 0.435, 0.021);
        for (let i = 0; i < 22; i++) box(pod, rimsteel, -0.502 + i * 0.048, h, 1.045, 0.018, 0.396, 0.069);
        for (let i of [-1, 1]) box(pod, iron, i * 0.553, h, 1.062, 0.055, 0.466, 0.14);
      }
      for (let j = 0; j < 3; j++)
        pipe(pod, iron, [-0.366 + j * 0.216, 0.68, -0.47], [-0.366 + j * 0.216, 1.04, -0.47], 0.08);
      tags(pod, 0.04, -0.615, 0.872, 0.22, "C", false);
    }
    if (!heavy) {
      for (let j = 0; j < 3; j++) {
        box(pod, metal, s * 0.562, -0.069, -0.393 + j * 0.31, 0.15, 0.256, 0.19);
        for (let t of [-1, 1])
          shaft(pod, nickel, s * 0.639, t * 0.093 - 0.051, -0.387 + j * 0.31, 0.015, 0.035);
      }
      plateEdge(pod, iron, 0, -0.306, 0.947, 0.75, 0.086, 0.115);
      for (let i = 0; i < 2; i++) {
        let x = s * (0.292 + i * 0.151);
        brace(pod, joint, [x, 0.133, 1.019], [x - s * 0.258, 0.597, 0.638], 0.015, 0.026);
      }
      for (let j = 0; j < 5; j++) {
        box(pod, iron, -s * 0.12, 0.692, -0.65 + j * 0.101, 0.318, 0.13, 0.053);
      }
      for (let v of [-1, 1]) {
        pipe(pod, safety, [s * 0.515, 0.176, v * 0.22], [s * 0.515, 0.375, v * 0.22], 0.022);
      }
      pipe(pod, safety, [s * 0.515, 0.375, -0.22], [s * 0.515, 0.375, 0.22], 0.022);
    } else if (s > 0) {
      plateEdge(pod, rust, 0.759, 0.541, -0.16, 0.063, 0.562, 1.106);
      for (let i = 0; i < 8; i++) {
        box(pod, joint, 0.793, 0.175 + i * 0.068, 0.037, 0.035, 0.039, 0.769);
      }
      for (let j = 0; j < 5; j++) {
        box(pod, iron, -0.369 + j * 0.198, -0.23, 0.835, 0.082, 0.152, 0.137);
      }
      rung(pod, 0.559, -0.107, 0.82, 0.138, 0.775, 6);
    }
    weld(pod);
    let hip = group(base, s * (heavy ? 0.831 : 0.721), 0, 0),
      k = group(hip, 0, -1.42, 0),
      f = group(k, 0, -1.33, 0),
      upper = group(hip),
      lower = group(k),
      foot = group(f);
    hub(upper, s * 0.263, -0.064, 0, s, 0.314);
    hub(lower, s * (heavy ? 0.455 : 0.269), 0, 0, s, heavy ? 0.36 : 0.248);
    for (let t of [-1, 1]) {
      ram(upper, [0.222 * t, -0.18, -0.225], [0.222 * t, -1.281, -0.121], heavy ? 0.118 : 0.082);
      ram(lower, [t * 0.179, -1.177, -0.156], [t * 0.191, -0.103, -0.096], heavy ? 0.098 : 0.071);
      conduit(
        lower,
        carbon,
        [
          [t * 0.21, -0.201, 0.05],
          [t * 0.249, -0.417, -0.27],
          [t * 0.25, -0.933, -0.289],
          [t * 0.178, -1.17, 0.008],
        ],
        0.031,
      );
    }
    if (!heavy) {
      for (let t of [-1, 1]) {
        let x = t * 0.211;
        brace(upper, bone, [x, -0.085, 0.153], [x, -1.37, 0.129], 0.108, 0.088);
        brace(upper, bone, [x, -0.199, -0.21], [x, -1.293, 0.109], 0.079, 0.111);
        brace(upper, iron, [x, -0.256, 0.139], [x, -0.504, -0.11], 0.053);
        brace(upper, bone, [x, -0.479, -0.125], [x, -0.803, 0.145], 0.078);
        brace(upper, iron, [x, -0.798, 0.157], [x, -1.024, 0.024], 0.067);
      }
      shell(upper, bone, 0, -0.133, 0.063, [
        [-0.35, 0.583, 0.52],
        [-0.18, 0.742, 0.674],
        [0.17, 0.672, 0.597],
      ]);
      plateEdge(upper, iron, 0, -0.385, 0.357, 0.34, 0.127, 0.06);
      shell(lower, bone, 0, 0, 0.119, [
        [-1.21, 0.233, 0.239],
        [-0.856, 0.335, 0.286],
        [-0.173, 0.43, 0.365],
        [0.081, 0.373, 0.287],
      ]);
      box(lower, iron, 0, -0.48, 0.285, 0.099, 0.54, 0.056);
      box(lower, safety, 0, -0.82, 0.264, 0.222, 0.063, 0.02);
      for (let i = 0; i < 5; i++)
        shaft(foot, i === 2 ? safety : joint, 0, -0.13 + i * 0.055, 0, 0.204, 0.039, "y");
    } else {
      cover(upper, joint, 0, -0.633, 0, 0.79, 1.256, 0.95);
      cover(upper, iron, 0, -0.433, 0.115, 0.89, 0.88, 1.039);
      plateEdge(upper, iron, 0, -0.443, 0.667, 0.709, 0.517, 0.063);
      tags(upper, 0.04, -0.486, 0.724, 0.26, "27", false);
      cover(lower, iron, 0, -0.705, 0, 0.694, 1.074, 0.835);
      shell(lower, iron, 0, -0.04, 0.224, [
        [-0.56, 0.9, 0.751],
        [-0.257, 1.029, 0.971],
        [0.251, 0.996, 0.887],
        [0.476, 0.719, 0.624],
      ]);
      plateEdge(lower, iron, 0, -0.079, 0.708, 0.824, 0.483, 0.066);
      for (let j = 0; j < 6; j++)
        box(lower, safety, -0.29 + j * 0.108, -0.238, 0.767, 0.05, 0.084, 0.014).rotation.z = -0.45;
      for (let t of [-1, 1]) ram(lower, [0.262 * t, -1.262, 0.353], [0.262 * t, -0.521, 0.394], 0.112);
      rung(lower, 0.441 * s, -0.32, 0.568, 0.166, 0.579, 4);
      rung(foot, 0.272 * s, 0.028, 0.344, 0.19, 0.238, 2);
    }
    hub(foot, s * 0.252, 0, 0, s, 0.212);
    cover(foot, joint, 0, -0.205, 0.071, heavy ? 1.081 : 0.53, 0.246, 1.031);
    for (let t of [-1, 1]) {
      let toe = group(foot, t * (heavy ? 0.277 : 0.23), 0, 0.114);
      toe.rotation.y = t * (heavy ? 0.039 : 0.42);
      shell(toe, paint, 0, 0, 0.336, [
        [-0.277, heavy ? 0.526 : 0.276, 1.053],
        [-0.15, heavy ? 0.529 : 0.266, 1.02],
        [0.1, heavy ? 0.363 : 0.158, 0.421, -0.21],
      ]);
      box(toe, carbon, 0, -0.301, 0.411, heavy ? 0.525 : 0.284, 0.06, 1.009);
      box(toe, iron, 0, -0.207, 0.882, 0.163, 0.097, 0.049);
    }
    if (!heavy) {
      for (let j of [-1, 1]) {
        let x = 0.274 * j;
        brace(upper, bone, [x, -0.384, 0.235], [x, -1.226, 0.164], 0.071, 0.067);
        brace(upper, chromeMetal, [x, -0.561, 0.245], [x, -0.823, -0.07], 0.045);
        brace(upper, bone, [x, -0.62, -0.201], [x, -0.89, 0.162], 0.066);
        ram(lower, [x, -0.896, 0.114], [x, -0.156, 0.18], 0.065);
        ram(upper, [x * 1.15, -0.263, -0.185], [x * 1.15, -1.341, 0.035], 0.058);
        for (let i = 0; i < 4; i++)
          box(lower, iron, j * 0.141, -0.293 - 0.057 * i, 0.31, 0.048, 0.024, 0.016);
        hub(foot, j * 0.252, 0.026, -0.034, j, 0.19);
      }
      box(lower, joint, 0, -0.625, 0.285, 0.178, 0.17, 0.044);
      for (let i = 0; i < 4; i++) box(lower, rimsteel, 0, -0.671 + i * 0.041, 0.32, 0.134, 0.013, 0.014);
      tags(lower, 0, -0.254, 0.314, 0.191, "L");
    } else {
      plateEdge(lower, iron, 0, -0.07, 0.754, 0.799, 0.431, 0.041);
      studs(lower, 0, -0.085, 0.807, 0.711, 0.26, rimsteel);
      for (let j = 0; j < 5; j++)
        box(lower, safety, -0.226 + j * 0.108, -0.233, 0.799, 0.045, 0.073, 0.018).rotation.z = -0.54;
      for (let j of [-1, 1]) {
        ram(lower, [j * 0.422, -1.147, 0.176], [j * 0.421, -0.32, 0.245], 0.087);
        conduit(
          lower,
          joint,
          [
            [j * 0.43, -0.089, 0.147],
            [j * 0.51, -0.423, -0.28],
            [j * 0.457, -0.905, -0.307],
            [j * 0.369, -1.155, 0.064],
          ],
          0.055,
        );
        for (let i = 0; i < 5; i++)
          box(upper, metal, j * 0.331, -0.66 - i * 0.067, 0.49, 0.104, 0.028, 0.182);
        for (let i = 0; i < 3; i++)
          box(foot, iron, j * 0.332, -0.125, 0.598 + i * 0.131, 0.275, 0.077, 0.059);
      }
      tags(lower, 0.118, 0.02, 0.804, 0.169, "C", false);
      rung(foot, -s * 0.336, -0.111, 0.521, 0.188, 0.317, 2);
    }
    if (!heavy) {
      shell(upper, bone, 0, -0.74, 0.111, [
        [-0.46, 0.49, 0.461],
        [-0.21, 0.67, 0.569],
        [0.269, 0.767, 0.611],
        [0.4, 0.612, 0.492],
      ]);
      shell(lower, bone, 0, -0.54, 0.184, [
        [-0.63, 0.435, 0.376],
        [-0.336, 0.606, 0.47],
        [0.213, 0.768, 0.554],
        [0.389, 0.666, 0.478],
      ]);
      cover(lower, iron, 0, -0.029, 0.337, 0.664, 0.561, 0.34);
      plateEdge(lower, bone, 0, -0.015, 0.522, 0.499, 0.351, 0.057);
      for (let n = 0; n < 3; n++)
        box(lower, joint, 0, -0.426 - n * 0.082, 0.466, 0.39 - n * 0.043, 0.042, 0.043);
      box(lower, "#54efff", 0, -0.026, 0.562, 0.268, 0.05, 0.034);
      foot.scale.set(1.34, 1, 1.15);
    }
    for (let j of [-1, 1])
      cover(foot, heavy ? iron : bone, j * (heavy ? 0.45 : 0.258), 0.01, 0.024, 0.109, 0.314, 0.491);
    weld(upper);
    weld(lower);
    weld(foot);
    let pad = mesh(
      f,
      new T.PlaneGeometry(2.48, 2.87),
      new T.MeshBasicMaterial({
        map: haze,
        color: 0x060302,
        opacity: 0.96,
        depthWrite: false,
        transparent: true,
      }),
      0,
      -0.31,
      0.16,
    );
    pad.rotation.x = -pi / 2;
    limbs.push({ hip, k, f, s, arm: buildArm(module, s, heavy) });
  }
  let shade = mesh(
    root,
    new T.PlaneGeometry(7, 4.36),
    new T.MeshBasicMaterial({
      map: haze,
      transparent: true,
      opacity: 0.74,
      color: 0x090806,
      depthWrite: false,
    }),
    0,
    0.016,
    0,
  );
  shade.rotation.x = -pi / 2;
  let shield = group(body, 0, -0.23, 0.03);
  const barrier = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader:
      "varying vec3 N,D; void main(){vec4 v=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;D=-v.xyz;gl_Position=projectionMatrix*v;}",
    fragmentShader:
      "varying vec3 N,D;void main(){float f=1.-abs(dot(normalize(N),normalize(D)));gl_FragColor=vec4(.08,.76,1.,.046+.7*pow(f,3.));}",
  });
  mesh(shield, new T.SphereGeometry(2.92, 60, 44), barrier, 0, 0, 0, 1.04, 0.89, 1);
  shield.visible = false;
  return {
    root,
    base,
    body,
    limbs,
    shoulders,
    helmet, heart, bad: heavy,
    shield,
    hit: 0,
    phase: 0,
    age: 3,
    act: -1,
    move: 0,
    land: 1,
  };
}
let hero = mech(false),
  enemy = mech(true);
enemy.root.visible = false;
