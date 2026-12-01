// Hors production (pré-production Vercel), tout est fermé aux moteurs.
// En production : les robots des moteurs et des assistants IA sont nommés un par un. Un groupe nommé
// remplace le groupe « * » pour ce robot : chaque groupe reprend donc les mêmes interdictions.
const AI_BOTS = [
  // OpenAI : entraînement, recherche ChatGPT, visites demandées par un utilisateur.
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  // Anthropic (Claude).
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  // Perplexity.
  'PerplexityBot',
  'Perplexity-User',
  // Google (Gemini et AI Overviews) et Apple (Apple Intelligence).
  'Google-Extended',
  'Applebot-Extended',
  // Microsoft Copilot passe par Bingbot, couvert par « * ».
]

export default defineEventHandler((event) => {
  const { siteUrl } = useRuntimeConfig(event).public
  const indexable = __INDEXABLE__
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  if (!indexable) return 'User-agent: *\nDisallow: /\n'
  const rules = 'Allow: /\nDisallow: /_studio\nDisallow: /api/\nDisallow: /__nuxt_content/\n'
  return [
    `User-agent: *\n${rules}`,
    `# Assistants IA : bienvenus. Sommaire du site pour eux : ${siteUrl}/llms.txt`,
    `${AI_BOTS.map((b) => `User-agent: ${b}`).join('\n')}\n${rules}`,
    `Sitemap: ${siteUrl}/sitemap.xml\n`,
  ].join('\n')
})
