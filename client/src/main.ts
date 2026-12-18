import * as THREE from 'three';
import { Avatar } from './avatar';
// @ts-ignore shared plain-JS protocol
import { parseChatInput, clampPosition } from '../../shared/protocol.js';

const canvas = document.getElementById('scene') as HTMLCanvasElement;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x1a1d2b);
scene.fog = new THREE.Fog(0x1a1d2b, 18, 40);
const camera = new THREE.PerspectiveCamera(55, 1, .1, 100);

// Room: floor, walls, rug, sofa, table, lamp, elevator door (visual placeholder)
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20),
  new THREE.MeshStandardMaterial({ color: 0x8a6a4f, roughness: .9 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const wallMat = new THREE.MeshStandardMaterial({ color: 0x3d435f, roughness: .95 });
for (const [x, z, ry] of [[0, -10, 0], [0, 10, Math.PI], [-10, 0, Math.PI / 2], [10, 0, -Math.PI / 2]] as const) {
  const w = new THREE.Mesh(new THREE.PlaneGeometry(20, 4.2), wallMat);
  w.position.set(x, 2.1, z); w.rotation.y = ry; w.receiveShadow = true; scene.add(w);
}
const rug = new THREE.Mesh(new THREE.CircleGeometry(3.2, 40), new THREE.MeshStandardMaterial({ color: 0x6d28d9 }));
rug.rotation.x = -Math.PI / 2; rug.position.y = .01; rug.receiveShadow = true; scene.add(rug);
function box(w: number, h: number, d: number, x: number, y: number, z: number, color: number) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color, roughness: .8 }));
  m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
}
box(3.4, .8, 1.1, -4.5, .4, -6, 0x2563eb); box(3.4, .9, .3, -4.5, 1.05, -6.45, 0x1d4ed8); // sofa
box(1.8, .12, 1, -4.5, .45, -4.4, 0x5b4632); // table
box(2.2, 3.1, .18, 6.5, 1.55, -9.85, 0x9ca3af); box(.06, 3.1, .2, 6.5, 1.55, -9.82, 0x4b5563); // elevator doors
box(1.6, .35, .06, 6.5, 3.35, -9.8, 0xfacc15); // elevator sign
const lamp = new THREE.PointLight(0xffd9a0, 60, 22); lamp.position.set(0, 3.6, 0); lamp.castShadow = true; scene.add(lamp);
scene.add(new THREE.AmbientLight(0xffffff, .55));
const bulb = new THREE.Mesh(new THREE.SphereGeometry(.18, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffe2b0 }));
bulb.position.copy(lamp.position); scene.add(bulb);

const me = new Avatar('Dig', 0x3b82f6); scene.add(me.group);
const npc = new Avatar('StamBot', 0xdb2777); npc.group.position.set(2.5, 0, -3); npc.group.rotation.y = -.6; scene.add(npc.group);

const keys = new Set<string>(); let yaw = 0, pitch = .32, dragging = false, lx = 0, ly = 0;
addEventListener('keydown', e => { if ((e.target as HTMLElement).tagName !== 'INPUT') keys.add(e.key.toLowerCase()); });
addEventListener('keyup', e => keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', e => { dragging = true; lx = e.clientX; ly = e.clientY; });
addEventListener('pointerup', () => dragging = false);
addEventListener('pointermove', e => { if (!dragging) return; yaw -= (e.clientX - lx) * .005; pitch = Math.max(.05, Math.min(1.1, pitch + (e.clientY - ly) * .004)); lx = e.clientX; ly = e.clientY; });

const chatEl = document.getElementById('chat')!;
const bubbles: { el: HTMLDivElement; obj: THREE.Object3D; until: number }[] = [];
function say(who: string, text: string, obj: THREE.Object3D, whisper = false) {
  const d = document.createElement('div'); d.className = 'msg' + (whisper ? ' whisper' : '');
  d.innerHTML = `<b></b> <span></span>`; d.querySelector('b')!.textContent = whisper ? `${who} hvisker:` : `${who}:`;
  d.querySelector('span')!.textContent = text; chatEl.append(d); chatEl.scrollTop = chatEl.scrollHeight;
  const b = document.createElement('div'); b.className = 'bubble'; b.textContent = text; document.body.append(b);
  bubbles.push({ el: b, obj, until: performance.now() + 4000 });
}
say('StamBot', 'Velkommen til StamChatten 3D! Gå rundt med WASD og skriv i chatten.', npc.group);
npc.setExpression('smile', 3000);

document.getElementById('form')!.addEventListener('submit', e => {
  e.preventDefault(); const input = document.getElementById('input') as HTMLInputElement;
  const p = parseChatInput(input.value); if (!p) return; input.value = '';
  say('Dig', p.text, me.group, p.type === 'whisper'); me.setExpression('talk', 1400);
  setTimeout(() => { npc.setExpression('laugh', 1600); say('StamBot', 'Hørt! (Prototype — rigtig multiplayer kommer med serveren.)', npc.group); }, 900);
});
document.querySelectorAll('#emotes button').forEach(b => b.addEventListener('click', () => {
  const t = (b as HTMLElement).dataset.emote!; say('Dig', t, me.group); me.setExpression('laugh', 1800);
}));

function resize() { const w = canvas.clientWidth, h = canvas.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();
const clock = new THREE.Clock(); const v = new THREE.Vector3();
function frame() {
  requestAnimationFrame(frame); const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime;
  const f = (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0), s = (keys.has('d') ? 1 : 0) - (keys.has('a') ? 1 : 0);
  const moving = f !== 0 || s !== 0;
  if (moving) {
    const dir = Math.atan2(s, f) + yaw, speed = 3.4 * dt;
    const p = clampPosition({ x: me.group.position.x + Math.sin(dir) * speed, z: me.group.position.z + Math.cos(dir) * speed });
    me.group.position.x = p.x; me.group.position.z = p.z; me.group.rotation.y = dir;
  }
  me.update(t, moving); npc.update(t, false);
  const dist = 6.5, target = me.group.position;
  camera.position.set(target.x - Math.sin(yaw) * Math.cos(pitch) * dist, 1.6 + Math.sin(pitch) * dist, target.z - Math.cos(yaw) * Math.cos(pitch) * dist);
  camera.lookAt(target.x, 1.4, target.z);
  for (let i = bubbles.length - 1; i >= 0; i--) {
    const b = bubbles[i]; if (performance.now() > b.until) { b.el.remove(); bubbles.splice(i, 1); continue; }
    v.setFromMatrixPosition(b.obj.matrixWorld); v.y += 2.45; v.project(camera);
    const r = canvas.getBoundingClientRect();
    b.el.style.left = `${r.left + (v.x * .5 + .5) * r.width}px`; b.el.style.top = `${r.top + (-v.y * .5 + .5) * r.height}px`;
  }
  renderer.render(scene, camera);
}
frame();
