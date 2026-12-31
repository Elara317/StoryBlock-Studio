import type { Beat, Mode } from '../types'
import { uid } from '../lib/id'

export const DRAMA_BEATS: Omit<Beat, 'id'>[] = [
  { name: '开场钩子', hint: '前三十秒抛出不可逆冲突', enabled: true },
  { name: '身份错位', hint: '观众知道、角色尚未知道的信息差', enabled: true },
  { name: '危机升级', hint: '把私人恩怨推到公开场合', enabled: true },
  { name: '身份掉马', hint: '一层伪装被撕开，但更大秘密仍在', enabled: true },
  { name: '高潮反转', hint: '权力关系当场倒置', enabled: true },
  { name: '付费卡点', hint: '答案近在眼前时切断', enabled: true },
]

export const NOVEL_BEATS: Omit<Beat, 'id'>[] = [
  { name: '气味开场', hint: '用感官把读者按进现场', enabled: true },
  { name: '未说出口', hint: '人物心里有一句不能讲的话', enabled: true },
  { name: '靠近试探', hint: '关系向前半步，又立刻收回', enabled: true },
  { name: '秘密擦肩', hint: '真相从身边经过，却没被抓住', enabled: true },
  { name: '心意确认', hint: '情绪落地，但仍留未完成的承诺', enabled: true },
  { name: '余韵留白', hint: '场景结束后仍有回声', enabled: true },
]

export function makeBeats(mode: Mode): Beat[] {
  const source = mode === 'drama' ? DRAMA_BEATS : NOVEL_BEATS
  return source.map((beat) => ({ ...beat, id: uid('beat') }))
}
