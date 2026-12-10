export const SAVE_KEY = 'herb-jianghu-save-v1'

export const crops = {
  dew: {
    id: 'dew',
    name: '露心草',
    sigil: '露',
    property: '清润',
    days: 1,
    color: '#b9d8a5',
    accent: '#789361',
    seedStock: 2,
  },
  ember: {
    id: 'ember',
    name: '赤火叶',
    sigil: '火',
    property: '温热',
    days: 1,
    color: '#d98262',
    accent: '#824b39',
    seedStock: 2,
  },
  night: {
    id: 'night',
    name: '夜合花',
    sigil: '合',
    property: '安和',
    days: 2,
    color: '#b9a7d6',
    accent: '#73628b',
    seedStock: 2,
  },
  vine: {
    id: 'vine',
    name: '风骨藤',
    sigil: '藤',
    property: '舒络',
    days: 2,
    color: '#83ae99',
    accent: '#4d7461',
    seedStock: 1,
  },
  moss: {
    id: 'moss',
    name: '云苔',
    sigil: '苔',
    property: '澄澈',
    days: 1,
    color: '#90ad78',
    accent: '#566b46',
    seedStock: 2,
  },
  bell: {
    id: 'bell',
    name: '金铃果',
    sigil: '铃',
    property: '生发',
    days: 2,
    color: '#d7bb64',
    accent: '#8f7538',
    seedStock: 1,
  },
}

export const recipes = {
  warmRoad: {
    id: 'warmRoad',
    name: '暖行饮',
    description: '赤火叶一盏，露心草一撮，给赶夜路的人暖手。',
    ingredients: { ember: 1, dew: 1 },
  },
  calmLetter: {
    id: 'calmLetter',
    name: '安笺香',
    description: '夜合花与云苔同焙，烟气轻，适合久坐难眠的人。',
    ingredients: { night: 1, moss: 1 },
  },
  openVine: {
    id: 'openVine',
    name: '舒络膏',
    description: '风骨藤揉碎，以赤火叶温开，敷在旧伤处。',
    ingredients: { vine: 1, ember: 1 },
  },
  returnBell: {
    id: 'returnBell',
    name: '归铃散',
    description: '金铃果和露心草碾成细末，入口清苦，回味微甜。',
    ingredients: { bell: 1, dew: 1 },
  },
}

export const patients = [
  {
    id: 'gu-xingzhou',
    model: 'messenger',
    name: '顾行舟',
    title: '赶夜路的信使',
    day: 1,
    portrait: '顾',
    request: '他要一路北上送信，想在出发前配一份能在寒夜里慢慢喝的暖行饮。',
    secret: '袖口沾着并不属于这条山路的青色泥。',
    recipe: 'warmRoad',
    pay: 12,
    reputation: 1,
    memory: '顾行舟记得你为他准备的第一份药。',
  },
  {
    id: 'a-qi',
    model: 'swordsman',
    name: '阿绮',
    title: '带剑的采药人',
    day: 2,
    portrait: '绮',
    request: '她背着满满一篓草药，却只说手腕疼，想讨一盒舒络膏。',
    secret: '她认识夜合花，也知道一个师父从未教过你的方子。',
    recipe: 'openVine',
    pay: 16,
    reputation: 2,
    memory: '阿绮会记住你是否追问了她手上的旧伤。',
  },
  {
    id: 'shen-po',
    model: 'elder',
    name: '沈婆婆',
    title: '不肯下山的旧客',
    day: 3,
    portrait: '沈',
    request: '她要在山门关闭前带一包安笺香回去，说有人在等这缕烟。',
    secret: '她似乎早就认识你的师父，却一直在回避这个名字。',
    recipe: 'calmLetter',
    pay: 24,
    reputation: 2,
    memory: '沈婆婆把你递药时的手势，和某个人记混了。',
  },
  {
    id: 'night-guest',
    model: 'mysterious',
    name: '无名客',
    title: '雨夜叩门的人',
    day: 4,
    portrait: '客',
    request: '来人不肯进门，只把一枚金铃放在门槛，求一包归铃散。',
    secret: '金铃上刻着你药庐旧匾背面的纹样。',
    recipe: 'returnBell',
    pay: 30,
    reputation: 3,
    memory: '无名客没有留下名字，却带走了你做出的最后一味药。',
  },
  {
    id: 'liu-sangeng',
    model: 'storyteller',
    name: '柳三更',
    title: '追故事的说书人',
    day: 5,
    portrait: '柳',
    request: '他要把药庐四日里发生的事说成一段书，先讨一盏安笺香润喉。',
    secret: '他准确说出了顾行舟袖口青泥来自哪一座山。',
    recipe: 'calmLetter',
    pay: 28,
    reputation: 2,
    memory: '柳三更把你的故事带走，也留下了一个未讲完的结尾。',
  },
  {
    id: 'bai-heng',
    model: 'doctor',
    name: '白蘅',
    title: '携箱而来的游方医',
    day: 6,
    portrait: '蘅',
    request: '她要换一盒舒络膏，也替沈婆婆带一份路上用的药。',
    secret: '药箱夹层里有一张旧方，笔迹和你师父留下的一模一样。',
    recipe: 'openVine',
    pay: 34,
    reputation: 2,
    memory: '白蘅说，真正难治的从来不是旧伤。',
  },
  {
    id: 'he-weng',
    model: 'master',
    name: '鹤翁',
    title: '关过山门的旧人',
    day: 7,
    portrait: '鹤',
    request: '他要在山门下坐一夜，带一包安笺香去等一位不会来的人。',
    secret: '他腰间挂着的钥匙，正好能打开药庐后院那扇旧门。',
    recipe: 'calmLetter',
    pay: 40,
    reputation: 3,
    memory: '鹤翁终于承认，那些来客都是被同一个名字引到这里。',
  },
  {
    id: 'xiao-man',
    model: 'child',
    name: '小满',
    title: '替无名客送铃的人',
    day: 8,
    portrait: '满',
    request: '孩子把一枚金铃放回柜上，请你在日落前配好最后一包归铃散。',
    secret: '金铃内侧刻着药庐最初的名字，也刻着你尚未写完的姓。',
    recipe: 'returnBell',
    pay: 48,
    reputation: 3,
    memory: '小满走出很远又回头，说药庐以后还会有新的客人。',
  },
  {
    id: 'wen-jiuniang',
    model: 'merchant',
    name: '温九娘',
    title: '带着账本的药商',
    day: 9,
    portrait: '温',
    request: '她的商队要在封山前赶路，想带几份暖行饮，也顺便打听一桩旧账。',
    secret: '账本里夹着一张十二年前的药材订单，收货人正是你的师父。',
    recipe: 'warmRoad',
    pay: 46,
    reputation: 2,
    memory: '温九娘把那张旧订单留给了你，却没有说出买药人的名字。',
  },
  {
    id: 'huo-qingya',
    model: 'constable',
    name: '霍青崖',
    title: '巡山校尉',
    day: 10,
    portrait: '霍',
    request: '他旧伤复发，需要在巡夜前带一盒舒络膏，还想确认药庐是否私藏禁药。',
    secret: '他的巡山令背面的官印，与鹤翁那把旧钥匙来自同一座衙署。',
    recipe: 'openVine',
    pay: 52,
    reputation: 2,
    memory: '霍青崖没有搜药庐，只把巡山令留给你看了一眼。',
  },
  {
    id: 'lu-wusheng',
    model: 'musician',
    name: '陆无声',
    title: '背琴而来的雨客',
    day: 11,
    portrait: '陆',
    request: '他要在檐下避雨，并请你配一炉安笺香，说有人会在琴声里回来。',
    secret: '他的琴匣里有一枚金铃，和无名客留下的一模一样。',
    recipe: 'calmLetter',
    pay: 58,
    reputation: 3,
    memory: '陆无声终于承认，无名客不是一个人，而是一群不肯留下姓名的人。',
  },
  {
    id: 'wen-chunshan',
    model: 'mentor',
    name: '闻春山',
    title: '药庐旧主',
    day: 12,
    portrait: '闻',
    request: '老人在山门外等到天亮，只要最后一包归铃散。他说这次不会再不告而别。',
    secret: '他就是你的师父。十二年前那场封山，药庐和你都被留在了故事里。',
    recipe: 'returnBell',
    pay: 64,
    reputation: 4,
    memory: '闻春山把药庐钥匙重新放回你手里，说往后的方子由你来写。',
  },
]

export const FINAL_DAY = Math.max(...patients.map((patient) => patient.day))

export const weathers = [
  { name: '山雾', note: '水汽充足，所有药圃自动浇水一次。', rain: true },
  { name: '细雨', note: '雨水会把成熟度推进一日，但无法代替收获。', rain: true },
  { name: '薄晴', note: '日照平稳，药草按常规生长。', rain: false },
  { name: '晚风', note: '适合晾晒药材，今日精力增加 1 点。', rain: false, energy: 1 },
]

export function createInitialState() {
  const plotCount = 18
  const plots = Array.from({ length: plotCount }, (_, index) => ({
    id: index,
    crop: null,
    stage: 0,
    watered: false,
  }))

  plots[2] = { id: 2, crop: 'dew', stage: 0, watered: false }
  plots[5] = { id: 5, crop: 'ember', stage: 0, watered: false }
  plots[9] = { id: 9, crop: 'moss', stage: 0, watered: false }
  plots[12] = { id: 12, crop: 'night', stage: 0, watered: false }

  return {
    version: 3,
    day: 1,
    weatherIndex: 2,
    energy: 8,
    silver: 8,
    reputation: 0,
    selectedCrop: 'dew',
    selectedTool: 'plant',
    selectedCase: patients[0].id,
    plots,
    seeds: Object.fromEntries(
      Object.values(crops).map((crop) => [crop.id, crop.seedStock]),
    ),
    herbs: { dew: 1, ember: 1, moss: 1, night: 0, vine: 1, bell: 0 },
    completedCases: {},
    journal: ['你回到山脚药庐。院里的土还带着昨夜的水气。'],
    ended: false,
    ending: null,
  }
}

export function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null')
    if (saved?.version === 3) return saved
    if (saved?.version === 2) {
      return {
        ...saved,
        version: 3,
        ended: false,
        ending: null,
      }
    }
    return createInitialState()
  } catch {
    return createInitialState()
  }
}

export function saveGame(state) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(state))
}

export function clearGame() {
  localStorage.removeItem(SAVE_KEY)
}

export function canMakeRecipe(state, recipeId) {
  const recipe = recipes[recipeId]
  return Object.entries(recipe.ingredients).every(
    ([cropId, quantity]) => (state.herbs[cropId] || 0) >= quantity,
  )
}

export function advanceDay(state) {
  const nextDay = state.day + 1
  if (nextDay > FINAL_DAY) {
    const completedCount = Object.keys(state.completedCases).length
    const score = state.silver + state.reputation * 12 + completedCount * 20
    const ending =
      completedCount === patients.length
        ? '十二位来客的线索终于连在一起。药庐的山门再次打开，门外却不是终点，而是另一段江湖。'
        : state.reputation >= 7
          ? '药庐的山门没有再关上。有人说，无论江湖闹成什么样，这里总有一盏灯。'
          : state.reputation >= 3
            ? '你保住了药庐，也记住了几个不该忘记的名字。'
            : '你收了银两，却没能真正听见门外那些人的故事。'
    return {
      ...state,
      ended: true,
      ending,
      finalScore: score,
    }
  }

  const weatherIndex = (state.weatherIndex + 1) % weathers.length
  const weather = weathers[weatherIndex]
  const plots = state.plots.map((plot) => {
    if (!plot.crop) return { ...plot, watered: false }
    const crop = crops[plot.crop]
    const wasWatered = plot.watered || weather.rain
    return {
      ...plot,
      stage: wasWatered ? Math.min(crop.days, plot.stage + 1) : plot.stage,
      watered: false,
    }
  })

  return {
    ...state,
    day: nextDay,
    weatherIndex,
    energy: 8 + (weather.energy || 0),
    plots,
    journal: [
      ...state.journal,
      `第 ${state.day} 日结束：${weather.note}`,
    ].slice(-12),
  }
}
