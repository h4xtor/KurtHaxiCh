import * as THREE from 'three';
// Procedural avatar with a face rig prepared for morph targets later.
// Expressions are driven by named controls so a real morph-target head
// (MetaPerson/Avaturn/procedural) can replace the meshes without API change.
export type Expression = 'neutral' | 'smile' | 'laugh' | 'angry' | 'talk';
export class Avatar {
  group = new THREE.Group();
  private mouth: THREE.Mesh; private browL: THREE.Mesh; private browR: THREE.Mesh;
  private eyeL: THREE.Mesh; private eyeR: THREE.Mesh; private armL: THREE.Mesh; private armR: THREE.Mesh;
  private blinkAt = performance.now() + 2000; private expr: Expression = 'neutral'; private exprUntil = 0;
  constructor(name: string, shirt = 0x3b82f6) {
    const skin = new THREE.MeshStandardMaterial({ color: 0xf2c49b, roughness: .6 });
    const cloth = new THREE.MeshStandardMaterial({ color: shirt, roughness: .8 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x222222 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(.32, 32, 24), skin); head.position.y = 1.62; head.scale.y = 1.12;
    const hair = new THREE.Mesh(new THREE.SphereGeometry(.335, 32, 16, 0, Math.PI * 2, 0, Math.PI * .55),
      new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: .9 })); hair.position.y = 1.66;
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(.27, .55, 8, 16), cloth); torso.position.y = .95;
    const legGeo = new THREE.CapsuleGeometry(.11, .5, 6, 12);
    const legL = new THREE.Mesh(legGeo, dark); legL.position.set(-.14, .38, 0);
    const legR = legL.clone(); legR.position.x = .14;
    const armGeo = new THREE.CapsuleGeometry(.09, .45, 6, 12);
    this.armL = new THREE.Mesh(armGeo, cloth); this.armL.position.set(-.38, 1.05, 0); this.armL.rotation.z = .25;
    this.armR = new THREE.Mesh(armGeo, cloth); this.armR.position.set(.38, 1.05, 0); this.armR.rotation.z = -.25;
    const eyeGeo = new THREE.SphereGeometry(.035, 12, 12);
    this.eyeL = new THREE.Mesh(eyeGeo, dark); this.eyeL.position.set(-.11, 1.68, .29);
    this.eyeR = new THREE.Mesh(eyeGeo, dark); this.eyeR.position.set(.11, 1.68, .29);
    const browGeo = new THREE.BoxGeometry(.11, .02, .02);
    this.browL = new THREE.Mesh(browGeo, dark); this.browL.position.set(-.11, 1.78, .3);
    this.browR = new THREE.Mesh(browGeo, dark); this.browR.position.set(.11, 1.78, .3);
    this.mouth = new THREE.Mesh(new THREE.TorusGeometry(.07, .014, 8, 20, Math.PI), dark);
    this.mouth.position.set(0, 1.52, .29); this.mouth.rotation.z = Math.PI;
    // Name tag sprite
    const c = document.createElement('canvas'); c.width = 256; c.height = 64;
    const g = c.getContext('2d')!; g.fillStyle = 'rgba(0,0,0,.55)'; g.beginPath(); g.roundRect(28, 10, 200, 44, 12); g.fill();
    g.fillStyle = '#fff'; g.font = 'bold 26px system-ui'; g.textAlign = 'center'; g.fillText(name, 128, 42);
    const tag = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
    tag.scale.set(1.1, .28, 1); tag.position.y = 2.18;
    this.group.add(head, hair, torso, legL, legR, this.armL, this.armR, this.eyeL, this.eyeR, this.browL, this.browR, this.mouth, tag);
    this.group.traverse(o => { if (o instanceof THREE.Mesh) o.castShadow = true; });
  }
  setExpression(e: Expression, ms = 1800) { this.expr = e; this.exprUntil = performance.now() + ms; }
  update(t: number, moving: boolean) {
    const now = performance.now();
    if (now > this.exprUntil && this.expr !== 'neutral') this.expr = 'neutral';
    const blink = now > this.blinkAt ? (now - this.blinkAt > 140 ? (this.blinkAt = now + 1800 + Math.random() * 2500, 1) : .1) : 1;
    this.eyeL.scale.y = this.eyeR.scale.y = blink;
    const talk = this.expr === 'talk' ? Math.abs(Math.sin(t * 14)) * .9 + .2 : 1;
    this.mouth.scale.set(this.expr === 'laugh' ? 1.35 : 1, (this.expr === 'angry' ? -.6 : 1) * talk, 1);
    this.browL.rotation.z = this.expr === 'angry' ? -.55 : this.expr === 'laugh' ? .25 : 0;
    this.browR.rotation.z = -this.browL.rotation.z;
    const swing = moving ? Math.sin(t * 9) * .55 : Math.sin(t * 1.6) * .06;
    this.armL.rotation.x = swing; this.armR.rotation.x = -swing;
    this.group.position.y = moving ? Math.abs(Math.sin(t * 9)) * .05 : 0;
  }
}
