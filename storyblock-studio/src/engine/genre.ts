import type { Project } from '../types'

export type Genre =
  | 'revenge'
  | 'suspense'
  | 'romance'
  | 'showbiz'
  | 'palace'
  | 'rules'
  | 'marriage'
  | 'scifi'

const TEMPLATE_GENRE: Record<string, Genre> = {
  standin: 'revenge',
  pawnshop: 'suspense',
  cafe: 'romance',
  rebirth: 'showbiz',
  palace: 'palace',
  metro: 'rules',
  flashmarriage: 'marriage',
  aipartner: 'scifi',
}

export function detectGenre(project: Project): Genre {
  if (project.templateId && TEMPLATE_GENRE[project.templateId]) {
    return TEMPLATE_GENRE[project.templateId]
  }
  const blob = `${project.title}${project.storyline.premise}${project.storyline.tone}${project.storyline.setting}`
  if (/宫|废后|兵符|陛下|娘娘/.test(blob)) return 'palace'
  if (/规则|地铁|车厢|怪谈/.test(blob)) return 'rules'
  if (/重生|渣男|娱乐圈|热搜|影后/.test(blob)) return 'showbiz'
  if (/闪婚|总裁|先婚后爱|收购/.test(blob)) return 'marriage'
  if (/AI|人工智能|伴侣|觉醒|旧手机|维修铺|近未来/.test(blob)) return 'scifi'
  if (/当铺|悬疑|午夜|失踪|便利店|值班|监控|录音笔/.test(blob)) return 'suspense'
  if (/咖啡|读心|甜|喜欢/.test(blob)) return 'romance'
  if (project.mode === 'novel') return 'romance'
  return 'revenge'
}

export const GENRE_TAGS: Record<Genre, string[]> = {
  revenge: ['当众反杀', '借刀杀人', '将计就计', '假意示弱', '釜底抽薪'],
  suspense: ['反向审问', '藏起证物', '拉拢嫌疑人', '试探底牌', '逼出破绽'],
  romance: ['直球试探', '吃醋失控', '误会升级', '双向掉马', '雨夜坦白'],
  showbiz: ['热搜反杀', '直播拆台', '假意示弱', '证据空降', '粉丝倒戈'],
  palace: ['殿前参奏', '暗度陈仓', '弃车保帅', '借刀杀人', '请君入瓮'],
  rules: ['破规试探', '反向审问', '藏起证物', '拉拢嫌疑人', '触发隐藏规则'],
  marriage: ['契约加码', '当众护短', '假戏真做', '收购反杀', '身份掉马'],
  scifi: ['权限越界', '记忆对质', '删除倒计时', '双向试探', '系统叛逃'],
}
