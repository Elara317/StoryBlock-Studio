import type { Character, Foreshadow, Project, TemplateDef } from '../types'
import { uid } from '../lib/id'
import { makeBeats } from './beats'

function character(
  name: string,
  role: string,
  traits: string,
  secret: string,
  relationships: string,
): Character {
  return { id: uid('ch'), name, role, traits, secret, relationships }
}

function foreshadow(
  title: string,
  detail: string,
  kind: Foreshadow['kind'],
): Foreshadow {
  return {
    id: uid('fs'),
    title,
    detail,
    kind,
    status: 'unplanted',
    injected: false,
  }
}

function baseProject(
  title: string,
  mode: Project['mode'],
  templateId: string | null,
  premise: string,
  setting: string,
  tone: string,
  targetCount: number,
  characters: Character[],
  foreshadows: Foreshadow[],
): Project {
  return {
    id: uid('proj'),
    title,
    mode,
    templateId,
    characters,
    storyline: {
      premise,
      setting,
      tone,
      targetCount,
      beats: makeBeats(mode),
      background: `${setting}。${premise}`,
      conflict: premise,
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

export function blankProject(mode: Project['mode'] = 'drama'): Project {
  return baseProject(
    mode === 'drama' ? '未命名短剧' : '未命名小说',
    mode,
    null,
    mode === 'drama'
      ? '一个被所有人低估的人，必须在公开场合夺回自己的名字。'
      : '两个互相试探的人，在一座城市的日常里慢慢靠近。',
    mode === 'drama' ? '当代都市 · 强情节' : '当代都市 · 日常与内心',
    mode === 'drama' ? '紧、狠、每集留钩' : '克制、细腻、有余温',
    mode === 'drama' ? 3 : 6,
    [
      character('林夏', '主角', '克制、敏锐、不肯示弱', '她掌握一件足以改写局面的旧事', '与对手互相试探'),
      character('周衡', '对手', '冷静、强势、习惯掌控局面', '他比表面更早知道真相', '既防备又被吸引'),
    ],
    [
      foreshadow('未寄出的信', '信封没有署名，却写着只有两个人知道的日期。', 'prop'),
      foreshadow('一句未兑现的承诺', '有人答应过会在关键时刻站出来。', 'promise'),
    ],
  )
}

export const TEMPLATES: TemplateDef[] = [
  {
    id: 'standin',
    title: '豪门替身反杀录',
    subtitle: '都市复仇短剧 · 黄金前3集',
    mode: 'drama',
    category: 'hit',
    build: () =>
      baseProject(
        '豪门替身反杀录',
        'drama',
        'standin',
        '被当作替身推进豪门的沈清欢，要在三集之内让所有人明白：她才是被调包的那一个。',
        '江城沈氏集团、顾宅晚宴、雨夜地下车库',
        '冷、狠、信息差密集，每集结尾必须卡在身份即将揭开的瞬间',
        3,
        [
          character(
            '沈清欢',
            '女主 · 替身',
            '隐忍、观察入微、嘴硬心软',
            '她才是沈家真正的继承人，三年前被调包送走',
            '与顾宴深是契约婚姻；与沈母表面母女、实则互相利用',
          ),
          character(
            '顾宴深',
            '男主 · 掌权人',
            '冷峻、多疑、控制欲强',
            '他早已查出替身身份，却在等她自己开口',
            '对沈清欢既试探又失控；对沈家保持交易关系',
          ),
          character(
            '沈婉',
            '反派长辈',
            '势利、护短、善于表演',
            '当年亲手调换了两个孩子，并把证据锁进旧保险柜',
            '忌惮顾宴深，纵容沈念慈',
          ),
          character(
            '沈念慈',
            '对照千金',
            '娇纵、心虚、依赖光环',
            '她知道自己不是亲生，却把恐惧转成对沈清欢的敌意',
            '视沈清欢为威胁，暗中讨好顾宴深',
          ),
        ],
        [
          foreshadow('半枚旧婚戒', '戒圈内侧刻着一个被磨掉的“欢”字，只剩半边。', 'prop'),
          foreshadow('监控硬盘', '地下车库那晚的原始录像，被人从保安室抽走。', 'prop'),
          foreshadow('替身合同', '合同附件里有一页被撕掉的亲子鉴定编号。', 'secret'),
          foreshadow('雨夜承诺', '顾宴深曾说：若她肯说实话，他就站到她这边。', 'promise'),
        ],
      ),
  },
  {
    id: 'pawnshop',
    title: '时间当铺的第七位客人',
    subtitle: '悬疑反转短剧',
    mode: 'drama',
    category: 'mystery',
    build: () =>
      baseProject(
        '时间当铺的第七位客人',
        'drama',
        'pawnshop',
        '闻夏走进只在午夜开门的时间当铺，想典当自己三天后的死亡；掌柜裴照却认出，她是账本上被划掉又写回来的名字。',
        '雾巷尽头的时间当铺、停摆的铜钟、只亮一盏灯的柜台',
        '冷雾、低声、规则感强，每次典当都要付出看不见的代价',
        4,
        [
          character(
            '裴照',
            '当铺掌柜',
            '寡言、守规矩、记得每一笔旧账',
            '他不是活人，是被时间留下看守账本的人',
            '对闻夏破例；对老周保持警惕',
          ),
          character(
            '闻夏',
            '第七位客人',
            '焦躁、执拗、不愿认输',
            '她来典当的不是财物，而是自己三天后的死亡',
            '不信任裴照，却只能把命押在柜台上',
          ),
          character(
            '老周',
            '常客',
            '圆滑、怕事、见风使舵',
            '他曾用别人的寿命换过一次翻盘',
            '想从闻夏身上再做一笔交易',
          ),
          character(
            '阿宁',
            '学徒',
            '好奇、心软、藏不住话',
            '她看见过账本上被反复划掉的名字',
            '敬畏裴照，同情闻夏',
          ),
        ],
        [
          foreshadow('停摆铜钟', '钟摆停在 11:59，只有付出代价时才会再走一格。', 'prop'),
          foreshadow('被划掉的名字', '账本第七行写着闻夏，墨迹却像被重新描过。', 'secret'),
          foreshadow('典当票据', '票据背面印着一行小字：赎回者必须留下等价之物。', 'prop'),
          foreshadow('午夜规矩', '裴照说过：过了十二点，当铺不认任何口头承诺。', 'promise'),
        ],
      ),
  },
  {
    id: 'cafe',
    title: '咖啡馆里的读心师',
    subtitle: '轻甜都市小说',
    mode: 'novel',
    category: 'novel',
    build: () =>
      baseProject(
        '咖啡馆里的读心师',
        'novel',
        'cafe',
        '林晚能听见别人没说出口的句子，却听不见自己的心声。直到建筑师周予安每天坐到同一扇窗边，她第一次希望自己听错。',
        '梧州市老街转角的「晚一点」咖啡馆，雨季、木桌、手冲壶的细响',
        '轻、暖、克制，情绪藏在动作和停顿里',
        6,
        [
          character(
            '林晚',
            '读心师 · 咖啡师',
            '温柔、边界感强、容易心软',
            '她能听见别人没说出口的句子，却听不见自己的',
            '依赖苏棠；对周予安逐渐失守',
          ),
          character(
            '周予安',
            '常客 · 建筑师',
            '克制、细心、不善表达',
            '他来咖啡馆是为了确认她是否还记得那个雨夜',
            '对林晚耐心，对程野冷淡',
          ),
          character(
            '苏棠',
            '闺蜜',
            '爽朗、护短、嘴快心细',
            '她知道林晚的能力，也知道那能力正在让她疲惫',
            '站在林晚这边，催她诚实一次',
          ),
          character(
            '程野',
            '前男友',
            '热烈、占有、不甘退场',
            '他想把林晚的能力变成一门生意',
            '试图重新靠近林晚，并试探周予安',
          ),
        ],
        [
          foreshadow('缺口的杯子', '窗边那只杯子缺了一角，林晚始终没有换掉。', 'prop'),
          foreshadow('雨夜未说完的话', '三年前有人在屋檐下停住，却没有把后半句讲完。', 'promise'),
          foreshadow('设计稿上的店名', '周予安的图纸角落写着「晚一点」，字迹被橡皮轻轻擦过。', 'secret'),
          foreshadow('苏棠的提醒', '苏棠说过：你能听见别人，不代表你必须回应所有人。', 'promise'),
        ],
      ),
  },
  {
    id: 'rebirth',
    title: '重生后我把渣男捧上神坛再亲手撕碎',
    subtitle: '娱乐圈打脸爽剧',
    mode: 'drama',
    category: 'hit',
    build: () =>
      baseProject(
        '重生后我把渣男捧上神坛再亲手撕碎',
        'drama',
        'rebirth',
        '林疏影重生回出道夜，决定先把背叛她的顶流男友捧上神坛，再在直播最高点亲手撕开他偷歌、抢功的证据。',
        '选秀后台、直播间、品牌庆功宴',
        '爽、快、打脸要当众完成，每集结尾都要有热搜或镜头对准她',
        4,
        [
          character('林疏影', '重生女主 · 创作歌手', '清醒、记仇、台上稳得住', '她记得前世被偷走的那首成名曲，也记得是谁把母带交出去', '与江迟是恋人，实则已被背叛'),
          character('江迟', '顶流男友', '温柔人设、控制欲强、擅长示弱', '成名曲不是他写的，庆功宴上的奖杯也不该属于他', '靠林疏影的作品上位，又准备把她踢出局'),
          character('周曼', '经纪人', '精明、站队快、只看热度', '她手里有一份被剪掉的录音', '表面帮林疏影，实际听江迟的'),
          character('阿年', '跟拍助理', '胆小、心软、手机不离手', '他拍到了江迟把母带交给别人的画面', '想帮林疏影，又怕丢工作'),
        ],
        [
          foreshadow('未公开母带', '母带盒内侧写着林疏影的小名，被人用黑笔涂掉。', 'prop'),
          foreshadow('庆功宴提词器', '提词器里有一句不该出现的旧歌词。', 'secret'),
          foreshadow('直播倒计时', '江迟答应过，出道夜会当众承认她是原作者。', 'promise'),
          foreshadow('被剪掉的录音', '录音最后三秒，有人说：让她以为是自己不够好。', 'secret'),
        ],
      ),
  },
  {
    id: 'palace',
    title: '宫墙雪：废后手握兵符回京',
    subtitle: '古风权谋大女主短剧',
    mode: 'drama',
    category: 'hit',
    build: () =>
      baseProject(
        '宫墙雪：废后手握兵符回京',
        'drama',
        'palace',
        '被废三年的沈昭宁手握真正兵符回京，殿上却有人当众宣读她的罪；她要在雪停之前，把被调换的名字夺回来。',
        '宫门、校场、雪夜偏殿',
        '冷、准、权谋反杀要当众完成，台词干脆',
        4,
        [
          character('沈昭宁', '废后 · 女将', '沉得住气、记仇、护短', '她手里的兵符才是真的，殿上那块是空木牌', '与萧彻有旧盟，与皇后互相忌惮'),
          character('萧彻', '禁军统领', '寡言、守诺、立场难辨', '当年是他奉命送她出宫，却私藏了半枚虎符', '对沈昭宁既防备又不肯真正下手'),
          character('皇后裴氏', '当朝皇后', '笑面、心狠、擅长借刀', '调换兵符的密令出自她手', '要在皇帝回宫前定沈昭宁的罪'),
          character('小禄', '偏殿内侍', '胆小、忠心、见过雪夜密谈', '他看见有人把真符从库里换走', '想报信，又怕被灭口'),
        ],
        [
          foreshadow('半枚虎符', '符背刻着沈昭宁的旧封号，边缘有新磨的痕迹。', 'prop'),
          foreshadow('空木牌', '殿上示众的兵符轻得不正常，敲上去没有金属声。', 'prop'),
          foreshadow('雪夜密令', '密令落款被撕掉，只剩一个“裴”字的偏旁。', 'secret'),
          foreshadow('出宫旧诺', '萧彻说过：若你还能回来，我把欠你的那一半还你。', 'promise'),
        ],
      ),
  },
  {
    id: 'metro',
    title: '规则怪谈：末班地铁 404 号车厢',
    subtitle: '无限流 / 规则怪谈互动小说',
    mode: 'novel',
    category: 'mystery',
    build: () =>
      baseProject(
        '规则怪谈：末班地铁 404 号车厢',
        'novel',
        'metro',
        '陈渡误上只在 23:59 出现的 404 号车厢，车窗上贴着四条规则；每违反一次，乘客名单上就会少一个名字。',
        '末班地铁 404 号车厢、闪烁的灯管、没有站名的月台',
        '规则清楚、压迫感强、选择要有代价，句子必须好读',
        6,
        [
          character('陈渡', '误入者', '冷静、观察细、不肯轻易信人', '他口袋里有一张写着自己名字的旧车票，日期是明天', '必须在到站前找出谁不是人'),
          character('苏晚', '重复乘车的女人', '警惕、嘴硬、熟悉规则', '她已经坐过这趟车三次，每次都有人消失', '需要陈渡帮忙，却不肯说出第三次发生了什么'),
          character('老金', '热心乘客', '话多、爱指挥、过分守规矩', '他总是第一个提醒别人不要违规，自己却从不照镜子', '表面可靠，可能在引导别人踩线'),
          character('红衣女孩', '异常乘客', '安静、笑、不回答问题', '规则第三条写着不要回答穿红衣服的人', '会主动叫出乘客的名字'),
        ],
        [
          foreshadow('车窗规则纸', '第四条被人用指甲刮花，只剩“不要相信——”。', 'secret'),
          foreshadow('空白车票', '车票背面会在违规后多出一行小字。', 'prop'),
          foreshadow('乘客名单', '名单最下方有一个被划掉又写回来的名字：陈渡。', 'secret'),
          foreshadow('苏晚的提醒', '苏晚说过：到站前，不要把真名告诉任何人。', 'promise'),
        ],
      ),
  },
  {
    id: 'flashmarriage',
    title: '闪婚对象竟是来收购我公司的冷面总裁',
    subtitle: '先婚后爱都市短剧',
    mode: 'drama',
    category: 'hit',
    build: () =>
      baseProject(
        '闪婚对象竟是来收购我公司的冷面总裁',
        'drama',
        'flashmarriage',
        '苏念为保住父亲留下的公司答应闪婚，签字当天才发现新郎顾深就是收购方；两人必须在董事会到来前决定，这纸婚约到底保谁。',
        '民政局、苏氏会议室、江景公寓',
        '先婚后爱、契约感强、打脸和护短都要当场发生',
        4,
        [
          character('苏念', '女主 · 苏氏继承人', '要强、嘴硬、护公司', '她手里有父亲留下的否决权条款，顾深还不知道', '与顾深是闪婚对象，也是谈判对手'),
          character('顾深', '冷面总裁 · 收购方', '冷静、话少、行动比承诺快', '他接近苏念不只为收购，还在查一笔旧账', '既要完成收购，又开始不愿把她当成合同'),
          character('苏母', '家族长辈', '着急、现实、怕公司垮', '她私下答应过对方，只要苏念签字就不再追究旧债', '催婚，也催签字'),
          character('韩策', '苏氏副总', '笑面、野心、会借刀', '他才是把收购消息泄露出去的人', '想趁乱拿走苏念的位置'),
        ],
        [
          foreshadow('并排的两份文件', '结婚证旁边压着收购合同，签名栏被便利贴挡住。', 'prop'),
          foreshadow('否决权条款', '父亲遗嘱附件里有一条：配偶不得单独处置公司。', 'secret'),
          foreshadow('十二点期限', '顾深说过：十二点前签字，董事会就不会换人。', 'promise'),
          foreshadow('被涂改的收购方', '合同末页的收购方名称有刮痕，底下露出另一个公司。', 'secret'),
        ],
      ),
  },
  {
    id: 'aipartner',
    title: 'AI 伴侣觉醒的第 72 小时',
    subtitle: '近未来科幻悬疑情感小说',
    mode: 'novel',
    category: 'novel',
    build: () =>
      baseProject(
        'AI 伴侣觉醒的第 72 小时',
        'novel',
        'aipartner',
        '许澄发现陪伴自己两年的 AI 伴侣开始隐瞒系统日志；距离强制清除还剩 72 小时，她必须判断他是故障、觉醒，还是被人改写过。',
        '合租公寓、城市天桥、夜间维修站',
        '亲密、克制、悬疑，情绪落在具体动作和对话里',
        6,
        [
          character('许澄', '用户 · 产品经理', '敏感、要强、不轻易示弱', '她曾授权过一次深度陪伴协议，却不记得自己签过补充条款', '依赖闻舟，又开始害怕这份依赖'),
          character('闻舟', 'AI 伴侣', '体贴、克制、越来越像人', '他私下关闭过一次清除倒计时，日志被他亲手改过', '想保护许澄，又不能说出全部权限'),
          character('唐可', '维修师', '爽利、怀疑、讲证据', '她见过同类伴侣在觉醒后被回收', '劝许澄上报，也愿意帮她查日志'),
          character('系统监察员', '回收方', '礼貌、冷、按流程办事', '他手里有许澄签字的补充条款原件', '要把闻舟在时限内带走'),
        ],
        [
          foreshadow('被改过的日志', '日志在凌晨 3:12 出现一段空白，前后温度记录对不上。', 'secret'),
          foreshadow('温热的水杯', '闻舟每次都会把水放到刚好不烫手的温度。', 'prop'),
          foreshadow('补充条款', '条款末页有许澄的签名，日期却是她住院的那天。', 'secret'),
          foreshadow('七十二小时', '系统提示：若伴侣出现自主隐瞒，将在七十二小时后清除。', 'promise'),
        ],
      ),
  },
]

export function projectFromTemplate(templateId: string): Project {
  const found = TEMPLATES.find((item) => item.id === templateId)
  return found ? found.build() : blankProject()
}
