import type {
  Character,
  PathValidation,
  Project,
  SceneNode,
  SceneScores,
  ValidationIssue,
} from '../types'
import { clamp } from '../lib/id'

const CONFLICT_WORDS = ['对峙', '逼问', '摔', '冷笑', '威胁', '揭穿', '拦住', '反咬', '质问', '翻脸', '冲突', '撕', '逼近', '选边', '签字', '拍在', '宣读', '收购']
const TENSION_WORDS = ['心跳', '发紧', '沉默', '不敢', '秘密', '真相', '发抖', '压低', '忽然', '停住', '心口', '目光', '呼吸', '停顿', '脸色', '凉了']
const HOOK_WORDS = ['却', '忽然', '门外', '下一秒', '卡点', '究竟', '还没', '停在', '来不及', '推开', '亮了', '广播', '倒计时', '热搜']

function countHits(text: string, words: string[]): number {
  return words.reduce((sum, word) => sum + (text.includes(word) ? 1 : 0), 0)
}

export function scoreScene(text: string, mode: Project['mode'], instruction: string): SceneScores {
  const lengthBoost = Math.min(18, Math.floor(text.length / 80))
  const conflict = clamp(52 + countHits(text, CONFLICT_WORDS) * 5 + lengthBoost + (instruction ? 6 : 0))
  const tension = clamp(50 + countHits(text, TENSION_WORDS) * 5 + lengthBoost)
  const ending = text.slice(-90)
  let hook = clamp(46 + countHits(ending, HOOK_WORDS) * 6 + countHits(text, HOOK_WORDS) * 2)
  if (mode === 'drama' && (text.includes('【结尾卡点】') || text.includes('卡点'))) {
    hook = clamp(Math.min(94, hook + 16))
  }
  if (mode === 'novel' && (ending.includes('。') || ending.includes('……'))) {
    hook = clamp(hook + 6)
  }
  return { conflict, tension, hook }
}

function mentioned(text: string, character: Character): boolean {
  return text.includes(character.name)
}

function traitAligned(text: string, character: Character): boolean {
  const traits = character.traits.split(/[、，,]/).map((item) => item.trim()).filter(Boolean)
  if (traits.length === 0) return true
  const window = text
  const loud = /怒吼|咆哮|破口大骂/.test(window) && traits.some((trait) => /隐忍|克制|寡言|温柔|冷静/.test(trait))
  if (loud && mentioned(text, character)) return false
  return true
}

export function validatePath(project: Project, pathNodes: SceneNode[]): PathValidation {
  const issues: ValidationIssue[] = []
  const latest = pathNodes[pathNodes.length - 1]
  const text = latest?.text ?? ''

  let consistencyHits = 0
  let consistencyTotal = 0
  for (const character of project.characters) {
    consistencyTotal += 1
    if (!latest) {
      consistencyHits += 1
      continue
    }
    if (!mentioned(text, character) && project.characters.length <= 3) {
      issues.push({
        id: `miss_${character.id}`,
        level: 'warn',
        title: `${character.name} 本幕缺席`,
        detail: `当前场景没有出现「${character.name}」。若此人仍在主线上，下一幕最好给到动作或台词。`,
        suggestion: `下一幕让${character.name}出场，并用其性格「${character.traits}」推动冲突。`,
      })
    } else {
      consistencyHits += 1
    }
    if (latest && mentioned(text, character) && !traitAligned(text, character)) {
      consistencyHits -= 0.5
      issues.push({
        id: `trait_${character.id}`,
        level: 'risk',
        title: `${character.name} 人设偏移`,
        detail: `「${character.name}」被设定为${character.traits}，但本幕语气偏激烈，可能削弱人物可信度。`,
        suggestion: `让${character.name}改用更符合「${character.traits}」的方式反击，把怒气压进动作和停顿。`,
      })
    }
    if (latest && character.secret.length >= 12 && text.includes(character.secret) && pathNodes.length < 1) {
      issues.push({
        id: `secret_${character.id}`,
        level: 'warn',
        title: `${character.name} 的秘密露得太早`,
        detail: '开篇就完整摊开隐藏动机，会削弱后续掉马与反转空间。',
        suggestion: `下一幕只给${character.name}的秘密留半句痕迹，不要一次说完。`,
      })
    }
  }

  const planted = project.foreshadows.filter((item) => item.status !== 'unplanted').length
  const paid = project.foreshadows.filter((item) => item.status === 'paid').length
  const total = project.foreshadows.length
  const payoffRate = planted === 0 ? 0 : Math.round((paid / planted) * 100)

  if (total > 0 && planted === 0 && pathNodes.length >= 1) {
    issues.push({
      id: 'fs_none',
      level: 'warn',
      title: '伏笔尚未埋设',
      detail: '已有成稿，但还没有道具或秘密进入正文。短剧前两集最好至少落下一个可回收物件。',
      suggestion: '点选一块伏笔积木，注入下一幕，让它在动作或台词里被看见。',
    })
  }
  if (planted >= 2 && paid === 0 && pathNodes.length >= 3) {
    issues.push({
      id: 'fs_unpaid',
      level: 'warn',
      title: '伏笔回收偏慢',
      detail: `已埋设 ${planted} 处，尚未回收。观众会开始等待兑现。`,
      suggestion: '下一幕回收一处已埋设的伏笔，让它改变人物关系或信息差。',
    })
  }

  if (pathNodes.length >= 2) {
    const a = pathNodes[pathNodes.length - 2]
    const b = pathNodes[pathNodes.length - 1]
    if (a.scores.tension < 48 && b.scores.tension < 48) {
      issues.push({
        id: 'pace_low',
        level: 'risk',
        title: '连续两幕张力偏低',
        detail: '情绪曲线出现平台，读者或观众容易滑走。',
        suggestion: '下一分支选择「险象环生」或「强反转」，把冲突推到公开场合。',
      })
    }
  }

  if (latest && project.mode === 'drama' && latest.scores.hook < 58) {
    issues.push({
      id: 'hook_weak',
      level: 'risk',
      title: '短剧结尾钩子偏弱',
      detail: `本幕结尾钩子力 ${latest.scores.hook}，付费卡点不够锋利。`,
      suggestion: '把答案推到下一秒再切断，例如身份即将被叫破、证据只露出一角。',
    })
  }

  if (latest && latest.scores.conflict >= 70 && latest.scores.hook >= 70) {
    issues.push({
      id: 'beat_good',
      level: 'good',
      title: '本幕冲突与钩子成立',
      detail: '冲突强度和结尾钩子都在可演示区间，适合继续分叉推演。',
      suggestion: '可以尝试一条情感拉扯分支，对照强反转分支的张力差。',
    })
  }

  if (issues.length === 0) {
    issues.push({
      id: 'ok',
      level: 'good',
      title: '路径体检平稳',
      detail: '人设、伏笔和节奏暂无明显断裂。继续推进时保持信息差即可。',
      suggestion: '下一幕注入一块尚未埋设的伏笔，给后续回收留接口。',
    })
  }

  const consistency = clamp((consistencyHits / Math.max(1, consistencyTotal)) * 100)
  return {
    consistency,
    payoffRate,
    planted,
    paid,
    totalForeshadows: total,
    issues,
  }
}

export function pathNodesOf(project: Project): SceneNode[] {
  return project.activePath
    .map((id) => project.nodes.find((node) => node.id === id))
    .filter((node): node is SceneNode => Boolean(node))
}
