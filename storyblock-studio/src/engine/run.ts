import type { ApiSettings, EngineKind, GenerateRequest, GenerateResult } from '../types'
import { streamApiCompletion } from './api'
import { parseModelOutput } from './parse'
import { ensureOpeningIntro } from './prologue'
import { buildSystemPrompt, buildUserPrompt } from './prompt'
import { generateStudioScene, streamText } from './studio'
import { getLoadedModelId, loadWebllmModel } from './webllm'

export async function runGeneration(options: {
  engine: EngineKind
  request: GenerateRequest
  api: ApiSettings
  webllmModel: string
  onToken: (chunk: string) => void
  signal?: AbortSignal
}): Promise<GenerateResult> {
  const { engine, request, api, webllmModel, onToken, signal } = options

  const isOpening = !request.parent

  if (engine === 'studio') {
    const generated = generateStudioScene(request)
    const result = { ...generated, text: ensureOpeningIntro(request.project, generated.text, isOpening) }
    await streamText(result.text, onToken, signal)
    return result
  }

  const system = buildSystemPrompt(request.project.mode, request.project)
  const user = buildUserPrompt(request)

  try {
    let raw = ''
    if (engine === 'api') {
      raw = await streamApiCompletion(api, system, user, onToken, signal)
    } else {
      if (getLoadedModelId() !== webllmModel) {
        throw new Error('请先在引擎设置中加载本地 WebLLM 模型。')
      }
      const loaded = await loadWebllmModel(webllmModel, () => undefined)
      raw = await loaded.generate(system, user, onToken, signal)
    }
    const parsed = parseModelOutput(raw, request, request.project)
    return { ...parsed, text: ensureOpeningIntro(request.project, parsed.text, isOpening) }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    const fallback = generateStudioScene(request)
    const message = error instanceof Error ? error.message : '引擎调用失败'
    return {
      ...fallback,
      text: ensureOpeningIntro(request.project, fallback.text, isOpening),
      usedFallback: true,
      note: `${message} 已自动回退到极速共创引擎，保证演示与创作不中断。`,
    }
  }
}
