import { useEffect, useRef } from "react";

const VERT = "attribute vec2 aPos;void main(){gl_Position=vec4(aPos,0.0,1.0);}";

const FRAG = `precision mediump float;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uTime;
uniform float uScroll;
float band(vec2 p){
  float w = sin(p.x*7.2+uTime)+sin(p.y*5.4-uTime*0.72+uScroll*2.4);
  return w*0.5;
}
void main(){
  vec2 uv = gl_FragCoord.xy/uRes;
  vec2 m = vec2(uMouse.x, 1.0-uMouse.y);
  float d = distance(uv, m);
  float w = band(uv+m*0.12);
  vec3 deep = vec3(0.0, 0.275, 0.333);
  vec3 teal = vec3(0.0, 0.486, 0.569);
  vec3 sage = vec3(0.592, 0.682, 0.557);
  vec3 mist = vec3(0.788, 0.847, 0.773);
  vec3 col = mix(deep, teal, smoothstep(0.0, 1.0, uv.y+w*0.08));
  col = mix(col, sage, smoothstep(-0.2, 0.85, w)*0.5);
  col = mix(col, mist, smoothstep(0.46, 0.0, d)*0.42);
  float rule = smoothstep(0.018, 0.0, abs(fract(uv.y*7.0+w*0.05)-0.5)-0.478);
  col += rule*0.045;
  gl_FragColor = vec4(col, 1.0);
}`;

function shader(gl, type, source) {
  const item = gl.createShader(type);
  gl.shaderSource(item, source);
  gl.compileShader(item);
  if (!gl.getShaderParameter(item, gl.COMPILE_STATUS)) {
    gl.deleteShader(item);
    return null;
  }
  return item;
}

export default function HeroField() {
  const ref = useRef(null);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (reduce) return undefined;
    const canvas = ref.current;
    if (!canvas) return undefined;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: false, powerPreference: "high-performance" });
    if (!gl) {
      canvas.style.display = "none";
      return undefined;
    }

    const vs = shader(gl, gl.VERTEX_SHADER, VERT);
    const fs = shader(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      canvas.style.display = "none";
      return undefined;
    }
    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.style.display = "none";
      return undefined;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "uRes");
    const uMouse = gl.getUniformLocation(program, "uMouse");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uScroll = gl.getUniformLocation(program, "uScroll");

    const mouse = { x: 0.72, y: 0.38 };
    const smooth = { x: 0.72, y: 0.38 };
    let raf = 0;
    let visible = true;
    let last = 0;
    const start = performance.now();
    const mobile = window.matchMedia("(max-width: 1023px)").matches;
    const speed = mobile ? 0.28 : 0.45;
    const host = canvas.parentElement;
    let viewWidth = 0;
    let viewHeight = 0;
    let heroHeight = 1;

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      heroHeight = height || 1;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.35);
      const pw = Math.floor(width * dpr);
      const ph = Math.floor(height * dpr);
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
        gl.viewport(0, 0, pw, ph);
      }
      viewWidth = canvas.width;
      viewHeight = canvas.height;
    };

    const draw = (now) => {
      smooth.x += (mouse.x - smooth.x) * 0.18;
      smooth.y += (mouse.y - smooth.y) * 0.18;
      const scrolled = Math.min(1, Math.max(0, window.scrollY / heroHeight));
      gl.uniform2f(uRes, viewWidth, viewHeight);
      gl.uniform2f(uMouse, smooth.x, smooth.y);
      gl.uniform1f(uTime, ((now - start) / 1000) * speed);
      gl.uniform1f(uScroll, scrolled);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const frame = (now) => {
      if (!visible || document.hidden) {
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
      if (mobile && now - last < 32) return;
      last = now;
      draw(now);
    };

    const startLoop = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame);
    };

    let rect = canvas.getBoundingClientRect();
    const onMove = (event) => {
      if (!rect.width || !rect.height) return;
      mouse.x = (event.clientX - rect.left) / rect.width;
      mouse.y = (event.clientY - rect.top) / rect.height;
    };
    const onEnter = () => {
      rect = canvas.getBoundingClientRect();
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) startLoop();
    });
    const ro = new ResizeObserver(resize);
    io.observe(canvas);
    ro.observe(canvas);
    resize();
    host?.addEventListener("pointermove", onMove);
    host?.addEventListener("pointerenter", onEnter);
    const onVisible = () => {
      if (!document.hidden) startLoop();
    };
    document.addEventListener("visibilitychange", onVisible);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host?.removeEventListener("pointermove", onMove);
      host?.removeEventListener("pointerenter", onEnter);
      document.removeEventListener("visibilitychange", onVisible);
      const lose = gl.getExtension("WEBGL_lose_context");
      lose?.loseContext();
    };
  }, [reduce]);

  if (reduce) return null;
  return <canvas ref={ref} className="hero-field" aria-hidden="true" />;
}
