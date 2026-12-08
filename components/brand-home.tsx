'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Leaf,
  Droplets,
  Sparkles,
  Heart,
  MessageCircle,
  ArrowRight,
  Sun,
  ShieldCheck,
  Recycle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn, formatCOP } from '@/lib/utils';
import {
  TenantShell,
  whatsappLinkFor,
  type TenantMeta,
} from './tenant-layout';
import { type ProductItem } from './client-interactions';

interface RaicesVivasBespokeHomeProps {
  meta: TenantMeta;
  products?: ProductItem[];
}

const PACIFIC_ACTIVES = [
  {
    id: 'maracuya',
    name: 'Aceite de Semillas de Maracuyá',
    benefit: 'Antioxidante Intenso & Luminosidad',
    detail: 'Prensado en frío de cultivos vallecaucanos. Alto contenido de pasiflorina y carotenoides que devuelven el brillo natural a la piel.',
  },
  {
    id: 'copoazu',
    name: 'Manteca Pura de Copoazú',
    benefit: 'Retención de Humedad Profunda',
    detail: 'Capacidad de retención de agua superior al karité. Nutre pieles expuestas al sol y la brisa caleña sin sensación grasosa.',
  },
  {
    id: 'sales',
    name: 'Sales Minerales del Pacífico',
    benefit: 'Microexfoliación Celular',
    detail: 'Ricas en magnesio y oligoelementos que relajan la tensión muscular y afinan la textura cutánea.',
  },
];

export function RaicesVivasBespokeHome({ meta, products = [] }: RaicesVivasBespokeHomeProps) {
  const [selectedActive, setSelectedActive] = useState(PACIFIC_ACTIVES[0]);
  const basePath = meta.customDomain ? '' : `/${meta.subdomain}`;

  const ctaWaUrl = whatsappLinkFor(meta, {
    customMessage: `¡Hola Kimberly! Vi tu vitrina botánica de Raíces Vivas en El Gato Colectivo. Quisiera consultar sobre los rituales de ${selectedActive.name}.`,
  });

  return (
    <TenantShell meta={meta} currentPath={basePath || '/'}>
      {/* 1. APOTHECARY PACIFIC HERO */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#EFF6F0] via-[#E6F0E7] to-[#FAF7F2] text-stone-900 pt-16 pb-20 sm:pt-24 sm:pb-28 border-b border-emerald-200/80">
        <div className="container max-w-5xl px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-700/10 border border-emerald-700/20 text-emerald-900 text-xs font-mono uppercase tracking-widest mb-6">
            <Leaf className="h-3.5 w-3.5 text-emerald-700" />
            <span>Santiago de Cali · Botánica del Pacífico & Extracto de Maracuyá</span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-stone-950 max-w-3xl mx-auto leading-tight">
            Sabiduría vegetal del Pacífico para{' '}
            <span className="italic font-normal bg-gradient-to-r from-emerald-800 via-teal-800 to-amber-800 bg-clip-text text-transparent">
              nutrir tu piel viva.
            </span>
          </h1>

          <p className="mt-6 text-sm sm:text-base text-stone-600 max-w-2xl mx-auto leading-relaxed">
            Formulaciones limpias elaboradas por Kimberly en Cali. Rescatamos el poder bioactivo del maracuyá y las mantecas nativas para crear cosmética honesta, biodegradable y respetuosa con tu cuerpo.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button
              asChild
              className="bg-emerald-800 hover:bg-emerald-700 text-white rounded-full min-h-[46px] px-7 text-xs font-bold gap-2 shadow-sm"
            >
              <a href={ctaWaUrl || '#'} target="_blank" rel="noopener noreferrer">
                <MessageCircle className="h-4 w-4" />
                <span>Conversar con Kimberly en WhatsApp</span>
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-stone-300 bg-white/80 text-stone-800 hover:bg-white rounded-full min-h-[46px] px-6 text-xs font-semibold"
            >
              <Link href="#activos">Conoce nuestros ingredientes</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 2. PACIFIC ACTIVES */}
      <section id="activos" className="py-16 sm:py-24 bg-white border-b border-stone-200/80">
        <div className="container max-w-5xl px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-mono tracking-widest uppercase text-emerald-800 font-semibold block mb-2">
              Boticaria Natural
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-stone-950">
              Ingredientes Nativos del Litoral y los Andes
            </h2>
            <p className="mt-3 text-xs sm:text-sm text-stone-600 leading-relaxed">
              Seleccionamos materias primas de campesinos y recolectores locales para asegurar pureza y trazabilidad ética.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PACIFIC_ACTIVES.map((item) => {
              const isSelected = selectedActive.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedActive(item)}
                  className={cn(
                    'cursor-pointer rounded-3xl p-6 sm:p-7 border transition-all flex flex-col justify-between',
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/60 shadow-md ring-2 ring-emerald-600/20'
                      : 'border-stone-200 bg-[#FAF7F2] hover:border-emerald-400'
                  )}
                >
                  <div>
                    <span className="text-[11px] font-mono uppercase tracking-wider text-emerald-800 font-bold block mb-2">
                      {item.benefit}
                    </span>
                    <h3 className="font-display text-lg font-bold text-stone-950 mb-2">
                      {item.name}
                    </h3>
                    <p className="text-xs text-stone-600 leading-relaxed mb-4">
                      {item.detail}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. SHOWCASE */}
      <section id="catalogo" className="py-16 sm:py-24 bg-[#FAF7F2] border-b border-stone-200/80">
        <div className="container max-w-6xl px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-mono tracking-widest uppercase text-emerald-800 font-semibold block mb-1">
                Catálogo Botánico
              </span>
              <h2 className="font-display text-3xl font-bold tracking-tight text-stone-950">
                Jabones, Velas & Kits Spa
              </h2>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Cosmética fresca curada en madera y envasada en vidrio ámbar reutilizable.
              </p>
            </div>
            <Link
              href={`${basePath}/catalogo`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-900 transition-colors"
            >
              <span>Ver catálogo completo</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.slice(0, 6).map((prod) => {
              const photo = prod.photos?.[0]?.url || meta.avatarUrl || '/media/vendors/raicesvivas/jabon-maracuya.webp';
              const prodWaUrl = whatsappLinkFor(meta, {
                customMessage: `¡Hola Kimberly! Me interesa encargar "${prod.title}" de Raíces Vivas.`,
              });

              return (
                <div
                  key={prod.id}
                  className="rounded-3xl border border-stone-200/90 bg-white overflow-hidden shadow-2xs hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div className="relative aspect-square overflow-hidden bg-stone-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo}
                      alt={prod.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                      loading="lazy"
                    />
                    <div className="absolute top-3 left-3 bg-stone-900/80 backdrop-blur-md text-white text-[11px] font-mono px-2.5 py-1 rounded-full">
                      Extracto de Maracuyá
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-baseline justify-between gap-2 mb-1.5">
                        <h3 className="font-display font-bold text-base text-stone-950">
                          {prod.title}
                        </h3>
                        <span className="font-mono font-bold text-sm text-emerald-800 shrink-0">
                          {formatCOP(prod.priceCents)}
                        </span>
                      </div>
                      <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                        {prod.description || 'Elaborado con aceites vegetales puros y extracto botánico en frío.'}
                      </p>
                    </div>

                    <div className="mt-5 pt-3.5 border-t border-stone-100">
                      <Button
                        asChild
                        size="sm"
                        className="w-full bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold min-h-[40px] gap-1.5"
                      >
                        <a href={prodWaUrl || '#'} target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="h-3.5 w-3.5" />
                          <span>Pedir por WhatsApp</span>
                        </a>
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. SOSTENIBILIDAD PLEDGE */}
      <section className="py-16 sm:py-20 bg-stone-900 text-stone-100">
        <div className="container max-w-4xl px-4 sm:px-6 text-center">
          <div className="h-12 w-12 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center mx-auto mb-4">
            <Recycle className="h-6 w-6" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Compromiso de Sostenibilidad & Envases Circulares
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-stone-300 max-w-xl mx-auto leading-relaxed">
            Si estás en Cali, retorna tus frascos de vidrio ámbar limpios en bazares de El Gato Colectivo y recibe descuento en tu próxima barra o vela botánica. Cuidar tu piel es cuidar la tierra.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              asChild
              className="bg-emerald-700 hover:bg-emerald-600 text-white rounded-full min-h-[44px] px-6 text-xs font-bold gap-2"
            >
              <a
                href={
                  whatsappLinkFor(meta, {
                    customMessage: '¡Hola Kimberly! Quisiera consultar sobre el kit de regalo ritual botánico.',
                  }) || '#'
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Pedir kit ritual botánico</span>
              </a>
            </Button>
            <Button
              asChild
              variant="outline"
              className="border-stone-700 bg-stone-800 text-stone-200 hover:bg-stone-700 rounded-full min-h-[44px] px-6 text-xs"
            >
              <Link href={`${basePath}/contacto`}>Puntos de entrega en Cali</Link>
            </Button>
          </div>
        </div>
      </section>
    </TenantShell>
  );
}
