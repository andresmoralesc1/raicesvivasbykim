"use client";

import * as React from "react";
import { Menu, ShoppingBag, X } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { id: "coleccion", label: "Colección", href: "#coleccion" },
  { id: "botanica", label: "Botánica", href: "#botanica" },
  { id: "taller", label: "El Taller", href: "#taller" },
  { id: "encargos", label: "Encargos", href: "#encargos" },
] as const;

export interface SiteHeaderProps {
  brandTitle: string;
  bagCount: number;
  onOpenBag: () => void;
}

/**
 * Floating 3-zone botanical header: transparent over the obsidian hero,
 * frosted obsidian charcoal on scroll, with scroll-spy & accessible mobile drawer.
 */
function SiteHeaderInner({ brandTitle, bagCount, onOpenBag }: SiteHeaderProps) {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState<string>("");
  const scrolledRef = React.useRef(false);

  React.useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const next = y > 32;
      if (next !== scrolledRef.current) {
        scrolledRef.current = next;
        setScrolled(next);
      }
      if (y < 140) {
        setActiveSection("");
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const heroEl = document.getElementById("inicio");
    const sections = NAV_LINKS.map((l) => document.getElementById(l.id)).filter(
      (el): el is HTMLElement => Boolean(el)
    );
    const observed = heroEl ? [heroEl, ...sections] : sections;
    if (observed.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        const topId = visible[0]?.target?.id;
        if (topId === "inicio") {
          setActiveSection("");
        } else if (topId) {
          setActiveSection(topId);
        }
      },
      {
        rootMargin: "-22% 0px -58% 0px",
        threshold: [0.1, 0.35, 0.6],
      }
    );

    observed.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <header
      data-scrolled={scrolled}
      className={cn(
        "fixed top-0 inset-x-0 z-50 w-full transition-all duration-300",
        scrolled || mobileOpen
          ? "bg-[#07080A]/90 backdrop-blur-md border-b border-[#EAEDDD]/[0.09]"
          : "bg-transparent border-b border-transparent"
      )}
    >
      <div className="container max-w-[1400px] flex h-16 items-center justify-between gap-3 md:gap-8">
        {/* Zone 1: Editorial wordmark */}
        <a
          href="#inicio"
          onClick={() => {
            setActiveSection("");
            setMobileOpen(false);
          }}
          className="inline-flex items-baseline gap-2 min-h-[44px] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAEDDD]/70 rounded-sm group"
        >
          <span className="font-display text-[19px] font-semibold tracking-tight text-[#F6F6EE] group-hover:text-white transition-colors">
            {brandTitle}
          </span>
          <span className="hidden sm:inline text-xs font-normal tracking-wide text-[#A6ACA0]">
            by Kim
          </span>
        </a>

        {/* Zone 2: Centered minimalist navigation links */}
        <nav
          className="hidden md:flex items-center gap-8"
          aria-label="Navegación principal"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                data-active={isActive}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "link-underline py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAEDDD]/70 rounded-sm",
                  isActive
                    ? "text-[#F6F6EE]"
                    : "text-[#B8BEB0] hover:text-[#F6F6EE]"
                )}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Pale botanical stone bag CTA + mobile drawer button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenBag();
            }}
            aria-label={
              bagCount > 0
                ? `Abrir bolsa con ${bagCount} producto${bagCount === 1 ? "" : "s"}`
                : "Abrir bolsa de pedido"
            }
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-3.5 sm:px-4 py-2 rounded-lg bg-[#EAEDDD] text-[#15160F] hover:bg-[#FBFBF2] active:scale-[0.98] transition-all duration-150 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAEDDD] focus-visible:ring-offset-2 focus-visible:ring-offset-[#07080A]"
          >
            <ShoppingBag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Tu bolsa</span>
            {bagCount > 0 && (
              <span className="font-mono tabular-nums text-[11px] font-semibold pl-1.5 border-l border-[#15160F]/25">
                {bagCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú de navegación"}
            className="md:hidden inline-flex items-center justify-center h-11 w-11 rounded-lg border border-[#EAEDDD]/[0.14] bg-[#07080A]/55 text-[#EAEDDD] hover:text-white active:scale-[0.97] hover:bg-[#EAEDDD]/[0.08] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EAEDDD]/70"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <>
          <div
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
            className="md:hidden fixed inset-x-0 top-16 bottom-0 z-40 bg-black/75"
          />
          <nav
            aria-label="Navegación móvil"
            className="md:hidden relative z-50 border-t border-[#EAEDDD]/[0.09] bg-[#07080A]/98 px-5 py-3 pb-[max(1rem,env(safe-area-inset-bottom))] max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain shadow-2xl"
          >
            <ul className="flex flex-col divide-y divide-[#EAEDDD]/[0.07]">
              {NAV_LINKS.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex items-center justify-between min-h-[52px] text-[15px] font-medium transition-colors active:opacity-80",
                        isActive
                          ? "text-[#F6F6EE]"
                          : "text-[#C5C8BC] hover:text-[#F6F6EE]"
                      )}
                    >
                      <span>{link.label}</span>
                      {isActive && (
                        <span className="text-[11px] font-mono text-[#9AB07B]">
                          Actual
                        </span>
                      )}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </>
      )}
    </header>
  );
}

export const SiteHeader = React.memo(SiteHeaderInner);
