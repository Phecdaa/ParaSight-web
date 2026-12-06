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
      renderer.toneMappingExposure = 1.08;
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
      camera.position.set(0, 0.32, 7.25);
      camera.lookAt(0, 0, 0);

      // Studio lighting
      scene.add(new THREE.AmbientLight(0xffffff, 0.72));

      const keyLight = new THREE.DirectionalLight(0xffffff, 2.35);
      keyLight.position.set(4.5, 7.5, 5.5);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(0xfef7f5, 1.1);
      fillLight.position.set(-5.5, 2.5, 4.0);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(0xffffff, 1.35);
      rimLight.position.set(0.5, 4.0, -6.0);
      scene.add(rimLight);

      const crimsonRimLight = new THREE.PointLight(0xb3245f, 0.4, 10);
      crimsonRimLight.position.set(1.5, 1.0, 2.2);
      scene.add(crimsonRimLight);

      const root = new THREE.Group();
      scene.add(root);

      // Soft studio contact shadow underneath the 3D erythrocyte
      const shadowTex = createSoftShadowTexture(
        'rgba(11, 12, 14, 0.16)',
        'rgba(179, 36, 95, 0.06)'
      );
      disposableTextures.push(shadowTex);
      const shadowGeo = new THREE.PlaneGeometry(3.8, 3.4);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
      });
      disposableGeometries.push(shadowGeo);
      disposableMaterials.push(shadowMat);
      const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
      shadowPlane.rotation.x = -Math.PI / 2;
      shadowPlane.position.set(0, -1.75, 0);
      root.add(shadowPlane);

      // Primary sculptural translucent biconcave erythrocyte
      const cellGeo = createErythrocyteGeometry(1.32);
      disposableGeometries.push(cellGeo);

      const cellMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xec95a6),
        roughness: 0.16,
        metalness: 0.0,
        transmission: 0.64,
        thickness: 1.25,
        ior: 1.38,
        clearcoat: 0.92,
        clearcoatRoughness: 0.1,
        attenuationColor: new THREE.Color(0xc93b6b),
        attenuationDistance: 2.6,
        transparent: true,
      });
      disposableMaterials.push(cellMat);

      const cellMesh = new THREE.Mesh(cellGeo, cellMat);
      cellMesh.rotation.set(0.46, -0.22, 0.14);
      root.add(cellMesh);

      // Internal Giemsa parasite chromatin ring + Grad-CAM focus aura
      const parasite = createParasiteRingGroup({ scale: 1.1 });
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
        roughness: 0.24,
        metalness: 0.78,
      });
      disposableGeometries.push(bezelGeo);
      disposableMaterials.push(bezelMat);
      scanner.add(new THREE.Mesh(bezelGeo, bezelMat));

      const hairlineGeo = new THREE.TorusGeometry(1.63, 0.011, 18, 112);
      const hairlineMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0xb3245f),
        transparent: true,
        opacity: 0.22,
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

      // Subtle ambient depth micro-spheres
      const dotGeo = new THREE.SphereGeometry(0.055, 16, 16);
      const dotMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(0xefc0ca),
        roughness: 0.25,
        clearcoat: 0.7,
        transparent: true,
        opacity: 0.55,
      });
      disposableGeometries.push(dotGeo);
      disposableMaterials.push(dotMat);

      const bokehDots = [
        [-2.2, 1.3, -1.6, 0.9],
        [2.3, -1.1, -1.4, 1.1],
        [-2.0, -1.35, -1.2, 0.7],
        [2.05, 1.4, -1.8, 0.85],
        [0.0, 2.15, -2.0, 0.65],
        [-2.6, 0.1, -2.2, 0.75],
      ].map(([x, y, z, s], idx) => {
        const m = new THREE.Mesh(dotGeo, dotMat);
        m.position.set(x, y, z);
        m.scale.setScalar(s);
        root.add(m);
        return { mesh: m, baseY: y, phase: idx * 1.1 };
      });

      // Smooth pointer, touch-drag & scan state
      let targetTiltX = 0;
      let targetTiltY = 0;
      let currentTiltX = 0;
      let currentTiltY = 0;
      let touchStartX = null;
      let smoothScan = Math.max(
        scanProgressRef ? Number(scanProgressRef.current) || 0 : 0,
        Number(staticRef.current) || 0
      );

      const handlePointerMove = (e) => {
        if (e.pointerType && e.pointerType !== 'mouse') return;
        const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
        const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
        targetTiltY = Math.max(-0.28, Math.min(0.28, nx * 0.25));
        targetTiltX = Math.max(-0.22, Math.min(0.22, ny * 0.2));
      };

      const handleTouchStart = (e) => {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
        }
      };
      const handleTouchMove = (e) => {
        if (touchStartX === null || e.touches.length !== 1) return;
        const dx = (e.touches[0].clientX - touchStartX) / Math.max(1, window.innerWidth);
        targetTiltY = Math.max(-0.45, Math.min(0.45, dx * 1.1));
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

      const clock = new THREE.Clock();

      const renderFrame = () => {
        if (!isVisible) {
          rafId = 0;
          return;
        }
        const t = clock.getElapsedTime();
        const scrollVal = scanProgressRef ? Number(scanProgressRef.current) || 0 : 0;
        const targetScan = Math.max(scrollVal, Number(staticRef.current) || 0);

        smoothScan += (targetScan - smoothScan) * 0.1;
        currentTiltX += (targetTiltX - currentTiltX) * 0.08;
        currentTiltY += (targetTiltY - currentTiltY) * 0.08;

        // Ensure the full circular optical bezel always fits horizontally on portrait viewports
        const portraitZ = currentAspect < 0.9 ? 6.8 / Math.max(0.42, currentAspect) : 9.4;
        const baseZ = Math.max(9.4, portraitZ);
        const zoomZ = Math.max(5.4, baseZ * 0.62);

        // True 3D camera dolly zoom toward internal parasite locus as scroll advances
        camera.position.set(
          smoothScan * 0.2,
          0.32 - smoothScan * 0.24,
          baseZ - smoothScan * (baseZ - zoomZ)
        );
        camera.lookAt(smoothScan * 0.24, smoothScan * 0.03, smoothScan * 0.08);

        // Idle float + pointer/touch tilt
        root.position.y = Math.sin(t * 1.1) * 0.055;
        root.rotation.x = currentTiltX;
        root.rotation.y = currentTiltY;

        cellMesh.rotation.x = 0.46 + Math.sin(t * 0.7) * 0.045 - smoothScan * 0.08;
        cellMesh.rotation.y = -0.22 + Math.cos(t * 0.55) * 0.07 + smoothScan * 0.42;

        // Scanner lens sweeps cleanly through cell & scales slightly during zoom
        scanner.position.z = 0.68 - smoothScan * 0.86;
        scanner.rotation.x = 0.24 + smoothScan * 0.14;
        scanner.rotation.y = -0.14 + smoothScan * 0.08;
        scanner.scale.setScalar(1 + smoothScan * 0.08);

        // Membrane clears up & internal Giemsa parasite + Grad-CAM glow illuminate
        cellMat.transmission = 0.64 + smoothScan * 0.26;
        parasite.ringMat.emissiveIntensity = 0.15 + smoothScan * 1.65;
        parasite.beadMat.emissiveIntensity = 0.2 + smoothScan * 1.95;
        parasite.innerAuraMat.opacity = 0.03 + smoothScan * 0.42;
        parasite.outerAuraMat.opacity = 0.01 + smoothScan * 0.24;
        hairlineMat.opacity = 0.24 + smoothScan * 0.76;
        crimsonRimLight.intensity = 0.35 + smoothScan * 2.4;
        shadowMat.opacity = 0.72 * (1 - smoothScan * 0.45);

        for (let i = 0; i < bokehDots.length; i += 1) {
          const d = bokehDots[i];
          d.mesh.position.y = d.baseY + Math.sin(t * 0.9 + d.phase) * 0.08;
        }

        renderer.render(scene, camera);
        rafId = window.requestAnimationFrame(renderFrame);
      };

      const startLoop = () => {
        if (!rafId && isVisible) {
          clock.getDelta();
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
