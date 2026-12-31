// src/components/live/LiveStreamSection.jsx
import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { Radio, ExternalLink, VolumeX, Clock, Tv, Sparkles, Play } from 'lucide-react'

function isTikTokHost(hostname) {
  const host = hostname.replace(/^www\./, '').toLowerCase()
  return host === 'tiktok.com' || host.endsWith('.tiktok.com')
}

function extractUrlFromInput(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return ''
  const trimmed = rawInput.trim()
  if (!trimmed) return ''

  // Support pasting full <iframe src="..."> embed snippets (e.g. from Facebook Live Producer)
  const iframeSrcMatch = trimmed.match(/<iframe[^>]+src=["']([^"']+)["']/i)
  if (iframeSrcMatch?.[1]) {
    return iframeSrcMatch[1].replace(/&amp;/g, '&').trim()
  }

  return trimmed
}

function parseLiveEmbed(rawInput) {
  const trimmed = extractUrlFromInput(rawInput)
  if (!trimmed) return null

  try {
    const url = new URL(trimmed)
    const host = url.hostname.replace(/^www\./, '').toLowerCase()

    // TikTok and Instagram block iframe embedding (X-Frame-Options / CSP)
    if (isTikTokHost(host) || host === 'instagram.com' || host.endsWith('.instagram.com')) {
      return null
    }

    // Facebook Live / Video (supports direct URLs, fb.watch, or plugins/video.php iframe src)
    if (
      host === 'facebook.com' ||
      host === 'm.facebook.com' ||
      host === 'web.facebook.com' ||
      host === 'fb.watch'
    ) {
      if (url.pathname.includes('/plugins/video.php')) {
        const pluginUrl = new URL(url.toString())
        pluginUrl.searchParams.set('autoplay', 'true')
        pluginUrl.searchParams.set('mute', '1')
        if (!pluginUrl.searchParams.has('show_text')) {
          pluginUrl.searchParams.set('show_text', 'false')
        }
        return {
          provider: 'Facebook Live',
          src: pluginUrl.toString(),
          externalUrl: pluginUrl.searchParams.get('href') || '',
        }
      }

      const params = new URLSearchParams({
        href: trimmed,
        show_text: 'false',
        autoplay: 'true',
        mute: '1',
        t: '0',
      })
      return {
        provider: 'Facebook Live',
        src: `https://www.facebook.com/plugins/video.php?${params.toString()}`,
        externalUrl: trimmed,
      }
    }

    // YouTube: watch?v=..., youtu.be/..., youtube.com/live/..., youtube.com/embed/..., youtube.com/channel/UC.../live
    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtu.be') {
      const channelMatch = url.pathname.match(/^\/channel\/(UC[\w-]+)/)
      if (channelMatch) {
        const params = new URLSearchParams({
          channel: channelMatch[1],
          autoplay: '1',
          mute: '1',
          playsinline: '1',
          rel: '0',
          modestbranding: '1',
        })
        return {
          provider: 'YouTube Live',
          src: `https://www.youtube.com/embed/live_stream?${params.toString()}`,
          externalUrl: trimmed,
        }
      }

      let videoId = ''
      if (host === 'youtu.be') {
        videoId = url.pathname.split('/').filter(Boolean)[0] || ''
      } else if (url.pathname.startsWith('/live/')) {
        videoId = url.pathname.split('/live/')[1]?.split('/')[0] || ''
      } else if (url.pathname.startsWith('/embed/')) {
        videoId = url.pathname.split('/embed/')[1]?.split('/')[0] || ''
      } else {
        videoId = url.searchParams.get('v') || ''
      }

      if (videoId) {
        const params = new URLSearchParams({
          autoplay: '1',
          mute: '1',
          playsinline: '1',
          rel: '0',
          modestbranding: '1',
        })
        return {
          provider: 'YouTube Live',
          src: `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`,
          externalUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(videoId)}`,
        }
      }
      return null
    }

    // Twitch: twitch.tv/channel or player.twitch.tv/?channel=...
    if (host === 'twitch.tv' || host === 'm.twitch.tv' || host === 'player.twitch.tv') {
      const parentHost = typeof window !== 'undefined' ? window.location.hostname || 'localhost' : 'localhost'
      let channel = url.searchParams.get('channel') || ''
      if (!channel && host !== 'player.twitch.tv') {
        channel = url.pathname.split('/').filter(Boolean)[0] || ''
      }
      if (channel) {
        const params = new URLSearchParams({
          channel,
          parent: parentHost,
          autoplay: 'true',
          muted: 'true',
        })
        return {
          provider: 'Twitch',
          src: `https://player.twitch.tv/?${params.toString()}`,
          externalUrl: `https://www.twitch.tv/${encodeURIComponent(channel)}`,
        }
      }
      return null
    }

    // Kick: kick.com/channel
    if (host === 'kick.com' || host === 'player.kick.com') {
      const channel = url.pathname.split('/').filter(Boolean)[0] || ''
      if (channel) {
        return {
          provider: 'Kick',
          src: `https://player.kick.com/${encodeURIComponent(channel)}?autoplay=true&muted=true`,
          externalUrl: `https://kick.com/${encodeURIComponent(channel)}`,
        }
      }
      return null
    }

    // Fallback: direct embed URL (Vimeo, Cloudflare Stream, etc.)
    if (url.protocol === 'https:' || url.protocol === 'http:') {
      return {
        provider: 'Transmisión en vivo',
        src: trimmed,
        externalUrl: '',
      }
    }
  } catch {
    return null
  }

  return null
}

function buildTikTokLiveUrl(config) {
  let raw = (config?.live_tiktok_url || '').trim()

  // If the admin pasted a TikTok link into live_embed_url, reuse it for the CTA button
  if (!raw && config?.live_embed_url) {
    try {
      const embedUrl = new URL(config.live_embed_url.trim())
      if (isTikTokHost(embedUrl.hostname)) {
        raw = config.live_embed_url.trim()
      }
    } catch {
      // ignore invalid URL
    }
  }

  if (!raw) {
    raw = (config?.social_tiktok || '').trim()
  }

  if (!raw) return ''
  try {
    const url = new URL(raw)
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    // Only append /live to standard profile URLs like tiktok.com/@username (never to vt.tiktok.com or vm.tiktok.com short links)
    if (host === 'tiktok.com' && /^\/@[^/]+\/?$/.test(url.pathname)) {
      const cleanPath = url.pathname.replace(/\/+$/, '')
      return `${url.origin}${cleanPath}/live`
    }
    return raw
  } catch {
    return raw
  }
}

function getTimeLeft(isoDate, nowMs) {
  if (!isoDate) return null
  const target = new Date(isoDate).getTime()
  if (Number.isNaN(target)) return null
  const diff = target - nowMs
  if (diff <= 0) return null

  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  }
}

export default function LiveStreamSection({ config }) {
  const isEnabled = config?.live_enabled === 'true'
  const embed = useMemo(() => parseLiveEmbed(config?.live_embed_url), [config?.live_embed_url])
  const tiktokLiveUrl = useMemo(() => buildTikTokLiveUrl(config), [config])
  const scheduledAt = config?.live_scheduled_at || ''
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    if (!scheduledAt) return
    const id = window.setInterval(() => {
      setNowMs(Date.now())
    }, 1000)
    return () => window.clearInterval(id)
  }, [scheduledAt])

  const timeLeft = useMemo(() => getTimeLeft(scheduledAt, nowMs), [scheduledAt, nowMs])

  if (!isEnabled) return null

  const title = config?.live_title?.trim() || '¡Transmisión EN VIVO desde el local!'
  const description =
    config?.live_description?.trim() ||
    'Acompáñanos en nuestro directo especial con ofertas en vivo, demostraciones y sorpresas para ti.'

  return (
    <section
      id="en-vivo"
      className="relative overflow-hidden bg-gradient-to-b from-[#070b18] via-[#0b132b] to-[#011a3d] border-b border-white/10"
    >
      {/* Ambient live glow */}
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-rose-600/20 blur-3xl" />
        <div className="absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-cyan-500/15 blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 md:px-6 py-10 md:py-14">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="grid lg:grid-cols-[1.45fr_1fr] gap-8 items-center"
        >
          {/* Video player / Scheduled placeholder */}
          <div className="relative rounded-3xl overflow-hidden bg-black border border-white/15 shadow-2xl shadow-black/50">
            <div className="relative aspect-video w-full bg-slate-950">
              {embed ? (
                <>
                  <iframe
                    src={embed.src}
                    title={title}
                    className="absolute inset-0 w-full h-full border-0"
                    scrolling="no"
                    allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                  {/* Live badge overlay */}
                  <div className="absolute top-3 left-3 z-10 pointer-events-none flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-600/95 text-white text-[11px] font-black uppercase tracking-wider px-3 py-1 shadow-lg shadow-rose-950/50">
                      <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                      En vivo
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-black/70 backdrop-blur-md text-slate-200 text-[11px] font-medium px-2.5 py-1 border border-white/10">
                      <VolumeX size={12} className="text-amber-300" />
                      Autoplay en silencio — toca para activar audio
                    </span>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#0f172a] via-[#131b35] to-[#090d1a] overflow-hidden">
                  <div aria-hidden="true" className="absolute -top-16 -left-16 w-56 h-56 rounded-full bg-[#fe2c55]/20 blur-3xl" />
                  <div aria-hidden="true" className="absolute -bottom-16 -right-16 w-56 h-56 rounded-full bg-[#25f4ee]/20 blur-3xl" />

                  <div className="relative mb-5">
                    <span className="absolute -inset-2 rounded-full bg-gradient-to-r from-[#fe2c55] to-[#25f4ee] opacity-40 blur-md animate-pulse" />
                    <div className="relative w-20 h-20 rounded-full overflow-hidden ring-2 ring-[#fe2c55] bg-[#022659] flex items-center justify-center shadow-xl">
                      <img src="/logo.png" alt="Movilcenter Plus" className="w-full h-full object-cover" />
                    </div>
                    <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-[#fe2c55] text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 shadow-md">
                      LIVE
                    </span>
                  </div>

                  <p className="relative text-white font-black text-lg sm:text-xl mb-1.5">
                    {timeLeft ? '¡El directo en TikTok comienza pronto!' : '¡Estamos EN VIVO en TikTok!'}
                  </p>
                  <p className="relative text-slate-300 text-xs sm:text-sm max-w-md mb-5">
                    {tiktokLiveUrl
                      ? 'TikTok no permite incrustar transmisiones en vivo en otras webs. Toca el botón para entrar directamente al live.'
                      : 'Configura la URL de YouTube Live, Twitch, Kick o Facebook Live en el panel de administración para reproducir el video aquí.'}
                  </p>

                  {tiktokLiveUrl ? (
                    <a
                      href={tiktokLiveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#fe2c55] to-[#ff0050] hover:from-[#ff3b63] hover:to-[#fe2c55] text-white text-sm font-bold px-6 py-3 shadow-lg shadow-rose-950/50 hover:scale-105 transition-transform"
                    >
                      <Play size={15} fill="currentColor" />
                      Abrir transmisión en TikTok
                      <ExternalLink size={14} />
                    </a>
                  ) : (
                    <div className="relative inline-flex items-center gap-2 text-xs text-slate-400">
                      <Tv size={14} />
                      Esperando enlace de transmisión
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right info & TikTok CTA */}
          <div className="flex flex-col gap-5">
            <div className="inline-flex items-center gap-2 w-fit rounded-full bg-rose-500/15 border border-rose-400/30 px-3.5 py-1.5">
              <Radio size={14} className="text-rose-400 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-[0.14em] text-rose-200">
                {timeLeft ? 'Próxima transmisión' : 'Transmitiendo en directo'}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white leading-tight tracking-tight">
              {title}
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {description}
            </p>

            {/* Optional countdown to scheduled live */}
            {timeLeft && (
              <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-cyan-300 uppercase tracking-wider mb-3">
                  <Clock size={14} />
                  Inicia en
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { label: 'Días', value: timeLeft.days },
                    { label: 'Horas', value: timeLeft.hours },
                    { label: 'Min', value: timeLeft.minutes },
                    { label: 'Seg', value: timeLeft.seconds },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="rounded-xl bg-[#022659]/80 border border-white/10 py-2 text-center"
                    >
                      <div className="text-lg font-black text-white tabular-nums leading-none">
                        {String(unit.value).padStart(2, '0')}
                      </div>
                      <div className="text-[10px] font-medium text-slate-300 uppercase mt-1">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {embed?.externalUrl && embed.provider === 'Facebook Live' && (
                <a
                  href={embed.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#1877F2] hover:bg-[#166fe5] text-white px-5 py-3 text-sm font-bold shadow-lg shadow-blue-950/40 hover:scale-[1.02] transition-all"
                >
                  <Play size={14} fill="currentColor" />
                  Abrir en Facebook Live
                  <ExternalLink size={14} />
                </a>
              )}

              {tiktokLiveUrl && (
                <a
                  href={tiktokLiveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#fe2c55] via-[#ff0050] to-[#25f4ee] p-[1.5px] shadow-lg shadow-rose-950/40 hover:scale-[1.02] transition-transform"
                >
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#090d1a] hover:bg-[#11182c] px-6 py-3 text-sm font-bold text-white transition-colors">
                    <Sparkles size={15} className="text-[#25f4ee]" />
                    Ver y comentar en TikTok Live
                    <ExternalLink size={14} className="text-rose-300" />
                  </span>
                </a>
              )}

              {embed && (
                <span className="text-xs text-slate-400">
                  Señal vía <strong className="text-slate-200">{embed.provider}</strong>
                </span>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
