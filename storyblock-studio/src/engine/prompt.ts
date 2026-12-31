import type { GenerateRequest, Project, SceneNode } from '../types'
import { detectGenre, GENRE_TAGS } from './genre'

function pathSummary(project: Project, parent: SceneNode | null): string {
  const ids = parent
    ? [...project.activePath.filter((id) => id !== parent.id), parent.id]
    : project.activePath
  const nodes = ids
    .map((id) => project.nodes.find((node) => node.id === id))
    .filter((node): node is SceneNode => Boolean(node))
  if (nodes.length === 0) return '尚无前文。'
  return nodes
    .map((node) => `${node.title}：${node.text.slice(0, 180).replace(/\s+/g, ' ')}`)
    .join('\n')
}

export function buildSystemPrompt(mode: Project['mode'], project?: Project): string {
  const genre = project ? detectGenre(project) : mode === 'drama' ? 'revenge' : 'romance'
  const tags = GENRE_TAGS[genre].join(' / ')
  if (mode === 'drama') {
    return [
      '你是爆款中文短剧编剧。文字必须白话、具体、好读、有画面，禁止抽象总结、禁止“权力关系倒置”这类空话。',
      '必须使用用户给出的角色姓名、性格、隐藏动机、故事前提和已注入伏笔。伏笔要写进动作和台词，不要单独解释。',
      '正文格式：若这是第一幕，先写【前情字幕 / 背景交代】，用短句交代时代地点、故事背景、核心冲突和人物关系，然后再写【第N幕 · 结构名】内景 · 地点 · 时间；然后写人物；再用△写看得见的动作和微表情；用「角色名：（神态）台词」写短而冲的对话；最后单独一行以【结尾卡点】收束。',
      '每一幕都要有情绪升级，结尾必须是具体突发事件，例如拍合同、电话揭身份、证人推门。',
      '正文结束后另起一行输出 <<<JSON>>> ，再输出一个 JSON 对象，不要使用 Markdown 代码块。',
      'JSON 字段：scores.conflict/tension/hook 为 0-100 整数；branches 为 3 到 4 个对象，含 title, beatType, tensionDelta, foreshadowImpact, instruction。',
      `分支必须根据本幕刚发生的事来写，彼此真正不同。beatType 使用题材战术标签，例如：${tags}。不要使用固定的“强反转/情感拉扯/险象环生”三件套。`,
    ].join('')
  }
  return [
    '你是畅销中文网文作者。文字必须顺、好读、有感官细节和自然对话，禁止空泛抒情和写作课式总结。',
    '必须使用用户给出的角色姓名、性格、隐藏动机、故事前提和已注入伏笔。伏笔要自然出现在动作或对话里。',
    '正文用小说段落，不要写成剧本。若这是第一章，先写【故事背景 / 前情提要】，用一段有气氛的文字交代时间、地点、主角处境和利害，然后再进入第一章正文。每章结尾都要留下让人想点下一章的具体钩子。',
    '正文结束后另起一行输出 <<<JSON>>> ，再输出一个 JSON 对象，不要使用 Markdown 代码块。',
    'JSON 字段：scores.conflict/tension/hook 为 0-100 整数；branches 为 3 到 4 个对象，含 title, beatType, tensionDelta, foreshadowImpact, instruction。',
    `分支必须贴合本幕情节、人物和道具。beatType 使用题材战术标签，例如：${tags}。不要套用固定三标签。`,
  ].join('')
}

export function buildUserPrompt(req: GenerateRequest): string {
  const { project, parent, instruction } = req
  const injected = project.foreshadows.filter((item) => item.injected)
  const beats = project.storyline.beats.filter((beat) => beat.enabled).map((beat) => beat.name)
  return [
    `作品：${project.title}`,
    `模式：${project.mode === 'drama' ? '短剧' : '小说'}`,
    `题材：${detectGenre(project)}`,
    `前提：${project.storyline.premise}`,
    `故事背景：${project.storyline.background || project.storyline.premise}`,
    `核心冲突：${project.storyline.conflict || project.storyline.premise}`,
    `场景与调性：${project.storyline.setting}；${project.storyline.tone}`,
    `目标篇幅：${project.storyline.targetCount}`,
    `启用结构：${beats.join('、') || '未指定'}`,
    '人物：',
    ...project.characters.map(
      (item) =>
        `- ${item.name}｜${item.role}｜性格：${item.traits}｜外貌：${item.appearance || '未写'}｜秘密：${item.secret}｜关系：${item.relationships}`,
    ),
    '伏笔：',
    ...project.foreshadows.map(
      (item) => `- ${item.title}｜${item.kind}｜${item.status}｜${item.detail}${item.injected ? '｜本幕必须写入' : ''}`,
    ),
    injected.length
      ? `本幕强制注入：${injected.map((item) => item.title).join('、')}。必须让它们出现在具体动作或对话中。`
      : '本幕无强制注入伏笔。',
    `前文摘要：\n${pathSummary(project, parent)}`,
    instruction ? `本幕分支指令：${instruction}` : '本幕任务：生成开篇。先写故事背景 / 前情提要，再迅速建立冲突或情绪钩子。',
    parent ? `上一幕标题：${parent.title}` : '这是第一幕。正文开头必须先出现故事背景或前情字幕，再进入第一幕。',
  ].join('\n')
}
