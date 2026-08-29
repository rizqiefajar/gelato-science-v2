import React, { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/* ---------- palette ---------- */
const C = {
  pink: "#FF85B3",
  cyan: "#00D2FF",
  yellow: "#FFD200",
  mint: "#00E699",
  ink: "#0f172a",
  cream: "#FFF8EE",
};

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Nunito:wght@400;600;800&display=swap');
.font-display{font-family:'Baloo 2',ui-rounded,system-ui,sans-serif;}
.font-body{font-family:'Nunito',ui-sans-serif,system-ui,sans-serif;}
`;

const LEFT_COL = 168; /* px, fixed left-column width on desktop */

/* ================= primitives ================= */

function HardCard({ className = "", style = {}, children }) {
  return (
    <div
      className={`border-4 border-slate-900 shadow-[6px_6px_0px_0px_rgba(15,23,42,1)] ${className}`}
      style={style}
    >
      {children}
    </div>
  );
}

function Badge({ text, color }) {
  return (
    <span
      className="inline-block font-display font-800 text-[10px] sm:text-xs uppercase tracking-wider px-3 py-1 rounded-full border-[3px] border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
      style={{ backgroundColor: color }}
    >
      {text}
    </span>
  );
}

function ArrowGlyph() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" className="shrink-0">
      <path d="M0 6h12M8 1l5 5-5 5" stroke={C.ink} strokeWidth="2.4" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Sparkle({ style, delay = 0, size = 14, color = C.ink }) {
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="absolute pointer-events-none"
      style={style}
      animate={{ opacity: [0.15, 0.6, 0.15], rotate: [0, 25, 0] }}
      transition={{ duration: 3, repeat: Infinity, delay }}
    >
      <path d="M12 2l1.8 6.2L20 10l-6.2 1.8L12 18l-1.8-6.2L4 10l6.2-1.8L12 2z" fill={color} />
    </motion.svg>
  );
}

/* circular "STEP.0N" node badge, yellow/slate bordered, pointing at the platform */
function StepNodeBadge({ n, color = C.yellow }) {
  return (
    <div
      className="absolute -top-3 -left-4 z-30 w-12 h-12 rounded-full border-4 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex flex-col items-center justify-center leading-none"
      style={{ backgroundColor: color }}
    >
      <span className="font-display font-700 text-[7px] tracking-wide">STEP</span>
      <span className="font-display font-800 text-sm -mt-0.5">{n}</span>
    </div>
  );
}

/* diamond "isometric" platform tile that sits on the pipeline */
function IsoPlatform({ icon, color, size = 74, tag }) {
  return (
    <div className="relative flex flex-col items-center" style={{ width: size + 24 }}>
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        {/* pedestal leg connecting to the pipe */}
        <div
          className="absolute left-1/2 -translate-x-1/2 -bottom-4 w-2 h-6 border-x-2 border-slate-900"
          style={{ backgroundColor: C.ink }}
        />
        <div className="absolute inset-0 rotate-45 rounded-lg border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]" style={{ backgroundColor: color }} />
        <div
          className="absolute inset-0 rotate-45 rounded-lg"
          style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.6), rgba(255,255,255,0) 55%)" }}
        />
        <span className="relative z-10" style={{ fontSize: size * 0.42 }}>{icon}</span>
      </div>
      {tag && (
        <div
          className="mt-5 font-display font-800 text-[10px] px-2 py-0.5 rounded-md border-2 border-slate-900 whitespace-nowrap"
          style={{ backgroundColor: C.cyan }}
        >
          {tag}
        </div>
      )}
    </div>
  );
}

/* persona speech-bubble quote */
function QuoteBubble({ avatar, quote, persona, tint }) {
  return (
    <div className="flex items-start gap-2.5 mb-3">
      <div
        className="w-10 h-10 rounded-full border-[3px] border-slate-900 flex items-center justify-center text-lg shrink-0"
        style={{ backgroundColor: tint }}
      >
        {avatar}
      </div>
      <div className="flex-1 min-w-0">
        <div className="relative bg-white rounded-2xl rounded-tl-sm border-[3px] border-slate-900 px-3 py-2">
          <p className="font-body font-700 text-[12.5px] sm:text-sm text-slate-900 leading-snug italic">
            &ldquo;{quote}&rdquo;
          </p>
        </div>
        <span
          className="inline-block mt-1.5 font-display font-800 text-[9px] sm:text-[10px] uppercase tracking-wide px-2 py-0.5 rounded-full border-2 border-slate-900"
          style={{ backgroundColor: tint }}
        >
          {persona}
        </span>
      </div>
    </div>
  );
}

/* mini icon-chain sub-steps */
function IconChain({ items, tint }) {
  return (
    <div className="flex items-center justify-between gap-1 mt-4 pt-4 border-t-2 border-dashed border-slate-900/25">
      {items.map((it, i) => (
        <React.Fragment key={i}>
          <div className="flex flex-col items-center gap-1 flex-1 min-w-0">
            <div
              className="w-9 h-9 rounded-full border-[3px] border-slate-900 flex items-center justify-center text-base shrink-0"
              style={{ backgroundColor: tint }}
            >
              {it.icon}
            </div>
            <span className="font-display font-700 text-[9px] sm:text-[10px] text-slate-900 text-center leading-tight">
              {it.label}
            </span>
          </div>
          {i < items.length - 1 && <ArrowGlyph />}
        </React.Fragment>
      ))}
    </div>
  );
}

const cardVariants = {
  hidden: { opacity: 0, x: 40, rotate: 2 },
  show: { opacity: 1, x: 0, rotate: 0, transition: { type: "spring", stiffness: 110, damping: 14 } },
};

function StepCard({ n, badge, badgeColor, title, body, quote, persona, avatar, chain, footer }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.35 }}
      variants={cardVariants}
      className="relative w-full"
    >
      <HardCard className="relative rounded-3xl pt-6 pb-5 px-5 sm:px-6 overflow-hidden bg-white">
        <div
          className="absolute top-0 right-0 w-7 h-7"
          style={{ background: `linear-gradient(135deg, transparent 50%, rgba(15,23,42,0.18) 50%)` }}
        />
        <div
          className="absolute top-0 right-0 w-7 h-7 border-l-4 border-b-4 border-slate-900"
          style={{ clipPath: "polygon(100% 0, 0 0, 100% 100%)" }}
        />
        <QuoteBubble avatar={avatar} quote={quote} persona={persona} tint={badgeColor} />
        <div className="mb-1.5">
          <Badge text={badge} color={badgeColor} />
        </div>
        <h3 className="font-display font-800 text-lg sm:text-xl text-slate-900 mb-1.5 leading-tight">{title}</h3>
        <p className="font-body font-600 text-[13px] sm:text-sm text-slate-900/80 leading-snug">{body}</p>
        {chain && <IconChain items={chain} tint={badgeColor} />}
        {footer}
      </HardCard>
    </motion.div>
  );
}

/* ---------- station row (left iso-visual | right card) ---------- */
function Row({ n, id, visual, children }) {
  return (
    <div id={id} className="contents">
      <div className="relative flex items-start justify-center pt-2">
        <div className="relative">
          <StepNodeBadge n={n} />
          {visual}
        </div>
      </div>
      <div className="py-6 md:py-10 pl-0 md:pl-4">{children}</div>
    </div>
  );
}

/* ---------- content data ---------- */
const STATIONS = [
  {
    n: "01",
    id: "step-1",
    icon: "🍨",
    color: "#FFFDF5",
    badge: "> 1.000 Tahun",
    badgeColor: C.pink,
    avatar: "🧑‍🍳",
    persona: "Pencinta Kuliner",
    quote: "Kenapa ya, semua orang di dunia suka es krim?",
    title: "Pesona Manis Global",
    body: "Berawal dari es bersalju bercampur sirup di kekaisaran kuno, es krim kini jadi dessert nomor satu di dunia.",
    chain: [
      { icon: "❄️", label: "Es Salju" },
      { icon: "🍯", label: "Sirup Manis" },
      { icon: "🌍", label: "Dessert Global" },
    ],
  },
  {
    n: "02",
    id: "step-2",
    icon: "🌀",
    color: C.cyan,
    badge: "30–50% Udara",
    badgeColor: C.cyan,
    avatar: "🔬",
    persona: "Food Scientist",
    quote: "Kok teksturnya lembut, bukan cuma es batu beku?",
    title: "Emulsi & Udara",
    body: "Churning memasukkan gelembung udara mikro. Tanpa udara ini, adonan membeku keras seperti balok es padat!",
    chain: [
      { icon: "🥛", label: "Cairan Dasar" },
      { icon: "🌀", label: "Churning" },
      { icon: "💨", label: "Emulsi Udara" },
    ],
  },
  {
    n: "03",
    id: "step-3",
    icon: "❄️",
    color: "#E7F7FF",
    tag: "-18°C",
    badge: "< 50 µm",
    badgeColor: C.yellow,
    avatar: "🇮🇹",
    persona: "Wisatawan Italia",
    quote: "Apa rahasia gelato Italia yang selalu creamy itu?",
    title: "Tekstur Mulus",
    body: "Flash freeze menjaga kristal es tetap kerdil agar tekstur gelato terasa super lembut di lidah.",
    chain: [
      { icon: "🥶", label: "Flash Freeze" },
      { icon: "🔍", label: "Kristal Kecil" },
      { icon: "🥄", label: "Tekstur Mulus" },
    ],
  },
  {
    n: "05",
    id: "step-5",
    icon: "🍫",
    color: "#3A2418",
    badge: "Beku 3 Detik",
    badgeColor: C.mint,
    avatar: "🧑‍🎓",
    persona: "Anak Kos Doyan Cone",
    quote: "Gimana caranya coklatnya bisa langsung mengeras gitu?",
    title: "Magic Shell",
    body: "Lemak kakao mengalami perubahan wujud instan saat menyentuh permukaan gelato yang membeku.",
    chain: [
      { icon: "🍦", label: "Cone Dingin" },
      { icon: "🍫", label: "Celup Coklat" },
      { icon: "✨", label: "Magic Shell" },
    ],
  },
];

/* ================= main app ================= */

export default function App() {
  const [poured, setPoured] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const dragged = useRef(false);

  const handlePour = useCallback(() => {
    if (poured) return;
    setPoured(true);
    window.setTimeout(() => setUnlocked(true), 900);
  }, [poured]);

  return (
    <div
      className="font-body relative w-full"
      style={{
        backgroundColor: C.cream,
        backgroundImage: `radial-gradient(rgba(15,23,42,0.08) 1.4px, transparent 1.4px)`,
        backgroundSize: "22px 22px",
      }}
    >
      <style>{FONTS}</style>

      {/* ---------- HERO ---------- */}
      <header className="relative pt-14 pb-8 px-4 text-center overflow-hidden">
        <Sparkle style={{ top: 24, left: "14%" }} color={C.pink} delay={0.2} size={18} />
        <Sparkle style={{ top: 70, right: "12%" }} color={C.cyan} delay={0.8} size={14} />
        <Sparkle style={{ top: 130, left: "22%" }} color={C.mint} delay={1.4} size={12} />
        <motion.div initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="font-display font-700 text-xs sm:text-sm tracking-[0.3em] uppercase text-slate-900/60 mb-2">
            Jalur Produksi &mdash; 6 Stasiun
          </p>
          <h1 className="font-display font-800 text-4xl sm:text-6xl text-slate-900 leading-none">
            Sains di Balik
            <br />
            <span className="relative inline-block">
              <span className="absolute inset-x-0 bottom-1 h-4 sm:h-5 -z-10" style={{ backgroundColor: C.yellow }} />
              Semangkuk Gelato
            </span>
          </h1>
          <p className="font-body font-600 text-sm sm:text-base text-slate-900/70 max-w-md mx-auto mt-4">
            Ikuti jalur di sebelah kiri, baca kartunya di sebelah kanan &mdash; enam stasiun, enam rahasia dessert dingin ini.
          </p>
        </motion.div>
      </header>

      {/* ---------- TWO-COLUMN PIPELINE + CARDS ---------- */}
      <main className="relative max-w-4xl mx-auto px-4 sm:px-6">
        {/* continuous vertical pipe, anchored to the center of the left column */}
        <div
          className="hidden md:block absolute top-6 bottom-6 -translate-x-1/2 w-4 rounded-full border-x-4 border-slate-900 -z-0"
          style={{
            left: LEFT_COL / 2,
            background: `linear-gradient(to bottom, ${C.pink} 0%, ${C.cyan} 25%, ${C.yellow} 50%, ${C.mint} 75%, ${C.pink} 100%)`,
          }}
        />

        <div className="relative grid grid-cols-1 md:grid-cols-[168px_1fr] md:gap-x-2">
          {/* STEP 01 */}
          <Row n="01" id="step-1" visual={<IsoPlatform icon={STATIONS[0].icon} color={STATIONS[0].color} />}>
            <StepCard {...STATIONS[0]} />
          </Row>

          {/* STEP 02 */}
          <Row n="02" id="step-2" visual={<IsoPlatform icon={STATIONS[1].icon} color={STATIONS[1].color} />}>
            <StepCard {...STATIONS[1]} />
          </Row>

          {/* STEP 03 */}
          <Row n="03" id="step-3" visual={<IsoPlatform icon={STATIONS[2].icon} color={STATIONS[2].color} tag={STATIONS[2].tag} />}>
            <StepCard {...STATIONS[2]} />
          </Row>

          {/* STEP 04 — interactive drag-to-pour affogato */}
          <Row
            n="04"
            id="step-4"
            visual={
              <div className="relative flex flex-col items-center" style={{ width: 74 + 24 }}>
                <div className="relative flex items-center justify-center" style={{ width: 74, height: 74 }}>
                  <div
                    className="absolute left-1/2 -translate-x-1/2 -bottom-4 w-2 h-6 border-x-2 border-slate-900"
                    style={{ backgroundColor: C.ink }}
                  />
                  <div
                    className="absolute inset-0 rotate-45 rounded-lg border-4 border-slate-900 shadow-[4px_4px_0px_0px_rgba(15,23,42,1)]"
                    style={{ backgroundColor: "#FFFDF5" }}
                  />
                  <div
                    className="absolute inset-0 rotate-45 rounded-lg"
                    style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.6), rgba(255,255,255,0) 55%)" }}
                  />
                  {poured && (
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 flex gap-1.5 z-20">
                      {[0, 1, 2].map((i) => (
                        <motion.div
                          key={i}
                          className="w-1.5 h-4 rounded-full bg-white/85 border-2 border-slate-900"
                          initial={{ opacity: 0, y: 0 }}
                          animate={{ opacity: [0, 1, 0], y: -18 }}
                          transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.28, ease: "easeOut" }}
                        />
                      ))}
                    </div>
                  )}
                  <span className="relative z-10 text-3xl">🍨</span>

                  {/* draggable espresso cup */}
                  {!poured && (
                    <motion.div
                      drag="y"
                      dragConstraints={{ top: -6, bottom: 46 }}
                      dragElastic={0.15}
                      onDragStart={() => { dragged.current = true; }}
                      onDragEnd={(_, info) => {
                        if (info.offset.y > 32) {
                          handlePour();
                        }
                      }}
                      onTap={() => { if (!dragged.current) handlePour(); }}
                      whileDrag={{ scale: 1.08 }}
                      className="absolute -top-16 left-1/2 -translate-x-1/2 z-30 cursor-grab active:cursor-grabbing select-none w-11 h-11 rounded-full border-4 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)] flex items-center justify-center text-xl"
                      style={{ backgroundColor: C.yellow }}
                    >
                      ☕
                    </motion.div>
                  )}
                </div>

                {!poured && (
                  <motion.div
                    className="mt-8 flex flex-col items-center gap-0.5"
                    animate={{ y: [0, 6, 0] }}
                    transition={{ duration: 1.3, repeat: Infinity }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24">
                      <path d="M12 3v16M12 19l-7-7M12 19l7-7" stroke={C.ink} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="font-display font-700 text-[9px] text-slate-900/70 text-center leading-tight max-w-[90px]">
                      Seret cangkir ke gelato
                    </span>
                  </motion.div>
                )}
              </div>
            }
          >
            <AnimatePresence mode="wait">
              {unlocked ? (
                <motion.div
                  key="unlocked"
                  initial={{ opacity: 0, x: 40, rotate: 2 }}
                  animate={{ opacity: 1, x: 0, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 110, damping: 14 }}
                >
                  <StepCard
                    n="04"
                    badge="90°C vs -18°C"
                    badgeColor={C.pink}
                    avatar="☕"
                    persona="Barista"
                    quote="Kenapa gelato langsung meleleh pas kena kopi panas?"
                    title="Kontras Suhu"
                    body="Panas espresso melelehkan permukaan gelato beku, membentuk emulsi krim-kopi alami instan."
                    chain={[
                      { icon: "🍨", label: "Gelato Beku" },
                      { icon: "☕", label: "Espresso Panas" },
                      { icon: "🥃", label: "Emulsi Krim" },
                    ]}
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="locked"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-3xl p-6 border-4 border-dashed border-slate-900/30 text-center h-full flex items-center justify-center"
                >
                  <p className="font-display font-700 text-sm text-slate-900/40">
                    Seret cangkir kopi di sebelah kiri untuk menuang &amp; membuka fakta
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </Row>

          {/* STEP 05 */}
          <Row n="05" id="step-5" visual={<IsoPlatform icon={STATIONS[3].icon} color={STATIONS[3].color} />}>
            <StepCard {...STATIONS[3]} />
          </Row>

          {/* STEP 06 — closing */}
          <Row
            n="06"
            id="step-6"
            visual={
              <div className="relative">
                <motion.div
                  className="absolute -inset-4 rounded-full -z-10"
                  animate={{ opacity: [0.25, 0.55, 0.25], scale: [0.95, 1.08, 0.95] }}
                  transition={{ duration: 2.2, repeat: Infinity }}
                  style={{ background: `radial-gradient(circle, ${C.pink}55, transparent 70%)` }}
                />
                <IsoPlatform icon="🍧" color={C.pink} />
                {[[-34, -6], [30, 2], [0, -30]].map(([x, y], i) => (
                  <motion.span
                    key={i}
                    className="absolute text-sm"
                    style={{ left: `calc(50% + ${x}px)`, top: `calc(50% + ${y}px)` }}
                    animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                    transition={{ duration: 1.6, repeat: Infinity, delay: i * 0.3 }}
                  >
                    ✨
                  </motion.span>
                ))}
              </div>
            }
          >
            <StepCard
              n="06"
              badge="+ Hormon Endorfin"
              badgeColor={C.yellow}
              avatar="😋"
              persona="Semua Orang"
              quote="Kenapa makan es krim selalu bikin mood auto membaik?"
              title="Sensasi Bahagia"
              body="Sensasi dingin dan manis mengaktifkan orbitofrontal cortex di otak, memicu pelepasan hormon bahagia secara instan."
              chain={[
                { icon: "🍨", label: "Manis + Dingin" },
                { icon: "🧠", label: "Aktivasi Otak" },
                { icon: "😊", label: "Endorfin" },
              ]}
              footer={
                <div className="mt-4 flex justify-end">
                  <motion.button
                    onClick={() => document.getElementById("step-1")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.93 }}
                    className="font-display font-800 text-xs px-4 py-2 rounded-xl border-4 border-slate-900 shadow-[3px_3px_0px_0px_rgba(15,23,42,1)]"
                    style={{ backgroundColor: C.mint }}
                  >
                    ↑ Kembali ke Awal
                  </motion.button>
                </div>
              }
            />
          </Row>
        </div>
      </main>

      <footer className="text-center py-10 font-body font-600 text-xs text-slate-900/50">
        Dibuat untuk penikmat dessert dingin.
      </footer>
    </div>
  );
}
