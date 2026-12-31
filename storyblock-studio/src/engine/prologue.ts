import type { Character, Project } from '../types'

export type StoryBackground = {
  setting: string
  background: string
  premise: string
  conflict: string
  relationships: string
}

export function storyBackgroundOf(project: Project): StoryBackground {
  const lead = project.characters[0]
  const others = project.characters.slice(1, 4)
  const relationships =
    project.characters
      .map((item) => `${item.name}（${item.role}）：${item.relationships || '关系待补充'}`)
      .join('；') || '人物关系待补充'
  return {
    setting: project.storyline.setting || '故事现场待补充',
    background: project.storyline.background?.trim() || project.storyline.premise || '故事背景待补充',
    premise: project.storyline.premise || '核心剧情待补充',
    conflict:
      project.storyline.conflict?.trim() ||
      (lead
        ? `${lead.name}必须在「${project.storyline.premise || '眼前的困局'}」里做出选择，对手是${others[0]?.name ?? '尚未露面的阻力'}。`
        : project.storyline.premise || '核心冲突待补充'),
    relationships,
  }
}

export function openingIntroText(project: Project): string {
  const info = storyBackgroundOf(project)
  if (project.mode === 'drama') {
    return [
      '【前情字幕 / 背景交代】',
      `时代与地点：${info.setting}`,
      `故事背景：${info.background}`,
      `核心冲突：${info.conflict}`,
      `人物关系：${info.relationships}`,
    ].join('\n')
  }
  const lead = project.characters[0]
  const rival = project.characters[1]
  const premiseLine = info.premise && info.premise !== info.background ? `开局时，${lead?.name ?? '主角'}面对的是：${info.premise}` : ''
  const conflictLine =
    info.conflict && info.conflict !== info.premise && info.conflict !== info.background
      ? `真正压上来的冲突是，${info.conflict}`
      : `真正压上来的冲突，就是这件事本身。`
  return [
    '【故事背景 / 前情提要】',
    `${info.setting}。${/[。！？]$/.test(info.background) ? info.background : `${info.background}。`}${premiseLine}${conflictLine}${
      rival ? `${lead?.name ?? '主角'}和${rival.name}之间，${lead?.relationships || rival.relationships}。` : ''
    }`,
  ].join('\n')
}

export function hasOpeningIntro(text: string): boolean {
  return /前情字幕|背景交代|故事背景|前情提要/.test(text)
}

export function ensureOpeningIntro(project: Project, text: string, isOpening: boolean): string {
  if (!isOpening) return text
  if (hasOpeningIntro(text)) return text
  return `${openingIntroText(project)}\n\n${text.trim()}`
}

export function manualSceneStarter(project: Project, index: number): string {
  const lead = project.characters[0]?.name ?? '主角'
  if (index <= 1) {
    if (project.mode === 'drama') {
      return `${openingIntroText(project)}\n\n【第1幕 · 开场钩子】内景 · ${project.storyline.setting.split(/[、，,]/)[0] || '故事现场'} · 夜\n人物：${project.characters.map((item) => item.name).join('、') || lead}\n△ 在这里写下第一幕看得见的动作。\n${lead}：（抬眼）在这里写下第一句台词。\n【结尾卡点】在这里留下让人想看下一幕的具体事件。`
    }
    return `${openingIntroText(project)}\n\n第1章 · 开篇\n\n在这里写下第一章的背景之后，让${lead}走进现场。`
  }
  if (project.mode === 'drama') {
    return `【第${index}幕 · 手动续写】内景 · ${project.storyline.setting.split(/[、，,]/)[0] || '故事现场'} · 夜\n人物：${project.characters.map((item) => item.name).join('、') || lead}\n△ 接着上一幕，写下这一幕的动作。\n${lead}：（抬眼）写下这一幕的关键台词。\n【结尾卡点】留下新的钩子。`
  }
  return `第${index}章 · 手动续写\n\n接着上一章，写下${lead}此刻看见、听见并必须面对的事。`
}

const NAME_POOL = ['江澄', '裴晚', '陆深', '苏棠', '沈砚', '顾南枝', '韩止', '闻夏']
const ROLE_POOL = ['主角', '对手', '知情者', '搅局者', '旧识']
const TRAIT_POOL = ['嘴硬、记仇、关键时刻不退', '冷静、护短、不爱解释', '笑面、心虚、擅长借刀', '胆小、心软、藏不住话', '克制、念旧、关键时刻会回头']
const SECRET_POOL = ['手里有一份能翻盘的旧证据', '早就知道真相，却在等对方先开口', '才是最初调包的人', '看见过不该看见的监控', '欠主角一个没兑现的承诺']
const LOOK_POOL = ['黑色短发，深色风衣，眼神很稳', '长发低束，浅色衬衫，袖口总是扣紧', '微卷短发，旧夹克，手指常转着一枚戒指', '齐肩发，针织开衫，说话前会先停一秒']
const REL_POOL = ['与主角互相试探', '表面站队，实则两边下注', '想帮主角，又怕被牵连', '多年未见，一见面就站到风口']

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

export function randomCharacterDraft(existingNames: string[] = []): Omit<Character, 'id'> {
  let name = pick(NAME_POOL)
  let guard = 0
  while (existingNames.includes(name) && guard < 8) {
    name = pick(NAME_POOL)
    guard += 1
  }
  return {
    name,
    role: pick(ROLE_POOL),
    traits: pick(TRAIT_POOL),
    secret: pick(SECRET_POOL),
    relationships: pick(REL_POOL),
    appearance: pick(LOOK_POOL),
  }
}
