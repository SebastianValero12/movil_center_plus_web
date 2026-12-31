// src/pages/HomePage.jsx
import { useState, useRef } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion, useInView, useScroll, useTransform } from 'framer-motion'
import { ArrowRight, Shield, Zap, Wrench, Award, Clock, MapPin, Phone, Search, Gift, Sparkles, Snowflake } from 'lucide-react'
import { productsApi, categoriesApi, configApi } from '../lib/api'
import ProductCard from '../components/product/ProductCard'
import ChristmasCountdown from '../components/christmas/ChristmasCountdown'
import SantaHatIcon from '../components/christmas/SantaHatIcon'
import LiveStreamSection from '../components/live/LiveStreamSection'

function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
      <div className="h-56 bg-slate-100 animate-pulse" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-slate-100 rounded-full w-1/3 animate-pulse" />
        <div className="h-4 bg-slate-100 rounded-full w-3/4 animate-pulse" />
        <div className="h-3 bg-slate-100 rounded-full w-full animate-pulse" />
        <div className="h-8 bg-slate-100 rounded-xl w-full animate-pulse" />
      </div>
    </div>
  )
}

function FadeUp({ children, delay = 0, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-60px' })
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 28 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.55, delay, ease: [0.25, 0.1, 0.25, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default function HomePage() {
  const [searchParams] = useSearchParams()
  const [page, setPage] = useState(1)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 60])
  const heroOpacity = useTransform(scrollYProgress, [0, 0.7], [1, 0])
  const searchQuery = searchParams.get('buscar') || ''
  const categoryParam = searchParams.get('categoria') || ''
  const navigate = useNavigate()

  const activeCategory = categoryParam

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
    select: (r) => r.data,
  })

  const categoryOptions = [{ name: 'Todos', slug: '' }, ...categories]

  const { data: productsResp = {}, isLoading } = useQuery({
    queryKey: ['products', activeCategory, searchQuery, page],
    queryFn: () => productsApi.getAll({ category: activeCategory || undefined, search: searchQuery || undefined, page, limit: 12, sort: 'name', order: 'asc' }),
    select: (r) => r.data,
  })

  const products = productsResp.data || []
  const meta = productsResp.meta || null

  const { data: config } = useQuery({
    queryKey: ['config'],
    queryFn: () => configApi.get(),
    select: (r) => r.data,
  })

  return (
    <div className="bg-white">

      {/* ── Status banner — Christmas edition ─────────────────── */}
      <div className="bg-gradient-to-r from-[#7f1d1d] via-[#011a3d] to-[#064e3b] text-amber-100/95 text-center pt-6 pb-2.5 px-4 text-xs font-medium tracking-wide border-b border-amber-400/15">
        <span className="inline-flex items-center justify-center gap-2">
          <Gift size={13} className="text-amber-300 shrink-0" />
          <span>
            {config?.status_banner?.replace(/[^\x20-\x7E\u00C0-\u017E\u0020-\u024F\s]/g, '').trim() || 'Especial de Navidad — Tienda abierta Lun–Sáb 9:00 AM – 8:00 PM — Regala tecnología'}
          </span>
        </span>
      </div>

      {/* ── Live Stream Section (autoplays when enabled from Admin) ── */}
      <LiveStreamSection config={config} />

      {/* ── Hero ──────────────────────────────────────────────── */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-gradient-to-b from-[#011a3d] via-[#06183a] to-[#081f3f] min-h-[92vh] flex items-center"
      >
        {/* Background festive mesh */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full bg-red-600/15 blur-3xl" />
          <div className="absolute top-1/3 -left-24 w-[520px] h-[520px] rounded-full bg-emerald-600/12 blur-3xl" />
          <div className="absolute bottom-10 right-1/4 w-[420px] h-[420px] rounded-full bg-amber-400/10 blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[560px] h-[560px] rounded-full bg-[#005fbf]/12 blur-3xl" />
          {/* Grid pattern */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />
          {/* Twinkling festive stars */}
          <span className="absolute top-20 left-[15%] w-1.5 h-1.5 rounded-full bg-amber-300 animate-twinkle" />
          <span className="absolute top-36 left-[42%] w-1 h-1 rounded-full bg-white animate-twinkle [animation-delay:0.8s]" />
          <span className="absolute top-24 right-[28%] w-2 h-2 rounded-full bg-amber-200 animate-twinkle [animation-delay:1.4s]" />
          <span className="absolute bottom-40 left-[24%] w-1.5 h-1.5 rounded-full bg-sky-300 animate-twinkle [animation-delay:0.4s]" />
          <span className="absolute bottom-52 right-[18%] w-1.5 h-1.5 rounded-full bg-red-300 animate-twinkle [animation-delay:1.1s]" />
        </div>

        <motion.div
          style={{ y: heroY, opacity: heroOpacity }}
          className="relative max-w-7xl mx-auto px-6 py-24 w-full"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-10 xl:gap-14">
            <div className="flex-1 min-w-0">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-wrap items-center gap-3 mb-7"
              >
                <img src="/logo.png" alt="Movilcenter Plus" className="w-14 h-14 rounded-3xl bg-white/10 p-2 shadow-lg shadow-black/10 object-cover ring-1 ring-amber-300/30" />
                <span className="text-[#2bb5ff] text-sm font-semibold tracking-[0.15em] uppercase">
                  Movilcenter Plus
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-red-600/30 via-amber-500/25 to-emerald-600/30 border border-amber-300/35 px-3.5 py-1 text-xs font-bold text-amber-200 tracking-wide">
                  <Sparkles size={12} className="text-amber-300" />
                  Especial Navidad {new Date().getFullYear()}
                </span>
              </motion.div>

              {/* Main headline — Festive oversized */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.1, ease: [0.25, 0.1, 0.25, 1] }}
                className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-black text-white leading-tight tracking-tight mb-6 text-balance"
              >
                Regala tecnología{' '}
                <span className="gradient-christmas-text animate-shimmer-gold block sm:inline">esta Navidad.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.25 }}
                className="text-slate-300 text-base md:text-lg max-w-2xl mb-8 leading-relaxed font-light"
              >
                Smartphones, portátiles, accesorios y servicio técnico especializado. Sorprende a los tuyos con los mejores equipos en esta temporada festiva.
              </motion.p>

              {/* Live Christmas Countdown */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.32 }}
                className="mb-8"
              >
                <ChristmasCountdown />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="flex flex-wrap gap-4"
              >
                <button
                  onClick={() => document.getElementById('productos')?.scrollIntoView({ behavior: 'smooth' })}
                  className="group flex items-center gap-2 bg-gradient-to-r from-red-600 to-red-700 text-white font-bold px-8 py-4 rounded-full hover:from-red-500 hover:to-red-600 transition-all duration-200 hover:-translate-y-0.5 shadow-lg shadow-red-950/40 ring-1 ring-amber-300/30 text-sm tracking-wide"
                >
                  <Gift size={16} className="text-amber-200" />
                  Ver regalos y productos
                  <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => {
                    if (config?.store_whatsapp) window.open(`https://wa.me/${config.store_whatsapp}`, '_blank')
                  }}
                  className="flex items-center gap-2 border border-amber-200/25 text-white font-medium px-8 py-4 rounded-full hover:border-amber-200/50 hover:bg-white/8 transition-all duration-200 text-sm tracking-wide"
                >
                  Contactar por WhatsApp
                </button>
              </motion.div>
            </div>

            {/* Hero logo — dedicated right column so it never overlaps the headline */}
            <div className="hidden lg:flex shrink-0 items-center justify-center pt-6 animate-float-slow">
              <div className="relative">
                {/* Festive golden-crimson aura */}
                <div className="absolute -inset-3 rounded-full bg-gradient-to-tr from-red-500/30 via-amber-400/25 to-emerald-500/30 blur-xl" />
                <SantaHatIcon className="w-24 h-24 absolute -top-12 -right-4 rotate-[18deg] z-20 drop-shadow-xl animate-sway-gentle" />
                <div className="relative w-[260px] h-[260px] xl:w-[310px] xl:h-[310px] rounded-full overflow-hidden shadow-2xl shadow-slate-950/50 ring-2 ring-amber-300/30">
                  <img
                    src="/logo.png"
                    alt="Movilcenter Plus"
                    className="w-full h-full object-cover rounded-full"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-16 pt-10 border-t border-white/10"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              {[
                { title: 'Inventario actualizado', description: 'Productos disponibles y listos para regalo o envío.' },
                { title: 'Soporte técnico especializado', description: 'Atención profesional para dispositivos y reparaciones.' },
                { title: 'Proveedores confiables', description: 'Piezas originales y procedimientos verificados.' },
                { title: 'Entrega local eficiente', description: 'Cobertura rápida para que tus regalos lleguen a tiempo.' },
              ].map((item) => (
                <div key={item.title} className="rounded-3xl bg-white/[0.06] hover:bg-white/[0.09] border border-white/10 hover:border-amber-300/25 p-6 min-h-[165px] transition-all duration-300">
                  <div className="text-lg font-semibold text-white mb-3">{item.title}</div>
                  <div className="text-slate-300 text-sm leading-relaxed">{item.description}</div>
                </div>
              ))}
            </div>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-10"
        >
          <div className="w-5 h-8 rounded-full border border-amber-200/30 flex items-start justify-center pt-1.5">
            <div className="w-1 h-2 rounded-full bg-amber-200/60" />
          </div>
        </motion.div>

        {/* Snowdrift wave bottom edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-10 md:h-14 pointer-events-none"
        >
          <path
            d="M0,36 C240,70 480,4 720,34 C960,64 1200,12 1440,40 L1440,70 L0,70 Z"
            fill="#f8fafc"
          />
        </svg>
      </section>

      {/* ── Bento features — Samsung/Apple style ──────────────── */}
      <section className="bg-[#f8fafc] py-24 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <FadeUp className="text-center mb-14">
            <p className="inline-flex items-center gap-1.5 text-red-600 text-sm font-semibold tracking-[0.12em] uppercase mb-3">
              <Snowflake size={14} className="text-sky-500" />
              Por qué elegirnos esta Navidad
            </p>
            <h2 className="text-3xl md:text-5xl font-black text-[#011a3d] tracking-tight text-balance">
              Calidad sin compromisos
            </h2>
          </FadeUp>

          {/* Bento grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4 auto-rows-[180px]">

            {/* Large card */}
            <FadeUp
              delay={0.05}
              className="md:col-span-2 lg:col-span-3 row-span-2 bg-[#022659] rounded-3xl p-8 flex flex-col justify-between overflow-hidden relative group cursor-default"
            >
              <div className="absolute -right-16 -bottom-16 w-64 h-64 rounded-full bg-[#005fbf]/30 group-hover:scale-110 transition-transform duration-700" />
              <div className="absolute right-8 bottom-8 w-32 h-32 rounded-full bg-[#2bb5ff]/15 group-hover:scale-125 transition-transform duration-700 delay-75" />
              <div className="w-12 h-12 rounded-2xl bg-[#005fbf]/30 flex items-center justify-center">
                <Shield size={24} className="text-[#2bb5ff]" />
              </div>
              <div>
                <h3 className="text-2xl font-black text-white mb-2 leading-tight">Repuestos originales y de calidad</h3>
                <p className="text-slate-400 text-sm leading-relaxed">Trabajamos con proveedores confiables para ofrecer piezas revisadas y listas para instalar.</p>
              </div>
            </FadeUp>

            {/* Small cards */}
            <FadeUp delay={0.1} className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-10 h-10 rounded-xl bg-[#e3f4ff] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Zap size={18} className="text-[#005fbf]" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 mb-1">Diagnóstico rápido</h3>
                <p className="text-slate-500 text-xs leading-relaxed">Resultados en menos de 30 minutos para la mayoría de equipos</p>
              </div>
            </FadeUp>

            <FadeUp delay={0.15} className="lg:col-span-1 bg-gradient-to-br from-red-600 to-red-800 rounded-3xl p-6 flex flex-col justify-between overflow-hidden relative group">
              <div className="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-amber-300/15" />
              <Award size={22} className="text-amber-200" />
              <div>
                <div className="text-3xl font-black text-white">Expertos</div>
                <div className="text-red-100/80 text-xs font-medium mt-0.5">Soporte técnico con experiencia</div>
              </div>
            </FadeUp>

            <FadeUp delay={0.2} className="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-100 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow group">
              <div className="w-10 h-10 rounded-xl bg-[#e3f4ff] flex items-center justify-center group-hover:scale-110 transition-transform">
                <Wrench size={18} className="text-[#005fbf]" />
              </div>
              <div>
                <h3 className="font-bold text-slate-800 mb-1">Técnicos especializados</h3>
                <p className="text-slate-500 text-xs leading-relaxed">Equipo con experiencia en dispositivos Apple, Samsung y Huawei</p>
              </div>
            </FadeUp>

            <FadeUp delay={0.25} className="lg:col-span-1 bg-gradient-to-br from-[#064e3b] to-[#022c22] rounded-3xl p-6 flex flex-col justify-between overflow-hidden relative">
              <div className="absolute -right-6 -bottom-6 w-24 h-24 rounded-full bg-amber-300/15" />
              <Clock size={22} className="text-amber-300" />
              <div>
                <div className="text-xl font-black text-white leading-tight">Garantía incluida</div>
              </div>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* ── Category tabs ──────────────────────────────────────── */}
      <div className="sticky top-[60px] z-40 bg-white/90 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex gap-1 overflow-x-auto scrollbar-hide py-3">
            {categoryOptions.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  const params = new URLSearchParams(searchParams)
                  if (cat.slug) params.set('categoria', cat.slug)
                  else params.delete('categoria')
                  params.delete('buscar')
                  navigate(`/?${params.toString()}`)
                  setPage(1)
                }}
                className={`relative shrink-0 px-5 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                  activeCategory === cat.slug
                    ? 'bg-gradient-to-r from-[#022659] to-[#991b1b] text-white shadow-lg shadow-red-900/20'
                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
              >
                {cat.name || cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Products grid ──────────────────────────────────────── */}
      <section id="productos" className="max-w-7xl mx-auto px-4 md:px-6 py-16">
        <FadeUp className="mb-10">
          <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-red-600 mb-2">
            <Gift size={13} className="text-amber-500" />
            Catálogo Navideño
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-[#011a3d] tracking-tight">
            {searchQuery
              ? `Resultados para "${searchQuery}"`
              : activeCategory
              ? categories.find((c) => c.slug === activeCategory)?.name || activeCategory
              : 'Productos destacados'}
          </h2>
          {!isLoading && (
            <p className="text-slate-400 mt-1 text-sm">
              {products.length} {products.length === 1 ? 'producto' : 'productos'}
            </p>
          )}
        </FadeUp>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-28 text-slate-400 gap-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Search size={28} className="text-slate-300" />
            </div>
            <p className="text-base font-semibold text-slate-500">Sin resultados</p>
            <button onClick={() => { setPage(1); navigate('/') }} className="text-sm text-[#005fbf] hover:underline font-medium">
              Ver todos los productos
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: Math.min(i * 0.06, 0.4), duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
        {/* Pagination controls */}
        {meta && meta.totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 mt-6">
            <button
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-2 rounded border"
            >Anterior</button>
            <div className="text-sm text-slate-600">Página {meta.page} de {meta.totalPages}</div>
            <button
              disabled={page >= meta.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-2 rounded border"
            >Siguiente</button>
          </div>
        )}
      </section>

      {/* ── Info section ───────────────────────────────────────── */}
      <section className="bg-[#011a3d] py-20 px-4 md:px-6">
        <div className="max-w-7xl mx-auto">
          <FadeUp className="mb-12">
            <p className="text-[#2bb5ff] text-sm font-semibold tracking-[0.12em] uppercase mb-3">Encuéntranos</p>
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">Estamos para servirte</h2>
          </FadeUp>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: MapPin,
                title: 'Ubicación',
                lines: [config?.store_address, config?.store_city].filter(Boolean),
                fallback: ['Av. Principal #123, Local 45', 'Tame, Arauca, Colombia'],
              },
              {
                icon: Clock,
                title: 'Horarios',
                lines: [config?.store_hours || 'Lun–Vie 9AM–8PM · Sáb 10AM–6PM · Dom Cerrado'],
                extra: 'Abierto ahora',
              },
              {
                icon: Phone,
                title: 'Contacto',
                lines: [config?.store_phone, config?.store_email].filter(Boolean),
                fallback: ['+57 300 123 4567', 'contacto@movilcenterplus.com'],
              },
            ].map((item, i) => (
              <FadeUp key={item.title} delay={i * 0.08}>
                <div className="bg-white/5 hover:bg-white/8 border border-white/8 rounded-3xl p-7 transition-colors group">
                  <div className="w-11 h-11 rounded-2xl bg-[#005fbf]/20 flex items-center justify-center mb-5 group-hover:bg-[#005fbf]/30 transition-colors">
                    <item.icon size={20} className="text-[#2bb5ff]" />
                  </div>
                  <h3 className="font-bold text-white mb-3 text-lg">{item.title}</h3>
                  {(item.lines.length > 0 ? item.lines : item.fallback).map((line) => (
                    <p key={line} className="text-slate-400 text-sm leading-relaxed">{line}</p>
                  ))}
                  {item.extra && (
                    <p className="text-emerald-400 text-xs font-semibold mt-2 flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      {item.extra}
                    </p>
                  )}
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
