"use client";

import { useEffect, useRef } from "react";

/**
 * OGL-powered floating particle mesh — used behind the Hero.
 * Renders ~300 glowing dots that drift softly (brand red tint).
 * Dynamic import inside useEffect keeps this SSR-safe.
 */
export function OGLBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let animFrame: number;
    let mounted = true;

    async function boot() {
      const { Renderer, Camera, Geometry, Program, Mesh } = await import("ogl");

      const canvas = canvasRef.current;
      if (!canvas || !mounted) return;

      const renderer = new Renderer({
        canvas,
        alpha: true,
        antialias: false,
        dpr: Math.min(devicePixelRatio, 2),
      });
      const gl = renderer.gl;
      gl.clearColor(0, 0, 0, 0);

      const camera = new Camera(gl, { fov: 50 });
      camera.position.set(0, 0, 9);

      const COUNT = 320;
      const positions = new Float32Array(COUNT * 3);
      const randoms   = new Float32Array(COUNT);

      for (let i = 0; i < COUNT; i++) {
        positions[i * 3]     = (Math.random() - 0.5) * 18;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
        randoms[i] = Math.random();
      }

      const geometry = new Geometry(gl, {
        position: { size: 3, data: positions },
        aRandom:  { size: 1, data: randoms },
      });

      const vertex = /* glsl */`
        attribute vec3  position;
        attribute float aRandom;
        uniform mat4    modelViewMatrix;
        uniform mat4    projectionMatrix;
        uniform float   uTime;

        void main() {
          vec3 pos = position;
          float t = uTime * 0.25 + aRandom * 6.2832;
          pos.y += sin(t) * 0.12;
          pos.x += cos(t * 0.8) * 0.07;
          gl_PointSize = 1.8 + sin(uTime * 0.5 + aRandom * 3.14) * 0.4;
          gl_Position  = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
        }
      `;

      const fragment = /* glsl */`
        precision mediump float;
        void main() {
          vec2  uv = gl_PointCoord - 0.5;
          float d  = length(uv);
          if (d > 0.5) discard;
          float a = (0.5 - d) * 2.0 * 0.35;
          gl_FragColor = vec4(0.91, 0.10, 0.17, a);
        }
      `;

      const program = new Program(gl, {
        vertex,
        fragment,
        uniforms: { uTime: { value: 0 } },
        transparent: true,
        depthTest: false,
      });

      const mesh = new Mesh(gl, { mode: gl.POINTS, geometry, program });

      function resize() {
        const parent = canvas!.parentElement;
        const w = parent ? parent.clientWidth  : window.innerWidth;
        const h = parent ? parent.clientHeight : window.innerHeight;
        renderer.setSize(w, h);
        camera.perspective({ aspect: w / h });
      }

      const ro = new ResizeObserver(resize);
      if (canvas.parentElement) ro.observe(canvas.parentElement);
      resize();

      function tick(ms: number) {
        if (!mounted) return;
        animFrame = requestAnimationFrame(tick);
        (program.uniforms as Record<string, { value: number }>).uTime.value = ms * 0.001;
        renderer.render({ scene: mesh, camera });
      }
      animFrame = requestAnimationFrame(tick);

      return () => ro.disconnect();
    }

    const cleanup = boot();

    return () => {
      mounted = false;
      cancelAnimationFrame(animFrame);
      cleanup.then((fn) => fn?.());
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    />
  );
}
