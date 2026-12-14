"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import {
  motion,
  useAnimationFrame,
  useInView,
  useReducedMotion,
} from "framer-motion";
import { MessageCircle } from "lucide-react";

const GROUND = "#07080a";
const DEFAULT_CHARRED = "/media/hero/branch-charred.webp";
const DEFAULT_BLOOM = "/media/hero/branch-bloom.webp";
const FLOWER_SPRITE = "/media/hero/flower-sprite.webp";

const IMAGE_RATIO = 2720 / 1536;

/* Coordenadas medidas sobre la fotografía (0 a 1 en ambos ejes) a lo largo de la rama. */
const BRANCH: [number, number][] = [
  [0.16, 0.78],
  [0.3, 0.67],
  [0.42, 0.56],
  [0.52, 0.44],
  [0.62, 0.34],
  [0.74, 0.31],
  [0.86, 0.26],
];

/* Punto de reposo de la luz antes de interactuar o con movimiento reducido. */
const REST: [number, number] = [0.58, 0.37];

const DEFAULT_LINES: [string[], string[]] = [
  ["De", "raíz", "dormida."],
  ["A", "piel", "en", "flor."],
];

const BEAM =
  "radial-gradient(circle var(--r, 0px) at var(--sx,50%) var(--sy,44%), #000 0%, #000 32%, rgba(0,0,0,0.72) 52%, rgba(0,0,0,0.36) 70%, rgba(0,0,0,0.1) 86%, transparent 100%)";

const HEADLINE_FADE =
  "radial-gradient(125% 150% at 80% 85%, #000 38%, rgba(0,0,0,0.82) 64%, rgba(0,0,0,0.56) 100%)";

const SPRITE_COLS = 4;
const SPRITE_ROWS = 3;
const BLOSSOM_CELLS = 10;
const LEAF_CELLS = [10, 11];

const MAX_FLOWERS = 24;
const BURST = 12;
const TRICKLE = 2;
const TRICKLE_EVERY = 460;
const GRAVITY = 200;
const FALL_MAX = 74;

const EASE = [0.22, 1, 0.36, 1] as const;

type Flower = {
  el: HTMLSpanElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  spin: number;
  born: number;
  life: number;
  sway: number;
  flutter: number;
  phase: number;
  depth: number;
};

function branchY(x: number) {
  if (x <= BRANCH[0][0]) return BRANCH[0][1];
  for (let i = 1; i < BRANCH.length; i++) {
    const [x1, y1] = BRANCH[i];
    if (x <= x1) {
      const [x0, y0] = BRANCH[i - 1];
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
  }
  return BRANCH[BRANCH.length - 1][1];
}

export interface SpotlightRevealHeroProps {
  id?: string;
  charredImage?: string;
  bloomImage?: string;
  imageAspectRatio?: number;
  spotlightSize?: number;
  speed?: number;
  kicker?: string;
  lines?: string[][];
  description?: string;
  ctaHref?: string;
  ctaLine1?: string;
  ctaLine2?: string;
  secondaryHref?: string | null;
  secondaryLabel?: string;
}

export function SpotlightRevealHero({
  id = "inicio",
  charredImage = DEFAULT_CHARRED,
  bloomImage = DEFAULT_BLOOM,
  imageAspectRatio = IMAGE_RATIO,
  spotlightSize = 1,
  speed = 1,
  kicker = "San Fernando, Cali · Jabonería en frío & velas de soya",
  lines = DEFAULT_LINES,
  description = "Transformamos semillas crudas de maracuyá, manteca de copoazú y cera de soya en jabonería saponificada en frío y velas vegetales. Lotes pequeños de curado lento para rituales diarios.",
  ctaHref = "#coleccion",
  ctaLine1 = "Explorar",
  ctaLine2 = "colección",
  secondaryHref = null,
  secondaryLabel = "Asesoría por WhatsApp",
}: SpotlightRevealHeroProps = {}) {
  const reduced = !!useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const target = useRef({ x: 0.58, y: 0.37 });
  const current = useRef({ x: 0.58, y: 0.37 });
  const grabbed = useRef(false);
  const touchReleaseTimer = useRef<number | null>(null);
  const start = useRef<number | null>(null);
  const bloomLoaded = useRef(false);
  const bloomImg = useRef<HTMLImageElement>(null);
  const size = useRef({ w: 0, h: 0 });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      size.current = {
        w: entry.contentRect.width,
        h: entry.contentRect.height,
      };
    });
    observer.observe(el);
    if (bloomImg.current?.complete && bloomImg.current.naturalWidth > 0) {
      bloomLoaded.current = true;
    }
    return () => observer.disconnect();
  }, []);

  const viewRef = useRef<HTMLElement>(null);
  const inView = useInView(viewRef, { amount: 0.05 });

  useAnimationFrame((t) => {
    if (!inView) return;
    const el = stage.current;
    const { w, h } = size.current;
    if (!el || !w || !h) return;

    const shownW = Math.max(w, h * imageAspectRatio);
    const shownH = shownW / imageAspectRatio;
    const offX = (w - shownW) / 2;
    const offY = (h - shownH) / 2;
    const toStage = (xi: number, yi: number) => ({
      x: (offX + xi * shownW) / w,
      y: (offY + yi * shownH) / h,
    });

    if (!reduced && start.current === null) {
      if (!bloomLoaded.current) return;
      start.current = t;
    }

    const run =
      reduced || start.current === null
        ? 1
        : Math.max(0, Math.min(1, (t - start.current - 220) / 1500));
    const e = 1 - Math.pow(1 - run, 3);
    const full =
      Math.max(190, Math.min(400, w * 0.27)) * Math.max(0.25, spotlightSize);

    if (reduced && !grabbed.current) {
      const rest = toStage(REST[0], REST[1]);
      target.current.x = rest.x;
      target.current.y = rest.y;
    } else if (!grabbed.current) {
      const visibleFrom = -offX / shownW;
      const visibleTo = (w - offX) / shownW;
      const margin = (visibleTo - visibleFrom) * 0.12;
      const from = Math.max(h > w ? 0.5 : 0.22, visibleFrom + margin);
      const to = Math.min(0.76, visibleTo - margin);
      const xi =
        from + (to - from) * (0.5 + 0.5 * Math.sin((t * speed) / 5200));
      const yi = branchY(xi) + Math.sin((t * speed) / 2300) * 0.05;
      const wander = toStage(xi, yi);
      target.current.x = -0.08 + (wander.x + 0.08) * e;
      target.current.y = 0.6 + (wander.y - 0.6) * e;
    }

    const k = (reduced && !grabbed.current) || run < 1 ? 1 : 0.075;
    current.current.x += (target.current.x - current.current.x) * k;
    current.current.y += (target.current.y - current.current.y) * k;
    el.style.setProperty("--sx", `${(current.current.x * 100).toFixed(2)}%`);
    el.style.setProperty("--sy", `${(current.current.y * 100).toFixed(2)}%`);
    el.style.setProperty("--r", `${(full * e).toFixed(1)}px`);
  });

  const lead = (clientX: number, clientY: number, isTouch = false) => {
    if (reduced) return;
    const el = stage.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    grabbed.current = true;
    target.current.x = (clientX - r.left) / r.width;
    target.current.y = (clientY - r.top) / r.height;

    if (touchReleaseTimer.current) {
      window.clearTimeout(touchReleaseTimer.current);
      touchReleaseTimer.current = null;
    }
    // En móvil, tras 5 segundos sin tocar la rama, la luz retoma su recorrido orgánico.
    if (isTouch) {
      touchReleaseTimer.current = window.setTimeout(() => {
        grabbed.current = false;
        touchReleaseTimer.current = null;
      }, 5000);
    }
  };

  /* Pétalos reales recortados de la fotografía en flor que emergen del botón de piedra. */
  const cta = useRef<HTMLAnchorElement>(null);
  const field = useRef<HTMLSpanElement>(null);
  const flowers = useRef<Flower[]>([]);
  const loop = useRef(0);
  const lastFrame = useRef(0);
  const trickle = useRef<number | undefined>(undefined);
  const lastCell = useRef(-1);

  useEffect(() => {
    if (reduced) return;
    const img = new Image();
    img.decoding = "async";
    img.src = FLOWER_SPRITE;
  }, [reduced]);

  const fly = (now: number) => {
    const dt = Math.min(0.05, (now - lastFrame.current) / 1000);
    lastFrame.current = now;
    const alive: Flower[] = [];
    for (const f of flowers.current) {
      const age = (now - f.born) / 1000;
      if (age >= f.life) {
        f.el.remove();
        continue;
      }
      if (age < 0) {
        alive.push(f);
        continue;
      }
      f.vy += GRAVITY * dt;
      f.vx *= 1 - 1.3 * dt;
      f.vy *= 1 - 1.1 * dt;
      if (f.vy > FALL_MAX) f.vy += (FALL_MAX - f.vy) * Math.min(1, 5 * dt);
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.spin *= 1 - 0.4 * dt;
      f.rot += f.spin * dt;
      const drift =
        Math.sin(age * f.sway + f.phase) * 9 * Math.min(1, age * 1.2);
      const turn = 0.68 + 0.32 * Math.cos(age * f.flutter + f.phase);
      const open = 1 - Math.pow(1 - Math.min(1, age / 0.35), 3);
      const k = age / f.life;
      const fade =
        Math.min(1, age / 0.14) * (k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4);
      f.el.style.transform = `translate3d(${(f.x + drift).toFixed(1)}px, ${f.y.toFixed(1)}px, 0) rotate(${f.rot.toFixed(1)}deg) scale(${(0.55 + 0.45 * open).toFixed(3)}) scaleX(${turn.toFixed(3)})`;
      f.el.style.opacity = (fade * (0.72 + 0.28 * f.depth)).toFixed(3);
      alive.push(f);
    }
    flowers.current = alive;
    loop.current = alive.length ? requestAnimationFrame(fly) : 0;
  };

  const release = (count: number) => {
    const layer = field.current;
    const button = cta.current;
    if (reduced || !layer || !button) return;
    const w = button.offsetWidth;
    const h = button.offsetHeight;
    const now = performance.now();
    const n = Math.min(count, MAX_FLOWERS - flowers.current.length);
    for (let i = 0; i < n; i++) {
      const leaf = Math.random() < 0.12;
      let cell = leaf
        ? LEAF_CELLS[Math.floor(Math.random() * LEAF_CELLS.length)]
        : Math.floor(Math.random() * BLOSSOM_CELLS);
      if (cell === lastCell.current) {
        cell = leaf ? cell : (cell + 1) % BLOSSOM_CELLS;
      }
      lastCell.current = cell;
      const col = cell % SPRITE_COLS;
      const row = Math.floor(cell / SPRITE_COLS);
      const depth = Math.random();
      const size = (18 + 18 * Math.pow(depth, 0.85)) * (leaf ? 0.75 : 1);
      const el = document.createElement("span");
      el.className = "brd-petal";
      el.style.width = el.style.height = `${size.toFixed(1)}px`;
      el.style.marginLeft = el.style.marginTop = `${(-size / 2).toFixed(1)}px`;
      el.style.setProperty(
        "--bp",
        `${((col / (SPRITE_COLS - 1)) * 100).toFixed(2)}% ${((row / (SPRITE_ROWS - 1)) * 100).toFixed(2)}%`
      );
      el.style.zIndex = String(Math.round(depth * 10));
      if (depth < 0.3) {
        el.style.filter = `blur(${(((0.3 - depth) / 0.3) * 0.9).toFixed(2)}px)`;
      }
      const theta = -Math.PI * (0.08 + Math.random() * 0.68);
      const x = w / 2 + Math.cos(theta) * w * 0.26;
      const y = h / 2 + Math.sin(theta) * h * 0.26;
      const angle = theta + (Math.random() - 0.5) * 0.6;
      const petalSpeed = (235 + Math.random() * 105) * (0.8 + 0.3 * depth);
      const rot = Math.random() * 360;
      el.style.opacity = "0";
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg) scale(0.55)`;
      layer.appendChild(el);
      flowers.current.push({
        el,
        x,
        y,
        vx: Math.cos(angle) * petalSpeed,
        vy: Math.sin(angle) * petalSpeed,
        rot,
        spin: (Math.random() - 0.5) * (leaf ? 260 : 170),
        born: now + (count > TRICKLE ? i * 26 : i * 120),
        life: 2.5 + Math.random() * 0.8,
        sway: 2.2 + Math.random() * 2,
        flutter: 3 + Math.random() * 3.5,
        phase: Math.random() * Math.PI * 2,
        depth,
      });
    }
    if (!loop.current && flowers.current.length) {
      lastFrame.current = now;
      loop.current = requestAnimationFrame(fly);
    }
  };

  const stopTrickle = () => {
    window.clearInterval(trickle.current);
    trickle.current = undefined;
  };

  const bloom = () => {
    release(BURST);
    stopTrickle();
    trickle.current = window.setInterval(
      () => release(TRICKLE),
      TRICKLE_EVERY
    );
  };

  useEffect(
    () => () => {
      window.clearInterval(trickle.current);
      if (touchReleaseTimer.current) {
        window.clearTimeout(touchReleaseTimer.current);
      }
      cancelAnimationFrame(loop.current);
      for (const f of flowers.current) f.el.remove();
      flowers.current = [];
    },
    []
  );

  const entrance = (delay: number, origin: { x?: number; y?: number }) => ({
    initial: reduced ? false : { opacity: 0, ...origin },
    whileInView: { opacity: 1, x: 0, y: 0 },
    viewport: { once: true, margin: "-60px" },
    transition: reduced
      ? { duration: 0 }
      : { duration: 0.85, ease: EASE, delay },
  });

  return (
    <section
      id={id}
      ref={viewRef}
      aria-label="Raíces Vivas by Kim — De raíz dormida a piel en flor"
      className="spotlight-hero relative w-full min-w-0 overflow-hidden border-b border-[#EAEDDD]/[0.08]"
      style={{ background: GROUND }}
    >
      <div
        ref={stage}
        data-slot="spotlight-stage"
        onPointerMove={(e) => {
          if (e.pointerType === "touch") return;
          if ((e.target as Element).closest(".brd-cta, a, button")) return;
          lead(e.clientX, e.clientY, false);
        }}
        onPointerDown={(e) => {
          if (e.pointerType !== "touch") return;
          if ((e.target as Element).closest(".brd-cta, a, button")) return;
          lead(e.clientX, e.clientY, true);
        }}
        className="relative min-h-[100svh] w-full touch-pan-y select-none"
        style={
          {
            "--sx": "58%",
            "--sy": "37%",
            "--r": reduced ? "390px" : "0px",
          } as CSSProperties
        }
      >
        {/* Capa inferior: rama carbonizada en reposo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={charredImage}
          sizes="100vw"
          alt=""
          aria-hidden="true"
          draggable={false}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover select-none"
        />

        {/* Capa superior: la misma rama en flor revelada dentro del haz de luz */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          ref={bloomImg}
          src={bloomImage}
          sizes="100vw"
          alt=""
          aria-hidden="true"
          draggable={false}
          loading="eager"
          fetchPriority="high"
          decoding="async"
          onLoad={() => {
            bloomLoaded.current = true;
          }}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover select-none"
          style={{ maskImage: BEAM, WebkitMaskImage: BEAM }}
        />

        {/* Halo cálido de lámpara sobre ambas fotografías */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(circle calc(var(--r, 0px) * 1.15) at var(--sx,50%) var(--sy,44%), rgba(238,240,222,0.095) 0%, rgba(238,240,222,0.035) 45%, rgba(0,0,0,0) 72%)",
          }}
        />

        {/* Viñeta orgánica hacia los bordes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(120% 90% at 55% 40%, rgba(7,8,10,0) 0%, rgba(7,8,10,0.48) 64%, rgba(7,8,10,0.88) 100%)",
          }}
        />

        {/* Velo superior discreto para legibilidad del header flotante transparente */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-28"
          style={{
            background:
              "linear-gradient(to bottom, rgba(7,8,10,0.74) 0%, rgba(7,8,10,0.3) 55%, rgba(7,8,10,0) 100%)",
          }}
        />

        {/* Suelo oscuro inferior para legibilidad editorial en escritorio */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 max-md:hidden"
          style={{
            background:
              "linear-gradient(to top, rgba(7,8,10,0.95) 0%, rgba(7,8,10,0.76) 16%, rgba(7,8,10,0.32) 34%, rgba(7,8,10,0) 48%)",
          }}
        />

        {/* Suelo oscuro extendido para móvil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 md:hidden"
          style={{
            background:
              "linear-gradient(to top, rgba(7,8,10,0.95) 0%, rgba(7,8,10,0.86) 34%, rgba(7,8,10,0.56) 49%, rgba(7,8,10,0.2) 63%, rgba(7,8,10,0) 75%)",
          }}
        />

        {/* Composición tipográfica calibrada para entrar completa en un solo viewport */}
        <div className="spotlight-layout relative z-20 mx-auto flex min-h-[100svh] w-full max-w-[1400px] flex-col justify-between px-5 pt-20 pb-8 sm:px-8 sm:pt-24 sm:pb-12 md:px-14 md:pt-24 md:pb-12">
          <div className="spotlight-heading pt-2 pb-6 md:pt-4 md:pb-8 space-y-3.5">
            {kicker && (
              <motion.p
                {...entrance(0.1, { y: 10 })}
                className="m-0 text-xs sm:text-[13px] font-medium tracking-wide text-[#C9CEBD]/90"
              >
                {kicker}
              </motion.p>
            )}

            <h1
              className="m-0 max-w-[18ch] font-sans text-[clamp(2.45rem,5.7vw,4.85rem)] leading-[0.96] font-medium tracking-[-0.04em] text-[#F8F8F2]"
              style={{
                maskImage: HEADLINE_FADE,
                WebkitMaskImage: HEADLINE_FADE,
              }}
            >
              {lines.map((line, z) => (
                <span key={z} className="block">
                  {line.map((word, w) => (
                    <span
                      key={`${z}-${w}`}
                      className="inline-block overflow-hidden pb-[0.1em] not-last:mr-[0.23em]"
                    >
                      <motion.span
                        className="inline-block"
                        initial={reduced ? false : { y: "106%" }}
                        animate={{ y: "0%" }}
                        transition={
                          reduced
                            ? { duration: 0 }
                            : {
                                duration: 0.95,
                                ease: EASE,
                                delay: 0.2 + (z * 3 + w) * 0.06,
                              }
                        }
                      >
                        {word}
                        {w < line.length - 1 ? " " : ""}
                      </motion.span>
                    </span>
                  ))}
                </span>
              ))}
            </h1>
          </div>

          <div className="flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-6">
              <motion.p
                {...entrance(0.45, { x: -42 })}
                className="relative z-10 m-0 max-w-[44ch] font-sans text-[14.5px] sm:text-[15px] leading-relaxed text-[#E4E7DA]/82"
              >
                {description}
              </motion.p>

              <motion.div
                {...entrance(0.56, { y: 28 })}
                className="spotlight-action flex flex-wrap items-center gap-6 sm:gap-8"
              >
                <span className="relative inline-flex">
                  <span
                    ref={field}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-0 overflow-visible"
                  />
                  <a
                    ref={cta}
                    data-slot="spotlight-cta"
                    href={ctaHref}
                    onPointerEnter={bloom}
                    onPointerLeave={stopTrickle}
                    onPointerDown={(e) => {
                      if (e.pointerType === "touch") release(BURST);
                    }}
                    onFocus={(e) => {
                      if (e.currentTarget.matches(":focus-visible")) {
                        release(BURST);
                      }
                    }}
                    className="brd-cta relative z-10 flex size-[118px] flex-col items-center justify-center text-center font-sans text-[13.5px] leading-[1.15] font-medium tracking-[-0.01em] text-[#15160F] no-underline active:scale-[0.97] transition-transform duration-200 md:size-[136px] md:text-[14.5px]"
                  >
                    <span aria-hidden="true" className="brd-stone">
                      <span className="brd-grain" />
                    </span>
                    <span className="block">{ctaLine1}</span>
                    <span className="block">{ctaLine2}</span>
                  </a>
                </span>

                {secondaryHref && (
                  <a
                    href={secondaryHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="link-underline inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-[#DCE0D2] hover:text-white transition-colors whitespace-nowrap"
                  >
                    <MessageCircle
                      className="h-4 w-4 text-[#9AB07B]"
                      aria-hidden="true"
                    />
                    <span>{secondaryLabel}</span>
                  </a>
                )}
              </motion.div>
            </div>

            <motion.p
              {...entrance(0.68, { y: 14 })}
              className="text-xs tracking-wide text-[#B7BCAE]/80 max-w-[30ch] md:text-right leading-relaxed"
            >
              <span className="md:hidden">
                Toca la rama para iluminar la botánica viva
              </span>
              <span className="hidden md:inline">
                Mueve la luz sobre la rama para revelar la botánica viva · San
                Fernando, Cali
              </span>
            </motion.p>
          </div>
        </div>
      </div>
    </section>
  );
}

export default SpotlightRevealHero;
