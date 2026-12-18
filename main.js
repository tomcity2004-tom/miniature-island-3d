import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const scene = new T.Scene(),
  camera = new T.OrthographicCamera(-10, 10, 10, -10, 0.1, 90);
const renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
document.body.append(renderer.domElement);
renderer.shadowMap.enabled = true;
renderer.shadowMap.autoUpdate = false;
renderer.shadowMap.needsUpdate = true;
renderer.transmissionResolutionScale = 0.65;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const controls = new OrbitControls(camera, renderer.domElement);
controls.enablePan = false;
controls.minZoom = 0.7;
controls.maxZoom = 4;
controls.autoRotateSpeed = 0.65;
controls.minPolarAngle = 0.4;
controls.maxPolarAngle = 1.46;
camera.position.set(10, 10.6, 14);
controls.target.y = 0.83;
controls.update();
controls.saveState();
function resize() {
  const a = innerWidth / innerHeight,
    h = Math.max(6.55, 9.4 / a);
  Object.assign(camera, { left: -h * a, right: h * a, top: h, bottom: -h });
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
}
onresize = resize;
resize();
scene.add(new T.HemisphereLight(0xfffdf4, 0xe2dcc9, 2.06));
const sun = new T.DirectionalLight(0xfff9ed, 1.78);
sun.position.set(-7, 13, 6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -9,
  right: 9,
  top: 9,
  bottom: -9,
  near: 0.1,
  far: 38,
});
sun.shadow.normalBias = 0.015;
sun.shadow.bias = -0.00012;
scene.add(sun);
let seed = 122;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const r = (a = 1) => a * (rand() * 2 - 1),
  pick = (a) => a[Math.floor(rand() * a.length)];
const { PI, sin, cos } = Math,
  tau = 2 * PI,
  V = T.Vector3;
const stone = 0xe2d8c2,
  white = 0xefe6d2,
  trim = 0xcabb9d,
  wood = 0x754e30;
function group(x, y, z, parent = scene) {
  const g = new T.Group();
  parent.add(g);
  g.position.set(x, y, z);
  return g;
}
// Batch repeated stones, branches and leaves by geometry and moving parent.
const batches = new Map(),
  geos = new Map();
function put(geo, c, x, y, z, w = 1, h = 1, d = 1, parent = scene) {
  if (!batches.has(parent)) batches.set(parent, new Map());
  const map = batches.get(parent);
  if (!map.has(geo)) map.set(geo, []);
  const o = new T.Object3D();
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  map.get(geo).push([o, c]);
  return o;
}
function box(c, x, y, z, w, h, d, p) {
  const k = [w, h, d].join();
  if (!geos.has(k))
    geos.set(k, new RoundedBoxGeometry(w, h, d, 1, Math.min(0.024, h * 0.14)));
  return put(geos.get(k), c, x, y, z, 1, 1, 1, p);
}
const drum = new T.CylinderGeometry(1, 1, 1, 32),
  sphere = new T.SphereGeometry(1, 10, 7),
  rock = new T.DodecahedronGeometry(1, 0);
const cyl = (c, x, y, z, a, h, p) => put(drum, c, x, y, z, a, h, a, p);
const oval = (...args) => put(sphere, ...args);
function rod(c, a, b, w, p) {
  const dir = b.clone().sub(a),
    m = a.clone().lerp(b, 0.5);
  cyl(c, m.x, m.y, m.z, w, dir.length(), p).quaternion.setFromUnitVectors(
    new V(0, 1, 0),
    dir.normalize(),
  );
}
function mesh(geo, mat, x, y, z, p = scene) {
  const obj = new T.Mesh(geo, mat);
  obj.position.set(x, y, z);
  p.add(obj);
  return obj;
}
function texture(n, paint) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = n;
  paint(cv.getContext("2d"), n);
  return new T.CanvasTexture(cv);
}
const shade = texture(128, (ctx, n) => {
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "#332e1de0");
  g.addColorStop(0.47, "#40382477");
  g.addColorStop(1, "#44392200");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, n, n);
});
const plane = new T.PlaneGeometry();
function ao(x, y, z, w, d, opacity = 0.6) {
  const s = mesh(
    plane,
    new T.MeshBasicMaterial({
      map: shade,
      transparent: true,
      depthWrite: false,
      opacity,
    }),
    x,
    y,
    z,
  );
  s.rotation.x = -PI / 2;
  s.scale.set(w, d, 1);
  s.renderOrder = -1;
}
mesh(
  new T.PlaneGeometry(100, 100),
  new T.ShadowMaterial({ opacity: 0.105 }),
  0,
  -1.39,
  0,
).rotation.x = -PI / 2;
scene.children.at(-1).receiveShadow = true;
ao(0.5, -1.38, -0.5, 20, 19, 0.44);
for (let i = 0; i < 6; i++)
  box(
    [trim, stone, 0xb09f76, stone, trim, 0xbec19d][i],
    0,
    -1.34 + i * 0.066,
    0,
    12,
    0.07,
    12,
  );
// Lagoon and irregular limestone shelf
const shore = (t) =>
  3.98 +
  0.32 * sin(3 * t) +
  0.19 * sin(7 * t) +
  0.13 * cos(11 * t) +
  0.07 * sin(19 * t);
const sand = 0xe2ceaa;
box(0x76bda4, 0, -0.98, 0, 11.99, 0.09, 11.99);
const land = new T.PlaneGeometry(11.98, 11.98, 160, 160).rotateX(-PI / 2);
const pos = land.attributes.position,
  colors = [];
for (let i = 0; i < pos.count; i++) {
  const x = pos.getX(i),
    z = pos.getZ(i),
    t = Math.atan2(z, x);
  const b = shore(t) - Math.hypot(x, z + 0.15);
  const beach = z > 2.3 && x > -0.9 && x < 2.9;
  const y = Math.min(
    x > -0.81 && x < 1.86 && z > 1.5 ? 1.35 - 0.404 * z : 0.72,
    Math.max(
      -0.92 + 0.055 * cos(x * 4) * sin(z * 3),
      b * (beach ? 0.77 : 1.85) + r(0.045),
    ),
  );
  pos.setY(i, y);
  const c = new T.Color(y < 0 ? 0x66b79a : y < 0.46 ? sand : 0xa7ae79);
  if (y < 0) c.lerp(new T.Color(0xbdd9a5), Math.max(0, 1 + y));
  colors.push(...c.multiplyScalar(0.92 + r(0.08)).toArray());
}
land.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
land.computeVertexNormals();
const terrain = mesh(
  land,
  new T.MeshStandardMaterial({ vertexColors: true }),
  0,
  0,
  0,
);
terrain.receiveShadow = terrain.castShadow = true;
const rocks = [0xb6b49a, 0xc2bca6, 0xa7a68e, 0xd0c6b1, 0x999980];
function stoneAt(x, y, z, s) {
  put(
    rock,
    pick(rocks),
    x,
    y,
    z,
    s,
    s * (0.65 + rand() * 0.55),
    s * 0.84,
  ).rotation.set(r(), r(), r());
}
for (let i = 0; i < 310; i++) {
  const t = rand() * tau,
    a = shore(t) + r(0.28),
    x = a * cos(t),
    z = a * sin(t) - 0.15;
  if (z > 2.1 && x > -0.95 && x < 3) continue;
  stoneAt(x, 0.18 + r(0.15), z, 0.12 + rand() ** 2 * 0.59);
}
// Temple, front facing +Z
const X = 0.52,
  Z = -0.85;
for (let i = 0; i < 3; i++)
  box(
    i === 1 ? trim : stone,
    X,
    0.775 + 0.11 * i,
    Z,
    4.7 - i * 0.16,
    0.115,
    3.56 - i * 0.14,
  );
for (let i = -2; i <= 2; i++)
  for (let j = -1; j <= 1; j++)
    box(
      pick([white, stone]),
      X + i * 0.85,
      1.07,
      Z + j * 1.05,
      0.84,
      0.09,
      1.04,
    );
const shaft = new T.CylinderGeometry(0.143, 0.187, 2.02, 48);
for (let i = 0; i < shaft.attributes.position.count; i++) {
  const p = shaft.attributes.position;
  if ((i % 49) % 2) p.setXYZ(i, p.getX(i) * 0.94, p.getY(i), p.getZ(i) * 0.94);
}
shaft.computeVertexNormals();
function pillar(x, z) {
  ao(x, 1.118, z, 1.15, 1.15);
  for (const [y, a, h] of [
    [1.16, 0.27, 0.09],
    [1.24, 0.214, 0.09],
    [1.315, 0.194, 0.06],
    [3.29, 0.17, 0.09],
    [3.38, 0.222, 0.1],
  ])
    cyl(white, x, y, z, a, h);
  put(shaft, stone, x, 2.31, z);
  box(white, x, 3.47, z, 0.51, 0.1, 0.51);
}
for (let i = -2; i <= 2; i++)
  for (let j = -1; j <= 1; j++)
    if (Math.abs(i) === 2 || j) pillar(X + i * 0.94, Z + j * 1.31);
for (const side of [-1, 1]) {
  const z = Z + side * 1.31;
  for (let i = -3; i <= 3; i++)
    box(pick([stone, white]), X + i * 0.63, 3.66, z, 0.625, 0.28, 0.43);
  box(white, X, 3.85, z, 4.72, 0.115, 0.6);
  for (let i = -10; i <= 10; i++)
    box(trim, X + i * 0.207, 3.775, z + side * 0.23, 0.09, 0.112, 0.09);
  const shape = new T.Shape();
  shape.moveTo(-2.22, 0);
  shape.lineTo(2.22, 0);
  shape.lineTo(0, 0.84);
  shape.closePath();
  put(
    new T.ExtrudeGeometry(shape, {
      depth: 0.19,
      bevelThickness: 0.02,
      bevelSize: 0.02,
      bevelSegments: 1,
    }),
    stone,
    X,
    3.91,
    z - 0.095,
  );
  put(
    new T.TorusGeometry(0.19, 0.032, 8, 32),
    0xb19159,
    X,
    4.22,
    z + side * 0.134,
  );
  box(stone, X + side * 1.88, 3.66, Z, 0.45, 0.29, 2.23);
  box(white, X + side * 1.88, 3.85, Z, 0.58, 0.115, 2.23);
  for (const slope of [-1, 1])
    box(white, X + slope * 1.17, 4.37, z, 2.57, 0.14, 0.53).rotation.z =
      -slope * 0.368;
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 7; j++) {
      if (side === 1 && i < 6 && j < 5) continue;
      box(
        pick([0xd7b497, 0xd6b798, 0xd9c6af, 0xc89776]),
        X + side * (0.15 + i * 0.287),
        4.77 - i * 0.11,
        Z + (j - 3) * 0.373,
        0.32,
        0.083,
        0.367,
      ).rotation.z = -side * 0.33;
    }
}
box(white, X, 4.88, Z, 0.2, 0.15, 3.37);
for (let i = 0; i < 8; i++)
  for (let j = -2; j <= 2; j++)
    box(
      pick([stone, white, stone]),
      X + j * 0.51,
      0.983 - i * 0.129,
      1.04 + i * 0.32,
      0.5,
      0.21,
      0.34,
    ).rotation.y = r(0.022);
for (let i = 0; i < 6; i++)
  box(
    stone,
    -1.13 - i * 0.31,
    0.74,
    1.14 + sin(i * 0.63) * 0.43,
    0.33,
    0.105,
    0.59,
  ).rotation.y = r(0.3);
for (let i = 0; i < 4; i++)
  cyl(i % 2 ? white : trim, X, 1.18 + i * 0.131, Z, 0.67 - i * 0.102, 0.14);
cyl(0x639885, X, 1.65, Z, 0.308, 0.03);
oval(0xb39a61, X, 1.79, Z, 0.11, 0.15, 0.11);
// Voussoirs
const arcade = group(-2.24, 0, 1.24);
arcade.rotation.y = -1.32;
arcade.scale.set(0.89, 0.83, 0.89);
arcade.position.y = 0.12;
for (let i = 0; i < 3; i++) {
  const z = -1.36 + i * 1.46;
  for (let j = 0; j < 5; j++)
    box(
      j === 4 ? white : stone,
      0,
      0.87 + j * 0.29,
      z,
      j === 4 ? 0.61 : 0.51,
      0.285,
      j === 4 ? 0.5 : 0.36,
      arcade,
    );
  if (i === 2) break;
  for (let j = 0; j < 13; j++) {
    const t = (PI * (j + 0.5)) / 13;
    box(
      j === 6 ? white : stone,
      0,
      2.18 + 0.72 * sin(t),
      z + 0.73 + 0.72 * cos(t),
      0.51,
      0.34,
      0.165,
      arcade,
    ).rotation.x = -t;
  }
  for (let j = 0; j < 4; j++)
    box(white, 0, 3.09, z + 0.185 + j * 0.365, 0.55, 0.18, 0.36, arcade);
}
function urn(x, y, z, s) {
  const c = pick([0xb4724f, 0xd79d71, 0xb48160]);
  oval(c, x, y + s, z, s, s * 1.19, s);
  cyl(c, x, y + 2.17 * s, z, s * 0.56, s * 0.67);
  cyl(c, x, y + 2.51 * s, z, s * 0.71, s * 0.2);
  cyl(wood, x, y + 2.62 * s, z, s * 0.51, s * 0.01);
}
urn(-0.73, 1.12, 0.09, 0.16);
urn(1.79, 1.12, -0.25, 0.22);
urn(-1.7, 0.73, 1.05, 0.15);
urn(2.54, 0.72, 1.22, 0.21);
urn(2.22, 0.72, 1.37, 0.117);
// Olive trees and trailing foliage
const greens = [0x657557, 0x8a986e, 0x7a8d67, 0x9aa476, 0x475e42, 0xa2ae82];
const leaf = new T.OctahedronGeometry();
function tuft(x, y, z, a, n, p, scale = 1) {
  for (let i = 0; i < n; i++) {
    const s = (0.059 + rand() * 0.092) * scale;
    put(
      leaf,
      pick(greens),
      x + r(a),
      y + r(a * 0.63),
      z + r(a),
      s,
      0.024 * scale,
      s * 0.49,
      p,
    ).rotation.set(r(), r(PI), r(0.79));
  }
}
const trees = [];
for (const [x, z, h] of [
  [-3.51, 0.35, 2.03],
  [-3.05, -1, 3.67],
  [-1.58, -2.75, 4.1],
  [2, -2.46, 3.17],
  [3.13, 0.77, 2.3],
  [3.19, -1.33, 2.95],
]) {
  const p = group(x, 0.45, z);
  trees.push(p);
  ao(x, 0.732, z, 2, 2);
  const fork = new V(0.065, h * 0.55, 0);
  rod(wood, new V(), fork, 0.082, p);
  for (let i = 0; i < 10; i++) {
    const a = i * 2.4,
      d = 0.26 + rand() * 0.56;
    const b = new V(cos(a) * d, h + 0.5 - d + r(0.24), sin(a) * d);
    const m = fork.clone().lerp(b, 0.59);
    m.y += r(0.19);
    rod(wood, fork, m, 0.038, p);
    rod(wood, m, b, 0.018, p);
    tuft(b.x, b.y, b.z, 0.39, 82, p);
  }
}
for (let i = 0; i < 135; i++) {
  const t = rand() * tau,
    a = shore(t) - 0.63 - r(0.28),
    x = a * cos(t),
    z = a * sin(t) - 0.15;
  if (z > 1 && x > -1.16 && x < 2) continue;
  ao(x, 0.725, z, 0.94, 0.73);
  tuft(x, 0.82 + r(0.09), z, 0.254, 32, scene, 0.82);
}
for (const [x, y, z] of [
  [-3.41, 2.8, 1.78],
  [-1.21, 2.8, 1.19],
  [-1.46, 3.93, 0.75],
  [2.51, 3.93, 0.75],
  [2.68, 3.96, -1.68],
]) {
  for (let j = 0; j < 5; j++) {
    const len = 6 + rand() * 19;
    for (let i = 0; i < len; i++)
      tuft(
        x + j * 0.079 - 0.15 + 0.045 * sin(i * 0.5),
        y - i * 0.057,
        z,
        0.073,
        6,
        scene,
        0.56,
      );
  }
}
// Underwater meadows
for (let i = 0; i < 135; i++) {
  const x = r(5.65),
    z = r(5.65);
  if (Math.hypot(x, z) < 4.26) continue;
  const s = 0.11 + rand() * 0.31;
  ao(x, -0.837, z, 3 * s, 2 * s);
  if (i % 2)
    for (let j = 0; j < 6; j++)
      stoneAt(x + r(0.34), -0.83, z + r(0.34), s * rand());
  else
    for (let j = 0; j < 19; j++)
      put(
        leaf,
        pick([0x155842, 0x255e39, 0x477942]),
        x + r(0.21),
        -0.72,
        z + r(0.18),
        0.054,
        rand() * 0.42,
        0.018,
      ).rotation.set(r(0.45), r(PI), r(0.52));
}
const fish = group(0, 0, 0);
for (let i = 0; i < 19; i++) {
  const x = r(2.4),
    y = -0.33 + r(0.19),
    z = 4.73 + r(0.69),
    c = i % 3 ? 0x335548 : 0xc78341;
  oval(c, x, y, z, 0.115, 0.042, 0.047, fish);
  put(leaf, c, x - 0.115, y, z, 0.058, 0.066, 0.017, fish);
}
const sea = new T.MeshPhysicalMaterial({
  color: 0xabe4ca,
  transmission: 0.77,
  transparent: true,
  opacity: 0.76,
  roughness: 0.045,
  ior: 1.33,
  thickness: 0.13,
  side: T.FrontSide,
});
const surface = mesh(
  new T.PlaneGeometry(12, 12, 100, 100).rotateX(-PI / 2),
  sea,
  0,
  0,
  0,
);
surface.receiveShadow = true;
const waterPos = surface.geometry.attributes.position;
for (let i = 0; i < 4; i++) {
  const a = (i * PI) / 2;
  mesh(
    new T.PlaneGeometry(12, 0.97),
    new T.MeshBasicMaterial({
      color: 0x5ca991,
      transparent: true,
      opacity: 0.46,
      side: T.FrontSide,
    }),
    6 * sin(a),
    -0.485,
    6 * cos(a),
  ).rotation.y = a;
}
const foam = texture(512, (ctx, n) => {
  ctx.strokeStyle = "#faffef";
  ctx.lineWidth = 1.6;
  for (let j = 0; j < 14; j++)
    for (let i = 0; i < 14; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 6; k++) {
        const t = (k * PI) / 3,
          x = i * 42 + 28 * cos(t),
          y = (j + (i % 2) * 0.5) * 48 + 28 * sin(t);
        ctx.lineTo(
          x + 9 * sin(y * 0.05) + 4 * sin(x * 0.14),
          y + 7 * sin(0.07 * x) + 4 * cos(y * 0.11),
        );
      }
      ctx.stroke();
    }
});
const glints = mesh(
  plane,
  new T.MeshBasicMaterial({
    map: foam,
    transparent: true,
    opacity: 0.125,
    depthWrite: false,
  }),
  0,
  0.032,
  0,
);
glints.rotation.x = -PI / 2;
glints.scale.set(11.94, 11.94, 1);
glints.renderOrder = 2;
for (let i = 0; i < 155; i++) {
  const x = r(5.92),
    z = r(5.92);
  if (Math.hypot(x, z) > 4.3)
    oval(0xfffee0, x, 0.028, z, 0.015 + rand() * 0.07, 0.007, 0.012);
}
const boat = group(3.21, 0, 3.97);
boat.rotation.y = -0.31;
oval(wood, 0, 0.025, 0, 0.34, 0.117, 0.899, boat);
for (let i = -8; i <= 8; i++) {
  const w = 0.31 * (1 - (i / 9) ** 2);
  box(0xb77e4b, 0, 0.127, i * 0.102, w * 2, 0.05, 0.098, boat);
  for (const side of [-1, 1]) {
    box(
      wood,
      side * w,
      0.14 + i * i * 0.001,
      i * 0.102,
      0.042,
      0.235,
      0.134,
      boat,
    ).rotation.y = -side * i * 0.074;
  }
  if (i % 4 === 0) box(0xd0a06d, 0, 0.25, i * 0.102, w * 2, 0.038, 0.106, boat);
}
rod(0x95613b, new V(-0.42, 0.28, -0.45), new V(0.57, 0.28, 0.44), 0.024, boat);
oval(wood, 0.57, 0.28, 0.44, 0.086, 0.024, 0.18, boat).rotation.y = 0.82;
for (let i = 0; i < 130; i++) {
  const t = rand() * tau,
    a = shore(t) + r(0.13),
    x = a * cos(t),
    z = a * sin(t) - 0.15;
  if (z < 2 || x < -0.85 || x > 1.87)
    stoneAt(x, 0.027, z, 0.04 + rand() * 0.129);
}
for (let i = 0; i < 4; i++)
  stoneAt(-3.43 + r(0.19), 0.34, 1.58 + r(0.19), 0.53);
const grain = texture(256, (ctx, n) => {
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const b = 215 + rand() * 40;
      ctx.fillStyle = "rgb(" + b + "," + b + "," + b + ")";
      ctx.fillRect(x, y, 1, 1);
    }
});
const matte = new T.MeshStandardMaterial({ map: grain, roughness: 1 });
for (const [parent, map] of batches)
  for (const [geo, items] of map) {
    const o = new T.InstancedMesh(geo, matte, items.length);
    items.forEach(([obj, c], i) => {
      obj.updateMatrix();
      o.setMatrixAt(i, obj.matrix);
      o.setColorAt(i, new T.Color(c));
    });
    o.castShadow = o.receiveShadow = true;
    parent.add(o);
  }
let animate = true;
let dirty = true;
controls.addEventListener("change", () => (dirty = true));
addEventListener("resize", () => (dirty = true));
function button(title, path, action) {
  const b = document.createElement("button");
  b.title = title;
  b.setAttribute("aria-label", title);
  b.innerHTML = '<svg viewBox="0 0 24 24"><path d="' + path + '"/></svg>';
  b.onclick = () => action(b);
  document.querySelector("nav").append(b);
  return b;
}
button(
  "自動旋轉",
  "M8 8C-3 10 2 18 12 18S27 10 16 8M8 4v7l-4-3zM12 3v18",
  (b) =>
    b.setAttribute(
      "aria-pressed",
      (controls.autoRotate = !controls.autoRotate),
    ),
);
const pause = "M8 5v14M16 5v14";
button("動畫開關", pause, (b) => {
  animate = !animate;
  b.querySelector("path").setAttribute("d", animate ? pause : "M6 4v16l13-8z");
});
button("重設視角", "M3 10a9 9 0 1 1 1 7M3 4v6h6", () => controls.reset());
button("全螢幕", "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6", () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen?.(),
);
let t = 0;
const clock = new T.Clock();
renderer.setAnimationLoop(() => {
  const dt = Math.min(clock.getDelta(), 0.1);
  controls.update(dt);
  if (animate) {
    t += dt;
    boat.position.y = 0.04 * sin(t * 1.5);
    boat.rotation.z = 0.047 * cos(t);
    fish.position.x = 0.59 * sin(t * 0.6);
    trees.forEach((g, i) => (g.rotation.z = 0.014 * sin(t + i)));
    for (let i = 0; i < waterPos.count; i++) {
      const x = waterPos.getX(i),
        z = waterPos.getZ(i);
      waterPos.setY(
        i,
        0.009 * sin(5 * x + 3 * z + t) +
          0.008 * cos(7 * z - 1.2 * t + sin(x * 4)),
      );
    }
    waterPos.needsUpdate = true;
    surface.geometry.computeVertexNormals();
    glints.material.opacity = 0.128 + 0.032 * sin(t);
  }
  if (animate || controls.autoRotate || dirty) {
    dirty = false;
    renderer.render(scene, camera);
  }
});
