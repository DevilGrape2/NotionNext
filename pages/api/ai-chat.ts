import type { NextApiRequest, NextApiResponse } from 'next'

type UIMessagePart = {
  type?: string
  text?: string
}

type UIMessage = {
  role?: string
  content?: string
  parts?: UIMessagePart[]
}

type OpenAIMessage = {
  role: 'system' | 'user' | 'assistant'
  content: string
}

type ChatRequestBody = {
  messages?: UIMessage[]
}

const DEFAULT_BASE_URL = 'https://api.deepseek.com'
const DEFAULT_MODEL = 'deepseek-v4-flash'
const DEFAULT_MAX_TOKENS = 1200
const DEFAULT_TEMPERATURE = 0.3
const MAX_REQUEST_BYTES = 20_000
const MAX_MESSAGES = 8
const MAX_USER_TEXT_CHARS = 1000
const DEFAULT_SYSTEM_PROMPT =
  '你是站点 AI 助手。请优先回答和本站内容、文章、主题、配置、部署、评论、插件相关的问题。回答要简洁、准确；不确定时说明限制，不要编造。'

const applyCors = (req: NextApiRequest, res: NextApiResponse) => {
  const origin = req.headers.origin
  const allowed = process.env.AI_CHAT_CORS_ORIGINS?.split(',')
    .map(item => item.trim())
    .filter(Boolean)

  if (!origin || !allowed?.length) {
    return
  }

  if (!allowed.includes('*') && !allowed.includes(origin)) {
    return
  }

  res.setHeader(
    'Access-Control-Allow-Origin',
    allowed.includes('*') ? '*' : origin
  )
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'content-type')
}

const numberOrDefault = (
  value: string | undefined,
  fallback: number,
  min = 0
) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed >= min ? parsed : fallback
}

const textFromMessage = (message?: UIMessage) => {
  if (typeof message?.content === 'string') {
    return message.content
  }

  return (
    message?.parts
      ?.map(part => (part.type === 'text' ? part.text || '' : ''))
      .join('') || ''
  )
}

const normalizeRole = (role: string | undefined): OpenAIMessage['role'] =>
  role === 'assistant' ? 'assistant' : 'user'

const toOpenAIMessages = (messages: UIMessage[]): OpenAIMessage[] => {
  const chatMessages = messages
    .slice(-MAX_MESSAGES)
    .map(message => ({
      role: normalizeRole(message.role),
      content: textFromMessage(message).slice(0, MAX_USER_TEXT_CHARS)
    }))
    .filter(message => message.content.trim())

  return [
    {
      role: 'system',
      content: process.env.AI_CHAT_SYSTEM_PROMPT || DEFAULT_SYSTEM_PROMPT
    },
    ...chatMessages
  ]
}

const lastUserText = (messages: UIMessage[]) =>
  textFromMessage(
    [...messages].reverse().find(message => message.role === 'user')
  )

const errorMessage = (error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)

  if (/api key|permission|auth|credential|401|403/i.test(message)) {
    return 'AI model authentication failed.'
  }

  if (/quota|rate limit|429/i.test(message)) {
    return 'AI model quota or rate limit reached.'
  }

  if (/timeout|abort|network|fetch/i.test(message)) {
    return 'AI model network request failed.'
  }

  return 'AI assistant request failed.'
}

const completionUrl = (baseUrl: string) =>
  `${baseUrl.replace(/\/$/, '')}/chat/completions`

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  applyCors(req, res)

  if (req.method === 'OPTIONS') {
    return res.status(204).end()
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const contentLength = Number(req.headers['content-length'] || 0)
  if (contentLength > MAX_REQUEST_BYTES) {
    return res.status(413).json({ error: 'Request is too large.' })
  }

  const gatewayKey = process.env.AI_GATEWAY_API_KEY || ''
  const gatewayUrl = process.env.AI_GATEWAY_BASE_URL || ''
  const apiKey = process.env.AI_CHAT_API_KEY || gatewayKey
  const usingGateway = Boolean(!process.env.AI_CHAT_API_KEY && gatewayKey && gatewayUrl)
  const baseUrl =
    process.env.AI_CHAT_BASE_URL || gatewayUrl || DEFAULT_BASE_URL
  const model =
    process.env.AI_CHAT_MODEL ||
    (usingGateway
      ? process.env.AI_GATEWAY_MODEL || '@makers/deepseek-v4-flash'
      : DEFAULT_MODEL)

  if (!apiKey) {
    return res
      .status(500)
      .json({ error: 'Missing AI_CHAT_API_KEY in server settings.' })
  }

  const body: ChatRequestBody =
    typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const messages = Array.isArray(body.messages) ? body.messages : []

  if (lastUserText(messages).length > MAX_USER_TEXT_CHARS) {
    return res.status(413).json({ error: 'Question is too long.' })
  }

  try {
    const response = await fetch(completionUrl(baseUrl), {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        model,
        messages: toOpenAIMessages(messages),
        max_tokens: numberOrDefault(
          process.env.AI_CHAT_MAX_TOKENS,
          DEFAULT_MAX_TOKENS,
          1
        ),
        temperature: numberOrDefault(
          process.env.AI_CHAT_TEMPERATURE,
          DEFAULT_TEMPERATURE
        ),
        stream: false
      })
    })

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
      error?: { message?: string }
    }

    if (!response.ok) {
      throw new Error(
        data.error?.message || `AI provider returned ${response.status}`
      )
    }

    return res
      .status(200)
      .json({ text: data.choices?.[0]?.message?.content || '' })
  } catch (error) {
    console.error(error)
    return res.status(502).json({ error: errorMessage(error) })
  }
}
