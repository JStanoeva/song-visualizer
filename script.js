// --- Configuration ---
const NEBULA_CLOUD_COUNT = 600;
const STAR_COUNT = 2500;
const FOG_COLOR = 0x050215;

// LOOP CONFIGURATION
const Z_RANGE = 5000;
const Z_START = 1000;
const Z_END = -4000;

// MOVEMENT CONFIGURATION
let AUTO_SPEED = 50; // Base cruising speed
const SPEED_MULTIPLIER = 500; // How much audio adds to speed

const COLORS = [
  0x5e2a84, // Deep Purple
  0x360082, // Indigo
  0x0b1063, // Midnight Blue
  0x0066ff, // Bright Blue Highlight
  0xff007f, // Magenta/Pink Highlight
  0xff00cc, // Hot Pink
  0x9900ff, // Vivid Violet
  0x00ffff, // Cyan
];

// --- Audio Variables ---
let audioContext, analyser, dataArray, audioSource;
let isAudioPlaying = false;
let bass = 0;
let mid = 0;
let treble = 0;
let overallVolume = 0;

// --- UI Logic ---
const dropZone = document.getElementById("drop-zone");
const fileInput = document.getElementById("file-input");
const igniteBtn = document.getElementById("btn-ignite");
const overlay = document.getElementById("landing-overlay");
const statusText = document.getElementById("status-text");
let uploadedFile = null;

// File Input Handling
dropZone.addEventListener("click", () => fileInput.click());

dropZone.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", () =>
  dropZone.classList.remove("dragover"),
);

dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});

fileInput.addEventListener("change", (e) => {
  if (e.target.files.length) handleFile(e.target.files[0]);
});

function handleFile(file) {
  if (file.type.startsWith("audio/")) {
    uploadedFile = file;
    statusText.innerText = `READY: ${file.name}`;
    statusText.style.color = "#00ffcc";
    igniteBtn.classList.add("visible");
  } else {
    statusText.innerText = "Only cosmic audio frequencies (.mp3/wav) accepted.";
    statusText.style.color = "#ff007f";
  }
}

igniteBtn.addEventListener("click", async () => {
  if (!uploadedFile) return;

  igniteBtn.innerText = "LAUNCHING...";

  audioContext = new (window.AudioContext || window.webkitAudioContext)();

  const reader = new FileReader();
  reader.onload = async (e) => {
    const arrayBuffer = e.target.result;
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    startExperience(audioBuffer);
  };
  reader.readAsArrayBuffer(uploadedFile);
});

function startExperience(buffer) {
  // Setup Audio Graph
  audioSource = audioContext.createBufferSource();
  audioSource.buffer = buffer;
  audioSource.loop = true;

  analyser = audioContext.createAnalyser();
  analyser.fftSize = 512;

  audioSource.connect(analyser);
  analyser.connect(audioContext.destination);

  dataArray = new Uint8Array(analyser.frequencyBinCount);

  // Start Audio
  audioSource.start(0);
  isAudioPlaying = true;

  // Fade out overlay
  overlay.style.opacity = 0;
  setTimeout(() => {
    overlay.style.display = "none";
    document.getElementById("main-ui").style.opacity = 1;
    document.body.style.overflow = "auto"; // Re-enable scrolling
  }, 1200);
}

// --- Scene Setup ---
const container = document.getElementById("canvas-container");
const scene = new THREE.Scene();

scene.fog = new THREE.FogExp2(FOG_COLOR, 0.002);
scene.background = new THREE.Color(FOG_COLOR);

const camera = new THREE.PerspectiveCamera(
  75,
  window.innerWidth / window.innerHeight,
  1,
  3000,
);
camera.position.z = Z_START;
camera.rotation.set(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  alpha: false,
  antialias: true,
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
container.appendChild(renderer.domElement);

// --- Lighting ---
const ambient = new THREE.AmbientLight(0x555555);
scene.add(ambient);

const directionalLight = new THREE.DirectionalLight(0xff8c19, 1);
directionalLight.position.set(0, 0, 1);
scene.add(directionalLight);

const blueLight = new THREE.PointLight(0x3677ac, 50, 450, 1.7);
blueLight.position.set(200, 300, 100);
scene.add(blueLight);

const redLight = new THREE.PointLight(0xd8547e, 50, 450, 1.7);
redLight.position.set(100, 300, 100);
scene.add(redLight);

const purpleLight = new THREE.PointLight(0x8c00ff, 50, 450, 1.7);
purpleLight.position.set(300, 300, 200);
scene.add(purpleLight);

// --- Textures ---
function createSmokeTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.3, "rgba(220,220,255,0.4)");
  gradient.addColorStop(0.6, "rgba(100,100,200,0.1)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(canvas);
}

// --- NEW CIRCULAR STAR TEXTURE ---
function createStarTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 32;
  canvas.height = 32;
  const ctx = canvas.getContext("2d");
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.2, "rgba(255,255,255,0.8)");
  gradient.addColorStop(0.5, "rgba(255,255,255,0.1)");
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 32, 32);
  return new THREE.CanvasTexture(canvas);
}

const smokeTexture = createSmokeTexture();
const smokeMaterial = new THREE.MeshLambertMaterial({
  color: 0xffffff,
  map: smokeTexture,
  transparent: true,
  opacity: 0.5,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});

const smokeParticles = [];
const smokeOrigins = [];

// --- Generate Nebula Clouds ---
for (let i = 0; i < NEBULA_CLOUD_COUNT; i++) {
  const particleGeometry = new THREE.PlaneGeometry(300, 300);
  const material = smokeMaterial.clone();
  const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
  material.color.setHex(randomColor);

  const particle = new THREE.Mesh(particleGeometry, material);
  const initialZ = Math.random() * Z_RANGE + Z_END;

  particle.position.set(
    Math.random() * 800 - 400,
    Math.random() * 500 - 250,
    initialZ,
  );

  particle.rotation.z = Math.random() * 360;

  scene.add(particle);
  smokeParticles.push(particle);
  smokeOrigins.push(initialZ);
}

// --- Generate Stars (Circular) ---
const starGeo = new THREE.BufferGeometry();
const starPos = [];
const starOrigins = [];

for (let i = 0; i < STAR_COUNT; i++) {
  const x = Math.random() * 1200 - 600;
  const y = Math.random() * 1200 - 600;
  const z = Math.random() * Z_RANGE + Z_END;
  starPos.push(x, y, z);
  starOrigins.push(z);
}
starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));

const starTexture = createStarTexture();
const starMaterial = new THREE.PointsMaterial({
  color: 0xffffff,
  size: 4.0, // Bigger size for soft circles
  map: starTexture,
  transparent: true,
  opacity: 0.8,
  depthWrite: false,
  blending: THREE.AdditiveBlending,
});
const stars = new THREE.Points(starGeo, starMaterial);
scene.add(stars);

// --- Scroll Logic ---
let scrollY = 0;
let maxScroll = 1;
let scrollSpeedRatio = 0;

function updateScrollParams() {
  const scrollHeight =
    document.documentElement.scrollHeight || document.body.scrollHeight;
  const innerHeight = window.innerHeight;
  maxScroll = scrollHeight - innerHeight;
  if (maxScroll <= 0) maxScroll = 1;
  scrollSpeedRatio = Z_RANGE / maxScroll;
}
updateScrollParams();

window.addEventListener("scroll", () => {
  scrollY = window.scrollY;
  if (scrollY >= maxScroll - 5) {
    window.scrollTo(0, 0);
    scrollY = 0;
  }
});

// --- Resize Handler ---
window.addEventListener(
  "resize",
  () => {
    onWindowResize();
    updateScrollParams();
  },
  false,
);

function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// --- Animation Loop ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);

  const delta = clock.getDelta();

  // --- AUDIO ANALYSIS ---
  if (isAudioPlaying && analyser) {
    analyser.getByteFrequencyData(dataArray);

    // Calculate averages (Simple grouping)
    // dataArray has 256 bins.
    // Bass: bins 0-10
    // Mid: bins 11-100
    // Treble: bins 100-200

    let bassSum = 0;
    for (let i = 0; i < 10; i++) bassSum += dataArray[i];
    bass = bassSum / 10 / 255; // Normalize 0-1

    let midSum = 0;
    for (let i = 10; i < 100; i++) midSum += dataArray[i];
    mid = midSum / 90 / 255;

    let trebleSum = 0;
    for (let i = 100; i < 200; i++) trebleSum += dataArray[i];
    treble = trebleSum / 100 / 255;

    overallVolume = (bass + mid + treble) / 3;
  }

  // 1. UPDATE SPEEDS based on Audio
  let currentAutoSpeed = AUTO_SPEED;
  if (isAudioPlaying) {
    currentAutoSpeed = AUTO_SPEED + overallVolume * SPEED_MULTIPLIER;
  }

  // 2. INFINITE LOOP MOVEMENT
  if (!this.accumulatedAutoDist) this.accumulatedAutoDist = 0;
  this.accumulatedAutoDist += currentAutoSpeed * delta;

  let scrollShift = 0;
  if (Number.isFinite(scrollSpeedRatio) && !isNaN(scrollY)) {
    scrollShift = scrollY * scrollSpeedRatio;
  }

  const currentShift = this.accumulatedAutoDist + scrollShift;

  // 3. UPDATE CLOUDS
  smokeParticles.forEach((p, index) => {
    // Rotation
    p.rotation.z -= 0.05 * delta;

    if (isAudioPlaying) {
      const targetScale = 1 + bass * 0.6; // Reduced pulse scale (was 0.8)
      p.scale.setScalar(targetScale);
      p.material.opacity = 0.3 + mid * 0.3;
    }

    // Movement
    const originalZ = smokeOrigins[index];
    let newZ = originalZ + currentShift;
    if (newZ > Z_START) newZ = ((newZ - Z_END) % Z_RANGE) + Z_END;
    p.position.z = newZ;
  });

  // 4. UPDATE STARS
  const positions = stars.geometry.attributes.position.array;
  for (let i = 0; i < STAR_COUNT; i++) {
    const i3 = i * 3;
    const originalZ = starOrigins[i];
    let newZ = originalZ + currentShift;
    if (newZ > Z_START) newZ = ((newZ - Z_END) % Z_RANGE) + Z_END;
    positions[i3 + 2] = newZ;
  }
  stars.geometry.attributes.position.needsUpdate = true;

  // Audio Sparkle (Size)
  if (isAudioPlaying) {
    // Treble affects star size
    starMaterial.size = 4.0 + treble * 6.0;
    starMaterial.opacity = 0.5 + treble * 0.5;
  }

  // 5. Subtle ambient rotation
  stars.rotation.z += 0.0005;

  renderer.render(scene, camera);
}

animate();

window.onload = function () {
  updateScrollParams();
};
