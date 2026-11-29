import { useEffect, useRef } from 'react';

/**
 * 작품의 TouchDesigner 네트워크를 브라우저에서 단순화해 재현한 캔버스.
 * - 구체 위 점(기본 252개)마다 미디어 이미지 창을 붙임 (GPU 포인트 인스턴싱)
 * - 점의 반지름을 시간에 따라 조금씩 흔듦 (노이즈 변위)
 * - 일부 점을 흰 선으로 잇고 붉은 점을 찍음
 * - 주먹 → 15장 중 1장을 무작위로 뽑아 앞으로 확대 + 흔들림
 *
 * mode: "idle" | "face" | "raise" | "explore" | "grab" | "release"
 * interactive: 마우스 좌우 → 회전, 위아래 → 기울기, 누르고 있기 → 주먹
 */

const PRESETS = {
  idle: { spin: 0.14, yawAmp: 0, pitchAmp: 0, zoom: 1, dim: 1 },
  face: { spin: 0.14, yawAmp: 0, pitchAmp: 0, zoom: 1.04, dim: 1 },
  raise: { spin: 0.05, yawAmp: 0.45, pitchAmp: 0.12, zoom: 1.08, dim: 1 },
  explore: { spin: 0, yawAmp: 1.25, pitchAmp: 0.5, zoom: 1.1, dim: 1 },
  grab: { spin: 0.03, yawAmp: 0.15, pitchAmp: 0.05, zoom: 1.02, dim: 0.4 },
  release: { spin: 0.12, yawAmp: 0, pitchAmp: 0, zoom: 1, dim: 1 },
};

const IMAGE_COUNT = 15; // 작품에 쓰인 미디어 이미지 수

// 잡지 표지처럼 보이는 가상 이미지 15장 (배경색, 인물색, 제호색)
const COVERS = [
  ['#f0a9c9', '#2a2223', '#ffffff'],
  ['#d8d6d2', '#3a3836', '#111111'],
  ['#2a2828', '#8d8984', '#e8e6e2'],
  ['#c9a17d', '#3d2c22', '#ffffff'],
  ['#8b1d1d', '#2b0f0f', '#f4efe8'],
  ['#eae6de', '#1d1c1b', '#c8221f'],
  ['#4b5d5c', '#1f2626', '#f2f0ea'],
  ['#b9b5ae', '#2c2b29', '#ffffff'],
  ['#f6d1e1', '#4a3036', '#1a1a1a'],
  ['#1c1b1b', '#5d5955', '#c8221f'],
  ['#a8835f', '#2f241b', '#111111'],
  ['#dcdad5', '#6d6965', '#1a1a1a'],
  ['#6b2a2a', '#1c0d0d', '#ffffff'],
  ['#9db4c4', '#2a333a', '#ffffff'],
  ['#efeae2', '#a29c94', '#111111'],
];

function makeCovers() {
  return COVERS.map(([bg, fig, mast], i) => {
    const c = document.createElement('canvas');
    const w = 60;
    const h = 80;
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    // 인물 실루엣 (머리 + 어깨)
    g.fillStyle = fig;
    const hx = w * (0.42 + ((i * 37) % 17) / 100);
    g.beginPath();
    g.ellipse(hx, h * 0.46, w * 0.15, w * 0.19, 0, 0, Math.PI * 2);
    g.fill();
    g.beginPath();
    g.moveTo(hx - w * 0.42, h);
    g.quadraticCurveTo(hx - w * 0.36, h * 0.66, hx, h * 0.66);
    g.quadraticCurveTo(hx + w * 0.36, h * 0.66, hx + w * 0.42, h);
    g.fill();
    // 제호
    g.fillStyle = mast;
    const letters = 4 + (i % 2);
    const lw = (w - 10) / letters;
    for (let k = 0; k < letters; k++) {
      g.fillRect(5 + k * lw, 5, lw - 2, 11);
    }
    // 표지 문구
    g.globalAlpha = 0.8;
    for (let k = 0; k < 3; k++) {
      g.fillRect(5, h * 0.62 + k * 5, 10 + ((i + k) % 3) * 4, 2);
    }
    g.globalAlpha = 1;
    return c;
  });
}

// 구 표면에 고르게 분포한 점 (피보나치) + 반지름에 노이즈
function makePoints(n) {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const big = Math.random() < 0.06;
    pts.push({
      x: Math.cos(th) * r,
      y,
      z: Math.sin(th) * r,
      rad: 0.55 + Math.sqrt(Math.random()) * 0.45,
      phase: Math.random() * Math.PI * 2,
      img: (Math.random() * IMAGE_COUNT) | 0,
      size: big ? 1.9 + Math.random() * 0.6 : 0.55 + Math.random() * 0.8,
    });
  }
  return pts;
}

export default function MediaSphere({
  mode = 'idle',
  interactive = false,
  density = 1,
  centerX = 0.5,
  scale = 1,
  className = '',
}) {
  const canvasRef = useRef(null);
  const modeRef = useRef(mode);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const covers = makeCovers();

    let W = 0;
    let H = 0;
    let dpr = 1;
    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const isSmall = window.innerWidth < 768;
    const COUNT = Math.round((isSmall ? 160 : 252) * density);
    const pts = makePoints(COUNT);

    // 흰 연결선: 무작위 순서로 점을 이은 한 줄 + 붉은 점
    const chain = [];
    const chainLen = Math.round(COUNT * 0.32);
    for (let i = 0; i < chainLen; i++) chain.push((Math.random() * COUNT) | 0);
    const redDots = chain.filter((_, i) => i % 5 === 0);

    const cur = { ...PRESETS.idle };
    let t = Math.random() * 100;
    let baseYaw = Math.random() * Math.PI * 2;
    let yawOff = 0;
    let pitchOff = 0;

    // 주먹(선택) 상태
    const pick = { on: false, amt: 0, img: 0, src: 0, timer: 0 };
    const choose = () => {
      pick.img = (Math.random() * IMAGE_COUNT) | 0;
      // 화면 앞쪽에 있는 같은 이미지의 창에서 튀어나오도록
      const same = pts
        .map((p, i) => [p, i])
        .filter(([p]) => p.img === pick.img);
      pick.src = same.length
        ? same[(Math.random() * same.length) | 0][1]
        : (Math.random() * COUNT) | 0;
    };

    let visible = true;

    // 마우스 = 손
    const hand = { x: 0, y: 0, fist: false };
    const onMove = (e) => {
      hand.x = (e.clientX / window.innerWidth - 0.5) * 2;
      hand.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const inside = (e) => {
      const r = canvas.getBoundingClientRect();
      return (
        e.clientX >= r.left &&
        e.clientX <= r.right &&
        e.clientY >= r.top &&
        e.clientY <= r.bottom
      );
    };
    const onDown = (e) => {
      if (!visible || !inside(e) || e.target.closest('a,button')) return;
      hand.fist = true;
      choose();
    };
    const onUp = () => {
      hand.fist = false;
    };
    if (interactive) {
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerdown', onDown);
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
    }

    let raf;
    let last = performance.now();
    const io = new IntersectionObserver(
      ([en]) => (visible = en.isIntersecting),
    );
    io.observe(canvas);

    let prevMode = modeRef.current;

    const frame = (now) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (!visible || W === 0) return;

      const mode = modeRef.current;
      const target = PRESETS[mode] || PRESETS.idle;
      const k = 1 - Math.pow(0.05, dt);
      for (const key in target) cur[key] += (target[key] - cur[key]) * k;

      const slow = reduced ? 0.3 : 1;
      t += dt * slow;
      baseYaw += cur.spin * dt * slow;

      // 목표 회전값 (손 위치) → 떨림 보정(지연 필터)처럼 천천히 따라감
      let ty = Math.sin(t * 0.5) * cur.yawAmp;
      let tp = Math.sin(t * 0.37 + 1) * cur.pitchAmp;
      if (interactive) {
        ty = hand.x * 1.3;
        tp = hand.y * 0.5;
      }
      const f = 1 - Math.pow(0.08, dt);
      yawOff += (ty - yawOff) * f;
      pitchOff += (tp - pitchOff) * f;

      // 주먹 판정: 체험 가이드에서는 잡기 단계 동안 쥐었다 폈다를 반복
      if (mode === 'grab' && prevMode !== 'grab') {
        pick.timer = 0;
        pick.on = true;
        choose();
      }
      prevMode = mode;
      if (mode === 'grab') {
        pick.timer += dt;
        if (pick.on && pick.timer > 2.6) {
          pick.on = false;
          pick.timer = 0;
        } else if (!pick.on && pick.timer > 0.9) {
          pick.on = true;
          pick.timer = 0;
          choose();
        }
      } else if (!interactive) {
        pick.on = false;
      }
      const fist = interactive ? hand.fist : pick.on;
      pick.amt += ((fist ? 1 : 0) - pick.amt) * (1 - Math.pow(0.004, dt));

      const yaw = baseYaw + yawOff;
      const pitch = 0.18 + pitchOff;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);
      const camDist = 3.4;
      const fov = Math.min(W, H) * 1.2 * cur.zoom * scale;
      const cx0 = W * centerX;
      const cy0 = H * 0.5;

      const project = (x, y, z) => {
        const x1 = x * cy - z * sy;
        const z1 = x * sy + z * cy;
        const y1 = y * cp - z1 * sp;
        const z2 = y * sp + z1 * cp + camDist;
        const s = fov / z2;
        return { x: cx0 + x1 * s, y: cy0 - y1 * s, s, z: z2 };
      };

      // 점 투영 (노이즈 변위)
      const proj = new Array(COUNT);
      for (let i = 0; i < COUNT; i++) {
        const p = pts[i];
        const r = p.rad * (1 + Math.sin(t * 0.8 + p.phase) * 0.05);
        proj[i] = project(p.x * r, p.y * r, p.z * r);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#060505';
      ctx.fillRect(0, 0, W, H);

      // 뷰포트 축선
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(70,140,80,0.18)';
      ctx.beginPath();
      ctx.moveTo(cx0, 0);
      ctx.lineTo(cx0, H);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(200,34,31,0.16)';
      ctx.beginPath();
      ctx.moveTo(0, cy0);
      ctx.lineTo(W, cy0);
      ctx.stroke();

      // 흰 연결선
      ctx.strokeStyle = `rgba(235,232,226,${0.32 * cur.dim + 0.06})`;
      ctx.beginPath();
      chain.forEach((idx, i) => {
        const q = proj[idx];
        if (i === 0) ctx.moveTo(q.x, q.y);
        else ctx.lineTo(q.x, q.y);
      });
      ctx.stroke();

      // 이미지 창 (깊이 정렬)
      const order = proj.map((q, i) => i).sort((a, b) => proj[b].z - proj[a].z);
      for (const i of order) {
        const q = proj[i];
        const p = pts[i];
        const depth = Math.min(1, Math.max(0.25, (camDist + 1.2 - q.z) / 2.2));
        const w = 0.075 * p.size * q.s;
        if (w < 1.5) continue;
        const h = w * 1.333;
        const hide = i === pick.src ? 1 - pick.amt : 1;
        ctx.globalAlpha = depth * cur.dim * hide;
        ctx.drawImage(covers[p.img], q.x - w / 2, q.y - h / 2, w, h);
      }
      ctx.globalAlpha = 1;

      // 붉은 점 (빛 번짐)
      for (const idx of redDots) {
        const q = proj[idx];
        const r = Math.max(1.5, q.s * 0.012);
        const grd = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, r * 4);
        grd.addColorStop(0, 'rgba(255,60,50,0.55)');
        grd.addColorStop(1, 'rgba(255,60,50,0)');
        ctx.fillStyle = grd;
        ctx.fillRect(q.x - r * 4, q.y - r * 4, r * 8, r * 8);
        ctx.fillStyle = '#ff2a22';
        ctx.beginPath();
        ctx.arc(q.x, q.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 선택된 창: 제자리에서 앞으로 튀어나와 커지고 흔들림
      if (pick.amt > 0.01) {
        const a = pick.amt;
        const e = 1 - Math.pow(1 - a, 3);
        const from = proj[pick.src];
        const fromW = 0.075 * pts[pick.src].size * from.s;
        const toH = H * 0.55;
        const toW = toH * 0.75;
        const shake = a * Math.min(W, H) * 0.006;
        const x =
          from.x + (cx0 - from.x) * e + Math.sin(t * 31) * shake * (fist ? 1 : 0);
        const y =
          from.y + (cy0 - from.y) * e + Math.cos(t * 27) * shake * (fist ? 1 : 0);
        const w = fromW + (toW - fromW) * e;
        const h = w * 1.333;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(t * 19) * 0.02 * a * (fist ? 1 : 0));
        ctx.shadowColor = 'rgba(255,255,255,0.25)';
        ctx.shadowBlur = 40 * a;
        ctx.drawImage(covers[pick.img], -w / 2, -h / 2, w, h);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = `rgba(255,255,255,${0.7 * a})`;
        ctx.lineWidth = 1;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
        if (w > 70) {
          ctx.globalAlpha = a;
          ctx.font = `500 ${Math.max(9, w * 0.07)}px "JetBrains Mono", monospace`;
          ctx.fillStyle = '#e8453c';
          ctx.textBaseline = 'top';
          ctx.fillText(
            `SYSTEM PICK · ${String(pick.img + 1).padStart(2, '0')} / ${IMAGE_COUNT}`,
            -w / 2,
            h / 2 + 8,
          );
        }
        ctx.restore();
        ctx.globalAlpha = 1;
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      if (interactive) {
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      }
    };
  }, [interactive, density, centerX, scale]);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}
