import type { BranchOption, GenerateResult, Project, SceneScores } from '../types'
import { clamp, uid } from '../lib/id'
import { buildBranches, generateStudioScene } from './studio'
import { scoreScene } from './validate'
import type { GenerateRequest } from '../types'

function extractJsonBlock(raw: string): { prose: string; jsonText: string | null } {
  const marker = raw.lastIndexOf('<<<JSON>>>')
  if (marker >= 0) {
    return {
      prose: raw.slice(0, marker).trim(),
      jsonText: raw.slice(marker + '<<<JSON>>>'.length).trim(),
    }
  }
  const fence = raw.match(/```(?:json)?\s*([\s\S]*?)```/i)
  if (fence) {
    return {
      prose: raw.replace(fence[0], '').trim(),
      jsonText: fence[1].trim(),
    }
  }
  const brace = raw.lastIndexOf('{')
  if (brace > 40) {
    return { prose: raw.slice(0, brace).trim(), jsonText: raw.slice(brace).trim() }
  }
  return { prose: raw.trim(), jsonText: null }
}

function repairJson(text: string): string {
  return text
    .replace(/,\s*([}\]])/g, '$1')
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
}

function asScore(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value)
  return Number.isFinite(n) ? clamp(n) : fallback
}

function asBranch(item: unknown, index: number): BranchOption | null {
  if (!item || typeof item !== 'object') return null
  const row = item as Record<string, unknown>
  const title = String(row.title ?? '').trim()
  const instruction = String(row.instruction ?? title).trim()
  if (!title && !instruction) return null
  return {
    id: uid('br'),
    title: title || `分支 ${index + 1}`,
    beatType: String(row.beatType ?? ['当众反杀', '将计就计', '假意示弱', '釜底抽薪'][index] ?? '将计就计'),
    tensionDelta: Number.isFinite(Number(row.tensionDelta)) ? Number(row.tensionDelta) : 10,
    foreshadowImpact: String(row.foreshadowImpact ?? '可能影响后续伏笔调度。'),
    instruction: instruction || title,
  }
}

export function parseModelOutput(
  raw: string,
  req: GenerateRequest,
  project: Project,
): GenerateResult {
  const fallback = generateStudioScene(req)
  const { prose, jsonText } = extractJsonBlock(raw)
  const text = prose || fallback.text
  let scores: SceneScores = scoreScene(text, project.mode, req.instruction)
  let branches = buildBranches(project, text, text.length)
  let usedFallback = true
  let note: string | undefined = '模型结构化结果不完整，已用本地规则补全分支与评分。'

  if (jsonText) {
    try {
      const parsed = JSON.parse(repairJson(jsonText)) as {
        scores?: Partial<SceneScores>
        branches?: unknown[]
      }
      if (parsed.scores) {
        scores = {
          conflict: asScore(parsed.scores.conflict, scores.conflict),
          tension: asScore(parsed.scores.tension, scores.tension),
          hook: asScore(parsed.scores.hook, scores.hook),
        }
      }
      const next = (parsed.branches ?? []).map(asBranch).filter((item): item is BranchOption => Boolean(item))
      if (next.length >= 3) {
        branches = next.slice(0, 4)
        usedFallback = false
        note = undefined
      } else if (next.length > 0) {
        branches = [...next, ...branches].slice(0, 4)
      }
    } catch {
      usedFallback = true
    }
  }

  if (!prose) {
    return { ...fallback, usedFallback: true, note: '模型没有返回可用正文，已改用极速共创引擎完成本幕。' }
  }

  return {
    title: fallback.title,
    text,
    scores,
    branches,
    usedFallback,
    note,
  }
}
