"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

type Props = { manual: number | null; replayKey: number; onProgress?: (p: number) => void };

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const back = (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2);
const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

function padShape(bw: number, bh: number, ww: number, wh: number) {
  const s = new THREE.Shape();
  s.moveTo(0, -bh);
  s.quadraticCurveTo(bw, -bh, bw, -bh + bw);
  if (ww) {
    s.lineTo(bw, -wh - 0.16);
    s.quadraticCurveTo(bw, -wh, bw + 0.2, -wh);
    s.quadraticCurveTo(ww, -wh, ww, -wh + 0.22);
    s.lineTo(ww, wh - 0.22);
    s.quadraticCurveTo(ww, wh, bw + 0.2, wh);
    s.quadraticCurveTo(bw, wh, bw, wh + 0.16);
  }
  s.lineTo(bw, bh - bw);
  s.quadraticCurveTo(bw, bh, 0, bh);
  s.quadraticCurveTo(-bw, bh, -bw, bh - bw);
  if (ww) {
    s.lineTo(-bw, wh + 0.16);
    s.quadraticCurveTo(-bw, wh, -bw - 0.2, wh);
    s.quadraticCurveTo(-ww, wh, -ww, wh - 0.22);
    s.lineTo(-ww, -wh + 0.22);
    s.quadraticCurveTo(-ww, -wh, -bw - 0.2, -wh);
    s.quadraticCurveTo(-bw, -wh, -bw, -wh - 0.16);
  }
  s.lineTo(-bw, -bh + bw);
  s.quadraticCurveTo(-bw, -bh, 0, -bh);
  return s;
}

function buildScene() {
  let seed = 11;
  const rnd = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  const PI = Math.PI;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  camera.position.set(0, 0.15, 8.6);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x2e6417, 0.95 * PI));
  const key = new THREE.DirectionalLight(0xfff6e6, 1.7 * PI);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const rimLight = new THREE.DirectionalLight(0xf1d77a, 1.3 * PI);
  rimLight.position.set(4, 2, -4);
  scene.add(rimLight);
  const fill = new THREE.DirectionalLight(0xffffff, 0.35 * PI);
  fill.position.set(2, -3, 3);
  scene.add(fill);

  const root = new THREE.Group();
  scene.add(root);

  const cotton = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.92, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(0xffffff) });
  const fuzzMat = new THREE.PointsMaterial({ color: 0xffffff, size: 0.02, transparent: true, opacity: 0.6, depthWrite: false });

  const makeLock = () => {
    const g = new THREE.SphereGeometry(0.5, 80, 60);
    const pos = g.attributes.position as THREE.BufferAttribute;
    const dirs: THREE.Vector3[] = [];
    for (let k = 0; k < 18; k++) dirs.push(new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize());
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      n.copy(v).normalize();
      let d = 0;
      for (const dd of dirs) d += Math.exp((n.dot(dd) - 1) * 10) * 0.17;
      d += Math.sin(n.x * 23 + n.y * 7) * Math.sin(n.y * 19 + n.z * 11) * Math.sin(n.z * 17 + n.x * 5) * 0.014;
      v.copy(n).multiplyScalar(0.46 + d);
      v.y *= 1.22;
      v.z *= 0.9;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, cotton);
    const fp: number[] = [];
    for (let k = 0; k < 1600; k++) {
      const i = Math.floor(rnd() * pos.count);
      v.fromBufferAttribute(pos, i);
      n.copy(v).normalize();
      v.addScaledVector(n, 0.01 + rnd() * rnd() * 0.12);
      fp.push(v.x + (rnd() - 0.5) * 0.03, v.y + (rnd() - 0.5) * 0.03, v.z);
    }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute("position", new THREE.Float32BufferAttribute(fp, 3));
    mesh.add(new THREE.Points(fg, fuzzMat));
    return mesh;
  };

  const gold = new THREE.MeshStandardMaterial({ color: 0xdcb11d, metalness: 0.6, roughness: 0.32, side: THREE.DoubleSide });
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.bezierCurveTo(0.38, 0.35, 0.32, 1.05, 0, 1.55);
  leafShape.bezierCurveTo(-0.32, 1.05, -0.38, 0.35, 0, 0);
  const leafGeo = new THREE.ExtrudeGeometry(leafShape, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 18 });

  const N = 5;
  const locks: THREE.Mesh[] = [];
  const leaves: THREE.Mesh[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * PI * 2;
    const lp = new THREE.Group();
    lp.rotation.z = a;
    root.add(lp);
    const lf = new THREE.Mesh(leafGeo, gold);
    lp.add(lf);
    leaves.push(lf);
    const pv = new THREE.Group();
    pv.rotation.z = a + PI / N;
    root.add(pv);
    const lock = makeLock();
    lock.rotation.y = rnd() * 6;
    pv.add(lock);
    locks.push(lock);
  }

  // burst particles
  const PC = 320;
  const pp: number[] = [];
  const pc: number[] = [];
  const pdir: THREE.Vector3[] = [];
  const cw = new THREE.Color(0xffffff);
  const cg = new THREE.Color(0xf1d77a);
  for (let i = 0; i < PC; i++) {
    const th = rnd() * PI * 2;
    const el = (rnd() - 0.5) * 0.9;
    pdir.push(new THREE.Vector3(Math.cos(th), Math.sin(th), el).multiplyScalar(0.6 + rnd() * 1.6));
    pp.push(0, 0, 0);
    const c = rnd() < 0.35 ? cg : cw;
    pc.push(c.r, c.g, c.b);
  }
  const pg = new THREE.BufferGeometry();
  pg.setAttribute("position", new THREE.Float32BufferAttribute(pp, 3));
  pg.setAttribute("color", new THREE.Float32BufferAttribute(pc, 3));
  const sparks = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.045, vertexColors: true, transparent: true, opacity: 0, depthWrite: false }));
  root.add(sparks);

  // pad
  const bc = document.createElement("canvas");
  bc.width = bc.height = 64;
  const bx = bc.getContext("2d")!;
  bx.fillStyle = "#ffffff";
  bx.fillRect(0, 0, 64, 64);
  const gr = bx.createRadialGradient(32, 32, 0, 32, 32, 11);
  gr.addColorStop(0, "#9a9a9a");
  gr.addColorStop(1, "#ffffff");
  bx.fillStyle = gr;
  bx.beginPath();
  bx.arc(32, 32, 11, 0, PI * 2);
  bx.fill();
  const bump = new THREE.CanvasTexture(bc);
  bump.wrapS = bump.wrapT = THREE.RepeatWrapping;
  bump.repeat.set(9, 9);
  const padMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.88, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff),
    bumpMap: bump, bumpScale: 0.9, emissive: new THREE.Color(0xffffff), emissiveIntensity: 0,
  });
  const pad = new THREE.Group();
  pad.add(new THREE.Mesh(new THREE.ExtrudeGeometry(padShape(0.42, 1.35, 0.86, 0.36), { depth: 0.04, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 6, curveSegments: 28 }), padMat));
  const pillow = new THREE.Mesh(new THREE.ExtrudeGeometry(padShape(0.3, 1.18, 0, 0), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.09, bevelSize: 0.08, bevelSegments: 8, curveSegments: 28 }), padMat);
  pillow.position.z = 0.06;
  pad.add(pillow);
  const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(padShape(0.36, 1.25, 0, 0).getPoints(80)), new THREE.LineDashedMaterial({ color: 0xdcb11d, dashSize: 0.05, gapSize: 0.045 }));
  ring.computeLineDistances();
  ring.position.z = 0.12;
  pad.add(ring);
  const padRim = new THREE.Mesh(new THREE.ShapeGeometry(padShape(0.52, 1.46, 0.97, 0.47), 28), new THREE.MeshBasicMaterial({ color: 0xdcb11d }));
  padRim.position.z = -0.06;
  pad.add(padRim);

  const gc = document.createElement("canvas");
  gc.width = gc.height = 256;
  const gx = gc.getContext("2d")!;
  const gg = gx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gg.addColorStop(0, "rgba(241,215,122,1)");
  gg.addColorStop(0.35, "rgba(220,177,29,0.75)");
  gg.addColorStop(1, "rgba(220,177,29,0)");
  gx.fillStyle = gg;
  gx.fillRect(0, 0, 256, 256);
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(gc), transparent: true, opacity: 0, depthWrite: false }));
  root.add(glow);
  root.add(pad);

  return { scene, camera, locks, leaves, sparks, pdir, pad, glow, cotton, padMat, N };
}

export default function CottonScene({ manual, replayKey, onProgress }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const manualRef = useRef<number | null>(manual);
  const startRef = useRef(0);
  const progressCb = useRef(onProgress);
  const [failed, setFailed] = useState(false);

  manualRef.current = manual;
  progressCb.current = onProgress;

  useEffect(() => {
    startRef.current = performance.now();
  }, [replayKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    const S = buildScene();
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    startRef.current = performance.now();

    const resize = () => {
      const w = canvas.clientWidth || 1;
      const h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      S.camera.aspect = w / h;
      S.camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    let raf = 0;
    let lastReported = -1;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      const t = (now - startRef.current) / 1000;
      let p: number;
      if (manualRef.current !== null) p = manualRef.current;
      else if (reduce) p = 1;
      else {
        const c = t % 11;
        p = c < 1.4 ? 0 : c < 5 ? eio((c - 1.4) / 3.6) : c < 9 ? 1 : 1 - eio((c - 9) / 2);
      }
      const rounded = Math.round(p * 100);
      if (manualRef.current === null && rounded !== lastReported) {
        lastReported = rounded;
        progressCb.current?.(rounded);
      }

      const pq = clamp((p - 0.42) / 0.5);
      const pe = 1 - Math.pow(1 - pq, 3);
      const dim = 1 - 0.22 * pe;
      S.cotton.color.setRGB(dim, dim * 0.985, dim * 0.95);
      S.padMat.emissiveIntensity = 0.12 * pe;
      S.glow.material.opacity = 0.9 * pe;
      S.glow.position.set(0, 0, -0.1 + 1.2 * pe);
      S.glow.scale.set(3.4 * (0.4 + 0.6 * pe), 4.6 * (0.4 + 0.6 * pe), 1);

      for (let i = 0; i < S.N; i++) {
        const e = back(clamp((p - i * 0.035) / 0.72));
        const L = S.locks[i];
        L.position.set(0, 0.3 + 0.95 * e, -0.35 * e - 0.45 * pe);
        L.rotation.x = 0.35 - 0.75 * e;
        L.scale.setScalar(0.86 + 0.14 * e);
        const le = back(clamp((p - 0.02 - i * 0.02) / 0.68));
        const F = S.leaves[i];
        F.position.set(0, 0.12 + 0.35 * le, -0.55);
        F.rotation.x = 1.25 - 1.45 * le;
        F.scale.setScalar(0.55 + 0.6 * le);
      }

      const bq = clamp((p - 0.12) / 0.6);
      const pos = S.sparks.geometry.attributes.position as THREE.BufferAttribute;
      const dist = 0.2 + bq * 2.2;
      for (let i = 0; i < S.pdir.length; i++) {
        const d = S.pdir[i];
        pos.setXYZ(i, d.x * dist, d.y * dist, d.z * dist);
      }
      pos.needsUpdate = true;
      (S.sparks.material as THREE.PointsMaterial).opacity = Math.sin(Math.PI * bq) * 0.95;

      S.pad.visible = pq > 0.001;
      S.pad.position.set(0, -0.45 + 0.4 * pe, -0.3 + 1.5 * pe);
      S.pad.scale.setScalar(0.12 + 0.78 * pe);

      renderer.render(S.scene, S.camera);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      renderer.dispose();
    };
  }, []);

  return (
    <>
      {failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/images/layer-top.webp" alt="Shudh pure cotton pad" className="hero-fallback" />
      )}
      <canvas
        ref={canvasRef}
        className="hero-canvas"
        role="img"
        aria-label="3D animation: a cotton boll bursts open like a flower and a Shudh pure cotton pad comes forward from it."
      />
    </>
  );
}
