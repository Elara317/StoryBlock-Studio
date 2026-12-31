import type {
  BranchOption,
  Character,
  Foreshadow,
  GenerateResult,
  Mode,
  Project,
  SceneNode,
} from '../types'
import { uid } from '../lib/id'
import { makeBeats } from '../data/beats'
import { blankProject, projectFromTemplate } from '../data/templates'
import { buildBranches } from '../engine/studio'
import { manualSceneStarter } from '../engine/prologue'
import { scoreScene } from '../engine/validate'

export function touch(project: Project): Project {
  return { ...project, updatedAt: Date.now() }
}

export function cloneProject(project: Project, title = `${project.title} · 副本`): Project {
  const copy = structuredClone(project) as Project
  copy.id = uid('proj')
  copy.title = title
  copy.updatedAt = Date.now()
  return copy
}

export function createFromTemplate(templateId: string): Project {
  return projectFromTemplate(templateId)
}

export function createBlank(mode: Mode): Project {
  return blankProject(mode)
}

export function createOriginalProject(input: {
  title: string
  mode: Mode
  setting: string
  background: string
  premise: string
  conflict: string
  tone: string
  characters: Character[]
  foreshadows: Foreshadow[]
}): Project {
  const base = blankProject(input.mode)
  return {
    ...base,
    title: input.title.trim() || (input.mode === 'drama' ? '未命名原创短剧' : '未命名原创小说'),
    templateId: null,
    characters: input.characters,
    foreshadows: input.foreshadows,
    storyline: {
      ...base.storyline,
      premise: input.premise.trim() || input.background.trim(),
      setting: input.setting.trim() || base.storyline.setting,
      tone: input.tone.trim() || base.storyline.tone,
      background: input.background.trim() || input.premise.trim(),
      conflict: input.conflict.trim() || input.premise.trim(),
    },
  }
}

export function createManualScene(project: Project): Project {
  const selected = project.nodes.find((node) => node.id === project.selectedNodeId) ?? null
  const parent = project.nodes.length === 0 ? null : selected
  const index = parent ? parent.index + 1 : 1
  const text = manualSceneStarter(project, index)
  const node: SceneNode = {
    id: uid('sc'),
    parentId: parent?.id ?? null,
    index,
    title: index === 1 ? (project.mode === 'drama' ? '第1幕 · 手动开篇' : '第1章 · 手动开篇') : project.mode === 'drama' ? `第${index}幕 · 手动续写` : `第${index}章 · 手动续写`,
    text,
    branchTitle: index === 1 ? '手动开篇' : '手动续写',
    beatType: '自写剧情',
    instruction: '创作者手动写下这一幕',
    scores: scoreScene(text, project.mode, ''),
    injectedIds: [],
    branches: buildBranches(project, text, Date.now()),
    createdAt: Date.now(),
  }
  const nodes = [...project.nodes, node]
  const activePath = parent ? [...pathTo({ ...project, nodes }, parent.id), node.id] : [node.id]
  return touch({
    ...project,
    nodes,
    activePath,
    selectedNodeId: node.id,
    pendingInstruction: '',
    pendingBranchTitle: '',
    pendingBeatType: '',
  })
}

export function switchMode(project: Project, mode: Mode): Project {
  if (project.mode === mode) return project
  return touch({
    ...project,
    mode,
    storyline: {
      ...project.storyline,
      beats: project.nodes.length === 0 ? makeBeats(mode) : project.storyline.beats,
    },
  })
}

export function pathTo(project: Project, nodeId: string): string[] {
  const path: string[] = []
  let current = project.nodes.find((node) => node.id === nodeId) ?? null
  while (current) {
    path.unshift(current.id)
    current = current.parentId
      ? (project.nodes.find((node) => node.id === current?.parentId) ?? null)
      : null
  }
  return path
}

export function childrenOf(project: Project, parentId: string | null): SceneNode[] {
  return project.nodes.filter((node) => node.parentId === parentId)
}

export function applyGeneration(
  project: Project,
  parentId: string | null,
  result: GenerateResult,
  meta: { instruction: string; branchTitle: string; beatType: string; regenerateNodeId?: string },
): Project {
  const injected = project.foreshadows.filter((item) => item.injected)
  const foreshadows = project.foreshadows.map((item) => {
    if (!item.injected) return item
    const paidHint = /回收|揭开|原来|兑现|真相|认出/.test(result.text) && result.text.includes(item.title)
    return {
      ...item,
      injected: false,
      status: paidHint ? 'paid' : item.status === 'unplanted' ? 'planted' : item.status,
    }
  })

  if (meta.regenerateNodeId) {
    const nodes = project.nodes.map((node) =>
      node.id === meta.regenerateNodeId
        ? {
            ...node,
            title: result.title,
            text: result.text,
            scores: result.scores,
            branches: result.branches,
            instruction: meta.instruction,
            injectedIds: injected.map((item) => item.id),
          }
        : node,
    )
    return touch({
      ...project,
      foreshadows,
      nodes,
      pendingInstruction: '',
      pendingBranchTitle: '',
      pendingBeatType: '',
    })
  }

  const parent = parentId ? project.nodes.find((node) => node.id === parentId) : null
  const node: SceneNode = {
    id: uid('sc'),
    parentId,
    index: parent ? parent.index + 1 : 1,
    title: result.title,
    text: result.text,
    branchTitle: meta.branchTitle || (parent ? '继续推演' : '开篇'),
    beatType: meta.beatType || (parent ? '推进' : '开场'),
    instruction: meta.instruction,
    scores: result.scores,
    injectedIds: injected.map((item) => item.id),
    branches: result.branches,
    createdAt: Date.now(),
  }
  const nodes = [...project.nodes, node]
  const activePath = parentId ? [...pathTo({ ...project, nodes }, parentId), node.id] : [node.id]
  return touch({
    ...project,
    foreshadows,
    nodes,
    activePath,
    selectedNodeId: node.id,
    pendingInstruction: '',
    pendingBranchTitle: '',
    pendingBeatType: '',
  })
}

export function selectNode(project: Project, nodeId: string): Project {
  return touch({
    ...project,
    selectedNodeId: nodeId,
    activePath: pathTo(project, nodeId),
  })
}

export function updateSceneText(project: Project, nodeId: string, text: string): Project {
  return touch({
    ...project,
    nodes: project.nodes.map((node) => (node.id === nodeId ? { ...node, text } : node)),
  })
}

export function upsertCharacter(project: Project, character: Character): Project {
  const exists = project.characters.some((item) => item.id === character.id)
  return touch({
    ...project,
    characters: exists
      ? project.characters.map((item) => (item.id === character.id ? character : item))
      : [...project.characters, character],
  })
}

export function removeCharacter(project: Project, id: string): Project {
  return touch({
    ...project,
    characters: project.characters.filter((item) => item.id !== id),
  })
}

export function upsertForeshadow(project: Project, item: Foreshadow): Project {
  const exists = project.foreshadows.some((row) => row.id === item.id)
  return touch({
    ...project,
    foreshadows: exists
      ? project.foreshadows.map((row) => (row.id === item.id ? item : row))
      : [...project.foreshadows, item],
  })
}

export function toggleInject(project: Project, id: string): Project {
  const target = project.foreshadows.find((item) => item.id === id)
  if (!target) return project
  const injectedCount = project.foreshadows.filter((item) => item.injected).length
  if (!target.injected && injectedCount >= 2) return project
  return touch({
    ...project,
    foreshadows: project.foreshadows.map((item) =>
      item.id === id ? { ...item, injected: !item.injected } : item,
    ),
  })
}

export function cycleForeshadow(project: Project, id: string): Project {
  const order: Foreshadow['status'][] = ['unplanted', 'planted', 'paid']
  return touch({
    ...project,
    foreshadows: project.foreshadows.map((item) => {
      if (item.id !== id) return item
      const next = order[(order.indexOf(item.status) + 1) % order.length]
      return { ...item, status: next }
    }),
  })
}

export function chooseBranch(project: Project, branch: BranchOption): Project {
  return touch({
    ...project,
    pendingInstruction: branch.instruction,
    pendingBranchTitle: branch.title,
    pendingBeatType: branch.beatType,
  })
}

export function applySuggestion(project: Project, suggestion: string): Project {
  return touch({
    ...project,
    pendingInstruction: suggestion,
    pendingBranchTitle: '体检优化',
    pendingBeatType: '优化',
  })
}
