
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const container = document.createElement("div");

container.style.cssText = `
  width:100%;
  height:340px;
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
  42, container.clientWidth / 340, 0.1, 200
);

camera.position.set(35, 28, 35);
camera.lookAt(0, 5, 0);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: "high-performance"
});

renderer.setSize(container.clientWidth, 340);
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

  camera.aspect = width / 340;
  camera.updateProjectionMatrix();
  renderer.setSize(width, 340);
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

  camera.position.set(
    Math.cos(angle) * distance,
    distance * 0.68,
    Math.sin(angle) * distance
  );

  camera.lookAt(0, 5, 0);

  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
