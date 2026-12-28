'use client'
import { useRef, useState } from 'react'

// Constellation de « neurones-textes » : chaque titre est posé sur un nœud du réseau, relié aux autres.
// Au survol (ou au clavier) le nœud s'allume et déploie son texte. Sur écran tactile, tout est affiché.
export default function NeuralNodes({ nodes, links }) {
  const [active, setActive] = useState(-1)
  const ref = useRef(null)
  return (
    <div ref={ref} className="tl-nodes">
      <svg className="tl-nodes-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {links.map(([a, b], i) => {
          const lit = active === a || active === b
          return (
            <g key={i}>
              <line x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} vectorEffect="non-scaling-stroke"
                stroke={lit ? 'rgba(255,170,70,.95)' : 'rgba(255,140,40,.32)'} strokeWidth={lit ? 1.6 : 1} style={{ transition: 'stroke .3s, stroke-width .3s' }} />
              <line className="tl-pulse" x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} vectorEffect="non-scaling-stroke"
                stroke="rgba(255,200,120,.9)" strokeWidth="1.6" pathLength="1" style={{ animationDelay: `${(i * 0.7) % 5}s` }} />
            </g>
          )
        })}
      </svg>
      {nodes.map((n, i) => (
        <div key={n.title} className={`tl-node tl-node-abs ${n.gold ? 'tl-node-gold' : ''}`} tabIndex={0}
          style={{ '--x': `${n.x}%`, '--y': `${n.y}%` }}
          onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(-1)} onFocus={() => setActive(i)} onBlur={() => setActive(-1)}>
          <span className="tl-node-halo" />
          <span className="tl-node-dot tl-node-dot-on" />
          <h3 className="tl-node-title">{n.title}</h3>
          <p className="tl-node-body">{n.body}</p>
        </div>
      ))}
    </div>
  )
}
