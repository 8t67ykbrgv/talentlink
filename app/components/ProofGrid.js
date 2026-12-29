'use client'
import { useState } from 'react'
import Link from 'next/link'
import Parallax from '@/app/components/Parallax'

// Blocs de preuve dépliables : un clic (ou la touche Entrée) ouvre le détail « comment ça marche ».
const SPANS = ['lg:col-span-6 lg:row-span-2', 'lg:col-span-3', 'lg:col-span-3', 'lg:col-span-6', 'lg:col-span-6', 'lg:col-span-6']

export default function ProofGrid({ items }) {
  const [open, setOpen] = useState(null)
  return (
    // Un seul décalage pour toute la grille : les blocs restent alignés entre eux.
    <Parallax minWidth={1024} speed={0.03}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-12">
        {items.map((it, i) => {
          const first = i === 0
          const isOpen = open === i
          const id = `proof-${i}`
          return (
            <div key={it.title} className={SPANS[i]}>
              <div
                className={`${first ? 'lg-rim' : 'lg'} tl-proof`}
                onClick={(e) => { if (!e.target.closest('a')) setOpen(isOpen ? null : i) }}
                style={{ height: '100%', borderRadius: 22, cursor: 'pointer', padding: first ? 'clamp(26px,3.5vw,44px)' : 'clamp(20px,2.4vw,28px)', ...(first ? { background: 'var(--ink)', border: '1px solid var(--ink)' } : {}), display: 'flex', flexDirection: 'column', justifyContent: first ? 'flex-end' : 'flex-start', minHeight: first ? 280 : 0 }}
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 style={{ fontFamily: 'var(--font-display), system-ui', fontSize: first ? 'clamp(26px,3vw,36px)' : 19, fontWeight: 700, color: first ? '#fff' : 'var(--ink)', margin: 0, letterSpacing: '-0.02em', lineHeight: 1.15 }}>
                    <button type="button" aria-expanded={isOpen} aria-controls={id}
                      onClick={(e) => { e.stopPropagation(); setOpen(isOpen ? null : i) }}
                      style={{ all: 'unset', cursor: 'pointer', display: 'block' }} className="tl-proof-btn">
                      {it.title}
                    </button>
                  </h3>
                  <span aria-hidden className="tl-proof-plus" data-open={isOpen} style={{ color: first ? '#fff' : 'var(--ink)', borderColor: first ? 'rgba(255,255,255,.35)' : 'var(--line)' }}>+</span>
                </div>
                <p style={{ color: first ? 'rgba(255,255,255,.75)' : 'var(--ink-2)', fontSize: first ? 17 : 15.5, lineHeight: 1.6, margin: '10px 0 0', maxWidth: first ? 460 : 'none' }}>{it.summary}</p>
                <div id={id} className="tl-proof-detail" data-open={isOpen}>
                  <div>
                    <div style={{ marginTop: 14, paddingTop: 14, borderTop: `1px solid ${first ? 'rgba(255,255,255,.18)' : 'var(--line)'}` }}>
                      <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: first ? 'rgba(255,255,255,.88)' : 'var(--ink)' }}>{it.detail}</p>
                      {it.href && <Link href={it.href} className="tl-btn tl-btn-line" style={{ marginTop: 14, padding: '9px 16px', fontSize: 14 }}>{it.cta}</Link>}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </Parallax>
  )
}
