export type WebllmProgress = {
  text: string
  progress: number
}

export type LoadedWebllm = {
  modelId: string
  generate: (
    system: string,
    user: string,
    onToken: (chunk: string) => void,
    signal?: AbortSignal,
  ) => Promise<string>
  unload: () => Promise<void>
}

type ChatEngine = {
  chat: {
    completions: {
      create: (req: {
        messages: { role: 'system' | 'user' | 'assistant'; content: string }[]
        stream: true
        temperature: number
      }) => Promise<AsyncIterable<{ choices: { delta?: { content?: string } }[] }>>
    }
  }
  unload: () => Promise<void>
}

let current: { modelId: string; engine: ChatEngine } | null = null

export const WEBLLM_MODELS = [
  {
    id: 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC',
    label: 'Qwen2.5 1.5B · 中文优先',
    size: '约 1.6 GB 显存',
  },
  {
    id: 'Qwen2.5-3B-Instruct-q4f16_1-MLC',
    label: 'Qwen2.5 3B · 更稳的中文',
    size: '约 2.5 GB 显存',
  },
  {
    id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC',
    label: 'Llama 3.2 1B · 更轻量',
    size: '约 0.9 GB 显存',
  },
] as const

export function detectWebGPU(): { supported: boolean; detail: string } {
  if (typeof navigator === 'undefined') {
    return { supported: false, detail: '当前环境无法检测 WebGPU。' }
  }
  const gpu = (navigator as Navigator & { gpu?: unknown }).gpu
  if (!gpu) {
    return {
      supported: false,
      detail: '未检测到 navigator.gpu。可继续使用极速共创引擎，或改用自定义 API。',
    }
  }
  return { supported: true, detail: '已检测到 WebGPU，可在浏览器本地加载开源模型。' }
}

export function getLoadedModelId(): string | null {
  return current?.modelId ?? null
}

export async function loadWebllmModel(
  modelId: string,
  onProgress: (progress: WebllmProgress) => void,
): Promise<LoadedWebllm> {
  if (current && current.modelId === modelId) {
    return wrap(current.engine, modelId)
  }
  if (current) {
    await current.engine.unload()
    current = null
  }
  const webllm = await import('@mlc-ai/web-llm')
  const engine = (await webllm.CreateMLCEngine(modelId, {
    initProgressCallback: (report) => {
      onProgress({
        text: report.text,
        progress: typeof report.progress === 'number' ? report.progress : 0,
      })
    },
  })) as unknown as ChatEngine
  current = { modelId, engine }
  return wrap(engine, modelId)
}

export async function unloadWebllm(): Promise<void> {
  if (!current) return
  await current.engine.unload()
  current = null
}

function wrap(engine: ChatEngine, modelId: string): LoadedWebllm {
  return {
    modelId,
    unload: unloadWebllm,
    generate: async (system, user, onToken, signal) => {
      const stream = await engine.chat.completions.create({
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: user },
        ],
        stream: true,
        temperature: 0.8,
      })
      let full = ''
      for await (const chunk of stream) {
        if (signal?.aborted) throw new DOMException('aborted', 'AbortError')
        const delta = chunk.choices[0]?.delta?.content ?? ''
        if (!delta) continue
        full += delta
        onToken(delta)
      }
      return full
    },
  }
}
