import * as THREE from 'three';
import { Car } from './car.js';
import { City } from './city.js';
import { Effects } from './effects.js';

// Basic Setup
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x020202); // Darker
scene.fog = new THREE.FogExp2(0x020202, 0.02);

const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
const renderer = new THREE.WebGLRenderer({ antialias: false }); // Post-proc often needs antialias off or special handling
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(window.devicePixelRatio);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ReinhardToneMapping;
document.body.appendChild(renderer.domElement);

// Environment
// const gridHelper = new THREE.GridHelper(200, 200, 0x222222, 0x111111);
// scene.add(gridHelper); // Remove grid, use city floor

const city = new City(scene);

const ambientLight = new THREE.AmbientLight(0x111111); // Very dark ambient
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 0.5);
dirLight.position.set(10, 20, 10);
dirLight.castShadow = true;
scene.add(dirLight);

// Setup Car
const car = new Car(scene);

// Post Processing
const effects = new Effects(renderer, scene, camera);

// Input Handling
const keyMap = {
    'w': 'up', 'arrowup': 'up',
    's': 'down', 'arrowdown': 'down',
    'a': 'left', 'arrowleft': 'left',
    'd': 'right', 'arrowright': 'right'
};

window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (keyMap[key]) car.input[keyMap[key]] = true;
});

window.addEventListener('keyup', (e) => {
    const key = e.key.toLowerCase();
    if (keyMap[key]) car.input[keyMap[key]] = false;
});

// Resize Handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    effects.resize(window.innerWidth, window.innerHeight);
});

// Camera Follow Params
const cameraOffset = new THREE.Vector3(0, 3, -6); // Behind the car
const cameraLookAtOffset = new THREE.Vector3(0, 1, 5); // Look slightly ahead
const smoothFactor = 0.1;

function updateCamera() {
    // Ideal position based on car's current rotation
    const idealOffset = cameraOffset.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), car.mesh.rotation.y + Math.PI); // +PI because car forward is +Z in my logic? Let's check. 
    // Actually typically +Z is out of screen. moving forward usually -Z.
    // In car.js: velocity.set(0, 0, this.speed). positive speed moves in +Z.
    // So "Forward" is +Z. Camera should be at -Z (behind).

    // Let's adjust offset to be relative to car.
    // Car moves in Z direction locally. 
    // If I want camera BEHIND, it should be at -Z relative to car if forward is +Z.
    // Wait, in ThreeJS default, usually -Z is forward. 
    // Let's check car.js: `velocity.set(0, 0, this.speed)`. 
    // If speed is +, pos.z increases. So +Z is forward.
    // So "Behind" is -Z (e.g., car is at 10, camera at 5).

    const relativeOffset = new THREE.Vector3(0, 4, -7);

    // We need to rotate this offset by the car's rotation
    relativeOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), car.mesh.rotation.y);

    const targetPos = car.mesh.position.clone().add(relativeOffset);

    camera.position.lerp(targetPos, smoothFactor);
    camera.lookAt(car.mesh.position.clone().add(new THREE.Vector3(0, 1, 4).applyAxisAngle(new THREE.Vector3(0, 1, 0), car.mesh.rotation.y)));
}

// UI Updates
const speedEl = document.getElementById('speedometer');
const startScreen = document.getElementById('start-screen');
const uiLayer = document.getElementById('ui-layer');

let gameState = 'MENU'; // MENU, PLAYING

window.addEventListener('keydown', (e) => {
    if (gameState === 'MENU' && e.code === 'Space') {
        gameState = 'PLAYING';
        startScreen.style.display = 'none';
        uiLayer.style.display = 'block';
    }
});

// Animation Loop
function animate() {
    requestAnimationFrame(animate);

    if (gameState === 'PLAYING') {
        car.update();
        updateCamera();

        // Update UI
        const kmh = Math.abs(Math.round(car.speed * 200));
        speedEl.innerText = `${kmh} KM/H`;
    } else {
        // Idle camera rotation in menu
        const time = Date.now() * 0.0005;
        camera.position.x = Math.sin(time) * 15;
        camera.position.z = Math.cos(time) * 15;
        camera.position.y = 10;
        camera.lookAt(0, 0, 0);
    }

    // renderer.render(scene, camera);
    effects.render();
}

animate();

console.log('Neon Underground Ready');
