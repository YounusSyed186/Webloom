'use client';

import React, { useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useWebloomSyncState } from './webloom-dual-theme-context';

const SEEN_KEY = 'webloom_preloader_seen';
const ease = [0.22, 1, 0.36, 1] as const;
const stems = [
  'M211 260C164 246 133 215 118 173C109 148 111 119 100 103',
  'M230 260C277 244 306 213 322 173C333 145 330 120 343 99',
  'M220 254C215 222 219 199 220 172',
];
const leaves = [
  'M133 207C104 209 85 190 89 175C111 177 129 189 133 207Z',
  'M116 166C91 161 79 139 86 125C105 132 115 148 116 166Z',
  'M147 228C139 203 145 185 160 180C168 202 159 219 147 228Z',
  'M308 207C334 208 355 191 351 176C329 177 312 191 308 207Z',
  'M326 163C350 156 361 137 354 122C335 130 326 146 326 163Z',
  'M289 229C301 205 295 186 281 181C271 200 277 219 289 229Z',
  'M218 229C191 224 181 207 184 195C207 198 216 212 218 229Z',
];

export function WebloomPreloader({ children }: { children: React.ReactNode }) {
  const { themeMode } = useWebloomSyncState();
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(false);
  const started = useRef(false);
  const dark = themeMode === 'dark';

  useLayoutEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;
    try {
      // Strict Mode can repeat setup after this instance has marked the session.
      if (!started.current && sessionStorage.getItem(SEEN_KEY) === '1') return;
      sessionStorage.setItem(SEEN_KEY, '1');
    } catch {
      // Disabled storage must never prevent dismissal.
    }
    started.current = true;
    setVisible(true);
    setActive(true);
    const timer = window.setTimeout(() => setVisible(false), 1800);
    const fallback = window.setTimeout(() => setActive(false), 2600);
    const onMotionChange = () => {
      if (reducedMotion.matches) {
        setVisible(false);
        setActive(false);
      }
    };
    reducedMotion.addEventListener('change', onMotionChange);
    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(fallback);
      reducedMotion.removeEventListener('change', onMotionChange);
    };
  }, []);

  useLayoutEffect(() => {
    if (!active) return;
    // Lock the scroll root independently of dialogs that manage body overflow.
    const scrollRoot = document.documentElement;
    const previousOverflow = scrollRoot.style.overflow;
    const previousPadding = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const padding = parseFloat(getComputedStyle(document.body).paddingRight) || 0;
    scrollRoot.style.overflow = 'hidden';
    if (scrollbarWidth > 0) document.body.style.paddingRight = `${padding + scrollbarWidth}px`;
    return () => {
      scrollRoot.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPadding;
    };
  }, [active]);

  const ink = dark ? '#F4EFE6' : '#40372C';
  const sage = dark ? '#A8B596' : '#829271';

  return (
    <>
      <div inert={active} aria-hidden={active || undefined}>{children}</div>
      <AnimatePresence onExitComplete={() => setActive(false)}>
        {visible && active && (
          <motion.div
            key="webloom-preloader"
            data-testid="webloom-preloader"
            role="status"
            aria-label="Welcome to Webloom"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, y: '-4%', transition: { duration: 0.45, ease } }}
            className="fixed inset-0 z-[120] flex select-none items-center justify-center overflow-hidden"
            style={{ backgroundColor: dark ? '#161310' : '#FAF6EE', color: ink }}
          >
            <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{
              backgroundImage: `radial-gradient(ellipse at 50% 42%, ${dark ? '#66513335' : '#EBD7AA55'}, transparent 62%), radial-gradient(${dark ? '#F4EFE60B' : '#6E573714'} 0.6px, transparent 0.6px)`,
              backgroundSize: '100% 100%, 5px 5px',
            }} />
            <div aria-hidden="true" className="absolute inset-5 rounded-[3px] border sm:inset-8" style={{ borderColor: dark ? '#F4EFE614' : '#40372C14' }} />
            <span aria-hidden="true" className="absolute top-12 text-[9px] font-medium uppercase tracking-[0.4em] opacity-50 sm:top-16">A little space to bloom</span>

            <div aria-hidden="true" className="relative flex w-full max-w-xl flex-col items-center px-6 pb-4">
              <svg viewBox="0 0 440 290" fill="none" className="h-auto max-h-[38svh] w-[min(88vw,440px)] overflow-visible">
                <motion.ellipse cx="220" cy="156" rx="119" ry="108" stroke={sage} strokeWidth="0.7" strokeDasharray="2 8" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 0.45, scale: 1 }} transition={{ duration: 1.2, ease }} style={{ transformOrigin: '220px 156px' }} />
                {stems.map((d, i) => (
                  <motion.path key={d} d={d} stroke={sage} strokeWidth="1.5" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.95, delay: i * 0.08, ease }} />
                ))}
                {leaves.map((d, i) => (
                  <motion.path key={d} d={d} fill={sage} fillOpacity="0.22" stroke={sage} strokeWidth="1" initial={{ opacity: 0, pathLength: 0 }} animate={{ opacity: 1, pathLength: 1 }} transition={{ duration: 0.65, delay: 0.15 + i * 0.055, ease }} />
                ))}
                <motion.g initial={{ rotate: -22, scale: 0.6 }} animate={{ rotate: 0, scale: 1 }} transition={{ duration: 1.25, ease }} style={{ transformOrigin: '220px 133px' }}>
                  {Array.from({ length: 8 }, (_, i) => (
                    <g key={i} transform={`rotate(${i * 45} 220 133)`}>
                      <motion.path
                        d="M220 128C204 115 195 92 203 79C211 65 230 66 237 80C244 96 232 118 220 128Z"
                        fill={i % 2 === 0 ? (dark ? '#D2AA61' : '#E9CB85') : (dark ? '#B88662' : '#D8A183')}
                        stroke={ink} strokeOpacity="0.5" strokeWidth="1"
                        initial={{ opacity: 0, scale: 0.25 }} animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.75, delay: 0.15 + i * 0.06, ease }}
                        style={{ transformOrigin: '220px 133px' }}
                      />
                      <motion.path d="M220 115C216 102 216 89 220 80" stroke={ink} strokeOpacity="0.25" strokeWidth="0.8" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.5 + i * 0.04 }} />
                    </g>
                  ))}
                  <motion.circle cx="220" cy="133" r="16" fill={dark ? '#E2C883' : '#F6E7B7'} stroke={ink} strokeWidth="1.2" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.65, duration: 0.45, ease }} style={{ transformOrigin: '220px 133px' }} />
                  <circle cx="220" cy="133" r="7" stroke={ink} strokeOpacity="0.4" strokeDasharray="1 3" />
                </motion.g>
                {[[78, 85, 1], [358, 69, 0.8], [364, 229, 0.7], [73, 243, 0.55]].map(([x, y, scale], i) => (
                  <motion.g key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 0.7, y: 0 }} transition={{ delay: 0.4 + i * 0.13, duration: 0.8, ease }}>
                    <path d={`M${x} ${y - 9 * scale}Q${x} ${y} ${x + 7 * scale} ${y}Q${x} ${y} ${x} ${y + 9 * scale}Q${x} ${y} ${x - 7 * scale} ${y}Q${x} ${y} ${x} ${y - 9 * scale}Z`} fill={i % 2 ? sage : '#BD8D58'} />
                  </motion.g>
                ))}
              </svg>
              <div className="-mt-1 overflow-hidden pb-2">
                <motion.div className="font-editorial-serif text-[58px] leading-[1.1] tracking-[-0.055em] sm:text-[72px]" initial={{ y: '110%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.35, ease }}>Webloom<span className="text-[#B08D51]">.</span></motion.div>
              </div>
              <motion.p className="mt-3 font-editorial-serif text-lg italic opacity-65 sm:text-xl" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 0.65, y: 0 }} transition={{ duration: 0.6, delay: 0.7 }}>Your corner of the internet.</motion.p>
              <div className="mt-8 h-px w-24 overflow-hidden" style={{ backgroundColor: `${sage}30` }}>
                <motion.div className="h-full w-full origin-left" style={{ backgroundColor: sage }} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, delay: 0.5, ease }} />
              </div>
            </div>
            <span aria-hidden="true" className="absolute bottom-12 font-caveat text-lg opacity-45 sm:bottom-14">Made for everything you are.</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
