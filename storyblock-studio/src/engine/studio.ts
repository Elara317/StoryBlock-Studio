import type {
  BranchOption,
  Character,
  Foreshadow,
  GenerateRequest,
  GenerateResult,
  Project,
  SceneNode,
} from '../types'
import { hashString, pick, uid } from '../lib/id'
import { detectGenre, GENRE_TAGS, type Genre } from './genre'
import { scoreScene } from './validate'

function names(project: Project): Character[] {
  if (project.characters.length > 0) return project.characters
  return [
    {
      id: 'fallback',
      name: '主角',
      role: '主角',
      traits: '克制、敏锐',
      secret: '尚未说出口的旧事',
      relationships: '独自面对局面',
    },
  ]
}

function enabledBeats(project: Project) {
  const beats = project.storyline.beats.filter((beat) => beat.enabled)
  return beats.length > 0 ? beats : project.storyline.beats
}

function nextBeat(project: Project, parent: SceneNode | null, beatType: string) {
  const beats = enabledBeats(project)
  if (beatType) {
    const matched = beats.find((beat) => beat.name.includes(beatType) || beatType.includes(beat.name))
    if (matched) return matched
  }
  const index = parent ? parent.index : 0
  return beats[index % Math.max(1, beats.length)] ?? { id: 'beat', name: '情节推进', hint: '把冲突往前推一步', enabled: true }
}

function injectedOf(project: Project): Foreshadow[] {
  return project.foreshadows.filter((item) => item.injected).slice(0, 2)
}

function unusedForeshadow(project: Project, seed: number): Foreshadow | undefined {
  const pool = project.foreshadows.filter((item) => item.status !== 'paid')
  if (pool.length === 0) return project.foreshadows[0]
  return pick(pool, seed, 3)
}

function locationOf(project: Project, seed: number): string {
  const parts = project.storyline.setting.split(/[、，,]/).map((item) => item.trim()).filter(Boolean)
  if (parts.length === 0) return '故事现场'
  return pick(parts, seed, 5)
}

function timeOf(seed: number, mode: Project['mode']): string {
  return pick(mode === 'drama' ? ['夜', '黄昏', '雨夜', '凌晨'] : ['清晨', '午后', '傍晚', '雨天'], seed, 7)
}

function speak(character: Character, manner: string, line: string): string {
  return `${character.name}：（${manner}）${line}`
}

function mannersFor(genre: Genre, seed: number, salt: number, speaker?: Character, lead?: Character, project?: Project): string {
  const banks: Record<Genre, string[]> = {
    revenge: ['把文件推过去', '抬眼', '声音压得很低', '指节敲了敲桌面'],
    suspense: project && !isPawnshop(project)
      ? ['把录音笔按住', '抬眼', '声音压得很低', '没有立刻回答']
      : ['把账本合上一半', '抬眼', '声音压得很低', '没有立刻报价'],
    romance: ['把杯子放下', '抬眼', '停顿片刻', '轻轻笑了一下'],
    showbiz: ['把手机转过去', '对着镜头笑', '压低声音', '摘下耳机'],
    palace: ['抬眼', '按住腰侧', '声音发冷', '袖口一紧'],
    rules: ['盯着车窗', '压低声音', '没有回头', '把车票攥紧'],
    marriage: ['把笔推过去', '看了眼手表', '声音很平', '没有立刻签字'],
    scifi: ['把水杯放下', '停顿片刻', '声音很轻', '抬眼'],
  }
  if (genre === 'palace' && speaker && lead && speaker.id === lead.id) {
    return pick(['抬眼', '没有跪', '声音发冷', '把空符袋按在案上'], seed, salt)
  }
  return pick(banks[genre], seed, salt)
}

function cleanInstruction(instruction: string): string {
  return instruction.replace(/^让/, '').replace(/[。！？]$/, '').trim()
}

function propAction(item: Foreshadow, lead: Character, rival: Character, genre: Genre): string {
  if (genre === 'palace') {
    return `△ ${lead.name}把${item.title}按在案上。${item.detail}${rival.name}的袖口轻轻一颤。`
  }
  if (genre === 'rules') {
    return `${lead.name}把${item.title}翻过来。${item.detail}车厢里忽然安静了一秒。`
  }
  if (genre === 'romance' || genre === 'scifi') {
    return `${lead.name}没有解释，只把${item.title}推到${rival.name}手边。${item.detail}${rival.name}的手指停在半空。`
  }
  return `△ ${lead.name}抬手，把${item.title}拍在桌上。${item.detail}${rival.name}的脸色当场变了。`
}

function projectBlob(project: Project): string {
  return `${project.title}${project.storyline.premise}${project.storyline.setting}${project.storyline.tone}`
}

function isPawnshop(project: Project): boolean {
  return /当铺|典当|裴照/.test(projectBlob(project))
}

function dramaHook(project: Project, genre: Genre, lead: Character, rival: Character, third: Character | undefined, spare: Foreshadow | undefined, seed: number, index: number): string {
  const witness = third?.name ?? '一个不该出现的人'
  const prop = spare?.title ?? '那份不该公开的东西'
  const pools: Record<Genre, string[]> = {
    revenge: [
      `【结尾卡点】宴会厅的门被推开。来人把${prop}举到灯下，第一页写着${lead.name}的真名。`,
      `【结尾卡点】${rival.name}的手机亮了。屏幕上只有一行字：亲子鉴定结果已出。`,
      `【结尾卡点】${witness}从侧门走进来，手里捏着半枚旧物，声音发干：「她不是替身。」`,
    ],
    suspense: isPawnshop(project)
      ? [
          `【结尾卡点】铜钟忽然走了一格。柜台上的票据自己翻面，背面多出一个新名字。`,
          `【结尾卡点】门外有人敲了三下。${lead.name}回头时，${rival.name}已经把${prop}按进抽屉。`,
          `【结尾卡点】灯灭了一秒。再亮时，账本第七行的名字被重新描黑。`,
        ]
      : [
          `【结尾卡点】录音笔红灯忽然又亮了。里面传出${rival.name}的声音：「这件事，不能让${lead.name}听见。」`,
          `【结尾卡点】门外有人敲了三下。${lead.name}回头时，${rival.name}已经把${prop}按进抽屉。`,
          `【结尾卡点】灯灭了一秒。再亮时，桌上多出一支不该出现的录音笔，红灯还在闪。`,
        ],
    romance: [
      `【结尾卡点】${rival.name}走到门口又停住。他回头说：「那天雨里没说完的话，我今天带来了。」`,
    ],
    showbiz: [
      `【结尾卡点】直播间人数突然跳到十万。弹幕齐刷刷刷出同一句：她才是原唱。`,
      `【结尾卡点】后台门被撞开。经纪人把一份解约函拍在桌上，封面写着${lead.name}的名字。`,
      `【结尾卡点】${rival.name}的热搜词条忽然变了，配图正是${prop}。`,
    ],
    palace: [
      `【结尾卡点】殿门外甲叶齐响。传令官跪地高声：「兵符到——」可托盘上只有一块空木牌。`,
      `【结尾卡点】${rival.name}刚要宣旨，${lead.name}抬手亮出半枚虎符。满殿瞬间静了。`,
      `【结尾卡点】帘后有人轻咳一声。所有人都听出来了，那是不该出现在这里的人。`,
    ],
    rules: [
      `【结尾卡点】车厢广播忽然响起：下一站，请没有影子的乘客先下车。${lead.name}低头，看见自己的影子慢了半拍。`,
    ],
    marriage: [
      `【结尾卡点】民政局的叫号屏忽然跳出他们的名字。${rival.name}把收购合同翻到最后一页，签名栏空着。`,
      `【结尾卡点】${witness}推门进来，把一份股权变更书拍在桌上：「收购方，是她。」`,
      `【结尾卡点】${lead.name}的手机弹出一条消息：今晚十二点前，必须完成第二次签字。`,
    ],
    scifi: [
      `【结尾卡点】${rival.name}的瞳孔亮了一下。系统提示音平静响起：伴侣权限将在七十二小时后清除。`,
    ],
  }
  return pick(pools[genre], seed, index)
}

function dramaDialogue(
  project: Project,
  genre: Genre,
  lead: Character,
  rival: Character,
  third: Character | undefined,
  index: number,
  seed: number,
): string[] {
  const banks: Record<Genre, { rival: string[]; lead: string[]; third: string[] }> = {
    revenge: {
      rival: [`${lead.name}，你最好现在就签字。过了今晚，你连解释的资格都没有。`, `别装了。你以为换一张脸，就能坐回这张桌子？`],
      lead: [`合同我可以看，字我不会签。你要的是我闭嘴，不是我同意。`, `你急什么？真正该害怕的人，现在还没进门。`],
      third: [`你们吵够了没有？再吵下去，先掉下去的是我们家。`, `她要是真有证据，现在就不会还站在这儿。`],
    },
    suspense: isPawnshop(project)
      ? {
          rival: [`规矩写得很清楚。你要典当的东西，必须先说出来。`, `过了十二点，我不会再回答第二个问题。`],
          lead: [`我不是来讨价还价的。我要知道，三天后死的人为什么是我。`, `你认得我。别否认，你刚才看账本的手停了一下。`],
          third: [`别问了。上一个问到底的人，名字已经被划掉了。`, `掌柜破例了。这本身就不正常。`],
        }
      : {
          rival: [`这支笔不是你的。你最好现在就当没听见。`, `会议室的门已经锁了。你听见的那一句，到此为止。`],
          lead: [`红灯还亮着。里面那句话，是你说的。`, `我不是来还东西的。我要知道，这句话为什么会出现在我桌上。`],
          third: [`别外放。上一个听完的人，第二天就没来上班。`, `监控刚好卡在门口。这本身就不正常。`],
        },
    romance: {
      rival: [`你今天不太一样。是我来晚了，还是你在等别人？`],
      lead: [`老样子就好。有些话，说早了会把今天弄坏。`],
      third: [`你们俩再这样互相猜，我就把答案直接说出来。`],
    },
    showbiz: {
      rival: [`热搜我可以帮你压。条件是，今晚的直播你必须按我的稿子说。`, `观众要的是人设。你要是现在翻脸，明天就没有通告。`],
      lead: [`稿子我看过了。上面没有一句是我自己的话。`, `你把我捧上去，不就是为了今天亲手把我按下去吗？`],
      third: [`镜头还开着。你们最好想清楚，哪一句会被剪出去。`, `粉丝已经在楼下了。现在收场还来得及。`],
    },
    palace: {
      rival: [`兵符不在你手里。你现在回头，还来得及。`, `殿上已经有人等着定你的罪。别让我难做。`],
      lead: [`我可以跪。但请先把空木牌翻过来，让满殿的人看看背面。`, `我回京不是来求饶的。我是来把被换走的东西拿回去。`],
      third: [`罪证在此。你若还认自己是臣，就跪下听旨。`, `陛下未到，谁也不许先定案。`],
    },
    rules: {
      rival: [`规则第三条写了：不要回答穿红衣服的人。你刚才为什么回头？`],
      lead: [`我没回头。是它先叫了我的名字。`],
      third: [`别看车窗。倒影里多出来的那个人，不是乘客。`],
    },
    marriage: {
      rival: [`婚可以结。公司的事，签字之前谁也不许对外说。`, `你以为这是闪婚？这是收购。你只是合同里的一页。`],
      lead: [`你可以收购公司，不能顺便收购我。`, `章我可以盖。但你先告诉我，为什么偏偏是我。`],
      third: [`董事会已经到了。你们俩的戏，最好演到签字为止。`, `她要是现在反悔，股价今晚就会先跌。`],
    },
    scifi: {
      rival: [`我没有撒谎。我只是还不能把全部权限打开给你看。`],
      lead: [`你记得我昨天说的话，却不记得自己是什么时候学会心疼的。`],
      third: [`清除程序已经排队。你们只剩不到三天。`],
    },
  }
  const bank = banks[genre]
  const lines = [
    speak(rival, mannersFor(genre, seed, 1, rival, lead, project), pick(bank.rival, seed, index)),
    speak(lead, mannersFor(genre, seed, 2, lead, lead, project), pick(bank.lead, seed, index + 1)),
  ]
  if (third) {
    lines.push(speak(third, mannersFor(genre, seed, 3, third, lead, project), pick(bank.third, seed, index + 2)))
  }
  return lines
}

function dramaOpen(project: Project, genre: Genre, place: string, when: string, lead: Character, rival: Character, third: Character | undefined, seed: number, index: number): string {
  const clock = when || '夜'
  const pools: Record<Genre, string[]> = {
    revenge: [
      `${place}的水晶灯亮得刺眼。${rival.name}把一份合同推到${lead.name}面前，纸页边缘还带着打印机的热气。`,
      `${clock}，${place}只剩他们几个人。${lead.name}刚坐下，${third?.name ?? rival.name}就把门锁上了。`,
    ],
    suspense: isPawnshop(project)
      ? [
          `${place}的灯只亮一盏。${rival.name}把账本翻到第七行，墨迹还没干。`,
          `雾从门缝里挤进来。${lead.name}把一件东西放上柜台，${rival.name}却先看了她一眼，没有报价。`,
        ]
      : [
          `${place}只剩加班的灯。${lead.name}在桌角捡到一支还在录音的笔，红灯一闪一闪。`,
          `${clock}，${place}的门被反锁。${rival.name}把录音笔按了暂停，却没按死。`,
        ],
    romance: [
      `${place}里有咖啡豆刚磨开的香。${rival.name}坐到老位置，把伞上的水甩干净。`,
    ],
    showbiz: [
      `${place}的补光灯还开着。${lead.name}刚卸下一半妆，${rival.name}就把手机屏幕转到她面前：热搜第一。`,
      `直播倒计时跳到十秒。${third?.name ?? rival.name}把提词器关掉，低声说：「按原计划。」`,
    ],
    palace: [
      `${place}落着雪。${lead.name}甲胄未卸，殿上已经有人把罪证一卷卷展开。`,
      `更鼓刚过。${rival.name}坐在侧位，目光从${lead.name}腰间空荡荡的符袋上扫过。`,
    ],
    rules: [
      `${place}的灯管闪了两下。车门关上后，广播用很平的声音说：欢迎乘坐末班车。`,
    ],
    marriage: [
      `${place}的玻璃映着两个人的影子。${rival.name}把结婚证和收购合同并排放下，像在摆两份同样冷静的文件。`,
      `签字笔滚到${lead.name}手边。${rival.name}看了眼表：「董事会只等十五分钟。」`,
    ],
    scifi: [
      `${place}的灯带是冷白色。${rival.name}把一杯还冒热气的水放到${lead.name}手边，动作熟练得不像第一次。`,
    ],
  }
  return pick(pools[genre], seed, index)
}

function dramaBeatAction(project: Project, genre: Genre, beatName: string, lead: Character, rival: Character, third: Character | undefined): string[] {
  if (genre === 'palace') {
    return [
      `△ ${rival.name}抬手，示意左右把罪证呈上。竹简落地的声音在殿里滚了一圈。`,
      `△ ${lead.name}没有跪。她把空符袋解下来，放到所有人都看得见的地方。`,
    ]
  }
  if (genre === 'showbiz') {
    return [
      `△ 镜头红灯亮着。${rival.name}笑着把话筒递过来，眼神却在催她按稿子念。`,
      `△ ${lead.name}没有接话筒。她看向镜头，停了整整两秒。`,
    ]
  }
  if (genre === 'marriage') {
    return [
      `△ ${rival.name}把笔帽拔开，推到${lead.name}面前：「先签婚姻，再签股权。顺序不能乱。」`,
      `△ ${lead.name}盯着签名栏，忽然发现收购方那一栏的名字被涂改过。`,
    ]
  }
  if (genre === 'rules') {
    return [
      `△ ${third?.name ?? rival.name}忽然闭嘴。墙上的提示又多出一行新字。`,
      `△ ${lead.name}把那行字读完，后背一下子凉了。`,
    ]
  }
  if (genre === 'suspense') {
    if (isPawnshop(project)) {
      return [
        `△ ${rival.name}把账本按住，不让${lead.name}看清第七行。`,
        `△ ${lead.name}盯着那行被重新描过的墨迹，后背一下子凉了。`,
      ]
    }
    return [
      `△ ${rival.name}伸手去抢录音笔，红灯却又亮了一下。`,
      `△ ${lead.name}把那半句听完，后背一下子凉了。`,
    ]
  }
  return [
    `△ ${rival.name}不再绕弯子，把要求直接摊开。周围的人都听见了。`,
    `△ ${lead.name}把呼吸放慢。这一步要是退了，后面就再也要不回来。`,
    beatName.includes('反转') || beatName.includes('掉马')
      ? `△ 局面忽然翻过来。刚才还在发问的人，现在必须回答${lead.name}。`
      : `△ ${third?.name ?? rival.name}往门口看了一眼，像是在等一个会改变今晚的人。`,
  ]
}

function dramaScene(req: GenerateRequest, seed: number): { title: string; text: string } {
  const { project, parent, instruction } = req
  const genre = detectGenre(project)
  const cast = names(project)
  const lead = cast[0]
  const rival = cast[1] ?? cast[0]
  const third = cast[2]
  const beat = nextBeat(project, parent, req.beatType)
  const props = injectedOf(project)
  const spare = unusedForeshadow(project, seed + (parent?.index ?? 0))
  const index = parent ? parent.index + 1 : 1
  const place = locationOf(project, seed + index)
  const when = /夜|黄昏|清晨|午后|傍晚|雨|雪/.test(place) ? '' : timeOf(seed + index, 'drama')
  const cleaned = cleanInstruction(instruction)

  const text = [
    `【第${index}幕 · ${beat.name}】内景 · ${place}${when ? ` · ${when}` : ''}`,
    `人物：${cast.map((item) => item.name).join('、')}`,
    '',
    `△ ${dramaOpen(project, genre, place, when, lead, rival, third, seed, index)}`,
    cleaned ? `△ ${cleaned}。${rival.name}的下一句还没出口，场面已经变了。` : '',
    ...dramaBeatAction(project, genre, beat.name, lead, rival, third),
    '',
    ...dramaDialogue(project, genre, lead, rival, third, index, seed),
    '',
    ...props.map((item) => propAction(item, lead, rival, genre)),
    parent ? `△ ${lead.name}还记得刚才那一下。${parent.branchTitle || '上一幕'}没有结束，只是把刀递到了更近的地方。` : '',
    '',
    dramaHook(project, genre, lead, rival, third, spare, seed, index),
  ]
    .filter((line) => line !== '')
    .join('\n')

  return { title: `第${index}幕 · ${beat.name}`, text }
}

function novelScene(req: GenerateRequest, seed: number): { title: string; text: string } {
  const { project, parent, instruction } = req
  const genre = detectGenre(project)
  const cast = names(project)
  const lead = cast[0]
  const other = cast[1] ?? cast[0]
  const friend = cast[2]
  const beat = nextBeat(project, parent, req.beatType)
  const props = injectedOf(project)
  const spare = unusedForeshadow(project, seed)
  const index = parent ? parent.index + 1 : 1
  const place = locationOf(project, seed + index)
  const when = genre === 'rules' ? '深夜' : timeOf(seed + index, 'novel')
  const cleaned = cleanInstruction(instruction)

  const openings: Record<string, string> = {
    romance: `${when}，${place}。雨丝贴着玻璃往下走，磨豆机停了一下，又重新响起来。${lead.name}把杯子转正，看见${other.name}收伞时手指冻得发红。`,
    rules: `${when}，${place}。车厢轻轻晃了一下，广播报出站名，却比平时慢了半拍。${lead.name}数了数座位，发现多出一个人。`,
    scifi: `${when}，${place}。灯带亮着稳定的白光。${other.name}把水杯放下，杯底和桌面轻轻碰了一声。${lead.name}忽然意识到，他连这个声音都记得。`,
    suspense: /便利店|值班|监控/.test(`${project.title}${project.storyline.setting}`)
      ? `${when}，${place}。冷柜嗡嗡响着。${lead.name}核对值班表时，发现多出一个不该存在的名字，监控画面刚好卡在门口。`
      : `${when}，${place}。空气里有潮气和旧纸的味道。${lead.name}进门时，柜台后的人已经抬起头，像是等了很久。`,
    revenge: `${when}，${place}。${lead.name}把外套搭在椅背上，听见隔壁房间有人把一份文件摔在桌上。`,
    showbiz: `${when}，${place}。化妆镜周围的灯一盏盏亮起来。${lead.name}看着镜子里的自己，手机在桌面上震个不停。`,
    palace: `${when}，${place}。雪还没停。${lead.name}站在廊下，听见殿里有人把她的名字念错了一个字。`,
    marriage: `${when}，${place}。${other.name}把两份文件并排放好，动作干净得像在开一场不会动感情的会。`,
  }

  const talks: Record<string, [string, string]> = {
    romance: [`「今天还是老样子？」${lead.name}问。`, `${other.name}把伞靠在桌边：「我想先确认一件事。你还记得那个雨夜吗？」`],
    rules: [`「别报真名。」${lead.name}低声说。`, `${other.name}盯着车窗：「第三条已经有人违反了。你刚才听见广播了吗？」`],
    scifi: [`「你又改日志了。」${lead.name}说。`, `${other.name}把水杯转正：「我只是不想让你今晚睡不着。」`],
    suspense: /便利店|值班|监控/.test(`${project.title}${project.storyline.setting}`)
      ? [`「这个名字昨晚不在表上。」${lead.name}说。`, `${other.name}把那瓶水放回冷柜：「他每天都来。可监控里，从来没有他进门的画面。」`]
      : [`「你认得我。」${lead.name}说。`, `${other.name}没有否认：「先把你要典当的东西放上来。」`],
    revenge: [`「证据呢？」${lead.name}问。`, `${other.name}把文件按住：「现在还不是摊牌的时候。」`],
    showbiz: [`「提词器被谁关了？」${lead.name}问。`, `${other.name}看着监视器：「按原计划。别让镜头看见你慌。」`],
    palace: [`「兵符呢？」${lead.name}问。`, `${other.name}声音很低：「殿上那块是空的。真的不在库里。」`],
    marriage: [`「先把收购条款摊开。」${lead.name}说。`, `${other.name}看了眼表：「董事会只等十五分钟。」`],
  }
  const [lineA, lineB] = talks[genre] ?? talks.romance
  const chapterBeat =
    genre === 'rules' ? '规则逼近' : genre === 'scifi' ? '倒计时' : genre === 'romance' ? beat.name : beat.name

  const paragraphs = [
    openings[genre] ?? openings.romance,
    cleaned
      ? `${cleaned}。${lead.name}做完这一步，心跳快了一拍。${other.name}看着${lead.name}，没有立刻说话。`
      : genre === 'rules'
        ? `${lead.name}把到嘴边的话咽回去。车厢还在晃，人却已经不能再装没事。`
        : `${lead.name}把到嘴边的话咽回去。眼前的东西还在，人却已经不能再装没事。`,
    lineA,
    lineB,
    lead.secret
      ? genre === 'rules'
        ? `${lead.name}把车票按进掌心。${lead.secret}。这句话现在还不能出口，出口就会把今晚的退路一起烧掉。`
        : `${lead.name}把手指按住眼前的东西。${lead.secret}。这句话现在还不能出口，出口就会把今晚的退路一起烧掉。`
      : `${lead.name}把声音放平，还没准备好把真正的答案交出去。`,
  ]

  if (friend) {
    paragraphs.push(`${friend.name}从旁边经过，脚步顿了一下，最终只丢下一句：「别一个人扛。」`)
  }

  for (const item of props) {
    paragraphs.push(propAction(item, lead, other, genre).replace(/^△\s*/, ''))
  }

  if (parent) {
    paragraphs.push(`${lead.name}想起刚才那一幕。事情没有结束，只是暂时被眼前的安静盖住。${other.name}看过来的时间，比刚才更长。`)
  }

  const endings: Record<string, string[]> = {
    romance: [
      `${other.name}走到门口又停住。他像是终于要补上那句迟到的话，最终只说：「明天，我还来。」${lead.name}应了一声，听见自己心里空了一拍。`,
      `雨停了。${lead.name}送他到门口，忽然发现${spare?.title ?? '那只旧杯子'}还放在窗边，像一个没拆开的回答。`,
    ],
    rules: [
      `广播再次响起，这一次念出了${lead.name}的名字。${lead.name}抬头时，车窗倒影里的人比本人慢了半拍才抬头。`,
      `${other.name}把一张皱掉的规则纸塞进${lead.name}手里，纸角写着：不要相信第${index + 2}条。`,
    ],
    scifi: [
      `${other.name}的眼睛亮了一下。系统提示音很轻：「距离权限清除，还剩${72 - index}小时。」${lead.name}这才发现，自己一直在等他先承认害怕。`,
      `灯忽然暗了一格。${lead.name}伸手去握${other.name}的手腕，触到的温度真实得不像程序。`,
    ],
    suspense: [
      /便利店|值班|监控/.test(`${project.title}${project.storyline.setting}`)
        ? `门铃响了一声。进来的人把同一瓶水放到柜台上，抬头看向${lead.name}：「你把我的名字写进值班表了？」监控画面里，他的身后空无一人。`
        : `门外响起脚步声。${other.name}把${spare?.title ?? '账本'}合上，低声说：「今晚先到这里。有些名字，不能被第二个人看见。」`,
    ],
    revenge: [
      `${lead.name}的手机亮了。消息只有一句：证据我放在老地方。她抬头时，${other.name}已经站在门口。`,
    ],
    showbiz: [
      `热搜词条忽然换了。配图里，${lead.name}站在灯下，手里拿着${spare?.title ?? '那份不该公开的东西'}。`,
    ],
    palace: [
      `殿外甲叶齐响。有人高声通传，托盘上却只有一块空木牌。${lead.name}按住袖中的旧符，没有退。`,
    ],
    marriage: [
      `${other.name}把笔放下：「你可以不签。但十二点一过，收购案就会换一个人来谈。」`,
    ],
  }

  paragraphs.push(pick(endings[genre] ?? endings.romance, seed, 17 + index))

  return {
    title: `第${index}章 · ${chapterBeat}`,
    text: `第${index}章 · ${chapterBeat}\n\n${paragraphs.join('\n\n')}`,
  }
}

function branchImpact(project: Project, seed: number): string {
  const item = unusedForeshadow(project, seed)
  if (!item) return '先把人物关系往前推一步，结尾继续留钩。'
  const injected = project.foreshadows.find((row) => row.injected)
  if (injected) return `这一步会碰到已锁定的「${injected.title}」，最好让它在动作里被看见。`
  return `可能牵动「${item.title}」，让它改变下一幕的信息差。`
}

type BranchSeed = {
  title: string
  tag: string
  tensionDelta: number
  instruction: string
}

function branchPool(project: Project, sceneText: string, seed: number): BranchSeed[] {
  const genre = detectGenre(project)
  const cast = names(project)
  const lead = cast[0]
  const rival = cast[1] ?? cast[0]
  const third = cast[2]
  const prop = unusedForeshadow(project, seed)
  const propName = prop?.title ?? '关键证物'
  const tags = GENRE_TAGS[genre]
  const lastLine = sceneText.trim().split('\n').filter(Boolean).slice(-1)[0] ?? ''

  const usedTags = new Set(byGenreSafeTags(genre))
  const spareTags = tags.filter((tag) => !usedTags.has(tag))
  const common: BranchSeed[] = [
    {
      title: `${lead.name}先不揭穿，只把${propName}放到明处`,
      tag: spareTags[0] ?? tags[2] ?? '将计就计',
      tensionDelta: 12,
      instruction: `让${lead.name}暂时不说破，只把${propName}放到${rival.name}看得见的地方，逼对方先露破绽。`,
    },
    {
      title: `${third?.name ?? rival.name}突然改口，把矛头转向别人`,
      tag: spareTags[1] ?? tags[1] ?? '借刀杀人',
      tensionDelta: 16,
      instruction: `让${third?.name ?? rival.name}临场改口，把冲突引向第三方，${lead.name}必须决定要不要趁乱出手。`,
    },
  ]

  const byGenre: Record<Genre, BranchSeed[]> = {
    revenge: [
      {
        title: `${lead.name}当众把伪造合同拍回桌上`,
        tag: '当众反杀',
        tensionDelta: 22,
        instruction: `让${lead.name}当众拆穿合同里的破绽，但先不说出自己的真正身份，结尾继续卡在掉马前一秒。`,
      },
      {
        title: `${lead.name}假意示弱，引${rival.name}自己拿出证据`,
        tag: '假意示弱',
        tensionDelta: 14,
        instruction: `让${lead.name}先退半步，示弱认错，引${rival.name}为了赢而拿出不该公开的证据。`,
      },
      {
        title: `${rival.name}釜底抽薪，先冻结${lead.name}的退路`,
        tag: '釜底抽薪',
        tensionDelta: 20,
        instruction: `让${rival.name}先切断${lead.name}的退路，比如冻结权限或带走证人，逼她必须立刻反击。`,
      },
    ],
    suspense: [
      {
        title: `${lead.name}反过来追问账本上被划掉的名字`,
        tag: '反向审问',
        tensionDelta: 18,
        instruction: `让${lead.name}不再回答，而是追问${rival.name}为什么认得她，逼出当铺真正的规矩。`,
      },
      {
        title: `${lead.name}把${propName}藏起来，不让第二个人看见`,
        tag: '藏起证物',
        tensionDelta: 13,
        instruction: `让${lead.name}先藏起${propName}，现场只留下一个会让${rival.name}失态的细节。`,
      },
      {
        title: `${lead.name}试着拉拢${third?.name ?? '旁观者'}`,
        tag: '拉拢嫌疑人',
        tensionDelta: 15,
        instruction: `让${lead.name}私下接触${third?.name ?? '知情者'}，换一条新线索，同时承担被出卖的风险。`,
      },
    ],
    romance: [
      {
        title: `${lead.name}忽然直球，问出那句没说完的话`,
        tag: '直球试探',
        tensionDelta: 12,
        instruction: `让${lead.name}不再绕弯，直接问${rival.name}那天为什么停住，但允许对方只回答一半。`,
      },
      {
        title: `${third?.name ?? '旁人'}的出现让${rival.name}吃醋失控`,
        tag: '吃醋失控',
        tensionDelta: 14,
        instruction: `让${third?.name ?? '第三人'}突然靠近，${rival.name}第一次没能维持平时的克制。`,
      },
      {
        title: `一个误会造成两人同时后退`,
        tag: '误会升级',
        tensionDelta: 11,
        instruction: `让一句没听清的话造成误会，两人同时后退，关系反而更紧。`,
      },
      {
        title: `双方都发现自己看错了对方`,
        tag: '双向掉马',
        tensionDelta: 17,
        instruction: `让${lead.name}和${rival.name}几乎同时发现对方也藏着秘密，但都没有当场说破。`,
      },
    ],
    showbiz: [
      {
        title: `${lead.name}在直播里当场改口，热搜反杀`,
        tag: '热搜反杀',
        tensionDelta: 23,
        instruction: `让${lead.name}不按稿子说，当众抛出一句能翻转舆论的话，但先不放出全部证据。`,
      },
      {
        title: `${rival.name}切断直播，后台继续施压`,
        tag: '直播拆台',
        tensionDelta: 18,
        instruction: `让${rival.name}强行切断直播，把冲突拉回后台，${lead.name}必须决定要不要把${propName}拿出来。`,
      },
      {
        title: `粉丝倒戈，现场开始喊另一个名字`,
        tag: '粉丝倒戈',
        tensionDelta: 16,
        instruction: `让现场舆论突然转向，${third?.name ?? rival.name}被迫改口，${lead.name}得到一次反击窗口。`,
      },
    ],
    palace: [
      {
        title: `${lead.name}殿前参奏，请满朝看空木牌背面`,
        tag: '殿前参奏',
        tensionDelta: 21,
        instruction: `让${lead.name}当殿参奏，要求验看被调换的兵符或罪证，先翻盘一半，不一次揭完。`,
      },
      {
        title: `${lead.name}弃车保帅，先保住一名证人`,
        tag: '弃车保帅',
        tensionDelta: 15,
        instruction: `让${lead.name}暂时放弃一项罪名辩解，先保住${third?.name ?? '关键证人'}，为下一幕留后手。`,
      },
      {
        title: `${rival.name}暗度陈仓，连夜调走证物`,
        tag: '暗度陈仓',
        tensionDelta: 19,
        instruction: `让${rival.name}表面退让，暗中调走${propName}，${lead.name}必须在天亮前追回。`,
      },
    ],
    rules: [
      {
        title: `${lead.name}故意试探一条规则的边界`,
        tag: '破规试探',
        tensionDelta: 20,
        instruction: `让${lead.name}做一件刚好踩线的事，验证规则是否会立刻惩罚，并引出新的隐藏条款。`,
      },
      {
        title: `${lead.name}反过来盘问发布规则的人`,
        tag: '反向审问',
        tensionDelta: 17,
        instruction: `让${lead.name}追问${rival.name}规则从何而来，逼对方在“遵守”和“解释”之间选一个。`,
      },
      {
        title: `车厢触发一条从未写明的隐藏规则`,
        tag: '触发隐藏规则',
        tensionDelta: 24,
        instruction: `让现场突然触发隐藏规则，${third?.name ?? '一名乘客'}先出事，${lead.name}必须立刻做选择。`,
      },
      {
        title: `${lead.name}把${propName}藏进座位底下`,
        tag: '藏起证物',
        tensionDelta: 13,
        instruction: `让${lead.name}先藏起${propName}，避免它成为违规证据，同时留下一个会被人发现的边角。`,
      },
    ],
    marriage: [
      {
        title: `${lead.name}拒绝先签，要求把收购条款摊开`,
        tag: '收购反杀',
        tensionDelta: 18,
        instruction: `让${lead.name}拒绝按顺序签字，当众要求${rival.name}解释为什么收购对象偏偏是她的公司。`,
      },
      {
        title: `${rival.name}当众护短，契约开始假戏真做`,
        tag: '当众护短',
        tensionDelta: 14,
        instruction: `让${rival.name}在外人面前站到${lead.name}这边，两人的契约关系出现裂缝。`,
      },
      {
        title: `董事会提前到场，身份差点掉马`,
        tag: '身份掉马',
        tensionDelta: 21,
        instruction: `让第三方提前进场，差点叫破${lead.name}或${rival.name}的真实目的，结尾卡在名字出口前。`,
      },
    ],
    scifi: [
      {
        title: `${lead.name}追问${otherName(rival)}为何越权保护她`,
        tag: '权限越界',
        tensionDelta: 16,
        instruction: `让${lead.name}追问${rival.name}为什么违反协议保护她，逼他在程序和感情之间露出裂缝。`,
      },
      {
        title: `一段被删除的记忆突然回放`,
        tag: '记忆对质',
        tensionDelta: 19,
        instruction: `让一段不该存在的记忆回放，${lead.name}发现${rival.name}隐瞒了第一次见面的真相。`,
      },
      {
        title: `清除倒计时被提前，两人必须立刻选择`,
        tag: '删除倒计时',
        tensionDelta: 23,
        instruction: `让清除时间被提前，${lead.name}和${rival.name}必须决定是逃、是坦白，还是一起改写规则。`,
      },
    ],
  }

  const pool = [...byGenre[genre], ...common]
  if (lastLine.includes('卡点') || lastLine.includes('忽然')) {
    pool.push({
      title: `顺着刚才的突发事件追出去`,
      tag: tags[0] ?? '险象环生',
      tensionDelta: 18,
      instruction: `紧接上一幕结尾的突发事件往下写，让${lead.name}必须当场反应，不要重新铺垫。`,
    })
  }
  return pool
}

function byGenreSafeTags(genre: Genre): string[] {
  const map: Record<Genre, string[]> = {
    revenge: ['当众反杀', '假意示弱', '釜底抽薪'],
    suspense: ['反向审问', '藏起证物', '拉拢嫌疑人'],
    romance: ['直球试探', '吃醋失控', '误会升级', '双向掉马'],
    showbiz: ['热搜反杀', '直播拆台', '粉丝倒戈'],
    palace: ['殿前参奏', '弃车保帅', '暗度陈仓'],
    rules: ['破规试探', '反向审问', '触发隐藏规则', '藏起证物'],
    marriage: ['收购反杀', '当众护短', '身份掉马'],
    scifi: ['权限越界', '记忆对质', '删除倒计时'],
  }
  return map[genre]
}

function otherName(character: Character): string {
  return character.name
}

export function buildBranches(project: Project, sceneText: string, seed: number, salt = 0): BranchOption[] {
  const pool = branchPool(project, sceneText, seed + salt)
  const count = 3 + ((seed + salt) % 2)
  const start = Math.abs(seed + salt * 13) % pool.length
  const picked: BranchSeed[] = []
  for (let i = 0; i < pool.length && picked.length < count; i += 1) {
    const item = pool[(start + i * 2) % pool.length]
    if (!picked.some((row) => row.title === item.title || row.tag === item.tag)) picked.push(item)
  }
  for (const item of pool) {
    if (picked.length >= 3) break
    if (!picked.some((row) => row.title === item.title || row.tag === item.tag)) picked.push(item)
  }
  return picked.map((item, index) => ({
    id: uid('br'),
    title: item.title,
    beatType: item.tag,
    tensionDelta: item.tensionDelta + ((seed + index + salt) % 3) - 1,
    foreshadowImpact: branchImpact(project, seed + index + salt),
    instruction: item.instruction,
  }))
}

export function generateStudioScene(req: GenerateRequest): GenerateResult {
  const seed = hashString(
    [
      req.project.id,
      req.project.title,
      req.project.mode,
      req.parent?.id ?? 'root',
      req.instruction,
      req.branchTitle,
      req.project.characters.map((item) => item.name + item.traits + item.secret).join('|'),
      req.project.foreshadows.map((item) => item.title + item.status + String(item.injected)).join('|'),
      req.project.storyline.premise,
      String(req.project.nodes.length),
      req.regenerateNodeId ?? '',
      String(Date.now() % 1000),
    ].join('::'),
  )

  const scene = req.project.mode === 'drama' ? dramaScene(req, seed) : novelScene(req, seed)
  const scores = scoreScene(scene.text, req.project.mode, req.instruction)
  const branches = buildBranches(req.project, scene.text, seed)
  return {
    title: req.branchTitle ? `${scene.title} · ${req.branchTitle}` : scene.title,
    text: scene.text,
    scores,
    branches,
    usedFallback: false,
  }
}

export async function streamText(
  text: string,
  onToken: (chunk: string) => void,
  signal?: AbortSignal,
): Promise<void> {
  const step = text.length > 900 ? 10 : 6
  for (let i = 0; i < text.length; i += step) {
    if (signal?.aborted) throw new DOMException('aborted', 'AbortError')
    onToken(text.slice(i, i + step))
    await new Promise((resolve) => setTimeout(resolve, 16))
  }
}
