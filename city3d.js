
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const container = document.createElement("div");

container.style.cssText = `
  width:100%;
  height:420px;
  position:relative;
  overflow:hidden;
  border-radius:16px;
  margin-bottom:16px;
  border:1px solid #394558;
  background:#080f1c;
`;

const home = document.getElementById("home");
home.prepend(container);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x080f1c);
scene.fog = new THREE.Fog(0x080f1c, 65, 150);

const camera = new THREE.PerspectiveCamera(
  42, container.clientWidth / 420, 0.1, 200
);

camera.position.set(35, 28, 35);
camera.lookAt(0, 5, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(container.clientWidth, 420);
renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 1.5)
);

renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.4;

container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(
  0xc5ddff, 0x252535, 2
));

const sun = new THREE.DirectionalLight(
  0xffddb0, 3
);

sun.position.set(20, 35, 15);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -25;
sun.shadow.camera.right = 25;
sun.shadow.camera.top = 25;
sun.shadow.camera.bottom = -25;

scene.add(sun);

const city = new THREE.Group();
scene.add(city);

function material(color, metalness = 0, roughness = 0.5) {
  return new THREE.MeshStandardMaterial({
    color, metalness, roughness
  });
}

function box(w, h, d, x, y, z, mat, parent = city) {
  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

const groundMat = material(0x293442);
const roadMat = material(0x101620);
const concrete = material(0x647080);
const gold = material(0xc4a05b, 0.65, 0.3);
const glass = material(0x284961, 0.7, 0.22);

box(39, 0.6, 39, 0, -0.35, 0, groundMat);

const roadLine = new THREE.MeshBasicMaterial({
  color: 0xb3a176
});

for (const p of [-12, 0, 12]) {
  box(39, 0.04, 3, 0, 0.02, p, roadMat);
  box(3, 0.04, 39, p, 0.03, 0, roadMat);

  for (let i = -18; i < 19; i += 3) {
    box(1.4, 0.025, 0.09,
      i, 0.06, p, roadLine);

    box(0.09, 0.025, 1.4,
      p, 0.06, i, roadLine);
  }
}

const windowMaterials = [
  new THREE.MeshStandardMaterial({
    color: 0xffd18a,
    emissive: 0xffb34b,
    emissiveIntensity: 1.6
  }),
  new THREE.MeshStandardMaterial({
    color: 0x91dbff,
    emissive: 0x438cbb,
    emissiveIntensity: 0.8
  }),
  material(0x172a40)
];

function windowTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 512;

  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#253e53";
  ctx.fillRect(0, 0, 128, 512);

  for (let y = 8; y < 512; y += 24) {
    for (let x = 6; x < 128; x += 22) {
      const r = Math.random();

      ctx.fillStyle =
        r > 0.55 ? "#ffce84" :
        r > 0.3 ? "#72b5d7" : "#101d2e";

      ctx.fillRect(x, y, 15, 16);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  return texture;
}

const facadeTexture = windowTexture();

const facade = new THREE.MeshStandardMaterial({
  map: facadeTexture,
  emissiveMap: facadeTexture,
  emissive: 0xffffff,
  emissiveIntensity: 0.35,
  metalness: 0.4,
  roughness: 0.35
});

function building(x, z, w, d, h, flagship = false) {
  const group = new THREE.Group();

  group.position.set(x, 0, z);
  city.add(group);

  box(w + 0.8, 0.35, d + 0.8,
    0, 0.18, 0, concrete, group);

  box(w, h, d,
    0, h / 2 + 0.35, 0, facade, group);

  box(w + 0.15, 0.25, d + 0.15,
    0, h + 0.35, 0, gold, group);

  if (flagship) {
    box(w * 0.7, 3, d * 0.7,
      0, h + 1.8, 0, glass, group);

    box(0.15, 3, 0.15,
      0, h + 4.5, 0, gold, group);

    const beacon = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 8, 8),
      new THREE.MeshBasicMaterial({
        color: 0xff4242
      })
    );

    beacon.position.set(0, h + 6, 0);
    group.add(beacon);
    beacons.push(beacon);
  }

  return group;
}

const beacons = [];

building(6, 6, 5, 5, 19, true);
building(-6, 6, 5, 5, 11);
building(6, -6, 5, 5, 14);
building(-6, -6, 5, 5, 8);
building(16, 6, 3, 5, 9);
building(-16, 6, 3, 5, 6);
building(6, 16, 5, 3, 7);
building(-6, 16, 5, 3, 10);

const trunk = material(0x58402b);
const leaves = material(0x247451);

function tree(x, z) {
  box(0.15, 0.7, 0.15,
    x, 0.35, z, trunk);

  const crown = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.55, 1),
    leaves
  );

  crown.position.set(x, 1.05, z);
  crown.castShadow = true;
  city.add(crown);
}

for (let i = -17; i <= 17; i += 4) {
  tree(i, -9.8);
  tree(i, 9.8);
}

const cars = [];

for (let i = 0; i < 8; i++) {
  const car = new THREE.Group();

  const paint = material(
    [0xf1f1f1, 0x395ed4, 0xb73131, 0xbda05b][i % 4],
    0.5, 0.25
  );

  box(0.65, 0.32, 1.3,
    0, 0.22, 0, paint, car);

  box(0.5, 0.25, 0.65,
    0, 0.47, 0, glass, car);

  const headlight = new THREE.MeshBasicMaterial({
    color: 0xffe5b5
  });

  box(0.15, 0.12, 0.04,
    -0.2, 0.23, 0.67, headlight, car);

  box(0.15, 0.12, 0.04,
    0.2, 0.23, 0.67, headlight, car);

  car.position.set(
    i % 2 ? 0.8 : -0.8,
    0.06,
    -18 + i * 4.5
  );

  city.add(car);

  cars.push({
    mesh: car,
    speed: 2 + Math.random() * 2
  });
}

const title = document.createElement("div");

title.innerHTML = `
  <strong style="color:#e5c17c">
    MEGACORP 3D
  </strong><br>
  <small style="color:#a1afc4">
    GLOBAL BUSINESS DISTRICT
  </small>
`;

title.style.cssText = `
  position:absolute;
  top:16px;
  left:16px;
  pointer-events:none;
  letter-spacing:1px;
`;

container.appendChild(title);

const toggle = document.createElement("button");
toggle.textContent = "☀ День / ночь";

toggle.style.cssText = `
  position:absolute;
  right:12px;
  bottom:12px;
  padding:10px;
  border:1px solid #9b865f;
  border-radius:9px;
  background:#101824dd;
  color:#e5c17c;
`;

container.appendChild(toggle);

let night = true;

toggle.onclick = () => {
  night = !night;

  scene.background.setHex(
    night ? 0x080f1c : 0x9cc9e7
  );

  scene.fog.color.copy(scene.background);

  sun.intensity = night ? 1.2 : 3;

  facade.emissiveIntensity =
    night ? 0.8 : 0.08;
};

sun.intensity = 1.2;
facade.emissiveIntensity = 0.8;

let angle = Math.PI / 4;
let dragging = false;
let previousX = 0;
let distance = 46;

renderer.domElement.style.touchAction = "pan-y";

renderer.domElement.addEventListener(
  "pointerdown", event => {
    dragging = true;
    previousX = event.clientX;
    renderer.domElement.setPointerCapture(
      event.pointerId
    );
  }
);

renderer.domElement.addEventListener(
  "pointermove", event => {
    if (!dragging) return;

    angle += (event.clientX - previousX) * 0.008;
    previousX = event.clientX;
  }
);

for (const event of [
  "pointerup", "pointercancel", "lostpointercapture"
]) {
  renderer.domElement.addEventListener(
    event, () => dragging = false
  );
}

renderer.domElement.addEventListener(
  "wheel", event => {
    event.preventDefault();

    distance = Math.max(
      25, Math.min(70, distance + event.deltaY * 0.035)
    );
  }, { passive: false }
);

new ResizeObserver(() => {
  const width = container.clientWidth;
  if (!width) return;

  camera.aspect = width / 420;
  camera.updateProjectionMatrix();
  renderer.setSize(width, 420);
}).observe(container);

let last = performance.now();

function animate(now) {
  requestAnimationFrame(animate);

  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;

  if (document.hidden ||
      !home.classList.contains("active")) return;

  for (const car of cars) {
    car.mesh.position.z += dt * car.speed;

    if (car.mesh.position.z > 19) {
      car.mesh.position.z = -19;
    }
  }

  beacons.forEach(beacon => {
    beacon.visible = Math.sin(now / 400) > 0;
  });

  if (!dragging) angle += dt * 0.035;

  const focusZ = showDistrict ? 30 : 0;

camera.position.set(
  Math.cos(angle) * distance,
  distance * 0.68,
  focusZ + Math.sin(angle) * distance
);

camera.lookAt(0, 5, focusZ);

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);

const ownedDistrict = new THREE.Group();
city.add(ownedDistrict);

const ownedBuildings = [];
const constructionAnimations = [];

const assetTypes = {
  "Малый офис": 1,
  "Торговый центр": 2,
  "Завод электроники": 3,
  "Логистический центр": 4,
  "Исследовательский центр": 5,
  "Нефтеперерабатывающий завод": 6,
  "Международный аэропорт": 7,
  "Корпоративный небоскрёб": 8
};

const steel = material(0x71859a, 0.7, 0.3);
const white = material(0xd8e0e8);
const dark = material(0x172536);
const green = material(0x286b48);
const red = material(0x963a32);

function cylinder(r, h, x, y, z, mat, parent) {
  const mesh = new THREE.Mesh(
    new THREE.CylinderGeometry(r, r, h, 24),
    mat
  );

  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);

  return mesh;
}

function createEnterprise(asset, index, animateBuild) {
  const group = new THREE.Group();

  const column = index % 5;
  const row = Math.floor(index / 5);

  group.position.set(
    (column - 2) * 10,
    0,
    25 + row * 10
  );

  ownedDistrict.add(group);

  const type = assetTypes[asset.name] || 1;

  box(9, 0.4, 9, 0, 0.2, 0, concrete, group);

  box(8.5, 0.1, 8.5, 0, 0.45, 0, dark, group);

  switch (type) {

    // Малый офис
    case 1:
      box(4.5, 5, 4.5,
        0, 3, 0, facade, group);

      box(4.8, 0.3, 4.8,
        0, 5.65, 0, gold, group);

      box(2, 1, 0.4,
        0, 1, 2.5, glass, group);

      break;

    // Торговый центр
    case 2:
      box(7.5, 3, 6,
        0, 2, 0, white, group);

      box(7, 2, 0.3,
        0, 2, 3.1, glass, group);

      box(7.8, 0.25, 6.3,
        0, 3.65, 0, gold, group);

      box(3, 0.5, 2,
        0, 3.8, 0, glass, group);

      break;

    // Завод электроники
    case 3:
      box(7, 3.5, 6,
        0, 2.2, 0, steel, group);

      for (let j = -2; j <= 2; j++) {
        box(0.7, 1.3, 0.15,
          j * 1.3, 2.5, 3.1,
          glass, group);
      }

      cylinder(0.45, 5,
        -2.5, 3, -2,
        steel, group);

      cylinder(0.45, 6,
        2.5, 3.5, -2,
        steel, group);

      break;

    // Логистический центр
    case 4:
      box(7.4, 3, 6,
        0, 2, 0, steel, group);

      for (let j = -1; j <= 1; j++) {
        box(1.5, 2, 0.2,
          j * 2.1, 1.5, 3.1,
          dark, group);
      }

      box(1.1, 0.9, 2.2,
        -2, 0.95, 3.8,
        red, group);

      box(1.1, 0.9, 2.2,
        2, 0.95, 3.8,
        white, group);

      break;

    // Исследовательский центр
    case 5:
      box(6, 3.5, 6,
        0, 2.2, 0, glass, group);

      cylinder(2, 1,
        0, 4.5, 0,
        steel, group);

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(
          1.9, 24, 16,
          0, Math.PI * 2,
          0, Math.PI / 2
        ),
        glass
      );

      dome.position.set(0, 5, 0);
      group.add(dome);

      break;

    // Нефтеперерабатывающий завод
    case 6:
      for (const x of [-2, 2]) {
        for (const z of [-2, 2]) {
          cylinder(
            1.35, 3,
            x, 2, z,
            steel, group
          );
        }
      }

      cylinder(0.35, 7,
        0, 4, 0,
        red, group);

      box(7, 0.3, 0.3,
        0, 3.7, 0,
        steel, group);

      break;

    // Международный аэропорт
    case 7:
      box(7.5, 0.15, 3,
        0, 0.55, -2,
        roadMat, group);

      for (let j = -3; j <= 3; j++) {
        box(0.45, 0.03, 0.1,
          j, 0.65, -2,
          white, group);
      }

      box(6.5, 2, 2.5,
        0, 1.5, 2.5,
        glass, group);

      cylinder(0.5, 5,
        3.3, 3, 1.8,
        steel, group);

      cylinder(0.85, 0.8,
        3.3, 5.8, 1.8,
        glass, group);

      const plane = new THREE.Group();

      box(2.8, 0.22, 0.4,
        0, 0.2, 0,
        white, plane);

      box(0.5, 0.12, 2.4,
        0, 0.2, 0,
        white, plane);

      box(0.4, 0.5, 0.1,
        -1, 0.45, 0,
        gold, plane);

      plane.position.set(0, 0.7, -2);
      group.add(plane);

      break;

    // Корпоративный небоскрёб
    case 8:
      box(6, 14, 6,
        0, 7.5, 0,
        facade, group);

      box(4.5, 5, 4.5,
        0, 17, 0,
        facade, group);

      box(3, 3, 3,
        0, 21, 0,
        glass, group);

      box(3.3, 0.3, 3.3,
        0, 22.65, 0,
        gold, group);

      cylinder(0.08, 3,
        0, 24.2, 0,
        gold, group);

      break;
  }

  group.userData.assetId = asset.id;
  ownedBuildings.push(group);

  if (animateBuild) {
    group.scale.y = 0.01;

    constructionAnimations.push({
      group,
      start: performance.now()
    });
  }

  return group;
}

function updateOwnedDistrict(assets) {
  const limited = assets.slice(0, 30);

  const existingIds = new Set(
    ownedBuildings.map(
      b => b.userData.assetId
    )
  );

  limited.forEach((asset, index) => {
    if (!existingIds.has(asset.id)) {
      createEnterprise(asset, index, true);
    }
  });
}

window.addEventListener(
  "megacorp:assets",
  event => updateOwnedDistrict(event.detail)
);

if (Array.isArray(window.megacorpAssets)) {
  updateOwnedDistrict(window.megacorpAssets);
}

const districtButton = document.createElement("button");

districtButton.textContent = "Мои предприятия";

districtButton.style.cssText = `
  position:absolute;
  left:12px;
  bottom:12px;
  padding:10px;
  background:#101824dd;
  border:1px solid #9b865f;
  border-radius:9px;
  color:#e5c17c;
  font-weight:bold;
`;

container.appendChild(districtButton);

let showDistrict = false;

districtButton.onclick = () => {
  showDistrict = !showDistrict;

  districtButton.textContent =
    showDistrict ? "Бизнес-квартал" : "Мои предприятия";
};

function animateConstruction(now) {
  requestAnimationFrame(animateConstruction);

  for (
    let i = constructionAnimations.length - 1;
    i >= 0;
    i--
  ) {
    const item = constructionAnimations[i];

    const progress = Math.min(
      (now - item.start) / 1600, 1
    );

    const eased = 1 - Math.pow(1 - progress, 3);

    item.group.scale.y = Math.max(0.01, eased);

    if (progress >= 1) {
      constructionAnimations.splice(i, 1);
    }
  }
}

requestAnimationFrame(animateConstruction);

// ========================================
// MEGACORP 3.1 — PREMIUM GRAPHICS
// ========================================

const premium = new THREE.Group();
city.add(premium);

const premiumGlow = [];
const premiumWater = [];
const premiumParticles = [];

const asphaltMat = material(0x303743);
const marbleMat = material(0xc8cbd0, 0.2, 0.25);
const chromeMat = material(0xb6c5d4, 0.85, 0.2);

function glowMaterial(color) {
  return new THREE.MeshStandardMaterial({
    color: color,
    emissive: color,
    emissiveIntensity: 2
  });
}

const warmGlow = glowMaterial(0xffc46b);
const blueGlow = glowMaterial(0x39baff);
const whiteGlow = glowMaterial(0xe8f4ff);

premiumGlow.push(warmGlow, blueGlow, whiteGlow);

// Уличные фонари

function streetLamp(x, z) {

  const lamp = new THREE.Group();
  lamp.position.set(x, 0, z);
  premium.add(lamp);

  box(0.12, 2.8, 0.12,
    0, 1.4, 0, chromeMat, lamp);

  box(0.8, 0.12, 0.12,
    0.35, 2.8, 0, chromeMat, lamp);

  box(0.4, 0.09, 0.3,
    0.65, 2.72, 0, warmGlow, lamp);

  box(0.4, 0.15, 0.4,
    0, 0.08, 0, concrete, lamp);
}

for (let i = -17; i <= 17; i += 6) {
  streetLamp(i, -1.9);
  streetLamp(i, 1.9);
  streetLamp(-1.9, i);
  streetLamp(1.9, i);
}

// Корпоративные вывески

function makeSign(text, x, y, z, width) {

  const canvas = document.createElement("canvas");

  canvas.width = 1024;
  canvas.height = 256;

  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#101824";
  ctx.fillRect(0, 0, 1024, 256);

  ctx.strokeStyle = "#dfbd79";
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 1000, 232);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 100px Arial";
  ctx.fillStyle = "#f4d797";

  ctx.shadowColor = "#ffc56b";
  ctx.shadowBlur = 20;

  ctx.fillText(text, 512, 128, 950);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;

  const signMaterial = new THREE.MeshStandardMaterial({
    map: texture,
    emissiveMap: texture,
    emissive: 0xffffff,
    emissiveIntensity: 1.2,
    side: THREE.DoubleSide
  });

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(width, width / 4),
    signMaterial
  );

  sign.position.set(x, y, z);

  premium.add(sign);
  premiumGlow.push(signMaterial);
}

makeSign("MEGACORP", 6, 16, 8.53, 4.8);
makeSign("GLOBAL HQ", 6, 13, 8.54, 3.8);
makeSign("FINANCE", -6, 8, 8.53, 4);
makeSign("TECHNOLOGY", 6, 11, -3.47, 4);

// Парковка

const parking = new THREE.Group();

parking.position.set(-16, 0, -6);
premium.add(parking);

box(5, 0.12, 8,
  0, 0.08, 0, asphaltMat, parking);

for (let i = 0; i < 5; i++) {

  const z = -3 + i * 1.5;

  box(1.8, 0.02, 0.06,
    0, 0.17, z, marbleMat, parking);

  if (i !== 2) {

    const paint = material(
      [0xffffff, 0x2853b0, 0xa82727, 0x161616][i % 4],
      0.6, 0.3
    );

    box(1.45, 0.35, 0.7,
      0, 0.35, z + 0.55, paint, parking);

    box(0.65, 0.23, 0.6,
      0, 0.64, z + 0.55, glass, parking);
  }
}

// Фонтан

const fountain = new THREE.Group();
fountain.position.set(16, 0, -6);
premium.add(fountain);

cylinder(
  2.5, 0.5,
  0, 0.25, 0,
  marbleMat, fountain
);

const waterMat = new THREE.MeshStandardMaterial({
  color: 0x168cc4,
  metalness: 0.45,
  roughness: 0.15,
  transparent: true,
  opacity: 0.8,
  emissive: 0x0877bd,
  emissiveIntensity: 0.4
});

cylinder(
  2.2, 0.08,
  0, 0.54, 0,
  waterMat, fountain
);

cylinder(
  0.65, 0.9,
  0, 0.95, 0,
  marbleMat, fountain
);

for (let i = 0; i < 3; i++) {

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(
      0.7 + i * 0.4,
      0.035, 8, 48
    ),
    blueGlow
  );

  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.62;

  fountain.add(ring);
  premiumWater.push(ring);
}

// Анимированные капли воды

const dropGeometry =
  new THREE.SphereGeometry(0.065, 6, 6);

const dropMat = new THREE.MeshBasicMaterial({
  color: 0x80dfff
});

for (let i = 0; i < 65; i++) {

  const drop = new THREE.Mesh(
    dropGeometry, dropMat
  );

  fountain.add(drop);

  premiumParticles.push({
    mesh: drop,
    phase: Math.random(),
    angle: Math.random() * Math.PI * 2,
    radius: 0.5 + Math.random() * 1.3
  });
}

// Декоративные клумбы

for (const x of [-16, 16]) {

  box(3, 0.35, 3,
    x, 0.18, 16, marbleMat, premium);

  box(2.7, 0.15, 2.7,
    x, 0.43, 16, green, premium);

  for (let i = 0; i < 5; i++) {

    const flower = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.25, 0),
      material(i % 2 ? 0xe9b651 : 0xb63a55)
    );

    flower.position.set(
      x + Math.cos(i * 1.25) * 0.8,
      0.75,
      16 + Math.sin(i * 1.25) * 0.8
    );

    premium.add(flower);
  }
}

// Неоновое оформление небоскрёба

for (const dx of [-2.53, 2.53]) {
  for (const dz of [-2.53, 2.53]) {

    box(
      0.055, 19, 0.055,
      6 + dx, 9.85, 6 + dz,
      warmGlow, premium
    );
  }
}

// Площадь перед штаб-квартирой

box(8, 0.1, 2,
  6, 0.08, 9.8, marbleMat, premium);

for (let i = -3; i <= 3; i++) {

  box(0.07, 0.04, 1.8,
    6 + i, 0.15, 9.8,
    gold, premium);
}

// Исправление расположения предприятий.
// Предотвращает наложение зданий при покупке.

function layoutEnterprises() {

  ownedBuildings.forEach((building, index) => {

    building.position.set(
      (index % 5 - 2) * 10,
      0,
      25 + Math.floor(index / 5) * 10
    );
  });
}

window.addEventListener(
  "megacorp:assets",
  layoutEnterprises
);

layoutEnterprises();

// Анимация премиальных эффектов

function animatePremium(now) {

  requestAnimationFrame(animatePremium);

  if (
    document.hidden ||
    !home.classList.contains("active")
  ) return;

  const time = now / 1000;

  premiumGlow.forEach(mat => {

    mat.emissiveIntensity = night ? 2.2 : 0.2;

  });

  premiumWater.forEach((ring, i) => {

    const scale =
      1 + Math.sin(time * 2 + i) * 0.12;

    ring.scale.setScalar(scale);

  });

  premiumParticles.forEach(particle => {

    const t =
      (time * 0.75 + particle.phase) % 1;

    const radius = t * particle.radius;

    particle.mesh.position.set(

      Math.cos(particle.angle) * radius,

      1.4 + 4 * t * (1 - t) * 2,

      Math.sin(particle.angle) * radius

    );
  });

  waterMat.emissiveIntensity =
    night ? 0.6 : 0.1;
}

requestAnimationFrame(animatePremium);

// Улучшение качества отображения

renderer.outputColorSpace =
  THREE.SRGBColorSpace;

renderer.setPixelRatio(
  Math.min(window.devicePixelRatio, 1.5)
);

console.log("MEGACORP 3.1 GRAPHICS LOADED");
