// src/components/layout/Footer.jsx
import { useQuery } from '@tanstack/react-query'
import { Share2, Heart, Music, Sparkles, TreePine } from 'lucide-react'
import { configApi } from '../../lib/api'

export default function Footer() {
  const { data: config } = useQuery({
    queryKey: ['config'],
    queryFn: () => configApi.get(),
    select: (r) => r.data,
  })

  const socialLinks = [
    {
      name: 'Instagram',
      icon: Heart,
      key: 'social_instagram',
      color: 'hover:text-pink-500',
    },
    {
      name: 'TikTok',
      icon: Music,
      key: 'social_tiktok',
      color: 'hover:text-white',
    },
    {
      name: 'Facebook',
      icon: Share2,
      key: 'social_facebook',
      color: 'hover:text-sky-400',
    },
  ]

  const activeSocials = socialLinks.filter((s) => config?.[s.key])

  return (
    <footer className="relative bg-gradient-to-b from-[#011a3d] via-[#041838] to-[#020f26] border-t border-amber-400/20 mt-12 overflow-hidden">
      {/* Subtle festive top glow */}
      <div
        aria-hidden="true"
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[520px] h-24 bg-gradient-to-r from-red-500/15 via-amber-400/15 to-emerald-500/15 blur-3xl pointer-events-none"
      />

      <div className="relative max-w-7xl mx-auto px-6 py-10">
        {/* Holiday greeting banner */}
        <div className="mb-8 rounded-2xl bg-white/[0.04] border border-amber-300/20 px-5 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-400/25 flex items-center justify-center shrink-0">
              <TreePine size={18} className="text-emerald-300" />
            </div>
            <div>
              <p className="text-amber-200 font-bold text-sm flex items-center justify-center sm:justify-start gap-1.5">
                <Sparkles size={13} className="text-amber-300 animate-pulse" />
                ¡Feliz Navidad y Próspero Año Nuevo!
              </p>
              <p className="text-slate-400 text-xs">
                Gracias por elegir a {config?.store_name || 'Movilcenter Plus'} en estas fiestas.
              </p>
            </div>
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-red-300/90 bg-red-500/10 border border-red-400/20 px-3 py-1 rounded-full shrink-0">
            Temporada {new Date().getFullYear()}
          </span>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Left content */}
          <div className="text-center md:text-left">
            <h3 className="text-white font-bold text-lg mb-1">Síguenos en redes sociales</h3>
            <p className="text-slate-400 text-sm">Mantente actualizado con nuestras ofertas navideñas y novedades</p>
          </div>

          {/* Social links */}
          <div className="flex items-center gap-6">
            {activeSocials.length > 0 ? (
              activeSocials.map((social) => {
                const Icon = social.icon
                return (
                  <a
                    key={social.key}
                    href={config[social.key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={social.name}
                    className={`text-slate-400 transition-colors duration-200 ${social.color}`}
                  >
                    <Icon size={28} />
                  </a>
                )
              })
            ) : (
              <p className="text-slate-500 text-sm italic">Redes sociales no configuradas aún</p>
            )}
          </div>
        </div>

        {/* Bottom divider */}
        <div className="border-t border-slate-800/80 mt-8 pt-6">
          <div className="text-center text-slate-500 text-xs">
            <p>© {new Date().getFullYear()} {config?.store_name || 'Movilcenter Plus'}. Todos los derechos reservados.</p>
          </div>
        </div>
      </div>
    </footer>
  )
}
