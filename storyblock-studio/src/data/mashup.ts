import type { Character, Foreshadow, Mode, Project } from '../types'
import { uid } from '../lib/id'
import { makeBeats } from './beats'

const PREMISES = [
  {
    mode: 'drama' as Mode,
    title: '婚礼当天掉包的请柬',
    premise: '婚礼开始前十分钟，新娘发现请柬上的名字被换成了别人，而新郎正把一份收购合同推进她手里。',
    setting: '江城酒店宴会厅、化妆间、雨夜天台',
    tone: '快、狠、当众打脸，每集结尾都要有人推门进来',
  },
  {
    mode: 'drama' as Mode,
    title: '失踪的录音笔',
    premise: '实习生在会议室捡到一支还在录音的笔，里面有一句不该被任何人听见的话。',
    setting: '创业公司开放工位、地下车库、深夜便利店',
    tone: '紧、冷、信息差密集',
  },
  {
    mode: 'novel' as Mode,
    title: '末班便利店的值班表',
    premise: '夜班店员发现值班表上多了一个不存在的名字，而那个名字每天都会来买同一瓶水。',
    setting: '城南二十四小时便利店、雨棚、监控死角',
    tone: '日常里渗进不安，句子要好读，结尾留一口凉气',
  },
  {
    mode: 'drama' as Mode,
    title: '被退回的聘书',
    premise: '女将军班师回京，发现自己的兵符被换成一块空木牌，殿上却有人当众宣读她的罪。',
    setting: '宫门、校场、雪夜偏殿',
    tone: '古风权谋，台词干脆，反杀要当众完成',
  },
  {
    mode: 'novel' as Mode,
    title: '会回消息的旧手机',
    premise: '她修好一部停产手机，屏幕忽然亮起，对面的人准确说出了她今天没告诉任何人的事。',
    setting: '合租屋、维修铺、凌晨天桥',
    tone: '近未来、亲密又不安，情绪要落在具体动作上',
  },
]

const ARCHETYPES: Omit<Character, 'id'>[] = [
  { name: '顾晚', role: '被低估的主角', traits: '嘴硬、记仇、关键时刻不退', secret: '她手里有一份能翻盘的旧证据', relationships: '与对手互相试探' },
  { name: '裴司年', role: '强势对手', traits: '冷静、护短、不爱解释', secret: '他早就知道真相，却在等对方先开口', relationships: '既防备又被吸引' },
  { name: '宋知夏', role: '搅局者', traits: '笑面、心虚、擅长借刀', secret: '她才是最初调包的人', relationships: '表面站队，实则两边下注' },
  { name: '阿禾', role: '知情配角', traits: '胆小、心软、藏不住话', secret: '她看见过不该看见的监控', relationships: '想帮主角，又怕被牵连' },
  { name: '沈砚', role: '旧识', traits: '克制、念旧、关键时刻会回头', secret: '他欠主角一个没兑现的承诺', relationships: '多年未见，一见面就站到风口' },
]

const PROPS: Omit<Foreshadow, 'id' | 'status' | 'injected'>[] = [
  { title: '被撕掉一角的合同', detail: '缺角处刚好盖着一个不该出现的私章。', kind: 'prop' },
  { title: '还在闪的录音笔', detail: '红灯没灭，说明有人刚刚按下过暂停。', kind: 'prop' },
  { title: '写错名字的请柬', detail: '烫金名字被刀片刮过，底下露出另一个姓。', kind: 'secret' },
  { title: '一句没说完的承诺', detail: '有人答应过：真到了那一天，我会站到你这边。', kind: 'promise' },
  { title: '停在 404 的监控回放', detail: '画面卡在一个人推门进来的瞬间。', kind: 'secret' },
]

function pickOne<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function shuffle<T>(items: T[]): T[] {
  return [...items].sort(() => Math.random() - 0.5)
}

export function mashupProject(): Project {
  const seed = pickOne(PREMISES)
  const characters = shuffle(ARCHETYPES)
    .slice(0, 4)
    .map((item) => ({ ...item, id: uid('ch') }))
  const foreshadows = shuffle(PROPS)
    .slice(0, 4)
    .map((item) => ({ ...item, id: uid('fs'), status: 'unplanted' as const, injected: false }))
  const beats = makeBeats(seed.mode)
  const twist = beats[Math.floor(Math.random() * beats.length)]

  return {
    id: uid('proj'),
    title: `混搭 · ${seed.title}`,
    mode: seed.mode,
    templateId: null,
    characters,
    storyline: {
      premise: `${seed.premise} 这一次的关键转折落在「${twist.name}」。`,
      setting: seed.setting,
      tone: seed.tone,
      targetCount: seed.mode === 'drama' ? 3 : 6,
      beats,
      background: `${seed.setting}。${seed.premise}`,
      conflict: `${seed.premise} 这一次的关键转折落在「${twist.name}」。`,
    },
    foreshadows,
    nodes: [],
    activePath: [],
    selectedNodeId: null,
    pendingInstruction: '',
    pendingBranchTitle: '',
    pendingBeatType: '',
    updatedAt: Date.now(),
  }
}
