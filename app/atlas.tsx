"use client";
import { useEffect, useRef } from "react";

// A fanned stack of answer sheets. Render only on resize or during the initial reveal.
export default function Atlas() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false,
      release: (() => void) | undefined;
    import("three")
      .then((T) => {
        const host = root.current;
        if (!host || disposed) return;
        let renderer;
        try {
          renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
        } catch {
          return;
        }
        const scene = new T.Scene(),
          camera = new T.OrthographicCamera(-3, 3, 3, -3, 0.1, 50);
        camera.position.set(0, 0, 12);
        const group = new T.Group();
        scene.add(group);
        const materials: InstanceType<typeof T.MeshBasicMaterial>[] = [];
        const geometries: InstanceType<typeof T.BufferGeometry>[] = [];
        function rectangle(
          w: number,
          h: number,
          color: number,
          x: number,
          y: number,
          z: number,
          parent: InstanceType<typeof T.Group>,
        ) {
          const geo = new T.PlaneGeometry(w, h),
            mat = new T.MeshBasicMaterial({ color, side: T.DoubleSide });
          materials.push(mat);
          geometries.push(geo);
          const mesh = new T.Mesh(geo, mat);
          mesh.position.set(x, y, z);
          parent.add(mesh);
        }
        for (let i = 0; i < 6; i++) {
          const sheet = new T.Group();
          group.add(sheet);
          sheet.rotation.z = (i - 2.5) * 0.12;
          sheet.position.set((i - 2.5) * 0.15, i * 0.035, i * 0.07);
          rectangle(
            2.8,
            3.65,
            [0x923551, 0xb75272, 0xd68095, 0xe7acb6, 0xffd1ca, 0xffeedf][i],
            0,
            0,
            0,
            sheet,
          );
          if (i === 5) {
            rectangle(0.32, 0.85, 0x7d1b42, 0.92, 1.4, 0.01, sheet);
            rectangle(1.12, 0.12, 0x691836, -0.52, 0.98, 0.01, sheet);
            for (let row = 0; row < 4; row++) {
              const y = 0.43 - row * 0.46;
              rectangle(
                0.21,
                0.21,
                row === 2 ? 0x8c244b : 0xd5acae,
                -0.94,
                y,
                0.015,
                sheet,
              );
              rectangle(
                1.43 - row * 0.12,
                0.064,
                0xc3979c,
                -0.65 + (1.43 - row * 0.12) / 2,
                y,
                0.015,
                sheet,
              );
            }
          }
        }
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        host.appendChild(renderer.domElement);
        let frame = 0;
        const paint = () => renderer.render(scene, camera);
        const resize = () => {
          const { clientWidth: w, clientHeight: h } = host;
          if (!w || !h) return;
          const height = Math.max(4.8, (4.8 * h) / w);
          camera.top = height / 2;
          camera.bottom = -height / 2;
          camera.right = (height * w) / h / 2;
          camera.left = -camera.right;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
          paint();
        };
        group.rotation.set(-0.22, -0.26, -0.18);
        const observer = new ResizeObserver(resize);
        observer.observe(host);
        resize();
        if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
          const start = performance.now();
          const reveal = (now: number) => {
            const t = Math.min(1, (now - start) / 850);
            group.rotation.z = -0.18 - 0.28 * (1 - t) ** 3;
            paint();
            if (t < 1) frame = requestAnimationFrame(reveal);
          };
          frame = requestAnimationFrame(reveal);
        }
        release = () => {
          cancelAnimationFrame(frame);
          observer.disconnect();
          geometries.forEach((g) => g.dispose());
          materials.forEach((m) => m.dispose());
          renderer.dispose();
          renderer.domElement.remove();
        };
      })
      .catch(() => {});
    return () => {
      disposed = true;
      release?.();
    };
  }, []);
  return <div className="atlas" ref={root} aria-hidden="true" />;
}
