import { useRef, useState, useEffect } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useInView,
  useMotionValue,
  AnimatePresence,
} from 'motion/react';
import MediaSphere from './components/MediaSphere.jsx';
import { GestureIcon } from './components/GestureIcon.jsx';

const img = (name) => `${import.meta.env.BASE_URL}images/${name}.jpg`;
const ease = [0.22, 1, 0.36, 1];

const TITLE = 'The Media Singularity';
const TITLE_LINES = ['The Media', 'Singularity'];
const SUBTITLE = 'Media Visibility × Public Perception × Illusion of Choice';

/* ───────────────────────── 공통 ───────────────────────── */

function Reveal({ children, delay = 0, y = 24, className = '', as = 'div' }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 1, delay, ease }}
    >
      {children}
    </M>
  );
}

function Eyebrow({ children, className = '' }) {
  return (
    <Reveal
      className={`flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.25em] ${className}`}
    >
      <span className="h-px w-8 bg-current opacity-50" />
      {children}
    </Reveal>
  );
}

/** 마우스 위치에 따라 3D로 기울어지는 카드 */
function Tilt({ children, max = 10, className = '' }) {
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 150, damping: 18 });
  const sry = useSpring(ry, { stiffness: 150, damping: 18 });
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * max * 2);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * max * 2);
  };
  const onLeave = () => {
    rx.set(0);
    ry.set(0);
  };
  return (
    <motion.div
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      style={{
        rotateX: srx,
        rotateY: sry,
        transformPerspective: 900,
        transformStyle: 'preserve-3d',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ───────────────────────── 네비게이션 ───────────────────────── */

function Nav() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const links = [
    ['#about', '작품'],
    ['#before', '시작하기 전에'],
    ['#guide', '체험 가이드'],
    ['#read', '화면 읽기'],
  ];
  return (
    <>
      <motion.div
        style={{ scaleX }}
        className="fixed inset-x-0 top-0 z-50 h-px origin-left bg-red"
      />
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 mix-blend-difference">
        <div className="flex items-center justify-between px-6 py-5 text-white md:px-12">
          <a
            href="#top"
            className="pointer-events-auto font-mono text-[11px] tracking-[0.3em]"
          >
            {TITLE.toUpperCase()}
            <span className="hidden sm:inline"> — VISITOR GUIDE</span>
          </a>
          <nav className="pointer-events-auto hidden gap-8 font-mono text-[11px] md:flex">
            {links.map(([href, label]) => (
              <a
                key={href}
                href={href}
                className="opacity-60 transition-opacity hover:opacity-100"
              >
                {label}
              </a>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}

/* ───────────────────────── 히어로 ───────────────────────── */

/** 방송처럼 흘러가는 타임코드 (HH:MM:SS:FF) */
function LiveTimecode() {
  const ref = useRef(null);
  useEffect(() => {
    const start = performance.now();
    let raf;
    const pad = (n) => String(n).padStart(2, '0');
    const tick = (now) => {
      const t = (now - start) / 1000;
      const f = Math.floor((t % 1) * 30);
      const s = Math.floor(t) % 60;
      const m = Math.floor(t / 60) % 60;
      const h = Math.floor(t / 3600);
      if (ref.current)
        ref.current.textContent = `${pad(h)}:${pad(m)}:${pad(s)}:${pad(f)}`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <span className="flex items-center gap-2">
      <span className="h-1.5 w-1.5 animate-blink rounded-full bg-red-bright" />
      LIVE
      <span ref={ref} className="tabular-nums text-paper/60">
        00:00:00:00
      </span>
    </span>
  );
}

function Hero() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  // 스크롤하면 화면이 뒤로 눕듯 기울어지며 멀어짐
  // 모바일은 머무는 구간(섹션 높이)과 기울기를 줄여 바로 넘어가는 느낌으로
  const [isMobile] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 767px)').matches,
  );
  const [isWide] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(min-width: 1280px)').matches,
  );
  const rotX = useTransform(scrollYProgress, [0, 1], [0, isMobile ? 14 : 38]);
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    [1, isMobile ? 0.9 : 0.72],
  );
  const radius = useTransform(scrollYProgress, [0, 0.4], [0, 4]);
  const textY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const fade = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section
      id="top"
      ref={ref}
      className="relative h-[108svh] bg-ink md:h-[130svh]"
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden [perspective:1400px]">
        <motion.div
          style={{
            rotateX: rotX,
            scale,
            borderRadius: radius,
            transformOrigin: '50% 100%',
          }}
          className="absolute inset-0 overflow-hidden bg-ink"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 2.4 }}
        >
          <MediaSphere
            interactive
            centerX={isMobile ? 0.5 : isWide ? 0.7 : 0.76}
            scale={isMobile || isWide ? 1 : 0.82}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink via-ink/50 to-transparent" />
        </motion.div>

        {/* 영화적 비네팅 + 필름 그레인 */}
        <div className="pointer-events-none absolute inset-0 z-[1] bg-[radial-gradient(ellipse_at_60%_50%,transparent_35%,rgba(0,0,0,0.75)_100%)]" />
        <div className="grain pointer-events-none absolute inset-0 z-[1]" />

        <motion.div
          style={{ opacity: fade }}
          className="pointer-events-none absolute inset-0 z-[2]"
        >
          {/* 액자 프레임 + 모서리 크롭마크 */}
          <motion.div
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 1.6, ease }}
            className="absolute inset-4 border border-paper/[0.07] md:inset-6"
          >
            {[
              'left-0 top-0 border-l border-t',
              'right-0 top-0 border-r border-t',
              'left-0 bottom-0 border-l border-b',
              'right-0 bottom-0 border-r border-b',
            ].map((pos) => (
              <span
                key={pos}
                className={`absolute h-4 w-4 -m-px border-paper/60 ${pos}`}
              />
            ))}
          </motion.div>

          {/* 오른쪽 세로 부제 */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.2, duration: 1.2 }}
            className="absolute right-9 top-1/2 hidden -translate-y-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.15em] text-paper/35 [writing-mode:vertical-rl] xl:block"
          >
            {SUBTITLE}
          </motion.p>
        </motion.div>

        <motion.div
          style={{ y: textY, opacity: fade }}
          className="relative z-10 flex h-full flex-col justify-between px-8 pb-12 pt-20 md:px-16 md:pb-14 md:pt-24"
        >
          {/* 제목 위치 유지를 위한 빈 자리 */}
          <div aria-hidden="true" className="pb-3 font-mono text-[10px]">
            &nbsp;
          </div>

          <div>
            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.05em' }}
              animate={{ opacity: 1, letterSpacing: '0.2em' }}
              transition={{ delay: 0.5, duration: 1.8, ease }}
              className="font-mono text-[10px] uppercase leading-relaxed text-red-bright md:text-[10px] xl:text-[11px]"
            >
              {/* 줄바꿈이 구절 단위로만 일어나도록 (× 는 다음 구절에 붙임) */}
              {SUBTITLE.split(' × ').map((part, i) => (
                <span key={part} className="inline-block whitespace-nowrap">
                  {i > 0 && <>×&nbsp;</>}
                  {part}
                  {i < 2 && <>&nbsp;</>}
                </span>
              ))}
            </motion.p>
            <h1 className="mt-5 font-serif text-[13vw] font-normal leading-[0.98] tracking-[-0.03em] md:text-[5rem] lg:text-[5.5rem] xl:text-[7rem]">
              {TITLE_LINES.map((line, li) => (
                <span key={li} className="flex items-end">
                  {line.split('').map((ch, ci) => {
                    const i = TITLE_LINES.slice(0, li).join('').length + ci;
                    return (
                      <span
                        key={ci}
                        className="inline-block overflow-hidden pb-[0.08em]"
                      >
                        <motion.span
                          initial={{ y: '110%', rotateX: -60 }}
                          animate={{ y: '0%', rotateX: 0 }}
                          transition={{
                            delay: 0.7 + i * 0.05,
                            duration: 1.3,
                            ease,
                          }}
                          style={{
                            transformOrigin: '50% 100%',
                            display: 'inline-block',
                          }}
                          className={ch === ' ' ? 'w-[0.28em]' : ''}
                        >
                          {ch}
                        </motion.span>
                      </span>
                    );
                  })}
                </span>
              ))}
            </h1>

            {/* 붉은 선 스윕 */}
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 1.6, duration: 1.4, ease }}
              className="mt-8 h-px w-40 origin-left bg-gradient-to-r from-red-bright to-transparent md:w-64"
            />

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.8, duration: 1, ease }}
              className="mt-6 max-w-2xl font-serif text-[17px] leading-relaxed text-paper/80 md:text-xl lg:max-w-none"
            >
              <span className="lg:whitespace-nowrap">
                미디어가 무엇을 보이게 하고, 무엇을 키우고, 무엇을 가릴지
                정한다면
              </span>
              <br />
              우리가 아는 현실은 진짜일까?
            </motion.p>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2, duration: 1 }}
            className="flex items-end justify-between gap-6"
          >
            {/* 작품 캡션 (wall label) */}
            <dl className="grid max-w-md grid-cols-[auto_1fr] gap-x-5 gap-y-1 text-[12px] text-paper/55">
              <dt className="font-mono text-paper/35">작품</dt>
              <dd>{TITLE}, 2026</dd>
              <dt className="font-mono text-paper/35">형식</dt>
              <dd>실시간 인터랙티브 영상, 손 추적</dd>
              <dt className="font-mono text-paper/35">도구</dt>
              <dd>TouchDesigner × MediaPipe</dd>
              <dt className="font-mono text-paper/35">작가</dt>
              <dd>D조 — 김화랑, 김나현, 최현아, YuXuanMing, ZhangLanDan</dd>
            </dl>
            <div className="hidden shrink-0 flex-col items-end gap-5 md:flex">
              <a
                href="#before"
                className="group hidden shrink-0 items-center gap-3 rounded-full border border-paper/25 px-5 py-3 text-sm text-paper/90 backdrop-blur transition-colors hover:border-red-bright hover:bg-red-bright/10 md:flex"
              >
                체험 방법 보기
                <span className="inline-block animate-bob">↓</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ───────────────────────── 작품 소개 + 3D 레이어 ───────────────────────── */

const LAYERS = [
  { tag: 'NEWS', text: '먼저 보여 준 장면', who: '뉴스' },
  { tag: 'SNS', text: '자주 보여 준 장면', who: '피드' },
  { tag: 'MAGAZINE', text: '크게 키운 장면', who: '잡지 표지' },
];

function LayerStack() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  // 모바일은 층이 벌어지는 폭을 줄여 위쪽 본문을 침범하지 않게
  const [isMobile] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(max-width: 767px)').matches,
  );
  const gap = useTransform(
    scrollYProgress,
    [0.15, 0.6],
    [14, isMobile ? 70 : 78],
  );
  const rotZ = useTransform(scrollYProgress, [0, 1], [-38, -26]);

  return (
    <div
      ref={ref}
      className="relative mx-auto flex h-[420px] w-full max-w-[520px] items-center justify-center pt-24 [perspective:1600px] md:h-[560px] md:pt-0"
    >
      <motion.div
        style={{ rotateX: 58, rotateZ: rotZ, transformStyle: 'preserve-3d' }}
        className="relative h-[200px] w-[270px] md:h-[260px] md:w-[360px]"
      >
        {/* 가장 아래: 사실 */}
        <div className="absolute inset-0 flex flex-col justify-between bg-paper p-6 shadow-[0_40px_60px_-20px_rgba(0,0,0,0.35)] ring-1 ring-ink/10">
          <p className="font-mono text-[10px] tracking-[0.2em] text-red">
            REALITY · 오늘
          </p>
          <p className="font-serif text-lg leading-snug text-ink md:text-xl">
            편집되기 전, 오늘 일어난{' '}
            <span className="bg-fact px-1">모든 일</span>
          </p>
        </div>
        {LAYERS.map((l, i) => (
          <Layer key={i} l={l} i={i} gap={gap} />
        ))}
      </motion.div>
    </div>
  );
}

function Layer({ l, i, gap }) {
  const z = useTransform(gap, (g) => (i + 1) * g);
  return (
    <motion.div
      style={{ translateZ: z }}
      className="absolute inset-0 flex flex-col justify-between border border-ink/15 bg-sand/80 p-6 backdrop-blur-[2px] shadow-[0_30px_50px_-25px_rgba(0,0,0,0.3)]"
    >
      <p className="font-mono text-[10px] tracking-[0.2em] text-ink/45">
        {l.tag} · {l.who}
      </p>
      <p className="font-serif text-lg text-ink/80 md:text-xl">{l.text}</p>
    </motion.div>
  );
}

function About() {
  return (
    <section
      id="about"
      className="relative bg-wall pb-8 pt-28 text-ink md:py-44"
    >
      <div className="mx-auto grid max-w-7xl items-center gap-16 px-6 md:px-12 lg:grid-cols-2">
        <div>
          <Eyebrow className="text-red">About the work</Eyebrow>
          <Reveal
            as="h2"
            delay={0.05}
            className="mt-6 font-serif text-4xl font-normal leading-[1.12] md:text-6xl"
          >
            보이는 것이
            <br />
            <span className="bg-[linear-gradient(transparent_62%,var(--color-fact)_62%,var(--color-fact)_88%,transparent_88%)]">
              현실
            </span>
            이 될 때
          </Reveal>
          <Reveal
            delay={0.1}
            className="mt-10 max-w-lg space-y-5 text-[15px] leading-[1.9] text-ink/70 md:text-base"
          >
            <p>
              뉴스·SNS·잡지는 매일 현실을 골라 편집해 보여 줍니다. 미디어의 힘은
              무엇을 <em className="not-italic text-ink">먼저</em>,{' '}
              <em className="not-italic text-ink">자주</em> 보여 주고 무엇을{' '}
              <em className="not-italic text-ink">시야에서 지우는지</em>에서
              나옵니다.
            </p>
            <p>
              이 작품은 미디어 이미지 창이 모인 거대한 구체입니다. 당신은 손을
              움직여 구체를 둘러보고, 주먹을 쥐어 창 하나를 꺼낼 수 있습니다.{' '}
              <span className="text-ink">
                단, 어떤 창이 나올지는 시스템이 정합니다.
              </span>
            </p>
          </Reveal>
        </div>
        <LayerStack />
      </div>
    </section>
  );
}

/* ───────────────────────── 시작하기 전에 ───────────────────────── */

const TIPS = [
  {
    icon: 'stand',
    title: '화면 정면에 서세요',
    body: '웹캠이 당신을 볼 수 있는 자리에 섭니다. 화면 오른쪽 아래에 흑백으로 내 모습이 비치면 준비된 것입니다. 한 번에 한 사람씩 체험해 주세요.',
  },
  {
    icon: 'hand',
    title: '한 손만 사용하세요',
    body: '카메라는 한 손의 위치와 주먹을 쥐었는지만 읽습니다. 한 손을 카메라 쪽으로 들어 올려 주세요.',
  },
  {
    icon: 'slow',
    title: '천천히 움직이세요',
    body: '손을 크고 천천히 움직일수록 구체가 부드럽게 따라옵니다. 손이 화면 밖으로 나가면 구체는 가운데로 돌아옵니다.',
  },
];

function Before() {
  return (
    <section id="before" className="bg-wall pb-24 text-ink md:pb-40">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="border-t border-ink/[0.07] pt-16">
          <Eyebrow className="text-red">Before you start</Eyebrow>
          <Reveal
            as="h2"
            delay={0.05}
            className="mt-6 font-serif text-3xl font-normal md:text-5xl"
          >
            시작하기 전에
          </Reveal>
        </div>
        <div className="mt-7 grid gap-px md:mt-14 bg-ink/10 md:grid-cols-3">
          {TIPS.map((t, i) => (
            <motion.div
              key={t.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 0.9, delay: i * 0.12, ease }}
              className="group bg-wall px-8 pb-7 pt-8 transition-colors duration-500 hover:bg-paper md:p-10"
            >
              <div className="flex items-start justify-between">
                <GestureIcon
                  kind={t.icon}
                  className="h-12 w-12 text-ink/80 transition-colors group-hover:text-red"
                />
                <span className="font-mono text-[11px] text-ink/30">
                  0{i + 1}
                </span>
              </div>
              <h3 className="mt-8 text-lg font-semibold md:mt-10">{t.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/60">
                {t.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 체험 가이드 ───────────────────────── */

const STEPS = [
  {
    key: 'face',
    no: '01',
    verb: '마주하기',
    how: '카메라 앞, 화면 정면에 서세요.',
    see: '검은 공간에서 미디어 창이 모인 구체가 스스로 천천히 돕니다. 화면 오른쪽 아래에 흑백으로 내 모습이 비칩니다.',
    voice: '이게 뭐지?',
    think: '시스템은 관객이 없어도 돌아갑니다.',
  },
  {
    key: 'raise',
    no: '02',
    verb: '손 올리기',
    how: '한 손을 카메라를 향해 들어 올려 보세요.',
    see: '손이 잡히는 순간, 구체가 당신의 손을 따라 움직이기 시작합니다.',
    voice: '내가 움직이고 있어!',
    think: '흐름이 손을 따라오는 순간, 주도권을 쥔 것처럼 느껴집니다.',
  },
  {
    key: 'explore',
    no: '03',
    verb: '탐색하기',
    how: '손을 좌우로 움직여 구체를 돌리고, 위아래로 움직여 기울여 보세요.',
    see: '구체가 옆으로 돌며 다른 창들이 앞으로 나오고, 보는 각도가 달라집니다.',
    voice: '저걸 보고 싶은데',
    think: '둘러볼 방향과 시점은 당신이 고를 수 있습니다.',
  },
  {
    key: 'grab',
    no: '04',
    verb: '잡기',
    how: '보고 싶은 창을 향해 주먹을 쥐어 보세요.',
    see: '창 하나가 튀어나와 커지고 흔들립니다. 세게 쥘수록 더 커지고 더 흔들립니다. 하지만 그 창은 15장 중 무작위로 뽑힌 것입니다.',
    voice: '내가 고른 게 아닌데?',
    think: '꺼내 볼 권한은 있지만, 무엇이 나올지는 시스템이 정합니다.',
  },
  {
    key: 'release',
    no: '05',
    verb: '다시 놓기',
    how: '쥐었던 주먹을 천천히 펴 보세요.',
    see: '창이 작아지며 무리 속으로 돌아가고, 구체는 다시 돌기 시작합니다.',
    voice: '움직일 순 있어도, 고를 순 없네',
    think: '그리고 당신은 다시 흐름 속으로 돌아갑니다.',
  },
];

// 단계별 3D 스크린 자세
const POSE = {
  idle: { rotateY: -18, rotateX: 8, scale: 0.94 },
  face: { rotateY: -8, rotateX: 4, scale: 1 },
  raise: { rotateY: -14, rotateX: 6, scale: 1.02 },
  explore: { rotateY: -26, rotateX: 5, scale: 0.98 },
  grab: { rotateY: 0, rotateX: 0, scale: 1.04 },
  release: { rotateY: -12, rotateX: 10, scale: 1 },
};

// 관객 화면(오른쪽 아래 흑백 미리보기) 속 손 위치
const HAND_POS = {
  raise: { x: 0, y: 0, opacity: 1 },
  explore: { x: [-10, 10], y: [3, -3], opacity: 1 },
  grab: { x: 0, y: -2, opacity: 1 },
  release: { x: 0, y: 6, opacity: 0.7 },
};

/** 화면 오른쪽 아래, 흑백으로 비치는 관객의 모습 (메인 화면의 20%) */
function MirrorPreview({ active }) {
  const show = active !== 'idle';
  const hand = HAND_POS[active];
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease }}
          className="absolute bottom-3 right-3 z-10 aspect-[16/9] w-[20%] overflow-hidden bg-[#2b2b2b] ring-1 ring-paper/25"
        >
          <svg viewBox="0 0 64 36" className="h-full w-full">
            <circle cx="32" cy="15" r="5.5" fill="#9a9a9a" />
            <path d="M18 36c1-9 7-13 14-13s13 4 14 13z" fill="#7c7c7c" />
            {hand && (
              <motion.g
                initial={{ opacity: 0, y: 10 }}
                animate={hand}
                transition={{
                  duration: 1.4,
                  repeat: active === 'explore' ? Infinity : 0,
                  repeatType: 'mirror',
                  ease: 'easeInOut',
                }}
              >
                <circle
                  cx="47"
                  cy="13"
                  r={active === 'grab' ? 3 : 3.8}
                  fill="#c4c4c4"
                />
                <path d="M46 16l-2 9" stroke="#8a8a8a" strokeWidth="2.4" />
              </motion.g>
            )}
          </svg>
          <span className="absolute left-1 top-0.5 font-mono text-[6px] text-paper/60 md:text-[7px]">
            YOU
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** 벽 앞에 떠 있는 3D 스크린 — 단계에 따라 각도가 바뀜 */
function Stage({ active }) {
  const step = STEPS.find((s) => s.key === active);
  const pose = POSE[active] || POSE.idle;

  return (
    <div className="relative flex h-full w-full items-center justify-center [perspective:1800px]">
      <motion.div
        animate={pose}
        transition={{ duration: 1.4, ease }}
        style={{ transformStyle: 'preserve-3d' }}
        className="relative aspect-[16/10] w-full max-w-[300px] sm:max-w-[380px] md:max-w-[440px] lg:max-w-[640px]"
      >
        {/* 스크린 */}
        <div className="absolute inset-0 overflow-hidden bg-ink shadow-[0_70px_100px_-40px_rgba(0,0,0,0.55)] ring-1 ring-black">
          <MediaSphere mode={active} density={0.8} />
          <MirrorPreview active={active} />
          <div className="absolute left-4 top-4 z-20 flex items-center gap-2 font-mono text-[10px] text-paper/70">
            <span className="h-1.5 w-1.5 animate-blink rounded-full bg-red-bright" />
            {step ? `LIVE · ${step.no}` : 'STANDBY'}
          </div>
        </div>

        {/* 앞으로 떠 있는 안내 카드 */}
        <AnimatePresence mode="wait">
          {step && (
            <motion.div
              key={step.key}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.5, ease }}
              style={{ translateZ: 90 }}
              className="absolute -bottom-5 -left-3 z-30 flex items-center gap-2.5 bg-paper py-2 pl-2 pr-4 text-ink shadow-[0_30px_50px_-20px_rgba(0,0,0,0.4)] lg:-bottom-8 lg:-left-10 lg:gap-4 lg:py-3 lg:pl-3 lg:pr-6"
            >
              <span className="flex h-9 w-9 items-center justify-center bg-red text-paper lg:h-12 lg:w-12">
                <GestureIcon
                  kind={step.key}
                  className="h-6 w-6 lg:h-8 lg:w-8"
                />
              </span>
              <span>
                <span className="block font-mono text-[9px] tracking-widest text-red lg:text-[10px]">
                  {step.no}
                </span>
                <span className="block font-serif text-sm sm:text-base lg:text-xl">
                  {step.verb}
                </span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* 뒤쪽에 떠 있는 실제 작품 화면 */}
        <motion.figure
          initial={{ opacity: 0 }}
          animate={{ opacity: step ? 1 : 0 }}
          transition={{ duration: 0.6 }}
          style={{ translateZ: 50 }}
          className="absolute -right-10 -top-10 z-20 hidden w-[36%] lg:block"
        >
          <img
            src={img('sphere')}
            alt={`${TITLE} — 실제 작품 화면`}
            className="aspect-[16/10] w-full object-cover shadow-[0_25px_40px_-15px_rgba(0,0,0,0.5)] ring-1 ring-black/40"
          />
          <figcaption className="mt-2 font-mono text-[9px] text-ink/45">
            실제 작품 화면
          </figcaption>
        </motion.figure>
      </motion.div>

      {/* 바닥 그림자 */}
      <div className="pointer-events-none absolute bottom-[8%] left-1/2 h-10 w-[70%] -translate-x-1/2 rounded-[50%] bg-ink/25 blur-2xl" />
    </div>
  );
}

function StepBlock({ step, onActive }) {
  const ref = useRef(null);
  // 모바일은 상단에 스크린이 고정되어 있으므로 활성 기준선을 화면 아래쪽(55%)으로 내림
  const isLg =
    typeof window !== 'undefined' &&
    window.matchMedia('(min-width: 1024px)').matches;
  const inView = useInView(ref, {
    margin: isLg ? '-45% 0px -45% 0px' : '-55% 0px -44% 0px',
  });
  useEffect(() => {
    if (inView) onActive(step.key);
  }, [inView, onActive, step.key]);

  return (
    <div
      ref={ref}
      data-snap
      className="flex min-h-[55vh] flex-col justify-start pb-9 pt-3 md:min-h-[58vh] md:pt-9 lg:min-h-screen lg:justify-center lg:py-14"
    >
      <motion.div
        animate={{ opacity: inView ? 1 : 0.25 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-baseline gap-5">
          <span
            className="font-serif text-[2.5rem] leading-none text-transparent md:text-7xl lg:text-8xl"
            style={{
              WebkitTextStroke: inView
                ? '1px #c8221f'
                : '1px rgba(14,13,13,0.3)',
            }}
          >
            {step.no}
          </span>
        </div>
        <h3 className="mt-1.5 font-serif text-[1.45rem] font-normal md:mt-6 md:text-5xl">
          {step.verb}
        </h3>
        <p className="mt-1.5 text-[14px] leading-relaxed text-ink/85 md:mt-5 md:text-lg">
          {step.how}
        </p>

        {/* 보게 될 것 — 보조 정보 */}
        <div className="mt-4 border-t border-ink/15 pt-3 md:mt-10 md:pt-6">
          <p className="font-mono text-[10px] tracking-[0.2em] text-ink/40">
            보게 될 것
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-ink/65 md:mt-2 md:text-[15px]">
            {step.see}
          </p>
        </div>

        {/* 생각해 볼 것 — 강조 블록 */}
        <motion.div
          animate={
            inView
              ? { opacity: 1, y: 0, scale: 1 }
              : { opacity: 0.6, y: 12, scale: 0.98 }
          }
          transition={{ duration: 0.9, ease }}
          className="relative mt-3 overflow-hidden bg-paper px-4 py-3 text-ink shadow-[0_24px_50px_-30px_rgba(0,0,0,0.25)] ring-1 ring-ink/[0.06] md:mt-8 md:px-9 md:pb-10 md:pt-8"
        >
          {/* 왼쪽 붉은 바 — 활성화되면 위에서 아래로 그려짐 */}
          <motion.span
            animate={{ scaleY: inView ? 1 : 0 }}
            transition={{ duration: 1.1, delay: 0.2, ease }}
            className="absolute inset-y-0 left-0 w-1 origin-top bg-red"
          />
          {/* 큰 따옴표 장식 */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-1 -top-6 select-none font-serif text-[6rem] md:-right-2 md:-top-10 md:text-[10rem] leading-none text-red/10"
          >
            ”
          </span>
          <motion.div
            animate={
              inView
                ? { opacity: 1, filter: 'blur(0px)' }
                : { opacity: 0.4, filter: 'blur(3px)' }
            }
            transition={{ duration: 1, delay: 0.3, ease }}
            className="relative"
          >
            <p className="font-serif text-[15px] leading-[1.55] md:text-[1.7rem]">
              “{step.voice}”
            </p>
            <p className="mt-1.5 text-[12px] leading-relaxed text-red md:mt-4 md:text-[15px]">
              {step.think}
            </p>
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * 체험 가이드 4단계용 빠른 스냅.
 * CSS scroll-snap은 브라우저가 속도를 정해 느리게 느껴지므로,
 * 스크롤이 멈추면 가까운 단계로 직접 짧게(DURATION) 애니메이션한다.
 */
function useFastSnap() {
  useEffect(() => {
    const DURATION = 280; // ms
    const IDLE = 90; // 스크롤이 멈췄다고 판단하는 시간
    let idleTimer;
    let raf;
    let animating = false;

    const targetFor = (el) => {
      const r = el.getBoundingClientRect();
      const isLg = window.matchMedia('(min-width: 1024px)').matches;
      // 데스크톱: 화면 중앙 정렬 / 폰·탭: 고정 스크린 바로 아래 정렬
      return isLg
        ? window.scrollY + r.top + r.height / 2 - window.innerHeight / 2
        : window.scrollY + r.top - window.innerHeight * stickyRatio();
    };

    const cancel = () => {
      if (!animating) return;
      animating = false;
      cancelAnimationFrame(raf);
      document.documentElement.style.scrollBehavior = '';
    };

    const animateTo = (to) => {
      const from = window.scrollY;
      const start = performance.now();
      animating = true;
      document.documentElement.style.scrollBehavior = 'auto';
      const step = (now) => {
        if (!animating) return;
        const t = Math.min((now - start) / DURATION, 1);
        const e = 1 - Math.pow(1 - t, 3); // easeOutCubic
        window.scrollTo(0, from + (to - from) * e);
        if (t < 1) raf = requestAnimationFrame(step);
        else {
          animating = false;
          document.documentElement.style.scrollBehavior = '';
        }
      };
      raf = requestAnimationFrame(step);
    };

    const settle = () => {
      if (animating) return;
      const blocks = document.querySelectorAll('[data-snap]');
      let best = null;
      blocks.forEach((el) => {
        const to = targetFor(el);
        const d = Math.abs(to - window.scrollY);
        if (!best || d < best.d) best = { to, d };
      });
      // 가까울 때만 끌어당김 (다른 섹션은 자유 스크롤)
      if (best && best.d > 2 && best.d < window.innerHeight * 0.3)
        animateTo(best.to);
    };

    const onScroll = () => {
      if (animating) return;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(settle, IDLE);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    // 사용자가 다시 조작하면 스냅 애니메이션 즉시 중단
    window.addEventListener('wheel', cancel, { passive: true });
    window.addEventListener('touchstart', cancel, { passive: true });
    window.addEventListener('keydown', cancel);
    return () => {
      clearTimeout(idleTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('keydown', cancel);
    };
  }, []);
}

/** 폰·탭에서 상단 고정 스크린이 차지하는 화면 높이 비율 (폰 45vh / 탭 42vh) */
function stickyRatio() {
  return window.matchMedia('(min-width: 768px)').matches ? 0.42 : 0.45;
}

/** 지정한 위치까지 부드럽게(easeInOutCubic) 스크롤 */
function scrollToY(to, duration = 650) {
  const from = window.scrollY;
  const start = performance.now();
  const html = document.documentElement;
  html.style.scrollBehavior = 'auto';
  const step = (now) => {
    const t = Math.min((now - start) / duration, 1);
    const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    window.scrollTo(0, from + (to - from) * e);
    if (t < 1) requestAnimationFrame(step);
    else html.style.scrollBehavior = '';
  };
  requestAnimationFrame(step);
}

/** i번째 단계 블록으로 이동 — 데스크톱은 화면 중앙, 폰·탭은 고정 스크린 바로 아래 */
function goToStep(i) {
  const blocks = document.querySelectorAll('[data-snap]');
  const el = blocks[Math.max(0, Math.min(i, blocks.length - 1))];
  if (!el) return;
  const r = el.getBoundingClientRect();
  const isLg = window.matchMedia('(min-width: 1024px)').matches;
  scrollToY(
    isLg
      ? window.scrollY + r.top + r.height / 2 - window.innerHeight / 2
      : window.scrollY + r.top - window.innerHeight * stickyRatio(),
  );
}

function StepNavButton({ dir, disabled, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === 'prev' ? '이전 동작' : '다음 동작'}
      className="group flex h-8 w-8 items-center justify-center rounded-full lg:h-11 lg:w-11 border border-ink/20 bg-paper/70 text-ink backdrop-blur transition-all duration-300 hover:border-red hover:bg-red hover:text-paper disabled:pointer-events-none disabled:opacity-30"
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {dir === 'prev' ? (
          <path
            d="M15 5l-7 7 7 7"
            className="transition-transform group-hover:-translate-x-0.5"
          />
        ) : (
          <path
            d="M9 5l7 7-7 7"
            className="transition-transform group-hover:translate-x-0.5"
          />
        )}
      </svg>
    </button>
  );
}

function Guide() {
  useFastSnap();
  const [active, setActive] = useState('idle');
  const idx = STEPS.findIndex((s) => s.key === active);

  return (
    <section id="guide" className="relative bg-wall text-ink">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <div className="border-t border-ink/[0.07] pt-16">
          <Eyebrow className="text-red">How to experience</Eyebrow>
          <Reveal
            as="h2"
            delay={0.05}
            className="mt-6 font-serif text-3xl font-normal md:text-5xl"
          >
            다섯 단계로 체험해 보세요
          </Reveal>
          <Reveal
            delay={0.1}
            className="mt-5 max-w-xl text-[15px] leading-relaxed text-ink/60"
          >
            마주하고, 손을 올리고, 둘러보고, 잡고, 다시 놓아 보세요. 손으로 고를
            수 있는 것과 고를 수 없는 것이 하나씩 드러납니다.
          </Reveal>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-6 px-6 md:px-12 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
        <div className="sticky top-0 z-20 -mx-6 h-[45vh] bg-wall px-8 pb-[3.25rem] pt-[3.75rem] md:mx-0 md:h-[42vh] md:pb-5 lg:h-screen lg:bg-transparent lg:px-0 lg:py-0">
          <Stage active={active} />
          {/* 진행 표시 + 이전/다음 버튼
              폰: 점 아래에 버튼 / 탭: 점 위에 버튼 / 데스크톱: 각각 따로 배치(lg:contents) */}
          <div className="absolute -bottom-1 right-8 flex flex-col items-end gap-1.5 md:bottom-2 md:flex-col-reverse md:gap-2.5 lg:contents">
            <div className="flex items-center gap-2 sm:gap-3 lg:absolute lg:bottom-16 lg:left-0">
              {STEPS.map((s, i) => (
                <span key={s.key} className="flex items-center gap-1.5">
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
                      i <= idx ? 'bg-red' : 'bg-ink/20'
                    }`}
                  />
                  <span
                    className={`hidden font-mono text-[10px] transition-colors sm:inline ${i === idx ? 'text-ink' : 'text-ink/30'}`}
                  >
                    {s.no}
                  </span>
                </span>
              ))}
            </div>

            <div className="flex items-center gap-2 lg:absolute lg:bottom-14 lg:right-0">
              <StepNavButton
                dir="prev"
                disabled={idx <= 0}
                onClick={() => goToStep(idx - 1)}
              />
              <StepNavButton
                dir="next"
                disabled={idx >= STEPS.length - 1}
                onClick={() => goToStep(idx + 1)}
              />
            </div>
          </div>
        </div>

        <div className="pb-24 lg:pb-48">
          {STEPS.map((s) => (
            <StepBlock key={s.key} step={s} onActive={setActive} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 화면 읽기 ───────────────────────── */

const ELEMENTS = [
  {
    name: '이미지 창',
    body: '미디어가 골라 편집한 현실의 한 조각',
    image: 'points',
  },
  {
    name: '흰 선',
    body: '매체끼리 서로 인용하고 퍼뜨리는 정보의 흐름',
    image: 'lines',
  },
  {
    name: '확대된 창',
    body: '더 자주 노출되어 관심의 중심이 된 이야기',
    image: 'enlarged',
  },
  {
    name: '모여드는 구체',
    body: '정보와 관심이 한곳으로 쏠리는 ‘미디어 특이점’',
    image: 'sphere',
  },
];

function ReadTheScreen() {
  return (
    <section id="read" className="bg-ink pb-16 pt-28 text-paper md:pb-28 md:pt-44">
      <div className="mx-auto max-w-7xl px-6 md:px-12">
        <Eyebrow className="text-red-bright">Reading the screen</Eyebrow>
        <Reveal
          as="h2"
          delay={0.05}
          className="mt-6 font-serif text-3xl font-normal md:text-5xl"
        >
          화면 속 요소들의 의미
        </Reveal>

        <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-16 md:gap-x-10 md:gap-y-16 lg:grid-cols-4 lg:gap-x-6">
          {ELEMENTS.map((el, i) => (
            <motion.article
              key={el.name}
              initial={{ opacity: 0, y: 50, rotateX: 25 }}
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, margin: '-10%' }}
              transition={{ duration: 1.1, delay: i * 0.12, ease }}
              style={{ transformPerspective: 1000 }}
            >
              <Tilt max={12}>
                <div className="relative aspect-[4/5] md:aspect-[16/10] lg:aspect-[4/5] overflow-hidden bg-ink-2 shadow-[0_40px_60px_-30px_rgba(0,0,0,0.9)] ring-1 ring-paper/10">
                  <img
                    src={img(el.image)}
                    alt={`${el.name} — 작품 화면`}
                    loading="lazy"
                    className="h-full w-full scale-110 object-cover"
                  />
                  <span
                    className="absolute left-4 top-4 font-mono text-[10px] text-paper/70"
                    style={{ transform: 'translateZ(30px)' }}
                  >
                    0{i + 1}
                  </span>
                </div>
              </Tilt>
              <h3 className="mt-4 text-[15px] font-semibold md:mt-6 md:text-xl lg:text-lg">
                {el.name}
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed md:mt-2 md:text-[15px] text-paper/55">
                {el.body}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────────────────────── 마무리 ───────────────────────── */

function Closing() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end end'],
  });
  const blur = useTransform(scrollYProgress, [0, 0.8], [12, 0]);
  const filter = useTransform(blur, (b) => `blur(${b}px)`);

  return (
    <section ref={ref} className="relative overflow-hidden bg-ink text-paper">
      <div className="pointer-events-none absolute inset-0 opacity-30">
        <MediaSphere mode="idle" density={0.6} />
      </div>
      <div className="relative mx-auto flex max-w-7xl flex-col justify-center px-6 pb-16 pt-[4.5rem] md:px-12 md:pb-28 md:pt-28">
        <Eyebrow className="text-red-bright">After the experience</Eyebrow>
        <motion.h2
          style={{ filter }}
          className="mt-8 font-serif text-4xl font-normal leading-[1.3] md:text-7xl"
        >
          우리는 쥐었을 뿐,
          <br />
          <span className="text-fact">고른 적은 없다.</span>
        </motion.h2>
        <Reveal
          delay={0.1}
          className="mt-12 max-w-xl space-y-4 text-[15px] leading-[1.9] text-paper/60 md:text-base"
        >
          {/* PC에서는 문장 단위로 줄을 나눔 (모바일은 자연 줄바꿈) */}
          <p>
            당신은 구체를 돌리고 주먹을 쥐어 창 하나를 꺼냈습니다.{' '}
            <br className="hidden md:inline" />
            하지만 그 창은 시스템이 무작위로 고른 것이었습니다.
          </p>
          <p>
            이 작품 역시 우리가 설계한 하나의 미디어입니다.{' '}
            <br className="hidden md:inline" />
            무엇을 보여 줄지 정한 것도 우리였습니다.
          </p>
          <p className="text-paper/85">
            전시장을 나서면 다시 수많은 창이 당신 앞을 돕니다.{' '}
            <br className="hidden md:inline" />
            무언가를 손에 쥐게 된다면 한 번쯤 물어 보세요.
            <br />
            <span className="text-fact">이건 누가 골라 준 것일까?</span>
          </p>
        </Reveal>
        <Reveal
          delay={0.2}
          className="mt-14 flex items-center gap-3 font-mono text-[11px] tracking-[0.25em] text-paper/45"
        ></Reveal>
      </div>

      <footer className="relative border-t border-paper/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-[12px] text-paper/45 md:flex-row md:items-center md:justify-between md:px-12">
          <p>
            <span className="font-serif text-base text-paper">{TITLE}</span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.2em] text-red-bright md:ml-3 md:mt-0 md:inline">
              {SUBTITLE}
            </span>
          </p>
          <p>
            REAL-TIME GRAPHICS · D조 · 김화랑 · 김나현 · 최현아 · YuXuanMing ·
            ZhangLanDan
          </p>
        </div>
      </footer>
    </section>
  );
}

export default function App() {
  return (
    <main>
      <Nav />
      <Hero />
      <About />
      <Before />
      <Guide />
      <ReadTheScreen />
      <Closing />
    </main>
  );
}
