import * as THREE from 'three';
import { gsap } from 'gsap';
import { collections, getRoomItems, rooms } from './data.js';

const $ = (selector) => document.querySelector(selector);
const canvasHost = $('#world');
const loadingScreen = $('#world-loading');
const welcomeScreen = $('#welcome');
const roomButtons = [...document.querySelectorAll('.room-link')];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motionScale = reducedMotion ? 0.12 : 1;

let renderer;
let camera;
let scene;
let clock;
let raycaster;
let pointer;
let audioContext;
let soundEnabled = false;
let currentRoom = 'lobby';
let currentLookTarget = new THREE.Vector3(0, 1.8, -8);
const cameraAim = { x: 0, y: 1.8, z: -8 };
let pointerDown = null;
let pointerMoved = false;
let toastTimeout;

const clickableObjects = [];
const movingLights = [];
const photoTextures = new Map();
const movement = { forward: 0, right: 0 };
const heldKeys = new Set();
const material = (color, options = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.24, ...options });

function createLabelTexture(title, subtitle, accent = '#e5b968') {
	const canvas = document.createElement('canvas');
	canvas.width = 768;
	canvas.height = 256;
	const context = canvas.getContext('2d');
	const gradient = context.createLinearGradient(0, 0, 768, 256);
	gradient.addColorStop(0, '#0b1c15');
	gradient.addColorStop(1, '#17382a');
	context.fillStyle = gradient;
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.strokeStyle = `${accent}88`;
	context.lineWidth = 3;
	context.strokeRect(16, 16, 736, 224);
	context.fillStyle = accent;
	context.fillRect(28, 29, 42, 4);
	context.fillStyle = '#f5efdf';
	context.font = '700 35px sans-serif';
	context.fillText(title.slice(0, 34), 31, 120);
	context.fillStyle = '#b7c8ba';
	context.font = '500 20px sans-serif';
	context.fillText(subtitle.slice(0, 54), 31, 169);
	context.fillStyle = accent;
	context.font = '700 15px sans-serif';
	context.fillText('MUSÉE DU FOOTBALL MAROCAIN', 31, 213);
	return new THREE.CanvasTexture(canvas);
}

function createZelligeTexture() {
	const canvas = document.createElement('canvas');
	canvas.width = 256;
	canvas.height = 256;
	const context = canvas.getContext('2d');
	context.fillStyle = '#172d23';
	context.fillRect(0, 0, 256, 256);
	for (let row = -1; row < 9; row += 1) {
		for (let column = -1; column < 9; column += 1) {
			const x = column * 36 + (row % 2) * 18;
			const y = row * 36;
			const colors = ['#d4ad61', '#843b32', '#1d6946', '#d2c49b', '#254a3b'];
			const color = colors[(column + row + 20) % colors.length];
			context.save();
			context.translate(x, y);
			context.rotate(Math.PI / 4);
			context.fillStyle = color;
			context.globalAlpha = 0.36;
			context.fillRect(-10, -10, 20, 20);
			context.strokeStyle = '#f3e5be';
			context.globalAlpha = 0.23;
			context.lineWidth = 1;
			context.strokeRect(-15, -15, 30, 30);
			context.restore();
		}
	}
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	texture.wrapS = THREE.RepeatWrapping;
	texture.wrapT = THREE.RepeatWrapping;
	texture.repeat.set(3, 3);
	texture.anisotropy = 8;
	return texture;
}

function createPhotoPlaceholder(item) {
	const canvas = document.createElement('canvas');
	canvas.width = 512;
	canvas.height = 640;
	const context = canvas.getContext('2d');
	const gradient = context.createLinearGradient(0, 0, 512, 640);
	gradient.addColorStop(0, '#244c37');
	gradient.addColorStop(1, '#07130f');
	context.fillStyle = gradient;
	context.fillRect(0, 0, canvas.width, canvas.height);
	context.fillStyle = '#e5b968';
	context.font = '700 42px sans-serif';
	context.fillText('✳', 40, 88);
	context.fillStyle = '#f5efdf';
	context.font = '700 33px sans-serif';
	context.fillText(item.name.slice(0, 22), 40, 530);
	context.fillStyle = '#bac8bb';
	context.font = '500 21px sans-serif';
	context.fillText((item.kicker || 'ARCHIVES DU FOOTBALL').slice(0, 34), 40, 574);
	const texture = new THREE.CanvasTexture(canvas);
	texture.colorSpace = THREE.SRGBColorSpace;
	return texture;
}

function photoTexture(item) {
	if (!item.image) return createPhotoPlaceholder(item);
	if (photoTextures.has(item.image)) return photoTextures.get(item.image);
	const texture = createPhotoPlaceholder(item);
	photoTextures.set(item.image, texture);
	const loader = new THREE.TextureLoader();
	loader.setCrossOrigin('anonymous');
	loader.load(
		item.image,
		(loadedTexture) => {
			loadedTexture.colorSpace = THREE.SRGBColorSpace;
			loadedTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
			photoTextures.set(item.image, loadedTexture);
			const aspect = loadedTexture.image.width / loadedTexture.image.height;
			scene.traverse((object) => {
				if (object.userData.photoUrl === item.image && object.material) {
					object.material.map = loadedTexture;
					object.material.needsUpdate = true;
					const bounds = object.userData.imageBounds;
					if (bounds && aspect > 0) {
						const height = Math.min(bounds[1], bounds[0] / aspect);
						object.geometry.dispose();
						object.geometry = new THREE.PlaneGeometry(height * aspect, height);
					}
				}
			});
		},
		undefined,
		() => console.warn(`Visuel indisponible : ${item.image}`)
	);
	return texture;
}

function addBox(parent, width, height, depth, color, position, options = {}) {
	const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material(color, options));
	mesh.position.set(...position);
	mesh.castShadow = true;
	mesh.receiveShadow = true;
	parent.add(mesh);
	return mesh;
}

function addFloor(parent, width, depth, position = [0, 0, 0]) {
	const floor = new THREE.Mesh(
		new THREE.PlaneGeometry(width, depth),
		new THREE.MeshStandardMaterial({ map: createZelligeTexture(), roughness: 0.76, metalness: 0.08 })
	);
	floor.rotation.x = -Math.PI / 2;
	floor.position.set(...position);
	floor.receiveShadow = true;
	parent.add(floor);
	return floor;
}

function addArch(parent, position, rotation, accent = '#e5b968', scale = 1) {
	const shape = new THREE.Shape();
	const width = 4.4 * scale;
	const height = 6.1 * scale;
	shape.moveTo(-width / 2, 0);
	shape.lineTo(-width / 2, height * 0.67);
	shape.quadraticCurveTo(-width / 2, height, 0, height);
	shape.quadraticCurveTo(width / 2, height, width / 2, height * 0.67);
	shape.lineTo(width / 2, 0);
	shape.closePath();
	const hole = new THREE.Path();
	const innerWidth = width * 0.69;
	const innerHeight = height * 0.78;
	hole.moveTo(-innerWidth / 2, 0);
	hole.lineTo(-innerWidth / 2, innerHeight * 0.67);
	hole.quadraticCurveTo(-innerWidth / 2, innerHeight, 0, innerHeight);
	hole.quadraticCurveTo(innerWidth / 2, innerHeight, innerWidth / 2, innerHeight * 0.67);
	hole.lineTo(innerWidth / 2, 0);
	hole.closePath();
	shape.holes.push(hole);
	const geometry = new THREE.ExtrudeGeometry(shape, { depth: 0.42 * scale, bevelEnabled: true, bevelSize: 0.12 * scale, bevelThickness: 0.12 * scale, bevelSegments: 2 });
	const frame = new THREE.Mesh(geometry, material(accent, { metalness: 0.62, roughness: 0.29, emissive: accent, emissiveIntensity: 0.13 }));
	frame.position.set(...position);
	frame.rotation.y = rotation;
	frame.castShadow = true;
	parent.add(frame);
	const glow = new THREE.PointLight(accent, 3.5, 13);
	glow.position.set(position[0], position[1] + 3.6 * scale, position[2] + 0.3);
	parent.add(glow);
	movingLights.push({ light: glow, base: 2.8, phase: Math.random() * Math.PI * 2 });
	return frame;
}

function createFoyer() {
	const foyer = new THREE.Group();
	foyer.name = 'Grande rotonde';
	scene.add(foyer);
	const plinth = new THREE.Mesh(new THREE.CylinderGeometry(11, 12, 0.5, 12), material('#153b2a', { metalness: 0.46, roughness: 0.34 }));
	plinth.position.y = -0.25;
	plinth.receiveShadow = true;
	foyer.add(plinth);
	const outerRing = new THREE.Mesh(new THREE.TorusGeometry(10.2, 0.14, 12, 96), material('#d9b866', { metalness: 0.78, roughness: 0.25, emissive: '#936825', emissiveIntensity: 0.25 }));
	outerRing.rotation.x = Math.PI / 2;
	outerRing.position.y = 0.04;
	foyer.add(outerRing);

	for (let index = 0; index < 12; index += 1) {
		const angle = (index / 12) * Math.PI * 2;
		const radius = 9;
		const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 6.5, 8), material(index % 2 ? '#a84a3e' : '#1f704c', { metalness: 0.36, roughness: 0.36 }));
		pillar.position.set(Math.cos(angle) * radius, 3.25, Math.sin(angle) * radius);
		pillar.castShadow = true;
		foyer.add(pillar);
		const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.32, 0.28, 8), material('#d6b66e', { metalness: 0.68, roughness: 0.3 }));
		capital.position.set(Math.cos(angle) * radius, 6.55, Math.sin(angle) * radius);
		foyer.add(capital);
	}

	const roofRing = new THREE.Mesh(new THREE.TorusGeometry(9.2, 0.2, 12, 96), material('#d6b66e', { metalness: 0.74, roughness: 0.27 }));
	roofRing.rotation.x = Math.PI / 2;
	roofRing.position.y = 7.1;
	foyer.add(roofRing);
	const dome = new THREE.Mesh(new THREE.SphereGeometry(7.7, 48, 16, 0, Math.PI * 2, 0, Math.PI * 0.39), new THREE.MeshPhysicalMaterial({ color: '#b7d5c0', transparent: true, opacity: 0.075, roughness: 0.12, metalness: 0.32, side: THREE.DoubleSide }));
	dome.position.y = 6.8;
	foyer.add(dome);
	const center = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 0.35, 10), material('#1e563b', { metalness: 0.5 }));
	center.position.y = 0.18;
	foyer.add(center);
	const centerRing = new THREE.Mesh(new THREE.TorusGeometry(2.28, 0.08, 12, 64), material('#e5b968', { metalness: 0.7, emissive: '#b48025', emissiveIntensity: 0.24 }));
	centerRing.rotation.x = Math.PI / 2;
	centerRing.position.y = 0.4;
	foyer.add(centerRing);
	const globe = new THREE.Mesh(new THREE.SphereGeometry(1.18, 40, 28), new THREE.MeshPhysicalMaterial({ color: '#dfbd73', metalness: 0.55, roughness: 0.23, clearcoat: 0.8, emissive: '#584322', emissiveIntensity: 0.25 }));
	globe.position.y = 2.45;
	globe.castShadow = true;
	foyer.add(globe);
	const globeBand = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.055, 8, 48), material('#d94f3f', { metalness: 0.45, emissive: '#89251e', emissiveIntensity: 0.22 }));
	globeBand.position.y = 2.45;
	globeBand.rotation.x = Math.PI / 2.8;
	foyer.add(globeBand);
	foyer.userData.globe = globe;

	const plaque = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.35), new THREE.MeshBasicMaterial({ map: createLabelTexture('MAROC · 2030', 'UNE PASSION, UN PEUPLE', '#e5b968'), transparent: true, side: THREE.DoubleSide }));
	plaque.position.set(0, 5.4, -5.8);
	foyer.add(plaque);

	rooms.forEach((room) => {
		const arch = addArch(foyer, [room.position[0] * 0.35, 0, room.position[1] * 0.35], room.rotation, room.accent, 0.64);
		const badge = new THREE.Mesh(
			new THREE.PlaneGeometry(3, 0.85),
			new THREE.MeshBasicMaterial({ map: createLabelTexture(room.label.toUpperCase(), room.description, room.accent), transparent: true, side: THREE.DoubleSide })
		);
		badge.position.set(room.position[0] * 0.35, 4.6, room.position[1] * 0.35);
		badge.rotation.y = room.rotation;
		foyer.add(badge);
		arch.userData.roomId = room.id;
		clickableObjects.push(arch);
	});

	const ambient = new THREE.PointLight('#d99e49', 11, 25);
	ambient.position.set(0, 7.8, 0);
	foyer.add(ambient);
	movingLights.push({ light: ambient, base: 9, phase: 1.5 });
	return foyer;
}

function createStadiumModel(parent) {
	const shape = new THREE.Shape();
	shape.absellipse(0, 0, 1.65, 1.03, 0, Math.PI * 2, false, 0);
	const hole = new THREE.Path();
	hole.absellipse(0, 0, 1.14, 0.64, 0, Math.PI * 2, true, 0);
	shape.holes.push(hole);
	const bowl = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 0.25, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.1, bevelSegments: 2 }), material('#b4483a', { metalness: 0.4 }));
	bowl.rotation.x = -Math.PI / 2;
	bowl.position.y = 1.45;
	parent.add(bowl);
	const rim = new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.14, 8, 42), material('#e5b968', { metalness: 0.55, emissive: '#996a1f', emissiveIntensity: 0.2 }));
	rim.scale.set(1.28, 0.62, 1);
	rim.rotation.x = Math.PI / 2;
	rim.position.y = 1.56;
	parent.add(rim);
	const pitch = addBox(parent, 1.6, 0.04, 0.92, '#23744a', [0, 1.54, 0], { emissive: '#12542f', emissiveIntensity: 0.3 });
	const pitchLines = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.84), new THREE.MeshBasicMaterial({ color: '#cce6bf', transparent: true, opacity: 0.72, wireframe: true }));
	pitchLines.rotation.x = -Math.PI / 2;
	pitchLines.position.set(0, 1.57, 0);
	parent.add(pitchLines);
	const flood = new THREE.PointLight('#8df4dc', 2, 6);
	flood.position.set(0, 2.6, 0);
	parent.add(flood);
}

function createPlayerModel(parent, tint) {
	const shirt = material(tint, { roughness: 0.4, metalness: 0.14, emissive: tint, emissiveIntensity: 0.08 });
	const skin = material('#b9825c', { roughness: 0.72, metalness: 0.02 });
	const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.8, 5, 12), shirt);
	body.position.y = 1.65;
	body.castShadow = true;
	parent.add(body);
	const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 18), skin);
	head.position.y = 2.38;
	head.castShadow = true;
	parent.add(head);
	for (const side of [-1, 1]) {
		const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.62, 4, 8), shirt);
		arm.position.set(side * 0.45, 1.7, 0);
		arm.rotation.z = side * -0.2;
		arm.castShadow = true;
		parent.add(arm);
		const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.65, 4, 8), material('#e4e1d7', { roughness: 0.67 }));
		leg.position.set(side * 0.18, 0.72, 0);
		leg.castShadow = true;
		parent.add(leg);
	}
	const ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 14), material('#e7e3d8', { roughness: 0.55 }));
	ball.position.set(0.75, 0.33, 0.22);
	ball.castShadow = true;
	parent.add(ball);
}

function createShapeImageGeometry(shape) {
	const geometry = new THREE.ShapeGeometry(shape, 16);
	geometry.computeBoundingBox();
	const { min, max } = geometry.boundingBox;
	const positions = geometry.getAttribute('position');
	const uvs = geometry.getAttribute('uv');
	for (let index = 0; index < positions.count; index += 1) {
		uvs.setXY(
			index,
			(positions.getX(index) - min.x) / (max.x - min.x),
			(positions.getY(index) - min.y) / (max.y - min.y)
		);
	}
	uvs.needsUpdate = true;
	return geometry;
}

function createCrestModel(parent, color, item) {
	const shield = new THREE.Shape();
	shield.moveTo(-0.88, 1);
	shield.lineTo(0.88, 1);
	shield.lineTo(0.76, -0.15);
	shield.quadraticCurveTo(0.55, -0.88, 0, -1.2);
	shield.quadraticCurveTo(-0.55, -0.88, -0.76, -0.15);
	shield.closePath();
	const badge = new THREE.Mesh(new THREE.ExtrudeGeometry(shield, { depth: 0.18, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.07, bevelSegments: 2 }), material(color, { metalness: 0.35, roughness: 0.32, emissive: color, emissiveIntensity: 0.15 }));
	badge.position.set(0, 2.2, 0);
	parent.add(badge);
	const logo = new THREE.Mesh(createShapeImageGeometry(shield), new THREE.MeshBasicMaterial({ map: photoTexture(item), transparent: true, side: THREE.DoubleSide }));
	logo.position.set(0, 2.2, 0.36);
	logo.userData.photoUrl = item.image || '';
	parent.add(logo);
}

function createTrophyModel(parent) {
	const gold = material('#e4bd70', { metalness: 0.76, roughness: 0.22, emissive: '#86561e', emissiveIntensity: 0.18 });
	const cupProfile = [
		new THREE.Vector2(0.18, 1.2), new THREE.Vector2(0.42, 1.25), new THREE.Vector2(0.58, 1.42),
		new THREE.Vector2(0.5, 1.72), new THREE.Vector2(0.36, 2.1), new THREE.Vector2(0.48, 2.5),
		new THREE.Vector2(0.72, 2.66), new THREE.Vector2(0.62, 2.82), new THREE.Vector2(0.36, 2.76),
		new THREE.Vector2(0.24, 2.52), new THREE.Vector2(0.35, 2.1), new THREE.Vector2(0.5, 1.7)
	];
	const cup = new THREE.Mesh(new THREE.LatheGeometry(cupProfile, 32), gold);
	cup.position.y = 0.25;
	cup.castShadow = true;
	parent.add(cup);
	const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.55, 16), gold);
	stem.position.y = 1.28;
	parent.add(stem);
	const base = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.82, 0.38, 8), material('#173e2c', { metalness: 0.42 }));
	base.position.y = 0.5;
	parent.add(base);
	for (const side of [-1, 1]) {
		const handle = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.075, 8, 24, Math.PI), gold);
		handle.position.set(side * 0.53, 2.36, 0);
		handle.rotation.z = side === -1 ? Math.PI : 0;
		parent.add(handle);
	}
	const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), material('#fff0bc', { emissive: '#f4c767', emissiveIntensity: 1 }));
	star.position.y = 3.2;
	parent.add(star);
}

function createHistoryModel(parent, item) {
	const monolith = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.4, 0.18), material('#244631', { metalness: 0.48, roughness: 0.3 }));
	monolith.position.set(0, 2.1, 0);
	parent.add(monolith);
	const plaque = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.2), new THREE.MeshBasicMaterial({ map: photoTexture(item), side: THREE.DoubleSide }));
	plaque.position.set(0, 2.1, 0.105);
	plaque.userData.photoUrl = item.image || '';
	plaque.userData.imageBounds = [1.6, 2.2];
	parent.add(plaque);
	const dateRing = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.045, 8, 32), material('#e5b968', { metalness: 0.58, emissive: '#956b28', emissiveIntensity: 0.3 }));
	dateRing.position.set(0, 3.55, 0);
	dateRing.rotation.x = Math.PI / 2;
	parent.add(dateRing);
}

function createDisplay(item, roomId, position, index) {
	const display = new THREE.Group();
	display.position.set(...position);
	display.userData.item = item;
	display.userData.roomId = roomId;
	const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.98, 0.32, 8), material(index % 2 ? '#9a4036' : '#17553a', { metalness: 0.54, roughness: 0.3 }));
	plinth.position.y = 0.16;
	plinth.castShadow = true;
	display.add(plinth);
	const plinthLine = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.045, 8, 40), material('#e5b968', { metalness: 0.7, emissive: '#a2701f', emissiveIntensity: 0.28 }));
	plinthLine.rotation.x = Math.PI / 2;
	plinthLine.position.y = 0.39;
	display.add(plinthLine);
	const glass = new THREE.Mesh(
		new THREE.BoxGeometry(2.15, 2.85, 1.9),
		new THREE.MeshPhysicalMaterial({ color: '#b5e3d0', transparent: true, opacity: 0.075, roughness: 0.09, metalness: 0.12, transmission: 0.24, thickness: 0.14, side: THREE.DoubleSide, depthWrite: false })
	);
	glass.position.y = 1.98;
	glass.renderOrder = 2;
	display.add(glass);
	const glassEdges = new THREE.LineSegments(new THREE.EdgesGeometry(glass.geometry), new THREE.LineBasicMaterial({ color: '#c9ffe3', transparent: true, opacity: 0.56 }));
	glassEdges.position.copy(glass.position);
	display.add(glassEdges);

	const screen = new THREE.Mesh(
		new THREE.PlaneGeometry(1.78, 1.55),
		new THREE.MeshBasicMaterial({ map: photoTexture(item), toneMapped: false, side: THREE.DoubleSide })
	);
	screen.position.set(0, 2.75, -0.83);
	screen.userData.photoUrl = item.image || '';
	screen.userData.imageBounds = [1.78, 1.55];
	display.add(screen);

	if (item.model === 'stadium') {
		const model = new THREE.Group();
		model.scale.setScalar(0.55);
		model.position.y = 0.35;
		display.add(model);
		createStadiumModel(model);
	}
	else if (item.model === 'player') createPlayerModel(display, index % 2 ? '#d83c3d' : '#187849');
	else if (item.model === 'crest') createCrestModel(display, item.color || '#b33936', item);
	else if (item.model === 'trophy') createTrophyModel(display);
	else createHistoryModel(display, item);

	const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: createLabelTexture(item.name.toUpperCase(), item.kicker, '#e5b968'), transparent: true }));
	label.position.set(0, 4.22, 0);
	label.scale.set(3.35, 1.12, 1);
	display.add(label);

	const halo = new THREE.PointLight(index % 2 ? '#d5a856' : '#63d798', 1.8, 5);
	halo.position.set(0, 3.3, 0);
	display.add(halo);
	movingLights.push({ light: halo, base: 1.45, phase: index * 0.75 });

	const hitArea = new THREE.Mesh(
		new THREE.BoxGeometry(2.9, 4.5, 2.7),
		new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
	);
	hitArea.position.y = 2.2;
	hitArea.userData.item = item;
	hitArea.userData.roomId = roomId;
	display.add(hitArea);
	clickableObjects.push(hitArea);
	return display;
}

function addRoomPortal(root, room) {
	const portal = addArch(root, [-2.2, 0, 7.65], 0, room.accent, 0.9);
	const sign = new THREE.Mesh(
		new THREE.PlaneGeometry(4.8, 1.15),
		new THREE.MeshBasicMaterial({ map: createLabelTexture(room.label.toUpperCase(), room.description, room.accent), transparent: true, side: THREE.DoubleSide })
	);
	sign.position.set(0, 5.9, 7.8);
	root.add(sign);
	portal.userData.roomId = room.id;
	clickableObjects.push(portal);
}

function createGallery(room) {
	const root = new THREE.Group();
	root.name = room.label;
	root.position.set(room.position[0], 0, room.position[1]);
	root.rotation.y = room.rotation;
	scene.add(root);
	addFloor(root, 18, 17, [0, -0.02, 0]);

	const wall = material('#172d22', { roughness: 0.66, metalness: 0.2 });
	const accentWall = material('#243a2d', { roughness: 0.52, metalness: 0.27 });
	addBox(root, 18, 7.5, 0.42, wall, [0, 3.72, -8.45]);
	addBox(root, 0.42, 7.5, 16.9, accentWall, [-8.85, 3.72, 0]);
	addBox(root, 0.42, 7.5, 16.9, accentWall, [8.85, 3.72, 0]);
	addBox(root, 4.2, 7.5, 0.42, wall, [-6.9, 3.72, 8.45]);
	addBox(root, 4.2, 7.5, 0.42, wall, [6.9, 3.72, 8.45]);
	addBox(root, 18, 0.32, 17, '#14271d', [0, 7.48, 0]);
	addBox(root, 18.4, 0.22, 0.55, room.accent, [0, 7.02, -8.15], { emissive: room.accent, emissiveIntensity: 0.48, metalness: 0.55 });
	addBox(root, 0.5, 7.4, 0.5, '#d4b568', [-8.5, 3.7, -8.1], { metalness: 0.65 });
	addBox(root, 0.5, 7.4, 0.5, '#d4b568', [8.5, 3.7, -8.1], { metalness: 0.65 });

	const spotlight = new THREE.SpotLight(room.accent, 28, 24, Math.PI / 3.6, 0.55, 1.2);
	spotlight.position.set(0, 7, -1);
	spotlight.target.position.set(0, 0, -2.5);
	spotlight.castShadow = true;
	root.add(spotlight, spotlight.target);
	const fill = new THREE.PointLight('#d9e7d2', 2, 21);
	fill.position.set(0, 5.9, 0);
	root.add(fill);

	const items = getRoomItems(room.id);
	const visibleItems = items;
	const spacing = Math.min(4.25, 15 / Math.max(visibleItems.length - 1, 1));
	const startX = -((visibleItems.length - 1) * spacing) / 2;
	visibleItems.forEach((item, index) => {
		const display = createDisplay(item, room.id, [startX + index * spacing, 0, -3.1], index);
		if (visibleItems.length > 6) display.scale.setScalar(0.78);
		root.add(display);
	});
	addRoomPortal(root, room);
	root.updateMatrixWorld(true);
	return root;
}

function createStars() {
	const count = 1300;
	const positions = new Float32Array(count * 3);
	for (let index = 0; index < count; index += 1) {
		positions[index * 3] = (Math.random() - 0.5) * 180;
		positions[index * 3 + 1] = 9 + Math.random() * 38;
		positions[index * 3 + 2] = (Math.random() - 0.5) * 180;
	}
	const geometry = new THREE.BufferGeometry();
	geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
	const stars = new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#d8d0ad', size: 0.055, transparent: true, opacity: 0.56, sizeAttenuation: true }));
	stars.name = 'Lueurs de la voûte';
	scene.add(stars);
	return stars;
}

function setupScene() {
	scene = new THREE.Scene();
	scene.background = new THREE.Color('#07130f');
	scene.fog = new THREE.FogExp2('#07130f', 0.0058);
	camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 180);
	camera.position.set(0, 2.1, 7);
	camera.lookAt(0, 2.2, -8);
	currentLookTarget.set(0, 2.2, -8);
	clock = new THREE.Clock();
	raycaster = new THREE.Raycaster();
	pointer = new THREE.Vector2();

	renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
	renderer.setSize(window.innerWidth, window.innerHeight);
	renderer.outputColorSpace = THREE.SRGBColorSpace;
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.08;
	renderer.shadowMap.enabled = true;
	renderer.shadowMap.type = THREE.PCFSoftShadowMap;
	renderer.domElement.setAttribute('aria-label', 'Scène 3D : glisser pour regarder, cliquer sur un objet pour le découvrir');
	canvasHost.appendChild(renderer.domElement);

	scene.add(new THREE.HemisphereLight('#cfdfce', '#111a12', 1.05));
	scene.add(new THREE.AmbientLight('#a2c2aa', 0.28));
	const keyLight = new THREE.DirectionalLight('#f4dba3', 2.2);
	keyLight.position.set(-11, 22, 12);
	keyLight.castShadow = true;
	keyLight.shadow.mapSize.set(1024, 1024);
	keyLight.shadow.camera.left = -45;
	keyLight.shadow.camera.right = 45;
	keyLight.shadow.camera.top = 45;
	keyLight.shadow.camera.bottom = -45;
	scene.add(keyLight);

	addFloor(scene, 180, 180, [0, -0.55, 0]);
	createFoyer();
	rooms.forEach(createGallery);
	const stars = createStars();
	return stars;
}

const stars = (() => {
	try {
		return setupScene();
	} catch (error) {
		console.error('Impossible de créer le musée 3D.', error);
		loadingScreen.innerHTML = '<strong>La visite 3D n’a pas pu démarrer.</strong><span>Vérifiez que votre navigateur prend en charge WebGL, puis rechargez la page.</span>';
		loadingScreen.classList.add('is-error');
		return null;
	}
})();

function cameraPositionFor(roomId) {
	if (roomId === 'lobby') {
		return {
			position: new THREE.Vector3(0, 2.15, 7),
			target: new THREE.Vector3(0, 2.25, -5.4)
		};
	}
	const room = rooms.find((item) => item.id === roomId);
	const root = scene.children.find((child) => child.name === room?.label);
	if (!room || !root) return cameraPositionFor('lobby');
	root.updateMatrixWorld(true);
	return {
		position: root.localToWorld(new THREE.Vector3(0, 1.75, 5.6)),
		target: root.localToWorld(new THREE.Vector3(0, 2.15, -4.5))
	};
}

function showToast(message) {
	const toast = $('#toast');
	toast.textContent = message;
	toast.classList.add('is-visible');
	window.clearTimeout(toastTimeout);
	toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
}

function playCue(kind = 'select') {
	if (!soundEnabled) return;
	try {
		audioContext ||= new AudioContext();
		if (audioContext.state === 'suspended') audioContext.resume();
		const oscillator = audioContext.createOscillator();
		const gain = audioContext.createGain();
		const start = audioContext.currentTime;
		const notes = kind === 'room' ? [392, 523.25] : kind === 'close' ? [392] : [659.25];
		oscillator.type = 'sine';
		oscillator.frequency.setValueAtTime(notes[0], start);
		if (notes[1]) oscillator.frequency.exponentialRampToValueAtTime(notes[1], start + 0.11);
		gain.gain.setValueAtTime(0.0001, start);
		gain.gain.exponentialRampToValueAtTime(0.04, start + 0.018);
		gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);
		oscillator.connect(gain);
		gain.connect(audioContext.destination);
		oscillator.start(start);
		oscillator.stop(start + 0.28);
	} catch (error) {
		console.warn('Le navigateur ne permet pas de jouer les sons.', error);
	}
}

function navigateToRoom(roomId) {
	const room = rooms.find((item) => item.id === roomId);
	if (roomId !== 'lobby' && !room) return;
	currentRoom = roomId;
	const destination = cameraPositionFor(roomId);
	const duration = (roomId === 'lobby' ? 1.3 : 1.55) * motionScale;
	gsap.killTweensOf(camera.position);
	gsap.killTweensOf(cameraAim);
	cameraAim.x = currentLookTarget.x;
	cameraAim.y = currentLookTarget.y;
	cameraAim.z = currentLookTarget.z;
	gsap.to(camera.position, {
		x: destination.position.x,
		y: destination.position.y,
		z: destination.position.z,
		duration,
		ease: 'power3.inOut'
	});
	gsap.to(cameraAim, {
		x: destination.target.x,
		y: destination.target.y,
		z: destination.target.z,
		duration,
		ease: 'power3.inOut',
		onUpdate: () => {
			currentLookTarget.set(cameraAim.x, cameraAim.y, cameraAim.z);
			camera.lookAt(currentLookTarget);
		}
	});
	const activeRoom = roomId === 'lobby'
		? { index: '00', label: 'Grande rotonde', description: 'Le cœur du football marocain' }
		: room;
	$('#location-name').textContent = activeRoom.label.toUpperCase();
	$('#caption-index').textContent = `${activeRoom.index} / 05`;
	$('#caption-title').textContent = activeRoom.label;
	$('#caption-description').textContent = roomId === 'lobby' ? 'Le cœur du football marocain' : activeRoom.description;
	roomButtons.forEach((button) => {
		const active = button.dataset.room === roomId;
		button.classList.toggle('is-active', active);
		button.setAttribute('aria-pressed', String(active));
	});
	playCue('room');
	gsap.fromTo('.scene-caption', { opacity: 0.45, y: 7 }, { opacity: 1, y: 0, duration: 0.5 * motionScale, ease: 'power2.out' });
}

function setDetailImage(item, roomId) {
	const image = $('#detail-image');
	image.classList.toggle('is-club-logo', roomId === 'clubs');
	if (item.image) {
		image.src = item.image;
		image.alt = item.alt || item.name;
		image.hidden = false;
	} else {
		image.removeAttribute('src');
		image.alt = '';
		image.hidden = true;
	}
}

function openDetail(item, roomId) {
	if (!item) return;
	const backdrop = $('#detail-backdrop');
	$('#detail-kicker').textContent = item.kicker || collections[roomId]?.title || 'Musée du football marocain';
	$('#detail-title').textContent = item.name;
	$('#detail-description').textContent = item.story || item.text || '';
	$('#detail-tag').textContent = roomId === 'history' ? 'REPÈRE HISTORIQUE' : rooms.find((room) => room.id === roomId)?.label || 'COLLECTION';
	setDetailImage(item, roomId);
	const facts = $('#detail-facts');
	facts.replaceChildren();
	(item.facts || []).forEach(([label, value]) => {
		const row = document.createElement('div');
		const term = document.createElement('dt');
		const detail = document.createElement('dd');
		term.textContent = label;
		detail.textContent = value;
		row.append(term, detail);
		facts.append(row);
	});
	const source = $('#detail-source');
	if (item.source?.url) {
		source.href = item.source.url;
		source.textContent = `${item.source.label || 'Source documentaire'} ↗`;
		source.hidden = false;
	} else {
		source.hidden = true;
		source.removeAttribute('href');
	}
	const credit = $('#photo-credit');
	credit.replaceChildren();
	if (item.photoCredit) {
		credit.append(document.createTextNode(`Visuel : ${item.photoCredit}`));
		if (item.creditUrl) {
			const link = document.createElement('a');
			link.href = item.creditUrl;
			link.target = '_blank';
			link.rel = 'noopener noreferrer';
			link.textContent = ' · licence / source';
			credit.append(link);
		}
	}
	backdrop.hidden = false;
	$('#detail-close').focus();
	playCue();
}

function closeDetail() {
	const backdrop = $('#detail-backdrop');
	if (backdrop.hidden) return;
	backdrop.hidden = true;
	$('#detail-image').removeAttribute('src');
	$('#detail-close').blur();
	playCue('close');
}

function closeHelp() {
	$('#help-panel').hidden = true;
	$('#help-open').focus();
}

function intersectAt(clientX, clientY) {
	const rect = renderer.domElement.getBoundingClientRect();
	pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
	pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
	raycaster.setFromCamera(pointer, camera);
	return raycaster.intersectObjects(clickableObjects, true);
}

function findInteractiveObject(object) {
	let current = object;
	while (current) {
		if (current.userData.item || current.userData.roomId) return current;
		current = current.parent;
	}
	return null;
}

function onPointerDown(event) {
	if (event.button !== undefined && event.button !== 0) return;
	pointerDown = { x: event.clientX, y: event.clientY, id: event.pointerId };
	pointerMoved = false;
	renderer.domElement.setPointerCapture?.(event.pointerId);
}

function onPointerMove(event) {
	if (!pointerDown || !welcomeScreen.hidden || !$('#detail-backdrop').hidden) return;
	const deltaX = event.clientX - pointerDown.x;
	const deltaY = event.clientY - pointerDown.y;
	if (Math.abs(deltaX) + Math.abs(deltaY) < 3) return;
	pointerMoved = true;
	pointerDown.x = event.clientX;
	pointerDown.y = event.clientY;
	camera.rotation.order = 'YXZ';
	camera.rotation.y -= deltaX * 0.0032;
	camera.rotation.x = THREE.MathUtils.clamp(camera.rotation.x - deltaY * 0.0026, -1.3, 1.3);
	currentLookTarget.copy(camera.position).add(new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion).multiplyScalar(12));
}

function onPointerUp(event) {
	if (!pointerDown) return;
	const didMove = pointerMoved;
	pointerDown = null;
	if (didMove || !welcomeScreen.hidden || !$('#detail-backdrop').hidden) return;
	const hits = intersectAt(event.clientX, event.clientY);
	const interactive = hits.map((hit) => findInteractiveObject(hit.object)).find(Boolean);
	if (!interactive) return;
	if (interactive.userData.item) {
		openDetail(interactive.userData.item, interactive.userData.roomId);
		return;
	}
	if (interactive.userData.roomId) {
		navigateToRoom(interactive.userData.roomId);
		showToast(`Visite de la galerie « ${rooms.find((room) => room.id === interactive.userData.roomId)?.label} »`);
	}
}

function handleKeyDown(event) {
	if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
	const key = event.key.toLowerCase();
	if (['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright'].includes(key)) {
		event.preventDefault();
		heldKeys.add(key);
	}
	if (/^[1-5]$/.test(key)) navigateToRoom(rooms[Number(key) - 1].id);
	if (key === '0') navigateToRoom('lobby');
	if (key === 'escape') {
		if (!$('#detail-backdrop').hidden) closeDetail();
		else if (!$('#help-panel').hidden) closeHelp();
	}
}

function handleKeyUp(event) {
	heldKeys.delete(event.key.toLowerCase());
}

function animate() {
	requestAnimationFrame(animate);
	if (!renderer || !scene || !camera) return;
	const delta = Math.min(clock.getDelta(), 0.05);
	const elapsed = clock.elapsedTime;
	movingLights.forEach(({ light, base, phase }) => {
		light.intensity = base * (0.78 + Math.sin(elapsed * 1.2 + phase) * 0.22);
	});
	const globe = scene.children.find((child) => child.name === 'Grande rotonde')?.userData.globe;
	if (globe) globe.rotation.y = elapsed * 0.12;
	if (stars) stars.rotation.y = elapsed * 0.0015;

	if (welcomeScreen.hidden && $('#detail-backdrop').hidden) {
		const forward = Number(heldKeys.has('w') || heldKeys.has('arrowup')) - Number(heldKeys.has('s') || heldKeys.has('arrowdown'));
		const right = Number(heldKeys.has('d') || heldKeys.has('arrowright')) - Number(heldKeys.has('a') || heldKeys.has('arrowleft'));
		if (forward || right) {
			const direction = new THREE.Vector3();
			camera.getWorldDirection(direction);
			direction.y = 0;
			direction.normalize();
			const side = new THREE.Vector3().crossVectors(direction, camera.up).normalize();
			const speed = (heldKeys.has('shift') ? 8 : 4.1) * delta;
			camera.position.addScaledVector(direction, forward * speed);
			camera.position.addScaledVector(side, right * speed);
			camera.position.y = 1.72;
			currentLookTarget.copy(camera.position).add(direction.multiplyScalar(12));
		}
	}
	renderer.render(scene, camera);
}

function enterMuseum() {
	welcomeScreen.hidden = true;
	navigateToRoom('lobby');
	showToast('Bienvenue. Choisissez une salle ou avancez librement.');
	playCue('room');
}

function initControls() {
	roomButtons.forEach((button) => button.addEventListener('click', () => navigateToRoom(button.dataset.room)));
	$('#enter-museum').addEventListener('click', enterMuseum);
	$('#detail-close').addEventListener('click', closeDetail);
	$('#detail-backdrop').addEventListener('click', (event) => {
		if (event.target === event.currentTarget) closeDetail();
	});
	$('#help-open').addEventListener('click', () => { $('#help-panel').hidden = false; $('#help-close').focus(); });
	$('#help-close').addEventListener('click', closeHelp);
	$('#sound-toggle').addEventListener('click', (event) => {
		soundEnabled = !soundEnabled;
		const button = event.currentTarget;
		button.setAttribute('aria-pressed', String(soundEnabled));
		button.setAttribute('aria-label', soundEnabled ? 'Désactiver les sons d’interface' : 'Activer les sons d’interface');
		button.querySelector('.button-label').textContent = soundEnabled ? 'Son activé' : 'Son désactivé';
		playCue();
		showToast(soundEnabled ? 'Sons d’interface activés.' : 'Sons d’interface désactivés.');
	});
	$('#brand-home').addEventListener('click', () => {
		welcomeScreen.hidden = false;
		navigateToRoom('lobby');
		playCue('room');
	});
	renderer.domElement.addEventListener('pointerdown', onPointerDown);
	renderer.domElement.addEventListener('pointermove', onPointerMove);
	renderer.domElement.addEventListener('pointerup', onPointerUp);
	renderer.domElement.addEventListener('pointercancel', () => { pointerDown = null; });
	document.addEventListener('keydown', handleKeyDown);
	document.addEventListener('keyup', handleKeyUp);
	window.addEventListener('blur', () => heldKeys.clear());
	window.addEventListener('resize', () => {
		camera.aspect = window.innerWidth / window.innerHeight;
		camera.updateProjectionMatrix();
		renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
		renderer.setSize(window.innerWidth, window.innerHeight);
	});
}

if (renderer) {
	initControls();
	loadingScreen.hidden = true;
	gsap.fromTo('.topbar', { opacity: 0, y: -14 }, { opacity: 1, y: 0, duration: 0.9 * motionScale, ease: 'power2.out' });
	animate();
}
