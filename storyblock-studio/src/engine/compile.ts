import type { Project, SceneNode } from '../types'
import { openingIntroText, storyBackgroundOf } from './prologue'
import { pathNodesOf } from './validate'

function dramaBlock(node: SceneNode, index: number): string {
  return [`## 第${index}集 / ${node.title}`, '', node.text.trim(), '', `> 分支：${node.branchTitle || '开篇'}｜冲突 ${node.scores.conflict}｜张力 ${node.scores.tension}｜钩子 ${node.scores.hook}`, ''].join('\n')
}

function novelBlock(node: SceneNode, index: number): string {
  return [`## ${node.title || `第${index}章`}`, '', node.text.trim(), ''].join('\n')
}

export function compileManuscript(project: Project): string {
  const nodes = pathNodesOf(project)
  const header = [
    `# ${project.title}`,
    '',
    project.mode === 'drama' ? '体裁：短剧分集脚本' : '体裁：小说正文',
    `前提：${project.storyline.premise}`,
    `场景：${project.storyline.setting}`,
    `调性：${project.storyline.tone}`,
    '',
    '## 故事背景 / 前情提要',
    '',
    openingIntroText(project),
    '',
    `核心冲突：${storyBackgroundOf(project).conflict}`,
    '',
    '## 人物表',
    ...project.characters.map(
      (item) =>
        `- ${item.name}（${item.role}）：${item.traits}${item.appearance ? `；外貌：${item.appearance}` : ''}；隐藏动机：${item.secret}；关系：${item.relationships}`,
    ),
    '',
    '## 伏笔状态',
    ...project.foreshadows.map((item) => `- ${item.title}：${statusLabel(item.status)}`),
    '',
  ]

  if (nodes.length === 0) {
    return [...header, '（当前主路径还没有成稿。）'].join('\n')
  }

  const body =
    project.mode === 'drama'
      ? nodes.map((node, index) => dramaBlock(node, index + 1))
      : nodes.map((node, index) => novelBlock(node, index + 1))

  return [...header, project.mode === 'drama' ? '## 分集正文' : '## 正文', '', ...body].join('\n')
}

export function statusLabel(status: Project['foreshadows'][number]['status']): string {
  if (status === 'paid') return '已回收'
  if (status === 'planted') return '已埋设'
  return '未埋设'
}
