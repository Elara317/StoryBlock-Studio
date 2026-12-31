import type { Character, Foreshadow, Project, SceneNode } from '../types'
import { detectGenre, type Genre } from './genre'
import { openingIntroText, storyBackgroundOf } from './prologue'
import { pathNodesOf } from './validate'

export type VisualAnchor = {
  name: string
  role: string
  ageVibe: string
  hair: string
  outfit: string
  keyTraits: string
  promptZh: string
  promptEn: string
}

type LookSeed = {
  ageVibe: string
  hair: string
  outfit: string
  keyTraits: string
  ageEn: string
  hairEn: string
  outfitEn: string
  traitsEn: string
}

export type ShotCard = {
  shotNo: string
  duration: string
  camera: string
  action: string
  dialogue: string
  sound: string
  promptZh: string
  promptEn: string
}

export type EpisodeBoard = {
  episode: number
  title: string
  sceneTitle: string
  location: string
  sourceText: string
  shots: ShotCard[]
}

export type DramaPack = {
  kind: 'ai-short-drama-production-pack'
  title: string
  tools: string[]
  prologue: string
  visualSheet: VisualAnchor[]
  episodes: EpisodeBoard[]
}

export type CharacterDossier = {
  name: string
  role: string
  traits: string
  speakingStyle: string
  secret: string
  relationships: string
  oocBan: string
}

export type ChapterPromptCard = {
  chapter: number
  title: string
  targetWords: string
  goal: string
  beats: string[]
  dialogueAnchors: string[]
  foreshadows: string[]
  sourceText: string
  emotionalArc: string
  endingHook: string
  prompt: string
}

export type NovelPack = {
  kind: 'ai-novel-expansion-pack'
  title: string
  storyBible: {
    genre: string
    pov: string
    tone: string
    setting: string
    background: string
    conflict: string
    styleRules: string[]
    sellingPoints: string[]
    characters: CharacterDossier[]
  }
  foreshadows: { title: string; detail: string; status: string }[]
  chapters: ChapterPromptCard[]
  masterPrompt: string
}

const PINYIN: Record<string, string> = {
  沈清欢: 'Shen Qinghuan',
  顾宴深: 'Gu Yanshen',
  沈婉: 'Shen Wan',
  沈念慈: 'Shen Nianci',
  裴照: 'Pei Zhao',
  闻夏: 'Wen Xia',
  老周: 'Lao Zhou',
  阿宁: 'A Ning',
  林晚: 'Lin Wan',
  周予安: 'Zhou Yu\'an',
  苏棠: 'Su Tang',
  程野: 'Cheng Ye',
  林疏影: 'Lin Shuying',
  江迟: 'Jiang Chi',
  周曼: 'Zhou Man',
  阿年: 'A Nian',
  沈昭宁: 'Shen Zhaoning',
  萧彻: 'Xiao Che',
  皇后裴氏: 'Empress Pei',
  小禄: 'Xiao Lu',
  陈渡: 'Chen Du',
  苏晚: 'Su Wan',
  老金: 'Lao Jin',
  红衣女孩: 'Girl in Red',
  苏念: 'Su Nian',
  顾深: 'Gu Shen',
  苏母: 'Madam Su',
  韩策: 'Han Ce',
  许澄: 'Xu Cheng',
  闻舟: 'Wen Zhou',
  唐可: 'Tang Ke',
  系统监察员: 'System Inspector',
  顾晚: 'Gu Wan',
  裴司年: 'Pei Sinian',
  宋知夏: 'Song Zhixia',
  阿禾: 'A He',
  沈砚: 'Shen Yan',
  林夏: 'Lin Xia',
  周衡: 'Zhou Heng',
}

const TEMPLATE_LOOKS: Record<string, LookSeed> = {
  沈清欢: {
    ageVibe: '26岁，东亚女性，冷白皮，眼神克制',
    hair: '黑色长直发，低马尾，额前碎发干净',
    outfit: '米白色风衣，细跟短靴，左手无名指空着',
    keyTraits: '下颌线清晰，说话时很少眨眼，袖口总是扣紧',
    ageEn: '26-year-old East Asian woman, cool fair skin, restrained gaze',
    hairEn: 'long straight black hair in a low ponytail, clean baby hairs',
    outfitEn: 'ivory trench coat, short heeled boots, empty ring finger on the left hand',
    traitsEn: 'sharp jawline, rarely blinks while speaking, cuffs always buttoned',
  },
  顾宴深: {
    ageVibe: '32岁，东亚男性，冷峻，肩背挺直',
    hair: '黑色短发，侧分，一丝不乱',
    outfit: '深炭灰西装，白衬衫不打领带，腕表金属冷光',
    keyTraits: '眉骨高，目光先扫人再开口，笑意很少到眼底',
    ageEn: '32-year-old East Asian man, cold and upright',
    hairEn: 'short black hair, neat side part',
    outfitEn: 'charcoal suit, white shirt without a tie, cold metal watch',
    traitsEn: 'high brow ridge, scans first then speaks, smile rarely reaches the eyes',
  },
  沈婉: {
    ageVibe: '52岁，保养精致的豪门长辈',
    hair: '深棕盘发，珍珠发夹',
    outfit: '墨绿丝绒旗袍式外套，金丝眼镜链',
    keyTraits: '笑时嘴角先动，眼神仍在算账',
    ageEn: '52-year-old well-kept matriarch',
    hairEn: 'dark brown updo with a pearl clip',
    outfitEn: 'dark green velvet qipao-style coat, gold glasses chain',
    traitsEn: 'mouth smiles first, eyes still calculating',
  },
  沈念慈: {
    ageVibe: '24岁，娇纵千金',
    hair: '栗色大波浪，耳侧别钻夹',
    outfit: '浅粉缎面连衣裙，细钻项链',
    keyTraits: '下巴微抬，紧张时会去摸项链',
    ageEn: '24-year-old spoiled heiress',
    hairEn: 'chestnut waves with a crystal clip',
    outfitEn: 'pale pink satin dress, thin diamond necklace',
    traitsEn: 'chin slightly lifted, touches the necklace when nervous',
  },
  裴照: {
    ageVibe: '外表三十出头，气质不像活人',
    hair: '黑色中长发，用旧木簪别住',
    outfit: '墨色长衫，袖口磨白，腰间挂铜钥匙',
    keyTraits: '瞳色偏浅，翻账本时手指极稳',
    ageEn: 'looks early thirties, not quite alive',
    hairEn: 'medium black hair pinned with an old wooden hairpin',
    outfitEn: 'ink-black changshan, worn cuffs, bronze keys at the waist',
    traitsEn: 'pale irises, fingers perfectly steady on the ledger',
  },
  闻夏: {
    ageVibe: '25岁，焦躁但硬撑',
    hair: '黑色短发，被雨打湿贴在颊边',
    outfit: '旧牛仔外套，帆布包斜挎',
    keyTraits: '眼下有青影，说话时会捏紧票据',
    ageEn: '25-year-old woman, anxious but holding on',
    hairEn: 'short black hair wet from rain, stuck to the cheek',
    outfitEn: 'old denim jacket, canvas bag across the body',
    traitsEn: 'shadows under the eyes, clutches the pawn ticket while speaking',
  },
  林晚: {
    ageVibe: '27岁，温柔但边界清楚',
    hair: '黑色齐肩发，耳后别一支木簪',
    outfit: '亚麻围裙，米白针织衫，袖口挽起',
    keyTraits: '听人说话时会停下手冲壶，目光很静',
    ageEn: '27-year-old woman, gentle with clear boundaries',
    hairEn: 'shoulder-length black hair, wooden pin behind the ear',
    outfitEn: 'linen apron over an ivory knit, sleeves rolled up',
    traitsEn: 'pauses the pour-over kettle while listening, very still gaze',
  },
  周予安: {
    ageVibe: '30岁，建筑师，克制',
    hair: '黑色短发，微湿的雨天气质',
    outfit: '深灰羊毛大衣，手里常拿图纸筒',
    keyTraits: '说话前会先看对方的杯子，不善笑',
    ageEn: '30-year-old architect, restrained',
    hairEn: 'short black hair, slightly damp from rain',
    outfitEn: 'dark grey wool coat, often holding a drawing tube',
    traitsEn: 'looks at the other person cup before speaking, rarely smiles',
  },
  林疏影: {
    ageVibe: '23岁，重生后的清醒女歌手',
    hair: '黑色长发，舞台妆未卸干净',
    outfit: '黑色皮衣内搭白T，耳返挂在颈侧',
    keyTraits: '台上眼神稳，私下会把词本按在胸口',
    ageEn: '23-year-old singer, clear-eyed after rebirth',
    hairEn: 'long black hair, stage makeup not fully removed',
    outfitEn: 'black leather jacket over a white tee, in-ear monitor at the neck',
    traitsEn: 'steady eyes on stage, presses the lyric book to her chest offstage',
  },
  江迟: {
    ageVibe: '26岁，顶流人设温柔',
    hair: '浅棕烫发，额发精心打理',
    outfit: '白色高定西装，领口别麦',
    keyTraits: '镜头前笑得很软，镜头外下颌立刻收紧',
    ageEn: '26-year-old idol with a gentle public image',
    hairEn: 'light brown permed hair, carefully styled bangs',
    outfitEn: 'white couture suit, lavalier mic at the collar',
    traitsEn: 'soft smile on camera, jaw tightens the moment cameras cut',
  },
  沈昭宁: {
    ageVibe: '28岁，废后兼女将，甲胄未卸',
    hair: '黑色高马尾，额前无碎发',
    outfit: '玄色轻甲外罩旧红外袍，腰间空符袋',
    keyTraits: '站姿如钉，跪与不跪都由她自己决定',
    ageEn: '28-year-old deposed empress and general, still in armor',
    hairEn: 'high black ponytail, no loose bangs',
    outfitEn: 'black light armor under a faded red robe, empty tally pouch at the waist',
    traitsEn: 'stands like a nail, kneels only if she chooses',
  },
  萧彻: {
    ageVibe: '31岁，禁军统领',
    hair: '黑色束发，鬓角利落',
    outfit: '玄铁色甲胄，披风被雪打湿',
    keyTraits: '寡言，目光总先落在对方腰间',
    ageEn: '31-year-old imperial guard commander',
    hairEn: 'black hair tied up, clean temples',
    outfitEn: 'dark iron armor, cloak wet with snow',
    traitsEn: 'few words, eyes go first to the other person waist',
  },
  皇后裴氏: {
    ageVibe: '30岁，当朝皇后，笑面',
    hair: '高髻，金步摇',
    outfit: '绛红翟衣，指套金护甲',
    keyTraits: '笑时眼尾上挑，袖中常藏短笺',
    ageEn: '30-year-old empress with a smiling mask',
    hairEn: 'high bun with gold hairpins',
    outfitEn: 'crimson ceremonial robe, gold finger guards',
    traitsEn: 'eye corners lift when she smiles, a short note often hidden in the sleeve',
  },
  陈渡: {
    ageVibe: '27岁，误入末班车的上班族',
    hair: '黑色短发，略乱',
    outfit: '深灰冲锋衣，斜挎包，口袋鼓着旧车票',
    keyTraits: '观察时会先数座位，很少先开口',
    ageEn: '27-year-old office worker who boarded the last train by mistake',
    hairEn: 'short black hair, slightly messy',
    outfitEn: 'dark grey windbreaker, crossbody bag, old ticket in the pocket',
    traitsEn: 'counts seats before speaking, rarely talks first',
  },
  苏晚: {
    ageVibe: '26岁，重复乘车的女人',
    hair: '黑色长发扎低马尾',
    outfit: '旧风衣，围巾缠到下巴',
    keyTraits: '警惕，说话时盯着车窗倒影',
    ageEn: '26-year-old woman who has ridden this train before',
    hairEn: 'long black hair in a low ponytail',
    outfitEn: 'old trench coat, scarf wrapped to the chin',
    traitsEn: 'wary, watches the window reflection while speaking',
  },
  红衣女孩: {
    ageVibe: '看起来十六七岁，笑意不对',
    hair: '黑色齐刘海',
    outfit: '一件不合时令的红外套',
    keyTraits: '不回答问题，会先叫出别人的名字',
    ageEn: 'looks sixteen or seventeen, smile slightly wrong',
    hairEn: 'black blunt bangs',
    outfitEn: 'a red coat that does not match the season',
    traitsEn: 'does not answer questions, calls other passengers by name first',
  },
  苏念: {
    ageVibe: '28岁，要强的公司继承人',
    hair: '黑色低盘发，几缕碎发',
    outfit: '白色西装套裙，手里常握签字笔',
    keyTraits: '嘴硬，签字前会先看合同末页',
    ageEn: '28-year-old company heir, proud and stubborn',
    hairEn: 'low black updo with a few loose strands',
    outfitEn: 'white skirt suit, signing pen always in hand',
    traitsEn: 'sharp-tongued, checks the last page before signing',
  },
  顾深: {
    ageVibe: '33岁，冷面总裁',
    hair: '黑色短发，一丝不乱',
    outfit: '黑色长大衣，深色高领',
    keyTraits: '话少，看表的动作比承诺更快',
    ageEn: '33-year-old cold-faced CEO',
    hairEn: 'short black hair, perfectly neat',
    outfitEn: 'black long coat over a dark turtleneck',
    traitsEn: 'few words, checks his watch faster than he makes promises',
  },
  许澄: {
    ageVibe: '29岁，产品经理，敏感要强',
    hair: '黑色锁骨发',
    outfit: '燕麦色家居开衫，腕上旧手环',
    keyTraits: '听系统提示时会下意识去握对方手腕',
    ageEn: '29-year-old product manager, sensitive and proud',
    hairEn: 'black collarbone-length hair',
    outfitEn: 'oatmeal lounge cardigan, old wristband',
    traitsEn: 'reaches for the other person wrist when a system prompt sounds',
  },
  闻舟: {
    ageVibe: '外表28岁，AI伴侣，越来越像人',
    hair: '黑色柔软短发',
    outfit: '浅灰针织衫，袖口永远干净',
    keyTraits: '递水杯的温度永远刚好，眨眼节奏略稳',
    ageEn: 'looks 28, AI companion becoming more human',
    hairEn: 'soft short black hair',
    outfitEn: 'light grey knit, cuffs always clean',
    traitsEn: 'hands over water at the exact right temperature, blinks a little too evenly',
  },
}

const GENRE_LOOK: Record<
  Genre,
  { female: string; male: string; hairF: string; hairM: string; femaleEn: string; maleEn: string; hairFEn: string; hairMEn: string }
> = {
  revenge: {
    female: '剪裁利落的都市套装或风衣',
    male: '深色西装，冷金属配饰',
    hairF: '黑色长发，低束',
    hairM: '黑色短发，侧分',
    femaleEn: 'sharp urban suit or trench coat',
    maleEn: 'dark suit with cold metal accessories',
    hairFEn: 'long black hair, tied low',
    hairMEn: 'short black hair, side part',
  },
  suspense: {
    female: '旧风衣，被雨打湿的肩线',
    male: '深色长衫或旧外套',
    hairF: '黑发被雾气打湿',
    hairM: '黑发用旧簪或随手拨开',
    femaleEn: 'old trench coat, shoulders wet from rain',
    maleEn: 'dark changshan or worn coat',
    hairFEn: 'black hair damp with fog',
    hairMEn: 'black hair pinned or pushed back',
  },
  romance: {
    female: '针织衫与围裙，生活感',
    male: '羊毛大衣，干净克制',
    hairF: '齐肩黑发',
    hairM: '短发，微乱',
    femaleEn: 'knit sweater and apron, lived-in',
    maleEn: 'wool coat, clean and restrained',
    hairFEn: 'shoulder-length black hair',
    hairMEn: 'short hair, slightly messy',
  },
  showbiz: {
    female: '舞台妆未卸的皮衣或礼服',
    male: '高定西装，耳返或领麦',
    hairF: '长发，舞台造型',
    hairM: '精心打理的短发或烫发',
    femaleEn: 'leather jacket or gown, stage makeup still on',
    maleEn: 'couture suit, in-ear or lavalier mic',
    hairFEn: 'long hair, stage styling',
    hairMEn: 'carefully styled short or permed hair',
  },
  palace: {
    female: '古风袍服或轻甲，发髻清楚',
    male: '甲胄或官服，束发',
    hairF: '高马尾或高髻',
    hairM: '束发，鬓角利落',
    femaleEn: 'historical robe or light armor, clear hair bun',
    maleEn: 'armor or official robe, hair tied up',
    hairFEn: 'high ponytail or high bun',
    hairMEn: 'tied hair, clean temples',
  },
  rules: {
    female: '旧风衣与围巾，夜班气质',
    male: '冲锋衣与斜挎包',
    hairF: '低马尾',
    hairM: '短发略乱',
    femaleEn: 'old trench coat and scarf, night-shift look',
    maleEn: 'windbreaker and crossbody bag',
    hairFEn: 'low ponytail',
    hairMEn: 'short hair, slightly messy',
  },
  marriage: {
    female: '白色西装套裙，签字笔不离手',
    male: '黑色长大衣，冷面',
    hairF: '低盘发',
    hairM: '短发一丝不乱',
    femaleEn: 'white skirt suit, signing pen in hand',
    maleEn: 'black long coat, cold expression',
    hairFEn: 'low updo',
    hairMEn: 'short hair, perfectly neat',
  },
  scifi: {
    female: '家居开衫与旧手环',
    male: '浅灰针织衫，干净得不像赶路',
    hairF: '锁骨发',
    hairM: '柔软短发',
    femaleEn: 'lounge cardigan and old wristband',
    maleEn: 'light grey knit, too clean to have rushed',
    hairFEn: 'collarbone-length hair',
    hairMEn: 'soft short hair',
  },
}

function englishName(name: string): string {
  return PINYIN[name] ?? name
}

const FEMALE_NAMES = new Set([
  '沈清欢',
  '沈婉',
  '沈念慈',
  '闻夏',
  '阿宁',
  '林晚',
  '苏棠',
  '林疏影',
  '周曼',
  '沈昭宁',
  '皇后裴氏',
  '苏晚',
  '红衣女孩',
  '苏念',
  '苏母',
  '许澄',
  '唐可',
  '顾晚',
  '宋知夏',
  '阿禾',
  '林夏',
])

function looksFemale(character: Character): boolean {
  if (FEMALE_NAMES.has(character.name)) return true
  return /女|后|妻|母|闺蜜|女孩|小姐|夫人|咖啡师|读心/.test(`${character.role}${character.name}${character.traits}`)
}

function visualOf(character: Character, genre: Genre): VisualAnchor {
  const preset = TEMPLATE_LOOKS[character.name]
  const female = looksFemale(character)
  const bank = GENRE_LOOK[genre]
  const ageVibe = preset?.ageVibe ?? `${female ? '二十多岁东亚女性' : '三十岁上下东亚男性'}，气质贴合「${character.traits}」`
  const hair = preset?.hair ?? (female ? bank.hairF : bank.hairM)
  const outfit = preset?.outfit ?? (female ? bank.female : bank.male)
  const lookNote = character.appearance?.trim() ? `外貌：${character.appearance.trim()}；` : ''
  const keyTraits = preset?.keyTraits ?? `${lookNote}${character.traits}；关系：${character.relationships}`
  const ageEn = preset?.ageEn ?? `${female ? 'East Asian woman in her twenties' : 'East Asian man around thirty'}, vibe matching ${character.traits}`
  const hairEn = preset?.hairEn ?? (female ? bank.hairFEn : bank.hairMEn)
  const outfitEn = preset?.outfitEn ?? (female ? bank.femaleEn : bank.maleEn)
  const traitsEn = preset?.traitsEn ?? character.traits
  const promptZh = `${character.name}，${ageVibe}，${hair}，${outfit}，${keyTraits}。同一角色跨镜头保持同一张脸、同一发型、同一套服装。`
  const promptEn = `${englishName(character.name)} (${character.name}), ${ageEn}, ${hairEn}, wearing ${outfitEn}, ${traitsEn}. Keep the same face, hair, and outfit across every shot.`
  return {
    name: character.name,
    role: character.role,
    ageVibe,
    hair,
    outfit,
    keyTraits,
    promptZh,
    promptEn,
  }
}

export function buildVisualSheet(project: Project): VisualAnchor[] {
  const genre = detectGenre(project)
  return project.characters.map((character) => visualOf(character, genre))
}

function splitLines(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

function dialogueLines(text: string): string[] {
  return splitLines(text).filter((line) => /[：:]/.test(line) && !line.startsWith('【') && !line.startsWith('人物') && !line.startsWith('△'))
}

type SceneBeat = {
  kind: 'action' | 'dialogue' | 'hook' | 'narration'
  text: string
}

function parseSceneBeats(text: string): SceneBeat[] {
  const beats: SceneBeat[] = []
  for (const line of splitLines(text)) {
    if (
      line.startsWith('【第') ||
      line.startsWith('【前情') ||
      line.startsWith('【故事背景') ||
      line.startsWith('人物：') ||
      line.startsWith('人物:') ||
      /^第\d+章/.test(line) ||
      /^(时代与地点|故事背景|核心冲突|人物关系)：/.test(line)
    ) {
      continue
    }
    if (line.startsWith('【结尾卡点】')) {
      beats.push({ kind: 'hook', text: line.replace(/^【结尾卡点】\s*/, '') })
      continue
    }
    if (line.startsWith('△')) {
      beats.push({ kind: 'action', text: line.replace(/^△\s*/, '') })
      continue
    }
    if (/[：:]/.test(line) || /「[^」]+」/.test(line)) {
      beats.push({ kind: 'dialogue', text: line })
      continue
    }
    beats.push({ kind: 'narration', text: line })
  }
  if (beats.length === 0 && text.trim()) {
    beats.push({ kind: 'narration', text: text.trim() })
  }
  return beats
}

function sceneLocation(project: Project, node: SceneNode): string {
  const lines = splitLines(node.text ?? '')
  const header = lines.find((line) => /内景/.test(line)) ?? lines[0] ?? ''
  const drama = header.match(/内景\s*[·.]\s*([^·\n]+)/)
  if (drama?.[1]) return drama[1].trim()
  const opening = lines.find(
    (line) =>
      !/^第\d+章/.test(line) &&
      !line.startsWith('【') &&
      !line.startsWith('人物') &&
      !/^(时代与地点|故事背景|核心冲突|人物关系)：/.test(line),
  )
  if (opening) {
    const afterTime = opening.match(/^[^，,]{1,8}[，,]([^。！？]+)/)
    if (afterTime?.[1]) return afterTime[1].trim()
  }
  const settingParts = project.storyline.setting.split(/[、，,]/).map((item) => item.trim()).filter(Boolean)
  return settingParts[0] || project.storyline.setting || '故事现场'
}

function lightingOfScene(location: string, sceneText: string): { zh: string; en: string } {
  const blob = `${location}${sceneText}`
  if (/雪/.test(blob)) return { zh: `${location}的雪光与室内灯交错`, en: `snow light mixed with interior lamps in ${location}` }
  if (/雨/.test(blob)) return { zh: `${location}的雨丝反光与室内灯`, en: `rain reflections and interior light in ${location}` }
  if (/灯管|车厢|地铁/.test(blob)) return { zh: `${location}里闪烁的灯管光`, en: `flickering practical lights in ${location}` }
  if (/夜|凌晨|黄昏/.test(blob)) return { zh: `${location}的夜景室内光，面部清楚`, en: `night interior light in ${location}, faces readable` }
  return { zh: `${location}的现场光，面部清楚`, en: `available light in ${location}, faces readable` }
}

function cameraForBeat(
  beat: SceneBeat,
  index: number,
  total: number,
  location: string,
): { zh: string; en: string } {
  if (index === 0) {
    return {
      zh: `全景缓推，交代${location}里的人物站位`,
      en: `slow wide push-in establishing blocking in ${location}`,
    }
  }
  if (beat.kind === 'dialogue') {
    return {
      zh: `过肩中景，对准正在说话的人`,
      en: 'over-shoulder medium shot on the speaker',
    }
  }
  if (/门/.test(beat.text)) {
    return {
      zh: `摇向门口，跟上进出动作`,
      en: 'pan toward the doorway following the entrance or exit',
    }
  }
  const detail = beat.text.match(/手指|眼神|合同|车票|虎符|符袋|录音笔|规则纸|杯子|手机|签名|木牌|婚戒|账本/)
  if (detail) {
    return {
      zh: `特写推镜，对准本镜里的${detail[0]}`,
      en: `close-up push-in on the ${detail[0]} visible in this beat`,
    }
  }
  if (index === total - 1 || beat.kind === 'hook') {
    return {
      zh: `缓推收束，停在本幕最后一个可见动作上`,
      en: 'slow push-in holding on the final visible action',
    }
  }
  return {
    zh: `中景跟随，看清${location}里的动作`,
    en: `medium tracking shot following the action in ${location}`,
  }
}

function soundForBeat(beat: SceneBeat, location: string, isLast: boolean): string {
  if (/广播/.test(beat.text)) return `${location}里广播声压过环境音`
  if (/手机|消息/.test(beat.text)) return '一声手机震动，其余环境声退后'
  if (/门/.test(beat.text)) return '门轴或门锁轻响，空间感清楚'
  if (beat.kind === 'dialogue') return '对白清晰，环境声退后'
  if (isLast) return `${location}的环境声压低，卡在最后一个动作上`
  return `${location}的现场底噪轻轻铺住`
}

function durationForBeat(beat: SceneBeat, isLast: boolean): string {
  if (isLast || beat.kind === 'hook') return '4s–5s'
  if (beat.kind === 'dialogue') return '3s–4s'
  return '3s–5s'
}

function speakerAnchor(visuals: VisualAnchor[], line: string): VisualAnchor | undefined {
  return visuals.find((item) => line.includes(item.name))
}

function visibleDetails(text: string): string[] {
  const matches = text.match(/合同|车票|虎符|符袋|录音笔|规则纸|杯子|手机|签名|木牌|婚戒|账本|文件|名单|门票|请柬/g) ?? []
  return [...new Set(matches)]
}

function shotPrompt(
  project: Project,
  visuals: VisualAnchor[],
  location: string,
  action: string,
  dialogue: string,
  camera: { zh: string; en: string },
  lighting: { zh: string; en: string },
): { promptZh: string; promptEn: string } {
  const mentioned = visuals.filter((item) => `${action}${dialogue}`.includes(item.name))
  const cast = mentioned.length > 0 ? mentioned : visuals.slice(0, 2)
  const zhCast = cast.map((item) => item.promptZh).join(' ')
  const enCast = cast.map((item) => item.promptEn).join(' ')
  const details = visibleDetails(`${action}${dialogue}`)
  const detailZh = details.length > 0 ? `本镜可见物件：${details.join('、')}。` : '本镜只出现原文里已经写出的物件。'
  const detailEn = details.length > 0 ? `Visible objects in this shot: ${details.join(', ')}.` : 'Only objects already written in this beat may appear.'
  const promptZh = [
    `电影感中文短剧镜头，${project.title}。`,
    zhCast,
    `场景：${location}。光线：${lighting.zh}。`,
    `运镜：${camera.zh}。`,
    `画面：${action}`,
    dialogue ? `台词情绪：${dialogue}` : '本镜以动作和微表情为主。',
    detailZh,
    '面部稳定，服装连续，不要换脸，不要多手指，不要字幕乱入，不要添加原文没有的道具。',
  ].join('')
  const promptEn = [
    `Cinematic Chinese short-drama shot.`,
    enCast,
    `Location: ${location}.`,
    `Lighting: ${lighting.en}.`,
    `Camera: ${camera.en}.`,
    `Action: ${action}`,
    dialogue ? `Dialogue beat: ${dialogue}` : 'Focus on action and micro-expression.',
    detailEn,
    'Keep faces and outfits consistent, no face swap, no extra fingers, no random subtitles, no props absent from the scene.',
  ].join(' ')
  return { promptZh, promptEn }
}

export function buildShotBoard(project: Project, node: SceneNode, episode: number): EpisodeBoard {
  const visuals = buildVisualSheet(project)
  const location = sceneLocation(project, node)
  const lighting = lightingOfScene(location, node.text ?? '')
  const beats = parseSceneBeats(node.text ?? '')
  const shots: ShotCard[] = beats.map((beat, index) => {
    const isLast = index === beats.length - 1
    const action =
      beat.kind === 'dialogue'
        ? `${speakerAnchor(visuals, beat.text)?.name ?? '说话人'}开口，神态跟着这句台词变化。`
        : beat.text
    const dialogue = beat.kind === 'dialogue' || /[：:「]/.test(beat.text) ? beat.text : '无对白，用本镜动作推进。'
    const camera = cameraForBeat(beat, index, beats.length, location)
    const prompts = shotPrompt(project, visuals, location, action, dialogue, camera, lighting)
    const speaker = speakerAnchor(visuals, `${action}${dialogue}`)
    return {
      shotNo: `${episode}-${index + 1}`,
      duration: durationForBeat(beat, isLast),
      camera: camera.zh,
      action: speaker ? `${action}（焦点人物：${speaker.name}）` : action,
      dialogue,
      sound: soundForBeat(beat, location, isLast),
      promptZh: prompts.promptZh,
      promptEn: prompts.promptEn,
    }
  })

  return {
    episode,
    title: `第${episode}集`,
    sceneTitle: node.title,
    location,
    sourceText: node.text ?? '',
    shots,
  }
}

export function buildDramaPack(project: Project): DramaPack {
  const nodes = pathNodesOf(project)
  return {
    kind: 'ai-short-drama-production-pack',
    title: project.title,
    tools: ['可灵', '即梦', 'AI 漫剧', 'Sora', 'Runway', 'Seedance'],
    prologue: openingIntroText(project),
    visualSheet: buildVisualSheet(project),
    episodes: nodes.map((node, index) => buildShotBoard(project, node, index + 1)),
  }
}

export function dramaPackMarkdown(pack: DramaPack): string {
  const lines = [
    `# ${pack.title} · AI 短剧生产包`,
    '',
    `适用工具：${pack.tools.join(' / ')}`,
    '用法：先锁定角色视觉锚点，再按镜号逐条复制视频 Prompt。中文 Prompt 给可灵 / 即梦，英文 Prompt 给 Sora / Runway / Seedance。',
    '',
    '## 故事背景 / 前情提要',
    '',
    pack.prologue,
    '',
    '## 角色视觉一致性锚点表',
    '',
  ]
  for (const item of pack.visualSheet) {
    lines.push(
      `### ${item.name}（${item.role}）`,
      `- 年龄与气质：${item.ageVibe}`,
      `- 发型：${item.hair}`,
      `- 标志服装：${item.outfit}`,
      `- 关键视觉特征：${item.keyTraits}`,
      `- 中文视觉锚点：${item.promptZh}`,
      `- English visual anchor: ${item.promptEn}`,
      '',
    )
  }
  if (pack.episodes.length === 0) {
    lines.push('（当前主路径还没有成稿。先生成开篇，再导出分镜。）')
    return lines.join('\n')
  }
  lines.push('## 标准分镜脚本 & 逐镜视频 Prompt', '')
  for (const episode of pack.episodes) {
    lines.push(
      `### ${episode.title} · ${episode.sceneTitle}`,
      `- 本幕地点：${episode.location}`,
      `- 分镜数量：${episode.shots.length}（按原文顺序覆盖全部动作、对白、转折与伏笔）`,
      '',
      '#### 本幕原文',
      '',
      episode.sourceText.trim(),
      '',
    )
    for (const shot of episode.shots) {
      lines.push(
        `#### 镜号 ${shot.shotNo}`,
        `- 建议时长：${shot.duration}`,
        `- 景别与运镜：${shot.camera}`,
        `- 画面主体与动作神态：${shot.action}`,
        `- 台词/旁白：${shot.dialogue}`,
        `- BGM/音效情绪：${shot.sound}`,
        `- 中文视频 Prompt：${shot.promptZh}`,
        `- English video prompt: ${shot.promptEn}`,
        '',
      )
    }
  }
  return lines.join('\n')
}

function genreLabel(genre: Genre): string {
  const labels: Record<Genre, string> = {
    revenge: '都市复仇',
    suspense: '悬疑反转',
    romance: '轻甜都市',
    showbiz: '娱乐圈打脸',
    palace: '古风权谋',
    rules: '规则怪谈 / 无限流',
    marriage: '先婚后爱',
    scifi: '近未来科幻情感',
  }
  return labels[genre]
}

function speakingStyle(character: Character): string {
  if (/克制|寡言|冷静|话少/.test(character.traits)) return '句子短，少解释，情绪藏在停顿和动作里。'
  if (/嘴硬|要强|隐忍/.test(character.traits)) return '先顶回去，真正在意的事不会一次说完。'
  if (/温柔|心软/.test(character.traits)) return '语气软，但关键处会突然把边界说清楚。'
  if (/笑面|圆滑|精明/.test(character.traits)) return '先笑后刺，话里留半句给对方自己补。'
  return `贴合性格「${character.traits}」，对白具体，不说空话。`
}

function oocBan(character: Character): string {
  const bans = [`不可突然变成与「${character.traits}」相反的人`]
  if (/克制|冷静|寡言/.test(character.traits)) bans.push('不可无故大哭大闹或当众失控咆哮')
  if (/嘴硬|要强|隐忍/.test(character.traits)) bans.push('不可轻易跪求、认输或把底牌一次交光')
  if (/女主|主角|废后|继承人/.test(character.role)) bans.push('不可无故降智，把翻盘机会让给别人')
  if (character.secret) bans.push(`不可在未到回收点时主动说破秘密：${character.secret}`)
  return bans.join('；')
}

function foreshadowStatus(item: Foreshadow): string {
  if (item.status === 'paid') return '已回收'
  if (item.status === 'planted') return '已埋设'
  return '待埋设'
}

function chapterBeats(node: SceneNode): string[] {
  const lines = splitLines(node.text ?? '').filter((item) => !/^第\d+章/.test(item))
  if (lines.length === 0) return [(node.text ?? '').trim() || '（本章尚无正文）']
  return lines.map((item, index) => `${index + 1}. ${item}`)
}

function chapterDialogues(node: SceneNode): string[] {
  const quoted = (node.text ?? '').match(/「[^」]+」/g) ?? []
  const spoken = dialogueLines(node.text ?? '')
  const merged = [...quoted, ...spoken.filter((line) => !quoted.some((quote) => line.includes(quote)))]
  return merged
}

function chapterForeshadows(project: Project, node: SceneNode): string[] {
  const injectedIds = node.injectedIds ?? []
  return project.foreshadows
    .filter((item) => injectedIds.includes(item.id) || (node.text ?? '').includes(item.title))
    .map((item) => `${item.title}（${foreshadowStatus(item)}）：${item.detail}`)
}

function endingHook(node: SceneNode): string {
  const lines = splitLines(node.text ?? '')
  return lines[lines.length - 1] ?? '结尾停在一个具体未完成的动作上。'
}

function chapterPrompt(project: Project, node: SceneNode, chapter: number, bible: NovelPack['storyBible']): string {
  const lead = project.characters[0]
  const foreshadows = chapterForeshadows(project, node)
  const beats = chapterBeats(node)
  const dialogues = chapterDialogues(node)
  return [
    `你是畅销中文网文作者。请把《${project.title}》第${chapter}章扩写成 2000–3000 字正文。`,
    '',
    '【故事圣经】',
    `题材：${bible.genre}`,
    `视角：${bible.pov}`,
    `文风：${bible.tone}`,
    `时代与地点：${bible.setting}`,
    `故事背景：${bible.background}`,
    `核心冲突：${bible.conflict}`,
    `文风要求：${bible.styleRules.join('；')}`,
    `核心卖点：${bible.sellingPoints.join('；')}`,
    '',
    '【人物，禁止 OOC】',
    ...bible.characters.map(
      (item) => `- ${item.name}（${item.role}）：说话方式=${item.speakingStyle}；OOC 禁忌=${item.oocBan}`,
    ),
    '',
    '【本章任务】',
    `章节：${node.title || `第${chapter}章`}`,
    `本章目标：把「${node.branchTitle || '开篇'}」写成一场能让读者立刻点下一章的戏，主角是${lead?.name ?? '主角'}。`,
    '情节节点（按原文顺序，完整保留，不得删节）：',
    ...beats,
    '对白 / 转折锚点（全部保留）：',
    ...(dialogues.length > 0 ? dialogues.map((item) => `- ${item}`) : ['- 本章原稿没有单独对白行，扩写时保留原文里的动作与叙述。']),
    `情绪弧：从压住情绪，推进到必须做选择，结尾停在未完成的动作上。本幕张力 ${node.scores?.tension ?? 0}，钩子 ${node.scores?.hook ?? 0}。`,
    `结尾钩子：${endingHook(node)}`,
    foreshadows.length > 0
      ? `本章伏笔与道具（必须写进动作或对话，不得省略）：${foreshadows.join('；')}`
      : '本章如出现道具或秘密，必须落在具体动作里，不要单独解释伏笔。',
    '',
    '【本章原稿全文，按原顺序，扩写时不得丢掉任何情节】',
    (node.text ?? '').trim(),
    '',
    '【写作规则】',
    '1. 用白话、具体、好读的现代中文，禁止抽象总结和写作课腔。',
    '2. 多写看得见的动作、气味、声音和对白，少写“她意识到命运转折”。',
    '3. 角色不可 OOC，不可提前泄露未到回收点的秘密。',
    '4. 不要写成剧本格式，不要列提纲，直接出小说正文。',
    '5. 必须覆盖上面列出的全部情节节点、对白、伏笔和原稿全文，不得删节或改序。',
    '6. 章末必须停在上面给出的结尾钩子，不要提前圆回来。',
  ].join('\n')
}

export function buildNovelPack(project: Project): NovelPack {
  const genre = detectGenre(project)
  const nodes = pathNodesOf(project)
  const lead = project.characters[0]
  const background = storyBackgroundOf(project)
  const bible: NovelPack['storyBible'] = {
    genre: genreLabel(genre),
    pov: `第三人称有限视角，镜头贴近${lead?.name ?? '主角'}，不随意跳进反派内心。`,
    tone: project.storyline.tone,
    setting: background.setting,
    background: background.background,
    conflict: background.conflict,
    styleRules: [
      '白话、顺、好读，一眼能看懂谁在做什么',
      '感官细节服务情节，不堆砌空镜',
      '对白自然，符合人物说话方式',
      '每章都有清楚的利害关系和章末钩子',
    ],
    sellingPoints: [
      project.storyline.premise,
      `场景记忆点：${project.storyline.setting}`,
      lead ? `主角钩子：${lead.name}，${lead.secret}` : '主角带着未说出口的秘密入场',
    ],
    characters: project.characters.map((character) => ({
      name: character.name,
      role: character.role,
      traits: character.traits,
      speakingStyle: speakingStyle(character),
      secret: character.secret,
      relationships: character.relationships,
      oocBan: oocBan(character),
    })),
  }

  const chapters = nodes.map((node, index) => {
    const chapter = index + 1
    const prompt = chapterPrompt(project, node, chapter, bible)
    return {
      chapter,
      title: node.title || `第${chapter}章`,
      targetWords: '2000–3000 字',
      goal: `完成本章「${node.branchTitle || '开篇'}」，让${lead?.name ?? '主角'}的处境比章首更紧。`,
      beats: chapterBeats(node),
      dialogueAnchors: chapterDialogues(node),
      foreshadows: chapterForeshadows(project, node),
      sourceText: node.text ?? '',
      emotionalArc: `压住 → 被试探 → 必须选择。冲突 ${node.scores?.conflict ?? 0} / 张力 ${node.scores?.tension ?? 0} / 钩子 ${node.scores?.hook ?? 0}`,
      endingHook: endingHook(node),
      prompt,
    }
  })

  const masterPrompt = [
    `你是畅销中文网文作者。下面是《${project.title}》的全书扩写母本，请按章扩写，每章 2000–3000 字。`,
    '',
    '【故事背景 / 前情提要】',
    openingIntroText(project),
    '',
    '【故事圣经】',
    `题材：${bible.genre}`,
    `视角：${bible.pov}`,
    `文风：${bible.tone}`,
    `时代与地点：${bible.setting}`,
    `故事背景：${bible.background}`,
    `核心冲突：${bible.conflict}`,
    `文风要求：${bible.styleRules.join('；')}`,
    `核心卖点：${bible.sellingPoints.join('；')}`,
    '',
    '【人物档案】',
    ...bible.characters.map(
      (item) =>
        `- ${item.name}（${item.role}）性格：${item.traits}；说话：${item.speakingStyle}；秘密：${item.secret}；关系：${item.relationships}；OOC 禁忌：${item.oocBan}`,
    ),
    '',
    '【伏笔与道具状态】',
    ...project.foreshadows.map((item) => `- ${item.title}｜${foreshadowStatus(item)}｜${item.detail}`),
    '',
    '【分章完整任务，按主路径原顺序，不得删节】',
    ...chapters.flatMap((item) => [
      '',
      `## 第${item.chapter}章 ${item.title}`,
      `本章目标：${item.goal}`,
      `情绪弧：${item.emotionalArc}`,
      `结尾钩子：${item.endingHook}`,
      '情节节点：',
      ...item.beats,
      '对白 / 转折锚点：',
      ...(item.dialogueAnchors.length > 0 ? item.dialogueAnchors.map((line) => `- ${line}`) : ['- 本章无单独对白行']),
      item.foreshadows.length > 0 ? `本章伏笔：${item.foreshadows.join('；')}` : '本章伏笔：按原稿出现的道具与秘密保留',
      '本章原稿全文：',
      item.sourceText.trim(),
      '',
      '本章扩写指令：',
      item.prompt,
    ]),
    '',
    '请先确认你已读完圣经与人物禁忌，再从第1章开始扩写。每写完一章先停住，等我回复“继续”再写下一章。扩写时必须覆盖各章原稿全文、全部情节节点、对白和伏笔。',
  ].join('\n')

  return {
    kind: 'ai-novel-expansion-pack',
    title: project.title,
    storyBible: bible,
    foreshadows: project.foreshadows.map((item) => ({
      title: item.title,
      detail: item.detail,
      status: foreshadowStatus(item),
    })),
    chapters,
    masterPrompt,
  }
}

export function novelPackMarkdown(pack: NovelPack): string {
  const lines = [
    `# ${pack.title} · AI 小说扩写指令包`,
    '',
    '用法：把「全书扩写母本」或单章 Prompt 直接发给 DeepSeek / ChatGPT / Claude / Kimi。',
    '',
    '## 故事背景 / 前情提要',
    '',
    `- 时代与地点：${pack.storyBible.setting}`,
    `- 故事背景：${pack.storyBible.background}`,
    `- 核心冲突：${pack.storyBible.conflict}`,
    '',
    '## 故事圣经',
    `- 题材：${pack.storyBible.genre}`,
    `- 视角：${pack.storyBible.pov}`,
    `- 文风：${pack.storyBible.tone}`,
    `- 文风要求：${pack.storyBible.styleRules.join('；')}`,
    `- 核心卖点：${pack.storyBible.sellingPoints.join('；')}`,
    '',
    '### 人物档案',
    '',
  ]
  for (const item of pack.storyBible.characters) {
    lines.push(
      `#### ${item.name}（${item.role}）`,
      `- 性格：${item.traits}`,
      `- 说话方式：${item.speakingStyle}`,
      `- 秘密：${item.secret}`,
      `- 关系：${item.relationships}`,
      `- OOC 禁忌：${item.oocBan}`,
      '',
    )
  }
  lines.push('## 伏笔与道具状态表', '')
  for (const item of pack.foreshadows) {
    lines.push(`- [${item.status}] ${item.title}：${item.detail}`)
  }
  lines.push('', '## 全书扩写母本', '', pack.masterPrompt, '')
  if (pack.chapters.length === 0) {
    lines.push('（当前主路径还没有成稿。先生成开篇，再导出逐章扩写卡。）')
    return lines.join('\n')
  }
  lines.push('## 逐章扩写 Prompt 卡', '')
  for (const chapter of pack.chapters) {
    lines.push(
      `### ${chapter.title}`,
      `- 目标字数：${chapter.targetWords}`,
      `- 本章目标：${chapter.goal}`,
      `- 情绪弧：${chapter.emotionalArc}`,
      `- 结尾钩子：${chapter.endingHook}`,
      '',
      '#### 本章原稿全文',
      '',
      chapter.sourceText.trim(),
      '',
      '#### 本章完整情节节点',
      ...chapter.beats,
      '',
      '#### 本章全部对白',
      ...(chapter.dialogueAnchors.length > 0 ? chapter.dialogueAnchors.map((line) => `- ${line}`) : ['- 本章无单独对白行']),
      '',
      chapter.prompt,
      '',
    )
  }
  return lines.join('\n')
}
