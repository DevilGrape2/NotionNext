const DEFAULT_AI_BASE_URL = 'https://api.deepseek.com'
const DEFAULT_DIRECT_MODEL = 'deepseek-v4-flash'
const DEFAULT_GATEWAY_MODEL = '@makers/deepseek-v4-flash'

function resolveAiSummaryCredentials(explicitKey) {
  const gatewayKey = process.env.AI_GATEWAY_API_KEY || ''
  const gatewayUrl = process.env.AI_GATEWAY_BASE_URL || ''
  const apiKey =
    explicitKey ||
    process.env.AI_SUMMARY_KEY ||
    gatewayKey ||
    process.env.AI_CHAT_API_KEY ||
    ''

  const useGateway = Boolean(gatewayKey && gatewayUrl && apiKey === gatewayKey)
  const baseUrl = useGateway
    ? gatewayUrl
    : process.env.AI_CHAT_BASE_URL || gatewayUrl || DEFAULT_AI_BASE_URL
  const model = useGateway
    ? process.env.AI_GATEWAY_SMALL_MODEL ||
      process.env.AI_GATEWAY_MODEL ||
      DEFAULT_GATEWAY_MODEL
    : process.env.AI_CHAT_MODEL || DEFAULT_DIRECT_MODEL

  return { apiKey, baseUrl, model }
}

/**
 * Generate article summary via EdgeOne AI Gateway / OpenAI-compatible API,
 * or forward to custom external ChucklePostAI endpoint if a full URL is configured.
 * @returns {Promise<string|null>}
 */
export async function getAiSummary(aiSummaryAPI, aiSummaryKey, truncatedText) {
  try {
    if (!truncatedText?.trim()) return null

    // Built-in EdgeOne AI Gateway / OpenAI-compatible summary mode
    if (!aiSummaryAPI || aiSummaryAPI === 'edgeone') {
      const { apiKey, baseUrl, model } = resolveAiSummaryCredentials(aiSummaryKey)
      if (!apiKey) return null

      const endpoint = `${baseUrl.replace(/\/$/, '')}/chat/completions`
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model,
          messages: [
            {
              role: 'system',
              content:
                '你是专业的博客文章摘要助手。请用简洁通顺的一段话（100～180字）提炼文章核心要点，不要使用 Markdown 标题或列表符号，直接输出摘要正文。'
            },
            {
              role: 'user',
              content: truncatedText.slice(0, 3000)
            }
          ],
          max_tokens: 320,
          temperature: 0.3,
          stream: false
        })
      })

      if (!response.ok) {
        throw new Error(`AI summary HTTP ${response.status}`)
      }
      const data = await response.json()
      return data?.choices?.[0]?.message?.content?.trim() || null
    }

    // Legacy external ChucklePostAI protocol
    const response = await fetch(aiSummaryAPI, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        token: aiSummaryKey,
        content: truncatedText
      })
    })

    if (response.ok) {
      const data = await response.json()
      return data.summary
    }
    throw new Error(`Response not ok: ${response.status}`)
  } catch (error) {
    console.error('[EdgeOneAISummary] Request failed:', error?.message || error)
    return null
  }
}
