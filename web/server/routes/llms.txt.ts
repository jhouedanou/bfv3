// /llms.txt (format llmstxt.org) : sommaire du site pour les assistants IA (ChatGPT, Claude, Perplexity…).
// Construit à chaque requête depuis le contenu (Studio) : solutions, offres validées, baromètres publiés.
export default defineEventHandler(async (event) => {
  const siteUrl = useRuntimeConfig(event).public.siteUrl as string
  const today = new Date().toISOString().slice(0, 10)

  const [home, reglages, solutions, offres, baros] = await Promise.all([
    queryCollection(event, 'accueil').where('locale', '=', 'fr').first(),
    queryCollection(event, 'reglages').first(),
    queryCollection(event, 'solutions').where('locale', '=', 'fr').order('order', 'ASC').all(),
    queryCollection(event, 'offres').where('locale', '=', 'fr').order('order', 'ASC').all(),
    queryCollection(event, 'barometres').where('published', '=', true).order('publishedAt', 'DESC').all(),
  ])

  const line = (s?: string) => (s ?? '').replace(/\s+/g, ' ').trim()
  const cabinet = home?.cabinet
  const out: string[] = []

  out.push('# BIG FIVE', '')
  out.push(`> ${line(home?.seo?.description)}`, '')
  if (cabinet) {
    out.push(`${line(cabinet.firmTitleA)} ${line(cabinet.firmTitleB)}`)
    out.push(`${line(cabinet.firmP1a)} ${line(cabinet.firmP1b)}`)
    out.push(`${line(cabinet.firmP2a)} ${line(cabinet.firmP2b)}`, '')
    for (const p of cabinet.poles ?? []) {
      out.push(`- ${p.name} (${p.step}) : ${p.items.join(', ')}. Dirigé par ${p.lead}, ${p.role}.`)
    }
    out.push('')
  }

  if (reglages) {
    const adresse = line(reglages.adresse?.replace(/\n/g, ', '))
    out.push('## Contact', '')
    out.push(`- E-mail : ${reglages.email}`)
    if (reglages.telephone) out.push(`- Téléphone : ${reglages.telephone}`)
    if (adresse) out.push(`- Adresse : ${adresse}, Côte d'Ivoire`)
    if (reglages.horaires?.fr) out.push(`- Horaires : ${reglages.horaires.fr}`)
    for (const s of reglages.socials ?? []) out.push(`- ${s.label} : ${s.url}`)
    out.push('')
  }

  out.push('## Solutions', '')
  for (const s of solutions) {
    out.push(`- [${s.name}](${siteUrl}/solutions/${s.slug}) : ${line(s.promise)}`)
  }
  out.push('')

  for (const s of solutions) {
    const list = offres.filter((o) => o.solution === s.key && o.validated)
    if (!list.length) continue
    out.push(`## Offres : ${s.name}`, '')
    for (const o of list) out.push(`- [${o.title}](${siteUrl}/solutions/${s.slug}/${o.slug}) : ${line(o.description)}`)
    out.push('')
  }

  const published = baros.filter((b) => b.publishedAt.slice(0, 10) <= today)
  if (published.length) {
    out.push('## Baromètres Big Five Insights', '')
    out.push('Études sectorielles publiées par BIG FIVE sur les réseaux sociaux en Afrique (données originales).', '')
    for (const b of published) {
      const kpis = (b.kpis ?? []).map((k) => `${k.label} ${k.value} ${line(k.explanation)}`).join(' ; ')
      out.push(`- [${b.title}](${siteUrl}/barometres/${b.identifiant}) (${b.publishedAt.slice(0, 10)}) : ${(b.scope ?? []).join(', ')}. ${kpis}`)
    }
    out.push('')
  }

  out.push('## Optional', '')
  out.push(`- [English version](${siteUrl}/en)`)
  out.push(`- [Tous les baromètres](${siteUrl}/barometres)`)
  if (reglages?.laveiye) out.push(`- [Laveiye](${reglages.laveiye}) : bibliothèque des campagnes publicitaires en Afrique, propulsée par BIG FIVE`)
  out.push(`- [Plan du site](${siteUrl}/sitemap.xml)`)

  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  setHeader(event, 'cache-control', 'public, max-age=3600')
  return `${out.join('\n')}\n`
})
