import * as THREE from 'three';

/**
 * Analytical Evans & Fung (1972) biconcave erythrocyte lathe geometry.
 * Sweeps bottom pole (theta = PI) to top pole (theta = 0) so LatheGeometry normals face outward.
 */
export function createErythrocyteGeometry(
  radius = 1.35,
  { radialSegments = 96, profileSteps = 84, thicknessScale = 1.0 } = {}
) {
  const c0 = 0.207;
  const c1 = 2.003;
  const c2 = -1.123;
  const points = [];

  for (let i = 0; i <= profileSteps; i += 1) {
    const theta = Math.PI * (1 - i / profileSteps);
    const sinT = Math.sin(theta);
    const cosT = Math.cos(theta);
    const x2 = sinT * sinT;
    const x4 = x2 * x2;
    const r = Math.max(0, radius * sinT);
    const y = cosT * radius * 0.5 * thicknessScale * (c0 + c1 * x2 + c2 * x4);
    points.push(new THREE.Vector2(r, y));
  }

  const geo = new THREE.LatheGeometry(points, radialSegments);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Sculptural Giemsa chromatin ring-stage trophozoite + Grad-CAM thermal aura spheres.
 * Returns { group, ringMat, beadMat, innerAuraMat, outerAuraMat }.
 */
export function createParasiteRingGroup({ scale = 1 } = {}) {
  const group = new THREE.Group();
  group.scale.setScalar(scale);

  const ringGeo = new THREE.TorusGeometry(0.24, 0.048, 24, 64);
  const ringMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x881143),
    emissive: new THREE.Color(0x9e164e),
    emissiveIntensity: 0.5,
    roughness: 0.2,
    metalness: 0.12,
    clearcoat: 0.9,
  });
  const ringMesh = new THREE.Mesh(ringGeo, ringMat);
  ringMesh.rotation.set(Math.PI / 2 - 0.14, 0.12, 0.28);
  ringMesh.scale.set(1.08, 0.92, 1.0);
  group.add(ringMesh);

  const beadGeo = new THREE.SphereGeometry(0.095, 28, 28);
  const beadMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0x6d0b35),
    emissive: new THREE.Color(0xb3245f),
    emissiveIntensity: 0.85,
    roughness: 0.14,
    metalness: 0.1,
    clearcoat: 1.0,
  });
  const beadMesh = new THREE.Mesh(beadGeo, beadMat);
  beadMesh.position.set(0.23, 0.02, 0.05);
  group.add(beadMesh);

  const innerAuraGeo = new THREE.SphereGeometry(0.38, 24, 24);
  const innerAuraMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xff4d79),
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
  });
  const innerAura = new THREE.Mesh(innerAuraGeo, innerAuraMat);
  innerAura.scale.set(1.15, 0.68, 1.15);
  group.add(innerAura);

  const outerAuraGeo = new THREE.SphereGeometry(0.58, 24, 24);
  const outerAuraMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0xffb347),
    transparent: true,
    opacity: 0.08,
    depthWrite: false,
  });
  const outerAura = new THREE.Mesh(outerAuraGeo, outerAuraMat);
  outerAura.scale.set(1.15, 0.65, 1.15);
  group.add(outerAura);

  return { group, ringMat, beadMat, innerAuraMat, outerAuraMat };
}

/**
 * Procedural soft radial shadow / caustic texture for studio porcelain planes.
 */
export function createSoftShadowTexture(
  innerColor = 'rgba(11, 12, 14, 0.16)',
  midColor = 'rgba(179, 36, 95, 0.05)'
) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const grad = ctx.createRadialGradient(cx, cx, 4, cx, cx, cx);
  grad.addColorStop(0, innerColor);
  grad.addColorStop(0.45, midColor);
  grad.addColorStop(1, 'rgba(245, 245, 242, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
