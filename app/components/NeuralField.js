'use client'
import { useEffect, useRef } from 'react'

/*
  Réseau de neurones plein écran, fixe, qui traverse toute la page d'accueil.
  - orange vif, avec halo lumineux
  - les neurones glissent à des vitesses différentes quand on défile (profondeur / parallaxe)
  - des impulsions de lumière courent le long des liens, plus nombreuses quand on défile vite
  - la souris attire et active les neurones proches
*/
const ORANGE = '255,106,0'
const HOT = '255,170,60'

export default function NeuralField() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let W = 0, H = 0, dpr = 1, nodes = [], pulses = [], raf = 0
    let scroll = window.scrollY, lastScroll = scroll, vel = 0
    const mouse = { x: -9999, y: -9999 }
    let zones = [], tick = 0, ripples = []
    const DIM = 0.22 // luminosité restante derrière un texte ou une carte

    // zones à estomper : textes et cartes visibles (mises à jour 1 image sur 3)
    function readZones() {
      const out = []
      document.querySelectorAll('h1, h2, h3, p, .tl-glass, [data-dim]').forEach(el => {
        const r = el.getBoundingClientRect()
        if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > H) return
        if (el.closest('[data-hidden="1"]')) return
        if (parseFloat(getComputedStyle(el).opacity) < 0.15) return
        out.push([r.left - 10, r.top - 8, r.right + 10, r.bottom + 8])
      })
      zones = out
    }
    function dimAt(x, y) {
      for (let k = 0; k < zones.length; k++) {
        const z = zones[k]
        if (x > z[0] && x < z[2] && y > z[1] && y < z[3]) return DIM
      }
      return 1
    }

    function init() {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      W = window.innerWidth; H = window.innerHeight
      canvas.width = W * dpr; canvas.height = H * dpr
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px'
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const count = W < 640 ? 46 : Math.min(120, Math.round((W * H) / 14000))
      nodes = Array.from({ length: count }, () => {
        const depth = 0.25 + Math.random() * 1.1 // 0.25 = loin (lent), 1.35 = près (rapide)
        return {
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          depth, r: 1.3 + depth * 1.9, ph: Math.random() * Math.PI * 2,
        }
      })
      pulses = []
    }

    function onDrop(e) { ripples.push({ x: e.detail.x, y: e.detail.y, t0: performance.now() }) }
    // intensité de l'onde de choc d'une goutte en un point (0..1) et direction de poussée
    function wave(x, y, now) {
      let w = 0, px = 0, py = 0
      for (const r of ripples) {
        const rad = (now - r.t0) * 0.62, dx = x - r.x, dy = y - r.y
        const d = Math.hypot(dx, dy) || 1
        const k = Math.exp(-Math.pow((d - rad) / 70, 2)) * Math.max(0, 1 - rad / 1500)
        w += k; px += (dx / d) * k; py += (dy / d) * k
      }
      return { w: Math.min(w, 1), px, py }
    }
    function onScroll() { scroll = window.scrollY }
    function onMove(e) { mouse.x = e.clientX; mouse.y = e.clientY }
    function onLeave() { mouse.x = mouse.y = -9999 }

    function frame(t) {
      ripples = ripples.filter(r => t - r.t0 < 2600)
      vel += (Math.abs(scroll - lastScroll) - vel) * 0.12
      lastScroll = scroll
      const boost = Math.min(vel / 40, 1.5)
      ctx.clearRect(0, 0, W, H)
      if (tick++ % 3 === 0) readZones()

      // position à l'écran de chaque neurone (le défilement les fait glisser selon leur profondeur)
      const pts = nodes.map(n => {
        if (!reduce) {
          n.x += n.vx; n.y += n.vy
          if (n.x < -20) n.x = W + 20; else if (n.x > W + 20) n.x = -20
        }
        const sy = (((n.y - scroll * 0.35 * n.depth) % H) + H) % H
        const wv = ripples.length ? wave(n.x, sy, t) : { w: 0, px: 0, py: 0 }
        return { n, x: n.x + wv.px * 16, y: sy + wv.py * 16, wv: wv.w }
      })

      const LINK = W < 640 ? 120 : 165
      const links = []
      ctx.lineCap = 'round'
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y
          const d2 = dx * dx + dy * dy
          if (d2 < LINK * LINK) {
            const d = Math.sqrt(d2), k = 1 - d / LINK
            // lien plus vif s'il est proche de la souris
            const mx = (pts[i].x + pts[j].x) / 2 - mouse.x, my = (pts[i].y + pts[j].y) / 2 - mouse.y
            const near = Math.max(0, 1 - Math.sqrt(mx * mx + my * my) / 220)
            const dm = dimAt((pts[i].x + pts[j].x) / 2, (pts[i].y + pts[j].y) / 2)
            const wl = ripples.length ? Math.max((pts[i].wv + pts[j].wv) / 2, 0) : 0
            const f = Math.min(1, dm + (1 - dm) * Math.max(near, wl)) // souris ou onde : éclat retrouvé, même sous un texte
            ctx.strokeStyle = `rgba(${ORANGE},${Math.min((0.2 + 0.5 * k + 0.4 * near + 0.25 * boost * k + 0.6 * wl) * f, 1)})`
            ctx.lineWidth = 0.7 + 1.1 * k + near
            ctx.beginPath(); ctx.moveTo(pts[i].x, pts[i].y); ctx.lineTo(pts[j].x, pts[j].y); ctx.stroke()
            links.push([i, j])
          }
        }
      }

      // impulsions de lumière le long des liens
      if (!reduce && links.length) {
        const rate = 0.05 + boost * 0.35
        if (Math.random() < rate && pulses.length < 40) {
          const l = links[(Math.random() * links.length) | 0]
          pulses.push({ a: l[0], b: l[1], t: 0, s: 0.012 + Math.random() * 0.02 })
        }
      }
      ctx.shadowColor = `rgba(${ORANGE},1)`
      ctx.shadowBlur = 14
      pulses = pulses.filter(p => {
        p.t += p.s * (1 + boost)
        if (p.t >= 1 || !pts[p.a] || !pts[p.b]) return false
        const dx = pts[p.a].x - pts[p.b].x, dy = pts[p.a].y - pts[p.b].y
        if (dx * dx + dy * dy > LINK * LINK) return false
        const x = pts[p.a].x + (pts[p.b].x - pts[p.a].x) * p.t
        const y = pts[p.a].y + (pts[p.b].y - pts[p.a].y) * p.t
        const pm = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 220)
        const pf = dimAt(x, y); const pa = pf + (1 - pf) * pm
        ctx.shadowBlur = 14 * pa
        ctx.fillStyle = `rgba(${HOT},${pa})`
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill()
        return true
      })

      // l'anneau lumineux de l'onde
      for (const r of ripples) {
        const rad = (t - r.t0) * 0.62, a = Math.max(0, 1 - rad / 1500)
        ctx.strokeStyle = `rgba(255,150,50,${0.5 * a})`; ctx.lineWidth = 2
        ctx.shadowColor = `rgba(${ORANGE},1)`; ctx.shadowBlur = 18
        ctx.beginPath(); ctx.arc(r.x, r.y, rad, 0, Math.PI * 2); ctx.stroke()
      }
      ctx.shadowBlur = 0

      // neurones : points orange lumineux qui « respirent »
      for (const { n, x, y, wv } of pts) {
        const pulse = 0.75 + 0.25 * Math.sin(t / 600 + n.ph)
        const mdx = x - mouse.x, mdy = y - mouse.y
        const near = Math.max(0, 1 - Math.sqrt(mdx * mdx + mdy * mdy) / 160)
        const dm = dimAt(x, y)
        const f = Math.min(1, dm + (1 - dm) * Math.max(near, wv))
        const r = n.r * (pulse + near * 0.9 + wv * 1.4) * (0.7 + 0.3 * f)
        ctx.shadowBlur = (10 + 14 * near + 26 * wv) * f
        ctx.fillStyle = `rgba(${ORANGE},${(0.75 + 0.25 * pulse) * f})`
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
        ctx.shadowBlur = 0
        ctx.fillStyle = `rgba(255,236,200,${0.95 * f})`
        ctx.beginPath(); ctx.arc(x, y, r * 0.38, 0, Math.PI * 2); ctx.fill()
      }
      ctx.shadowBlur = 0
      raf = requestAnimationFrame(frame)
    }

    init()
    raf = requestAnimationFrame(frame)
    window.addEventListener('resize', init)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('tl-drop', onDrop)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', init)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('tl-drop', onDrop)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none' }} />
}
