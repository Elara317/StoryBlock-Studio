import type { ApiSettings } from '../types'

function joinUrl(base: string, path: string): string {
  return `${base.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

export async function streamApiCompletion(
  settings: ApiSettings,
  system: string,
  user: string,
  onToken: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  if (!settings.apiKey.trim() && settings.preset !== 'custom') {
    throw new Error('请先在引擎设置中填写 API Key。密钥只保存在本机浏览器。')
  }
  if (!settings.baseUrl.trim() || !settings.model.trim()) {
    throw new Error('请填写 Base URL 与模型名。')
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (settings.apiKey.trim()) {
    headers.Authorization = `Bearer ${settings.apiKey.trim()}`
  }

  let response: Response
  try {
    response = await fetch(joinUrl(settings.baseUrl, 'chat/completions'), {
      method: 'POST',
      headers,
      signal,
      body: JSON.stringify({
        model: settings.model.trim(),
        temperature: 0.8,
        stream: true,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
      }),
    })
  } catch (error) {
    const message = error instanceof Error ? error.message : '网络错误'
    throw new Error(
      `无法连接自定义 API（${message}）。若浏览器拦截跨域，请改用支持 CORS 的兼容网关，或回到极速共创 / 本地模型。`,
    )
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`API 返回 ${response.status}${detail ? `：${detail.slice(0, 180)}` : ''}`)
  }

  if (!response.body) {
    throw new Error('API 没有返回可读取的数据流。')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let full = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() ?? ''
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed.startsWith('data:')) continue
      const data = trimmed.slice(5).trim()
      if (!data || data === '[DONE]') continue
      try {
        const json = JSON.parse(data) as {
          choices?: { delta?: { content?: string }; message?: { content?: string } }[]
        }
        const delta = json.choices?.[0]?.delta?.content ?? json.choices?.[0]?.message?.content ?? ''
        if (delta) {
          full += delta
          onToken(delta)
        }
      } catch {
        // Ignore malformed SSE keep-alives from compatible gateways.
      }
    }
  }

  if (!full.trim()) {
    throw new Error('API 流式结果为空。请检查模型名、额度与接口兼容性。')
  }
  return full
}
