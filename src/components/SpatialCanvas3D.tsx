"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

interface SpatialCanvas3DProps {
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  depthEnabled: boolean;
}

export default function SpatialCanvas3D({
  pointerRef,
  depthEnabled,
}: SpatialCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const depthEnabledRef = useRef(depthEnabled);

  useEffect(() => {
    depthEnabledRef.current = depthEnabled;
  }, [depthEnabled]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);

    const camera = new THREE.PerspectiveCamera(
      45,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.set(0, 0, 14);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 1);
    container.appendChild(renderer.domElement);

    // Ultra-minimal architectural monochrome depth motes (no figures or artwork)
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 18 - 4;
    }

    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const particleMaterial = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.032,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
    });

    const points = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(points);
let animationFrameId = 0;
    let currentX = 0;
    let currentY = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = window.requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      const targetX = depthEnabledRef.current ? pointerRef.current.x : 0;
      const targetY = depthEnabledRef.current ? pointerRef.current.y : 0;

      currentX += (targetX - currentX) * 0.045;
      currentY += (targetY - currentY) * 0.045;

      camera.position.x = currentX * 1.4;
      camera.position.y = -currentY * 0.85;
      camera.lookAt(0, 0, -2);

      points.rotation.y = elapsed * 0.015 + currentX * 0.08;
      points.rotation.x = currentY * 0.05;
renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      window.cancelAnimationFrame(animationFrameId);
      particleGeometry.dispose();
      particleMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [pointerRef]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 z-0 pointer-events-none bg-[#000000]"
    />
  );
}
