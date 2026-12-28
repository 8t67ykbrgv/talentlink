'use client'
// Plan de progression : conseils généraux, calculés à partir du profil.
// Aucune formation ni lien n'est inventé : ce sont des pistes de travail, pas un catalogue.
const CAT_LABEL = { tech: 'Technique', soft: 'Soft skills', lang: 'Langue', metier: 'Métier' }

export default function ProgressPlan({ r }) {
  const skills = (r.profile?.skills || []).filter(s => s.count >= 2)
  const weakSkills = [...skills].filter(s => s.pct < 60).sort((a, b) => a.pct - b.pct).slice(0, 3)
  const nextLevel = skills.filter(s => s.level !== null && s.level < 3 && s.pct >= 60).slice(0, 2)
  const weakCats = Object.entries(CAT_LABEL).map(([k, l]) => [l, r[k]]).filter(([, v]) => v > 0 && v < 60).sort((a, b) => a[1] - b[1]).slice(0, 2)
  const strong = r.profile?.strengths || []

  if (weakSkills.length === 0 && weakCats.length === 0 && nextLevel.length === 0) return null

  return (
    <div className="tl-rise tl-card p-7 sm:p-8">
      <h2 className="text-xl font-bold mb-1" style={{ fontFamily: 'var(--font-display), system-ui', letterSpacing: '-0.025em', color: 'var(--ink)' }}>Votre plan de progression</h2>
      <p className="text-sm mb-5" style={{ color: 'var(--ink-3)' }}>Un résultat est un point de départ. Voici où concentrer vos efforts.</p>
      {strong.length > 0 && (
        <p className="text-sm mb-4" style={{ color: 'var(--ink-2)' }}>
          <span className="font-semibold" style={{ color: 'var(--gold-deep)' }}>À mettre en avant : </span>{strong.join(', ')}.
        </p>
      )}
      <div className="space-y-3">
        {weakSkills.map(s => (
          <div key={s.name} className="rounded-xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}>
            <div className="flex justify-between text-sm mb-1"><span className="font-semibold" style={{ color: 'var(--ink)' }}>{s.name}</span><span className="font-semibold" style={{ color: 'var(--gold-deep)' }}>{s.pct} %</span></div>
            <ul className="text-sm space-y-1" style={{ color: 'var(--ink-2)' }}>
              <li>• Reprenez les bases de cette compétence avec un cours ou un guide de votre choix.</li>
              <li>• Appliquez-la sur un cas concret ou un petit projet, puis demandez un retour à un professionnel.</li>
              <li>• Objectif : dépasser 60 % lors de votre prochain test.</li>
            </ul>
          </div>
        ))}
        {weakSkills.length === 0 && weakCats.map(([l, v]) => (
          <div key={l} className="rounded-xl p-4 text-sm" style={{ background: 'var(--surface)', border: '1px solid var(--line)', color: 'var(--ink-2)' }}>
            <span className="font-semibold" style={{ color: 'var(--ink)' }}>{l} ({v} %)</span> : c'est votre axe de travail le plus net. Consolidez les bases par la pratique avant de repasser un test.
          </div>
        ))}
        {nextLevel.map(s => (
          <div key={s.name} className="rounded-xl p-4 text-sm" style={{ background: 'var(--surface)', border: '1px solid var(--line)', color: 'var(--ink-2)' }}>
            <span className="font-semibold" style={{ color: 'var(--ink)' }}>{s.name}</span> : niveau actuel « {s.levelName} ». Pour viser le niveau supérieur, travaillez des cas plus complexes de cette compétence.
          </div>
        ))}
      </div>
      <p className="text-xs mt-5" style={{ color: 'var(--ink-3)' }}>
        Ces conseils sont généraux. Vous pourrez mesurer vos progrès en passant un autre test sur une autre offre.
      </p>
    </div>
  )
}
