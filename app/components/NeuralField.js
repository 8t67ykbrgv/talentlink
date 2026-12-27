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
    let zones = [], tick = 0
    let anchors = [] // neurones ancrés aux textes ([data-anchor])
    const act = new WeakMap()
    const touch = window.matchMedia('(hover: none)').matches
    const DIM = 0.22 // luminosité restante derrière un texte ou une carte

    // zones à estomper : textes et cartes visibles (mises à jour 1 image sur 3)
    function readZones() {
      const out = []
      document.querySelectorAll('h1, h2, h3, p, .tl-glass, [data-dim]').forEach(el => {
        const r = el.getBoundingClientRect()
        if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > H) return
        if (parseFloat(getComputedStyle(el).opacity) < 0.15) return
        out.push([r.left - 10, r.top - 8, r.right + 10, r.bottom + 8])
      })
      zones = out
      anchors = []
      document.querySelectorAll('[data-anchor]').forEach(el => {
        const d = el.querySelector('.tl-node-dot')
        if (!d) return
        const r = d.getBoundingClientRect()
        if (r.right < -40 || r.left > W + 40 || r.bottom < -40 || r.top > H + 40) return
        anchors.push({ el, x: r.left + r.width / 2, y: r.top + r.height / 2 })
      })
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

    function onScroll() { scroll = window.scrollY }
    function onMove(e) { mouse.x = e.clientX; mouse.y = e.clientY }
    function onLeave() { mouse.x = mouse.y = -9999 }

    function frame(t) {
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
        return { n, x: n.x, y: sy }
      })
      // neurones ancrés : fixés au texte, ils font partie du réseau
      for (const a of anchors) {
        let v = act.get(a.el) || 0
        const target = touch ? 0.7 : (a.el.matches(':hover') || a.el === document.activeElement ? 1 : 0)
        v += (target - v) * 0.15; act.set(a.el, v)
        pts.push({ n: { r: 4.2, ph: a.x * 0.01 }, x: a.x, y: a.y, anchor: true, v })
      }

      const LINK = W < 640 ? 120 : 165
      const links = []
      ctx.lineCap = 'round'
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y
          const d2 = dx * dx + dy * dy
          const L = (pts[i].anchor || pts[j].anchor) ? LINK * 1.7 : LINK
          if (d2 < L * L) {
            const d = Math.sqrt(d2), k = 1 - d / L
            // lien plus vif s'il est proche de la souris
            const mx = (pts[i].x + pts[j].x) / 2 - mouse.x, my = (pts[i].y + pts[j].y) / 2 - mouse.y
            const near = Math.max(0, 1 - Math.sqrt(mx * mx + my * my) / 220)
            const av = Math.max(pts[i].v || 0, pts[j].v || 0)
            const dm = (pts[i].anchor || pts[j].anchor) ? 1 : dimAt((pts[i].x + pts[j].x) / 2, (pts[i].y + pts[j].y) / 2)
            const f = dm + (1 - dm) * near // la souris rend l'éclat, même sous un texte
            ctx.strokeStyle = `rgba(${ORANGE},${Math.min((0.2 + 0.5 * k + 0.4 * near + 0.25 * boost * k + 0.5 * av) * f, 1)})`
            ctx.lineWidth = 0.7 + 1.1 * k + near + 1.4 * av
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
        const LL = (pts[p.a].anchor || pts[p.b].anchor) ? LINK * 1.7 : LINK
        if (dx * dx + dy * dy > LL * LL) return false
        const x = pts[p.a].x + (pts[p.b].x - pts[p.a].x) * p.t
        const y = pts[p.a].y + (pts[p.b].y - pts[p.a].y) * p.t
        const pm = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 220)
        const pf = dimAt(x, y); const pa = pf + (1 - pf) * pm
        ctx.shadowBlur = 14 * pa
        ctx.fillStyle = `rgba(${HOT},${pa})`
        ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill()
        return true
      })

      // neurones : points orange lumineux qui « respirent »
      for (const { n, x, y, anchor, v } of pts) {
        if (anchor) {
          const pl = 0.8 + 0.2 * Math.sin(t / 500 + n.ph)
          const r = n.r * (pl + v * 1.1)
          ctx.shadowBlur = 16 + 34 * v
          ctx.fillStyle = `rgba(${ORANGE},${0.85 + 0.15 * v})`
          ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
          ctx.shadowBlur = 0
          ctx.fillStyle = 'rgba(255,236,200,0.95)'
          ctx.beginPath(); ctx.arc(x, y, r * 0.4, 0, Math.PI * 2); ctx.fill()
          continue
        }
        const pulse = 0.75 + 0.25 * Math.sin(t / 600 + n.ph)
        const mdx = x - mouse.x, mdy = y - mouse.y
        const near = Math.max(0, 1 - Math.sqrt(mdx * mdx + mdy * mdy) / 160)
        const dm = dimAt(x, y)
        const f = dm + (1 - dm) * near
        const r = n.r * (pulse + near * 0.9) * (0.7 + 0.3 * f)
        ctx.shadowBlur = (10 + 14 * near) * f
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
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerleave', onLeave)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', init)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return <canvas ref={ref} aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 1, pointerEvents: 'none' }} />
}
