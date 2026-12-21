// 土味情话 · 10000 句不重样
// 由「精选 100 句 + 多套句式 x 词库组合」确定性生成，共 10000 条互不重复的情话。

export const TOTAL_QUOTES = 10000

const CURATED: readonly string[] = [
  '你知道我的缺点是什么吗？缺点你。',
  '你知道你和星星有什么区别吗？星星在天上，你在我心里。',
  '你知道你和月亮有什么区别吗？月亮在天上，你在我心上。',
  '你知道你和太阳有什么区别吗？太阳暖身上，你暖心上。',
  '你知道我的心在哪边吗？左边。不对，在你那边。',
  '你知道我最喜欢什么酒吗？你的天长地久。',
  '你是哪里人？你是我的心上人。',
  '我觉得你今天有点怪，怪好看的。',
  '你的脸上有点东西，有一点漂亮。',
  '你知道我为什么感冒了吗？因为我对你没有抵抗力。',
  '你属什么的？属我的。',
  '我最近有点缺钙，因为你太甜了，甜到掉牙。',
  '我不想撞南墙，只想撞进你怀里。',
  '你累不累啊？你在我脑子里跑了一整天了。',
  '见到你之后，我就只想当个坏人——把你拐回家。',
  '你知道我最想吃什么吗？想吃你做的饭，还有你。',
  '你知道今天是什么日子吗？是你又在我心里多住一天的日子。',
  '我想送你一个指南针，这样你就不会迷失方向——直接迷上我。',
  '你猜我想喝什么？我想呵护你。',
  '你猜我的心在哪边？在你那边，早就搬过去了。',
  '你知道我想成为什么样的人吗？你的人。',
  '我一见到你，就想把“喜欢”两个字写在脸上。',
  '你知道我最缺什么吗？缺你。',
  '我觉得我上辈子一定是一颗糖，这辈子一见到你就化了。',
  '你是不是偷了我的东西？不然我的心怎么在你那里。',
  '你知道你和地铁有什么区别吗？地铁开走了还会回来，你走了我就活不下去了。',
  '天气预报说今天有雨，我看是你又让我心动得冒汗。',
  '你知道我为什么不怕黑吗？因为你在我心里发光。',
  '我发现你是个小偷，你偷走了我的心还不承认。',
  '你知道我有多喜欢你吗？就像老鼠爱大米，不对，比那还多。',
  '你笑起来的样子，像极了我最喜欢的糖。',
  '你知道我为什么喜欢照镜子吗？因为镜子里有我想你的样子。',
  '你能不能别对我这么好啊？我怕我忍不住想娶你。',
  '最近有谣言说我喜欢你，我要澄清一下——那不是谣言。',
  '你知道我今天为什么要出门吗？因为我想偶遇你。',
  '你跑不掉的，我的脑子里全是你。',
  '你知道我最想去哪里吗？去你心里住下。',
  '你是我的优乐美，这样我就可以把你捧在手心里。',
  '我是九，你是三，除了你还是你。',
  '你知道我为什么喜欢吃糖吗？因为你比糖还甜。',
  '我想当个稻草人，这样就能一直守着你。',
  '你知道你和WiFi有什么区别吗？WiFi断了我会慌，你不在我更慌。',
  '你是不是吃了可爱多？怎么这么可爱。',
  '你知道我最怕什么吗？最怕你被别人抢走。',
  '我的手机只剩99%的电了，但我还是想先给你发消息。',
  '你猜我喜欢什么颜色？喜欢你的“美色”。',
  '你知道我现在在想什么吗？在想你什么时候也想想我。',
  '我这个人不太会说话，但我会说“我喜欢你”。',
  '你问我想吃什么都行，就是不能吃你，怕把你吓跑。',
  '你知道我的超能力是什么吗？超喜欢你。',
  '你听到我的心跳了吗？它一直在喊你的名字。',
  '你知道我为什么不减肥吗？因为心里装满了你，减不掉。',
  '你是我见过最会魔法的人，因为你一出现我就心动了。',
  '你猜今天星星为什么那么亮？因为是替我看你。',
  '我最近总失眠，因为梦里全是你的名字。',
  '你知道我的左手为什么总牵着右手吗？因为它想学我牵你的样子。',
  '你是我的充电宝，一见你我就满电。',
  '你知道我为什么老盯着你看吗？因为你的脸上写着“我对象”。',
  '你是我认识的人里，唯一一个越看越好看的。',
  '你知道我最喜欢听什么歌吗？你叫我名字的声音。',
  '你笑起来的时候，我连我们孩子的名字都想好了。',
  '你知道我的口袋为什么这么大吗？因为想把你装进去带走。',
  '我本来是要行走江湖的，但遇到你之后，我决定停在你身边。',
  '你听说过一句话吗？“我喜欢你”，就是我说的。',
  '你知道我最喜欢什么数字吗？你的电话号码。',
  '你能不能把“喜欢我”设成默认选项？',
  '我觉得你像一道题，因为我想解一辈子。',
  '你知道我为什么每天都开心吗？因为一想到你就笑。',
  '我把“想你”两个字设成了开机密码，所以每天都会想起你。',
  '你是我的小确幸，也是我的大心动。',
  '你知道我为什么话这么少吗？因为见到你就只会傻笑。',
  '你猜我最喜欢什么季节？有你的每一个季节。',
  '下次别随便看我了，我会以为你对我有意思。',
  '你知道我为什么喜欢下雨天吗？因为可以有理由说“下雨了，我来接你”。',
  '我想把你藏进口袋里，谁都不给看。',
  '你是我的小苹果，怎么爱你都不嫌多。',
  '你知道我为什么总爱发呆吗？因为脑子里正在放关于你的电影。',
  '你出门记得带伞，因为我想成为你的晴天。',
  '你知道我为什么不认识路吗？因为我的方向感全指向你。',
  '你好像有心电感应，我每次想你，你就刚好出现。',
  '你的眼睛里有星星，所以我每次看都会着迷。',
  '你知道我最擅长的运动是什么吗？绕着你想你。',
  '我想在你心上贴张便利贴，上面写着“这个人我要了”。',
  '你知道我为什么这么努力吗？因为想早点配得上你。',
  '你笑起来，我连今天该说什么都忘了。',
  '你知道我为什么不爱熬夜吗？因为熬夜会错过梦里的你。',
  '你是不是自带WiFi？不然我怎么一靠近你就信号满格。',
  '我想给你取个外号，叫“我对象”。',
  '你知道我为什么老爱喝水吗？因为一想你就口干。',
  '我今天想多吃点饭，因为想你这件事太费力气。',
  '你知道我的微信为什么置顶你吗？因为你的消息比闹钟还让我期待。',
  '你能不能别笑？你一笑我就只想赖着你。',
  '你知道我为什么喜欢靠窗坐吗？因为窗外的风景都不如你。',
  '你问我有多想你？大概就是连打喷嚏都以为是你在想我。',
  '你是我的止痛药，一见你什么累都好了。',
  '你知道我最想要什么礼物吗？就是你一直在我身边。',
  '我想成为你的影子，这样就能一直跟着你。',
  '你知道我为什么喜欢拍照吗？因为想把你定格在每一帧。',
  '你是我的万里挑一，也是我的非你不可。',
  '你把我的心偷走了，记得帮我好好保管。',
]

const ACT18: readonly string[] = [
  '发呆', '看星星', '吃饭', '走路', '喝水', '听歌', '照镜子', '熬夜', '打喷嚏',
  '数羊', '看月亮', '发朋友圈', '等消息', '刷牙', '系鞋带', '挤地铁', '加班', '赖床',
]

const CLAUSE12: readonly string[] = [
  '清晨的风是你', '路过的云是你', '晚霞是你', '深夜的月光是你', '冬天的暖阳是你',
  '手里的奶茶是你', '耳边的歌是你', '喜欢的歌是你', '梦里的画面是你', '空气里都是你',
  '日历的每一页是你', '我说的每句情话都是你',
]

const D10: readonly string[] = [
  '小太阳', '小月亮', '小星星', '小奶糖', '小草莓', '小甜豆', '小心肝', '小宝贝', '小可爱', '小天使',
]

const COND12: readonly string[] = [
  '你是风', '你是云', '你是星星', '你是月亮', '你是糖果', '你是奶茶',
  '你是太阳', '你是氧气', '你是WiFi', '你是充电器', '你是暖宝宝', '你是小猫咪',
]

const PROMISE12: readonly string[] = [
  '跟着你', '追着你', '把月亮摘给你', '给你打光', '把你揣进口袋', '把你捧在手心',
  '围着你转', '把你吸进肺里', '连上你的信号', '随时给你充满电', '天天给你捂手', '天天给你顺毛',
]

const TAIL12: readonly string[] = [
  '非你不可', '赖定你了', '只喜欢你一个', '栽在你手里了', '只想和你在一起', '认准你了',
  '被你拿捏了', '彻底没救了', '心早就动了', '早就沦陷了', '举手投降了', '服了你了',
]

const ACT12: readonly string[] = [
  '喜欢熬夜', '爱笑', '怕冷', '每天早起', '总看手机', '喜欢下雨天',
  '爱吃甜的', '不认路', '记性差', '喜欢发呆', '总在傻笑', '越来越爱出门',
]

const REASON12: readonly string[] = [
  '想多梦到你一点', '一想到你就睡不着', '想把外套分你一半', '想早点见到你',
  '怕错过你的消息', '雨天最适合想你', '你比糖还甜', '脑子里全是你',
  '满脑子只记得你', '想你这件事刻在脑门上了', '一想到你就忍不住', '想多陪你走一段路',
]

const EXTRA10: readonly string[] = [
  '你比糖还甜', '遇见你就值了', '我只对你这样', '没办法，谁让是你呢', '这都怪你',
  '别多想，就是想你了', '说出来怕你骄傲', '算我认栽', '你管不管', '反正是你害的',
]

const THING24: readonly string[] = [
  '你很可爱', '你是我的', '我想你了', '我超喜欢你', '你在我心里最特别', '遇见你真好',
  '你是我的小幸运', '我越来越离不开你', '你笑起来真好看', '我想牵你的手一辈子',
  '你就是我的全世界', '我对你没有任何抵抗力', '你是我的小确幸', '我每天都在偷偷想你',
  '我一见到你就心动', '你是我最想见的人', '你比星星还好看', '你是我的开心果',
  '我认定你了', '我想和你有个家', '你是我心尖上的人', '我眼里只有你',
  '你的一切我都喜欢', '有你在就很好',
]

const LINE24: readonly string[] = [
  '不是情话，是实话。', '明天也是，后天也是。', '比昨天多一点，比明天少一点。',
  '藏在每一句「在吗」里。', '听好了，只对你说。', '你别不信，我说真的。',
  '反正这辈子就赖定你了。', '你要是不同意也没用。', '怎么又是你，怎么总是你。',
  '说多了怕你烦，不说我会憋坏。', '以后每天都要跟你说一遍。', '这次不许假装没听见。',
  '说出口是喜欢你，没说出口是想你。', '这不是一时兴起，是蓄谋已久。', '你笑一下，我就当答应了。',
  '你可以再靠近一点点。', '别问为什么，问就是喜欢你。', '今天也想和你贴贴。',
  '你是甜的，连名字都是。', '我说的每个字都算数。', '你只要点头，剩下的我来。',
  '心动这件事我认栽了。', '你不说话的时候最可爱。', '不许反驳，我说了算。',
]

function permutations3(arrLen: number, cap: number): Array<[number, number, number]> {
  const out: Array<[number, number, number]> = []
  for (let a = 0; a < arrLen; a++) {
    for (let b = 0; b < arrLen; b++) {
      if (b === a) continue
      for (let c = 0; c < arrLen; c++) {
        if (c === a || c === b) continue
        out.push([a, b, c])
        if (out.length >= cap) return out
      }
    }
  }
  return out
}

const PERM18: readonly (readonly [number, number, number])[] = permutations3(18, 4000)
const PERM12: readonly (readonly [number, number, number])[] = permutations3(12, 1200)

const tA = (i: number): string => {
  const [a, b, c] = PERM18[i % PERM18.length]
  return `我${ACT18[a]}的时候，满脑子都是你；我${ACT18[b]}的时候，眼里全是你；我连${ACT18[c]}的时候，心里想的还是你。`
}

const tB = (i: number): string => {
  const d = i % 10
  const [a, b, c] = PERM12[Math.floor(i / 10) % PERM12.length]
  return `你是我的${D10[d]}，${CLAUSE12[a]}，${CLAUSE12[b]}，连${CLAUSE12[c]}都是你。`
}

const tF = (i: number): string => {
  const [a, b, c] = PERM18[(i + 1777) % PERM18.length]
  return `我想和你一起${ACT18[a]}，一起${ACT18[b]}，一起${ACT18[c]}，然后一起慢慢变老。`
}

const tD = (i: number): string => {
  let n = i
  const e = n % 12
  n = Math.floor(n / 12)
  const c2idx = n % 11
  n = Math.floor(n / 11)
  const p2 = n % 12
  n = Math.floor(n / 12)
  const p1 = n % 12
  n = Math.floor(n / 12)
  const c1 = n % 12
  const c2 = c2idx < c1 ? c2idx : c2idx + 1
  return `如果${COND12[c1]}，我就${PROMISE12[p1]}；如果${COND12[c2]}，我就${PROMISE12[p2]}；可哪有那么多如果，我就是${TAIL12[e]}。`
}

function decode(i: number, bases: readonly number[]): number[] {
  const out: number[] = []
  let n = i
  for (const b of bases) {
    out.push(n % b)
    n = Math.floor(n / b)
  }
  return out
}

const tC = (i: number): string => {
  const [a, b, c] = decode(i, [12, 12, 10])
  return `你知道我为什么${ACT12[a]}吗？因为${REASON12[b]}，${EXTRA10[c]}。`
}

const tE = (i: number): string => {
  const [a, b] = decode(i, [24, 24])
  return `今天也想告诉你：${THING24[a]}。${LINE24[b]}`
}

interface Block {
  readonly size: number
  readonly gen: (i: number) => string
}

let rawCache: string[] | null = null

function buildRaw(): string[] {
  const out: string[] = [...CURATED]
  const blocks: readonly Block[] = [
    { size: 2524, gen: tA },
    { size: 2500, gen: tB },
    { size: 1500, gen: tF },
    { size: 2000, gen: tD },
    { size: 800, gen: tC },
    { size: 576, gen: tE },
  ]
  for (const b of blocks) {
    for (let i = 0; i < b.size && out.length < TOTAL_QUOTES; i++) {
      out.push(b.gen(i))
    }
  }
  while (out.length < TOTAL_QUOTES) {
    out.push(`我喜欢你，第 ${out.length + 1} 次说也不腻。`)
  }
  return out.slice(0, TOTAL_QUOTES)
}

function rawQuotes(): string[] {
  if (!rawCache) rawCache = buildRaw()
  return rawCache
}

/** Index-based access with a deterministic permutation so consecutive views feel mixed. */
export function getQuoteAt(index: number): string {
  const list = rawQuotes()
  const wrapped = ((index % TOTAL_QUOTES) + TOTAL_QUOTES) % TOTAL_QUOTES
  const permuted = (wrapped * 7919) % TOTAL_QUOTES
  return list[permuted]
}

/** Daily starting index (Beijing date). */
export function getDailyQuoteIndex(date = new Date()): number {
  const bjMs = date.getTime() + (date.getTimezoneOffset() + 8 * 60) * 60_000
  const dayIndex = Math.floor(bjMs / 86_400_000)
  return ((dayIndex % TOTAL_QUOTES) + TOTAL_QUOTES) % TOTAL_QUOTES
}

export function getDailyQuote(date = new Date()): string {
  return getQuoteAt(getDailyQuoteIndex(date))
}
