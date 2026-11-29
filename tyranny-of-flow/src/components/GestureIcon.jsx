import { motion } from "motion/react";

// 펼친 손바닥 / 쥔 주먹 (48×48 기준)
const PALM =
  "M16 26V12a2.5 2.5 0 015 0v12M21 23V9a2.5 2.5 0 015 0v14M26 23V11a2.5 2.5 0 015 0v13M31 25v-8a2.5 2.5 0 015 0v13c0 7-5 12-12 12h-1c-4 0-7-2-9-5l-5-8a2.5 2.5 0 014-3l3 3";
const FIST =
  "M15 22a3 3 0 016 0M21 21a3 3 0 016 0M27 21a3 3 0 016 0M15 22v8c0 6 4 10 10 10h1c5 0 8-4 8-9v-10M33 21a2.5 2.5 0 00-6 0M15 27h-1a3 3 0 010-6h5";

/** 각 인터랙션 동작을 나타내는 라인 아이콘 (active일 때 반복 애니메이션) */
export function GestureIcon({ kind, active = true, color = "currentColor", className = "h-10 w-10" }) {
  const loop = { repeat: Infinity, repeatType: "mirror", duration: 1.4, ease: "easeInOut" };

  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      {kind === "face" && (
        <>
          {/* 화면 + 그 앞에 선 사람 */}
          <rect x="30" y="10" width="12" height="20" />
          <motion.circle cx="36" cy="20" r="2.5" animate={active ? { opacity: [1, 0.25] } : {}} transition={loop} />
          <circle cx="13" cy="13" r="4" />
          <path d="M13 18v12M13 30l-4 9M13 30l4 9M13 22l-5 4M13 22l5 4" />
        </>
      )}
      {kind === "raise" && (
        <>
          <motion.g animate={active ? { y: [8, -2] } : { y: 0 }} transition={loop}>
            <path d={PALM} transform="translate(2 2) scale(0.85)" />
          </motion.g>
          <path d="M42 30V14M38 18l4-4 4 4" />
        </>
      )}
      {kind === "explore" && (
        <>
          <motion.g animate={active ? { x: [-6, 6] } : { x: 0 }} transition={loop}>
            <path d={PALM} transform="translate(6 4) scale(0.75)" />
          </motion.g>
          <path d="M6 20l-3 3 3 3M42 20l3 3-3 3" />
        </>
      )}
      {kind === "grab" && (
        <motion.g
          animate={active ? { scale: [1, 0.9], rotate: [-4, 4] } : { scale: 1 }}
          transition={{ ...loop, duration: 0.5 }}
          style={{ originX: "24px", originY: "30px" }}
        >
          <path d={FIST} />
        </motion.g>
      )}
      {kind === "release" && (
        <motion.g animate={active ? { scale: [0.85, 1.05] } : { scale: 1 }} transition={loop} style={{ originX: "24px", originY: "30px" }}>
          <path d={PALM} />
        </motion.g>
      )}
      {kind === "stand" && (
        <>
          {/* 사람: 자리에 내려와 서는 듯 살짝 위아래로 */}
          <motion.g animate={active ? { y: [-2, 1] } : { y: 0 }} transition={{ ...loop, duration: 1.8 }}>
            <circle cx="24" cy="10" r="4" />
            <path d="M24 15v13M24 28l-5 10M24 28l5 10M24 19l-6 5M24 19l6 5" />
          </motion.g>
          {/* 바닥 표시: 은은하게 깜빡임 */}
          <motion.ellipse
            cx="24" cy="42" rx="12" ry="3"
            animate={active ? { opacity: [1, 0.35] } : { opacity: 1 }}
            transition={{ ...loop, duration: 1.8 }}
          />
        </>
      )}
      {kind === "hand" && (
        <>
          {/* 인식 프레임 안의 한 손 */}
          <path d="M5 12V5h7M36 5h7v7M43 36v7h-7M12 43H5v-7" />
          <motion.g animate={active ? { opacity: [1, 0.45] } : {}} transition={loop}>
            <path d={PALM} transform="translate(5 3) scale(0.8)" />
          </motion.g>
        </>
      )}
      {kind === "slow" && (
        <>
          <circle cx="24" cy="24" r="15" />
          {/* 분침: 시계 중심(24,24)을 기준으로 천천히 회전 */}
          <path d="M24 24V13">
            {active && (
              <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="28s" repeatCount="indefinite" />
            )}
          </path>
          {/* 시침: 같은 중심에서 훨씬 느리게 회전 */}
          <path d="M24 24l5 3.5">
            {active && (
              <animateTransform attributeName="transform" type="rotate" from="0 24 24" to="360 24 24" dur="160s" repeatCount="indefinite" />
            )}
          </path>
          <circle cx="24" cy="24" r="1.2" fill={color} stroke="none" />
        </>
      )}
    </svg>
  );
}
