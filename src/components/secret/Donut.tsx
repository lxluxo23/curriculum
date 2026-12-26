import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { AsciiEffect } from 'three/examples/jsm/effects/AsciiEffect.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const FRAME_MS = 1000 / 24; // plenty for ASCII, and far cheaper than 60 fps

interface Props {
  size?: number;
  className?: string;
  /** Sits inside the page: never captures the wheel or vertical swipes. */
  inline?: boolean;
}

/** The ASCII donut: a three.js torus rendered through AsciiEffect. Drag to spin it. */
export default function Donut({ size = 300, className, inline = false }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const host = ref.current;
    if (!host) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 1000);
    camera.position.set(0, 0, 25);

    const renderer = new THREE.WebGLRenderer();
    renderer.setSize(size, size);

    const effect = new AsciiEffect(renderer, ' .:-+*=%@#', { resolution: 0.15, invert: true });
    effect.setSize(size, size);
    const el = effect.domElement;
    el.style.color = '#F3CF86';
    el.style.backgroundColor = 'transparent';
    el.style.fontSize = `${Math.round(size / 30)}px`;
    el.style.lineHeight = `${Math.round(size / 37.5)}px`;
    el.style.fontFamily = 'monospace';
    el.style.fontWeight = 'bold';
    el.style.cursor = 'grab';
    el.setAttribute('aria-hidden', 'true');
    host.appendChild(el);

    const controls = new OrbitControls(camera, el);
    controls.enableDamping = !reduced;
    controls.dampingFactor = 0.05;
    if (inline) {
      controls.enableZoom = false;
      controls.enablePan = false;
      el.style.touchAction = 'pan-y';
    }

    const geometry = new THREE.TorusGeometry(10, 4, 24, 48);
    const material = new THREE.MeshPhongMaterial({ color: 0xf3cf86, flatShading: true, shininess: 150 });
    const donut = new THREE.Mesh(geometry, material);
    scene.add(donut);

    const key = new THREE.PointLight(0xffffff, 2, 0, 0);
    key.position.set(20, 20, 20);
    const back = new THREE.PointLight(0xffffff, 1, 0, 0);
    back.position.set(-20, -20, -20);
    scene.add(key, back, new THREE.AmbientLight(0x404040));

    const draw = () => effect.render(scene, camera);
    const pose = (time: number) => {
      donut.rotation.y = time;
      donut.rotation.x = Math.sin(time * 0.5) * 0.3;
      donut.rotation.z = Math.cos(time * 0.3) * 0.2;
      const breathe = 1 + Math.sin(time * 2) * 0.02;
      donut.scale.set(breathe, breathe, breathe);
      donut.position.y = Math.sin(time * 0.5) * 2;
      donut.position.x = Math.cos(time * 0.3) * 2;
    };

    let frame = 0;
    let observer: IntersectionObserver | undefined;

    if (reduced) {
      // One still frame; it only redraws when someone drags it.
      pose(0.6);
      controls.addEventListener('change', draw);
      draw();
    } else {
      let time = 0;
      let last = 0;
      const animate = (now: number) => {
        frame = requestAnimationFrame(animate);
        const elapsed = now - last;
        if (elapsed < FRAME_MS - 2) return;
        last = now;
        time += Math.min(elapsed, 100) * 0.0012;
        pose(time);
        controls.update();
        draw();
      };
      // Spin only while on screen.
      observer = new IntersectionObserver((records) => {
        cancelAnimationFrame(frame);
        if (records[records.length - 1].isIntersecting) frame = requestAnimationFrame(animate);
      });
      observer.observe(host);
    }

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      controls.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      host.replaceChildren();
    };
  }, [size, inline, reduced]);

  return <div ref={ref} className={className ?? 'secret-canvas secret-donut'} style={{ width: size, height: size }} />;
}
