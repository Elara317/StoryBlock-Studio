import type { ApiSettings, EngineKind, Project, SceneNode } from '../types'
import { projectFromTemplate } from '../data/templates'

const PROJECTS_KEY = 'storyblock.projects.v1'
const CURRENT_KEY = 'storyblock.current.v1'
const ENGINE_KEY = 'storyblock.engine.v1'
const API_KEY = 'storyblock.api.v1'
const MODEL_KEY = 'storyblock.webllm.model.v1'

export const DEFAULT_API: ApiSettings = {
  preset: 'deepseek',
  baseUrl: 'https://api.deepseek.com',
  model: 'deepseek-chat',
  apiKey: '',
}

export const API_PRESETS: Record<
  ApiSettings['preset'],
  { label: string; baseUrl: string; model: string }
> = {
  deepseek: {
    label: 'DeepSeek',
    baseUrl: 'https://api.deepseek.com',
    model: 'deepseek-chat',
  },
  dashscope: {
    label: '通义千问 DashScope',
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus',
  },
  openai: {
    label: 'OpenAI',
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
  },
  custom: {
    label: '自定义 Base URL',
    baseUrl: 'http://127.0.0.1:11434/v1',
    model: 'qwen2.5',
  },
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function normalizeNode(node: SceneNode, index: number): SceneNode {
  return {
    ...node,
    id: node.id || `node_${index}`,
    parentId: node.parentId ?? null,
    index: node.index ?? index + 1,
    title: node.title || `第${index + 1}幕`,
    text: node.text ?? '',
    branchTitle: node.branchTitle ?? '',
    beatType: node.beatType ?? '',
    instruction: node.instruction ?? '',
    scores: {
      conflict: node.scores?.conflict ?? 0,
      tension: node.scores?.tension ?? 0,
      hook: node.scores?.hook ?? 0,
    },
    injectedIds: node.injectedIds ?? [],
    branches: node.branches ?? [],
    createdAt: node.createdAt ?? Date.now(),
  }
}

export function normalizeProject(project: Project): Project {
  const nodes = (project.nodes ?? []).map((node, index) => normalizeNode(node, index))
  return {
    ...project,
    id: project.id || `proj_${Date.now()}`,
    title: project.title || '未命名作品',
    mode: project.mode === 'novel' ? 'novel' : 'drama',
    templateId: project.templateId ?? null,
    characters: (project.characters ?? []).map((item) => ({
      ...item,
      appearance: item.appearance ?? '',
    })),
    storyline: {
      premise: project.storyline?.premise ?? '',
      setting: project.storyline?.setting ?? '',
      tone: project.storyline?.tone ?? '',
      targetCount: project.storyline?.targetCount ?? 3,
      beats: project.storyline?.beats ?? [],
      background: project.storyline?.background ?? project.storyline?.premise ?? '',
      conflict: project.storyline?.conflict ?? project.storyline?.premise ?? '',
    },
    foreshadows: (project.foreshadows ?? []).map((item) => ({
      ...item,
      status: item.status ?? 'unplanted',
      injected: Boolean(item.injected),
    })),
    nodes,
    activePath: project.activePath ?? [],
    selectedNodeId: project.selectedNodeId ?? nodes[0]?.id ?? null,
    pendingInstruction: project.pendingInstruction ?? '',
    pendingBranchTitle: project.pendingBranchTitle ?? '',
    pendingBeatType: project.pendingBeatType ?? '',
    updatedAt: project.updatedAt ?? Date.now(),
  }
}

export function loadProjects(): Project[] {
  const stored = readJson<Project[]>(PROJECTS_KEY, [])
  if (stored.length > 0) return stored.map((project) => normalizeProject(project))
  const first = projectFromTemplate('standin')
  saveProjects([first])
  saveCurrentId(first.id)
  return [first]
}

export function saveProjects(projects: Project[]) {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects))
}

export function loadCurrentId(): string | null {
  return localStorage.getItem(CURRENT_KEY)
}

export function saveCurrentId(id: string) {
  localStorage.setItem(CURRENT_KEY, id)
}

export function loadEngine(): EngineKind {
  const value = localStorage.getItem(ENGINE_KEY)
  if (value === 'webllm' || value === 'api' || value === 'studio') return value
  return 'studio'
}

export function saveEngine(engine: EngineKind) {
  localStorage.setItem(ENGINE_KEY, engine)
}

export function loadApiSettings(): ApiSettings {
  return { ...DEFAULT_API, ...readJson<Partial<ApiSettings>>(API_KEY, {}) }
}

export function saveApiSettings(settings: ApiSettings) {
  localStorage.setItem(API_KEY, JSON.stringify(settings))
}

export function loadWebllmModel(): string {
  return localStorage.getItem(MODEL_KEY) || 'Qwen2.5-1.5B-Instruct-q4f16_1-MLC'
}

export function saveWebllmModel(model: string) {
  localStorage.setItem(MODEL_KEY, model)
}

export function exportProjectJson(project: Project): string {
  return JSON.stringify({ version: 1, project }, null, 2)
}

export function importProjectJson(raw: string): Project {
  const parsed = JSON.parse(raw) as { project?: Project } & Project
  const project = parsed.project ?? parsed
  if (!project || !project.title || !Array.isArray(project.characters)) {
    throw new Error('无法识别的项目文件')
  }
  return normalizeProject({
    ...project,
    updatedAt: Date.now(),
  })
}
