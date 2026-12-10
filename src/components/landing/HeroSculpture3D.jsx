import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  createErythrocyteGeometry,
  createParasiteRingGroup,
  createSoftShadowTexture,
} from '../../utils/bioArt3d.js';

export default function HeroSculpture3D({
  scanProgressRef = null,
  staticProgress = 0,
  className = '',
}) {
  const containerRef = useRef(null);
  const staticRef = useRef(staticProgress);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    staticRef.current = staticProgress;
  }, [staticProgress]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    let renderer;
    let pmrem;
    let roomEnv;
    let envRT;
    let rafId = 0;
    let resizeObserver;
    let intersectionObserver;
    let isVisible = true;

    const disposableGeometries = [];
    const disposableMaterials = [];
    const disposableTextures = [];

    try {
      const width = Math.max(220, container.clientWidth || 460);
      const height = Math.max(220, container.clientHeight || 460);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      renderer.domElement.style.display = 'block';
      renderer.domElement.style.width = '100%';
      renderer.domElement.style.height = '100%';

      const onContextLost = (e) => {
        e.preventDefault();
        setWebglFailed(true);
      };
      renderer.domElement.addEventListener('webglcontextlost', onContextLost);
      container.innerHTML = '';
      container.appendChild(renderer.domElement);

      pmrem = new THREE.PMREMGenerator(renderer);
      roomEnv = new RoomEnvironment();
      envRT = pmrem.fromScene(roomEnv, 0.04);

      const scene = new THREE.Scene();
      scene.environment = envRT.texture;

      const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
      camera.position.set(0, 0.32, 9.4);
      camera.lookAt(0, 0, 0);

      // Studio lighting
      scene.add(new THREE.AmbientLight(0xffffff, 0.74));

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
      keyLight.position.set(4.5, 7.5, 5.5);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xfef7f5, 1.15);
      fillLight.position.set(-5.5, 2.5, 4.0);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffffff, 1.4);
      rimLight.position.set(0.5, 4.0, -6.0);
      scene.add(rimLight);

      const crimsonRimLight = new THREE.PointLight(0xb3245f, 0.45, 11);
      crimsonRimLight.position.set(1.5, 1.0, 2.2);
      scene.add(crimsonRimLight);

      const root = new THREE.Group();
      scene.add(root);

      // Soft studio contact shadow underneath the 3D erythrocyte
      const shadowTex = createSoftShadowTexture(
        'rgba(11, 12, 14, 0.16)',
        'rgba(179, 36, 95, 0.07)'
      );
      disposableTextures.push(shadowTex);
      const shadowGeo = new THREE.PlaneGeometry(3.9, 3.5);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.74,
        depthWrite: false,
      });
      disposableGeometries.push(shadowGeo);
      disposableMaterials.push(shadowMat);
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.set(0, -1.78, 0);
      root.add(shadowPlane);

      // Primary sculptural translucent biconcave erythrocyte
      const cellGeo = createErythrocyteGeometry(1.32);
      disposableGeometries.push(cellGeo);

      const cellMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xec95a6),
        roughness: 0.15,
        metalness: 0.0,
        transmission: 0.64,
        thickness: 1.25,
        ior: 1.38,
        clearcoat: 0.94,
        clearcoatRoughness: 0.09,
        attenuationColor: new THREE.Color(0xc93b6b),
        attenuationDistance: 2.5,
        transparent: true,
      });
      disposableMaterials.push(cellMat);

      const cellMesh = new THREE.Mesh(cellGeo, cellMat);
      cellMesh.rotation.set(0.46, -0.22, 0.14);
      root.add(cellMesh);

      // Internal Giemsa parasite chromatin ring + Grad-CAM focus aura
      const parasite = createParasiteRingGroup({ scale: 1.12 });
      parasite.group.position.set(0.32, 0.04, 0.1);
      cellMesh.add(parasite.group);

      parasite.group.traverse((obj) => {
        if (obj.isMesh) {
          if (obj.geometry) disposableGeometries.push(obj.geometry);
          if (obj.material) disposableMaterials.push(obj.material);
        }
      });

      // Crystal optical scanner ring assembly
      const scanner = new THREE.Group();
      scanner.rotation.set(0.24, -0.14, 0);
      scanner.position.set(0, 0.02, 0.68);
      root.add(scanner);

      const bezelGeo = new THREE.TorusGeometry(1.72, 0.032, 28, 112);
      const bezelMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(0x13151a),
        roughness: 0.22,
        metalness: 0.82,
      });
      disposableGeometries.push(bezelGeo);
      disposableMaterials.push(bezelMat);
      scanner.add(new THREE.Mesh(bezelGeo, bezelMat));

      const hairlineGeo = new THREE.TorusGeometry(1.63, 0.011, 18, 112);
      const hairlineMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xb3245f),
        transparent: true,
        opacity: 0.24,
      });
      disposableGeometries.push(hairlineGeo);
      disposableMaterials.push(hairlineMat);
      scanner.add(new THREE.Mesh(hairlineGeo, hairlineMat));

      const lensGeo = new THREE.CylinderGeometry(1.63, 1.63, 0.04, 72);
      const lensMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xffffff),
        roughness: 0.04,
        metalness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        ior: 1.52,
        reflectivity: 1.0,
        envMapIntensity: 2.2,
        transparent: true,
        opacity: 0.11,
        depthWrite: false,
      });
      disposableGeometries.push(lensGeo);
      disposableMaterials.push(lensMat);
      const lensDisc = new THREE.Mesh(lensGeo, lensMat);
      lensDisc.rotation.x = Math.PI / 2;
      scanner.add(lensDisc);

      // Ambient depth optical micro-particles (layered foreground + midground + deep field)
      const dotGeo = new THREE.SphereGeometry(0.05, 16, 16);
      const dotMatSoft = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xefc0ca),
        roughness: 0.22,
        clearcoat: 0.75,
        transparent: true,
        opacity: 0.58,
      });
      const dotMatGiemsa = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xb3245f),
        roughness: 0.18,
        clearcoat: 0.8,
        transparent: true,
        opacity: 0.34,
      });
      disposableGeometries.push(dotGeo);
      disposableMaterials.push(dotMatSoft, dotMatGiemsa);

      const bokehDots = [
        [-2.4, 1.45, -1.6, 0.95, false],
        [2.5, -1.15, -1.4, 1.15, false],
        [-2.1, -1.45, -1.1, 0.75, true],
        [2.25, 1.5, -1.9, 0.85, true],
        [0.1, 2.25, -2.1, 0.65, false],
        [-2.85, 0.15, -2.4, 0.8, false],
        [2.95, 0.35, -2.2, 0.72, false],
        [-1.35, 2.1, -2.6, 0.58, true],
        [1.45, -2.05, -2.3, 0.62, false],
        [-3.2, -0.95, -2.8, 0.9, false],
        [3.15, 1.2, -2.7, 0.68, false],
        [-0.7, -2.15, -1.8, 0.52, true],
      ].map(([x, y, z, s, accent], idx) => {
        const m = new THREE.Mesh(dotGeo, accent ? dotMatGiemsa : dotMatSoft);
        m.position.set(x, y, z);
        m.scale.setScalar(s);
        root.add(m);
        return { mesh: m, baseX: x, baseY: y, baseZ: z, phase: idx * 0.95, drift: 0.08 + (idx % 3) * 0.03 };
      });

      // Critically-damped spring physics for organic pointer & touch response
      let targetTiltX = 0;
      let targetTiltY = 0;
      let currentTiltX = 0;
      let currentTiltY = 0;
      let velTiltX = 0;
      let velTiltY = 0;
      let touchStartX = null;
      let smoothScan = Math.max(
        scanProgressRef ? Number(scanProgressRef.current) || 0 : 0,
        Number(staticRef.current) || 0
      );

      const handlePointerMove = (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
        targetTiltY = Math.max(-0.38, Math.min(0.38, nx * 0.34));
        targetTiltX = Math.max(-0.28, Math.min(0.28, ny * 0.25));
      };

      const handleTouchStart = (e) => {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      };
      const handleTouchMove = (e) => {
        if (touchStartX === null || e.touches.length !== 1) return;
        const dx = (e.touches[0].clientX - touchStartX) / Math.max(1, window.innerWidth);
        targetTiltY = Math.max(-0.5, Math.min(0.5, dx * 1.25));
      };
      const handleTouchEnd = () => {
        touchStartX = null;
        targetTiltY = 0;
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('touchstart', handleTouchStart, { passive: true });
      window.addEventListener('touchmove', handleTouchMove, { passive: true });
      window.addEventListener('touchend', handleTouchEnd, { passive: true });

      let currentAspect = width / height;

      const updateSize = () => {
        if (!container || !renderer) return;
        const w = Math.max(200, container.clientWidth || 460);
        const h = Math.max(200, container.clientHeight || 460);
        currentAspect = w / h;
        camera.aspect = currentAspect;
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(w, h);
      };

      resizeObserver = new ResizeObserver(updateSize);
      resizeObserver.observe(container);

      // Deprecation-free high-precision timer (replaces THREE.Clock)
      let elapsed = 0;
      let lastNow = performance.now();

      const renderFrame = (now) => {
        if (!isVisible) {
          rafId = 0;
          return;
        }
        const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
        lastNow = now;
        elapsed += dt;
        const t = elapsed;

        const scrollVal = scanProgressRef ? Number(scanProgressRef.current) || 0 : 0;
        const targetScan = Math.max(scrollVal, Number(staticRef.current) || 0);

        // Smooth exponential damping for scroll scan progress
        const scanAlpha = 1 - Math.exp(-7.5 * dt);
        smoothScan += (targetScan - smoothScan) * scanAlpha;

        // Critically-damped spring integration for organic pointer/touch inertia
        const stiffness = 34;
        const damping = 10.5;
        velTiltX += ((targetTiltX - currentTiltX) * stiffness - velTiltX * damping) * dt;
        velTiltY += ((targetTiltY - currentTiltY) * stiffness - velTiltY * damping) * dt;
        currentTiltX += velTiltX * dt;
        currentTiltY += velTiltY * dt;

        // Ensure the full circular optical bezel always fits horizontally on portrait viewports
        const portraitZ = currentAspect < 0.9 ? 6.8 / Math.max(0.42, currentAspect) : 9.4;
        const baseZ = Math.max(9.4, portraitZ);
        const zoomZ = Math.max(5.1, baseZ * 0.56);

        // Organic 3D camera dolly + gentle orbital arc toward the internal parasite locus
        const camAngle = smoothScan * 0.22;
        const currentDist = baseZ - smoothScan * (baseZ - zoomZ);
        camera.position.set(
          Math.sin(camAngle) * 1.15 + smoothScan * 0.16,
          0.32 - smoothScan * 0.26 + Math.sin(t * 0.45) * 0.04,
          currentDist
        );
        camera.lookAt(smoothScan * 0.26, smoothScan * 0.03, smoothScan * 0.08);

        // Organic breath float + pointer spring tilt
        root.position.y = Math.sin(t * 0.95) * 0.075;
        root.position.x = Math.cos(t * 0.55) * 0.035;
        root.rotation.x = currentTiltX;
        root.rotation.y = currentTiltY;

        // Smooth scroll-driven 360-degree cinematic cell turn + gentle idle drift
        cellMesh.rotation.x = 0.44 + Math.sin(t * 0.65) * 0.065 - smoothScan * 0.22;
        cellMesh.rotation.y = -0.22 + Math.cos(t * 0.45) * 0.09 + smoothScan * (Math.PI * 1.15);
        cellMesh.rotation.z = 0.14 + Math.sin(t * 0.5) * 0.035 + smoothScan * 0.18;

        // Scanner lens sweeps cleanly across the cell with subtle counter-tilt
        scanner.position.z = 0.72 - smoothScan * 0.96;
        scanner.rotation.x = 0.22 + smoothScan * 0.16 - currentTiltX * 0.35;
        scanner.rotation.y = -0.14 + smoothScan * 0.12 - currentTiltY * 0.35;
        scanner.scale.setScalar(1 + smoothScan * 0.1);

        // Membrane clears up & internal Giemsa parasite + Grad-CAM glow illuminate
        cellMat.transmission = 0.64 + smoothScan * 0.28;
        parasite.ringMat.emissiveIntensity = 0.18 + smoothScan * 1.85;
        parasite.beadMat.emissiveIntensity = 0.24 + smoothScan * 2.15;
        parasite.innerAuraMat.opacity = 0.04 + smoothScan * 0.46;
        parasite.outerAuraMat.opacity = 0.015 + smoothScan * 0.28;
        hairlineMat.opacity = 0.26 + smoothScan * 0.74;
        crimsonRimLight.intensity = 0.4 + smoothScan * 2.65;
        shadowMat.opacity = 0.74 * (1 - smoothScan * 0.48);

        for (let i = 0; i < bokehDots.length; i += 1) {
          const d = bokehDots[i];
          d.mesh.position.y = d.baseY + Math.sin(t * 0.75 + d.phase) * d.drift;
          d.mesh.position.x = d.baseX + Math.cos(t * 0.48 + d.phase) * (d.drift * 0.6);
          d.mesh.position.z = d.baseZ + smoothScan * 0.35;
        }

        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(renderFrame);
      };

      const startLoop = () => {
        if (!rafId && isVisible) {
          lastNow = performance.now();
          rafId = window.requestAnimationFrame(renderFrame);
        }
      };

      intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          isVisible = Boolean(entry?.isIntersecting);
          if (isVisible) startLoop();
        },
        { threshold: 0.02 }
      );
      intersectionObserver.observe(container);
      startLoop();

      return () => {
        renderer?.domElement?.removeEventListener('webglcontextlost', onContextLost);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('touchstart', handleTouchStart);
        window.removeEventListener('touchmove', handleTouchMove);
        window.removeEventListener('touchend', handleTouchEnd);
        resizeObserver?.disconnect();
        intersectionObserver?.disconnect();
        if (rafId) window.cancelAnimationFrame(rafId);

        disposableGeometries.forEach((g) => g.dispose());
        disposableMaterials.forEach((m) => m.dispose());
        disposableTextures.forEach((tx) => tx.dispose());
        envRT?.dispose();
        roomEnv?.dispose();
        pmrem?.dispose();
        renderer?.dispose();
      };
    } catch {
      setWebglFailed(true);
      return undefined;
    }
  }, [scanProgressRef]);

  if (webglFailed) {
    return (
      <img
        src="/visuals/hero-cell-3d.webp"
        alt="Patung eritrosit 3D bikonkaf translusen dan lensa pemindai optik ParaSight"
        width={640}
        height={640}
        draggable={false}
        className={`h-full w-full select-none object-contain ${className}`}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Visualisasi 3D interaktif sel eritrosit dan lensa pemindai optik AI"
      role="img"
      style={{ touchAction: 'pan-y' }}
      className={`h-full w-full select-none ${className}`}
    />
  );
}
