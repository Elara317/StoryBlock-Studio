export type Mode = 'drama' | 'novel'

export type EngineKind = 'studio' | 'webllm' | 'api'

export type ForeshadowKind = 'prop' | 'secret' | 'promise'

export type ForeshadowStatus = 'unplanted' | 'planted' | 'paid'

export type Character = {
  id: string
  name: string
  role: string
  traits: string
  secret: string
  relationships: string
  appearance?: string
}

export type Beat = {
  id: string
  name: string
  hint: string
  enabled: boolean
}

export type Foreshadow = {
  id: string
  title: string
  detail: string
  kind: ForeshadowKind
  status: ForeshadowStatus
  injected: boolean
}

export type Storyline = {
  premise: string
  setting: string
  tone: string
  targetCount: number
  beats: Beat[]
  background?: string
  conflict?: string
}

export type SceneScores = {
  conflict: number
  tension: number
  hook: number
}

export type BranchOption = {
  id: string
  title: string
  beatType: string
  tensionDelta: number
  foreshadowImpact: string
  instruction: string
}

export type SceneNode = {
  id: string
  parentId: string | null
  index: number
  title: string
  text: string
  branchTitle: string
  beatType: string
  instruction: string
  scores: SceneScores
  injectedIds: string[]
  branches: BranchOption[]
  createdAt: number
}

export type ValidationIssue = {
  id: string
  level: 'good' | 'warn' | 'risk'
  title: string
  detail: string
  suggestion: string
}

export type PathValidation = {
  consistency: number
  payoffRate: number
  planted: number
  paid: number
  totalForeshadows: number
  issues: ValidationIssue[]
}

export type Project = {
  id: string
  title: string
  mode: Mode
  templateId: string | null
  characters: Character[]
  storyline: Storyline
  foreshadows: Foreshadow[]
  nodes: SceneNode[]
  activePath: string[]
  selectedNodeId: string | null
  pendingInstruction: string
  pendingBranchTitle: string
  pendingBeatType: string
  updatedAt: number
}

export type ApiSettings = {
  preset: 'deepseek' | 'dashscope' | 'openai' | 'custom'
  baseUrl: string
  model: string
  apiKey: string
}

export type TemplateCategory = 'hit' | 'mystery' | 'novel'

export type TemplateDef = {
  id: string
  title: string
  subtitle: string
  mode: Mode
  category: TemplateCategory
  build: () => Project
}

export type GenerateRequest = {
  project: Project
  parent: SceneNode | null
  instruction: string
  branchTitle: string
  beatType: string
  regenerateNodeId?: string
}

export type GenerateResult = {
  title: string
  text: string
  scores: SceneScores
  branches: BranchOption[]
  usedFallback: boolean
  note?: string
}
