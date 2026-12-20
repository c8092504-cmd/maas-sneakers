import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useMotionValue, useSpring, useReducedMotion } from 'framer-motion';

export const ease = [0.22, 1, 0.36, 1];
const once = { once: true, margin: '-60px' };

export function Reveal({ children, delay = 0, y = 28, x = 0, className = '' }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y, x }} whileInView={{ opacity: 1, y: 0, x: 0 }} viewport={once} transition={{ duration: 0.7, ease, delay }}>
      {children}
    </motion.div>
  );
}

// Word-by-word masked headline reveal
export function Words({ text, delay = 0 }) {
  return (
    <span aria-label={text}>
      {text.split(' ').map((w, i) => (
        <span key={i} aria-hidden="true" className="inline-block overflow-hidden align-bottom pb-[0.1em] mr-[0.25em]">
          <motion.span className="inline-block" initial={{ y: '110%' }} animate={{ y: 0 }} transition={{ duration: 0.8, ease, delay: delay + i * 0.09 }}>{w}</motion.span>
        </span>
      ))}
    </span>
  );
}

// Cursor-following 3D tilt (mouse only) + staggered scroll reveal
export function Tilt({ children, idx = 0, className, style, onClick }) {
  const reduce = useReducedMotion();
  const rx = useSpring(0, { stiffness: 220, damping: 20 });
  const ry = useSpring(0, { stiffness: 220, damping: 20 });
  const move = (e) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 9);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 9);
  };
  const leave = () => { rx.set(0); ry.set(0); };
  return (
    <motion.div
      onClick={onClick} onPointerMove={move} onPointerLeave={leave} className={className}
      style={{ ...style, rotateX: rx, rotateY: ry, transformPerspective: 900 }}
      initial={{ opacity: 0, y: 32 }} whileInView={{ opacity: 1, y: 0 }} viewport={once}
      transition={{ duration: 0.6, ease, delay: (idx % 4) * 0.07 }} whileHover={{ y: -4 }}
    >
      {children}
    </motion.div>
  );
}

// Hero image: cinematic zoom + 3D rotate on entry, parallax on scroll
export function HeroMedia({ k, children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['-6%', '8%']);
  return (
    <div ref={ref} className="absolute inset-0 overflow-hidden">
      <motion.div style={{ y, scale: 1.12 }} className="w-full h-full">
        <motion.div key={k} className="w-full h-full" style={{ transformPerspective: 1200 }}
          initial={{ scale: 1.3, rotateY: -14, opacity: 0 }} animate={{ scale: 1, rotateY: 0, opacity: 1 }} transition={{ duration: 1.3, ease }}>
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

const TILES = [
  ['NEW ARRIVALS', 'Fresh drops, just landed'],
  ['BEST SELLERS', 'What everyone is wearing'],
  ['LIMITED COLLECTION', 'Once it is gone, it is gone'],
  ['SPECIAL OFFERS', 'Offers on select pairs'],
];

// Animated promo ticker + four promo tiles
export function Promo({ accent, go }) {
  const strip = [...TILES, ...TILES].map(([t], i) => (
    <span key={i} className="flex items-center gap-6 pr-6 text-2xl sm:text-4xl font-black italic whitespace-nowrap" style={{ color: i % 2 ? '#fff' : 'transparent', WebkitTextStroke: i % 2 ? 0 : `1.5px ${accent}` }}>
      {t}<span style={{ color: accent }}>/</span>
    </span>
  ));
  return (
    <div className="space-y-4">
      <motion.div className="overflow-hidden py-3 border-y border-white/10" initial={{ opacity: 0, x: -60 }} whileInView={{ opacity: 1, x: 0 }} viewport={once} transition={{ duration: 0.8, ease }} aria-hidden="true">
        <div className="maas-marq">{strip}{strip}</div>
      </motion.div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5 px-4 sm:px-0">
        {TILES.map(([t, s], i) => (
          <motion.button key={t} type="button" onClick={go} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }}
            initial={{ opacity: 0, x: i % 2 ? 50 : -50 }} whileInView={{ opacity: 1, x: 0 }} viewport={once} transition={{ duration: 0.7, ease, delay: i * 0.08 }}
            className="maas-tile relative text-left rounded-[22px] p-4 sm:p-5 border overflow-hidden min-h-[120px]"
            style={{ borderColor: `${accent}55`, backgroundImage: `linear-gradient(120deg,#141414 0%,${accent}26 50%,#141414 100%)`, boxShadow: `0 0 28px ${accent}1f` }}>
            <p className="text-base sm:text-xl font-black text-white leading-tight italic">{t}</p>
            <p className="text-[11px] sm:text-xs mt-2 text-white/60">{s}</p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
