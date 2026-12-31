import React, { useEffect, useRef } from 'react';
import { useReducedMotion, useSpring } from 'framer-motion';

const VERTEX = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}`;

// Velvet folds as a sum of sines, lit from one side. The mouse carries a soft
// light and pushes the cloth aside as it passes.
const FRAGMENT = `
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform vec2 uSize;
uniform vec2 uMouse;
uniform float uLight;

float folds(float x, float y) {
  float sway = sin(y * 1.7 + uTime * 0.35) * 0.05 + sin(y * 3.1 - uTime * 0.22) * 0.02;
  float s = x + sway * (1.2 - y);
  return sin(s * 11.0) * 0.55
    + sin(s * 23.0 + 1.7 + sin(y * 1.3) * 0.5) * 0.3
    + sin(s * 41.0 + y * 0.6) * 0.12;
}

void main() {
  float aspect = uSize.x / uSize.y;
  vec2 p = vec2(vUv.x * aspect, vUv.y);
  vec2 toMouse = p - vec2(uMouse.x * aspect, uMouse.y);
  float near = exp(-dot(toMouse, toMouse) * 5.0) * uLight;
  p.x += toMouse.x * near * 0.35;

  float e = 0.004;
  float h = folds(p.x, p.y);
  float slope = (folds(p.x + e, p.y) - h) / e;
  float light = 0.5 + 0.5 * dot(normalize(vec2(-slope * 0.09, 1.0)), normalize(vec2(0.65, 0.75)));
  float depth = smoothstep(-1.0, 0.9, h);

  vec3 dark = vec3(0.16, 0.010, 0.028);
  vec3 cloth = vec3(0.68, 0.055, 0.105);
  vec3 sheen = vec3(0.95, 0.24, 0.24);
  vec3 color = mix(dark, cloth, depth * light);
  color += sheen * pow(light, 9.0) * depth * 0.2;
  color *= 0.72 + 0.4 * vUv.y;
  color += (cloth * 0.55 + sheen * 0.16) * near * depth * light;
  gl_FragColor = vec4(color, 1.0);
}`;

const SPRING = { stiffness: 70, damping: 18 };

const Curtain = () => {
  const boxRef = useRef(null);
  const reduced = useReducedMotion();
  const x = useSpring(0.5, SPRING);
  const y = useSpring(0.6, SPRING);
  const light = useSpring(0, { stiffness: 60, damping: 20 });

  useEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined;
    const box = boxRef.current;
    let stopped = false;
    let cleanup = () => {};

    // Loaded on its own, so the form never waits for the picture.
    import('ogl')
      .then(({ Mesh, Program, Renderer, Triangle }) => {
        if (stopped) return;
        const renderer = new Renderer({ dpr: 1, alpha: false });
        const { gl } = renderer;
        const uniforms = {
          uTime: { value: 0 },
          uSize: { value: [1, 1] },
          uMouse: { value: [0.5, 0.6] },
          uLight: { value: 0 },
        };
        const mesh = new Mesh(gl, {
          geometry: new Triangle(gl),
          program: new Program(gl, { vertex: VERTEX, fragment: FRAGMENT, uniforms }),
        });
        let frame = 0;
        let visible = true;

        const render = (time) => {
          frame = 0;
          uniforms.uTime.value = reduced ? 0 : time / 1000;
          uniforms.uMouse.value = [x.get(), y.get()];
          uniforms.uLight.value = light.get();
          renderer.render({ scene: mesh });
          if (!reduced && visible) frame = requestAnimationFrame(render);
        };
        const start = () => {
          if (!frame) frame = requestAnimationFrame(render);
        };

        const sizes = new ResizeObserver(() => {
          renderer.setSize(box.clientWidth, box.clientHeight);
          gl.canvas.style.width = '';
          gl.canvas.style.height = '';
          uniforms.uSize.value = [box.clientWidth, box.clientHeight];
          start();
        });
        // Nothing is drawn while the curtain is off the screen.
        const views = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          if (visible) start();
        });
        const handleMove = (event) => {
          if (event.pointerType !== 'mouse' || reduced) return;
          const rect = box.getBoundingClientRect();
          x.set((event.clientX - rect.left) / rect.width);
          y.set(1 - (event.clientY - rect.top) / rect.height);
          light.set(1);
        };
        const handleLeave = () => light.set(0);

        box.appendChild(gl.canvas);
        gl.canvas.dataset.ready = '';
        sizes.observe(box);
        views.observe(box);
        // The whole section listens, because text sits on top of the cloth.
        const area = box.parentElement;
        area.addEventListener('pointermove', handleMove);
        area.addEventListener('pointerleave', handleLeave);
        cleanup = () => {
          cancelAnimationFrame(frame);
          sizes.disconnect();
          views.disconnect();
          area.removeEventListener('pointermove', handleMove);
          area.removeEventListener('pointerleave', handleLeave);
          gl.canvas.remove();
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        };
      })
      .catch(() => {}); // No WebGL: the CSS curtain stays.

    return () => {
      stopped = true;
      cleanup();
    };
  }, [light, reduced, x, y]);

  return <div ref={boxRef} className="curtain" aria-hidden="true" />;
};

export default Curtain;
