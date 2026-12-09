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
]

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
    version: 1,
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
    return saved?.version === 1 ? saved : createInitialState()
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
  if (nextDay > 4) {
    const score = state.silver + state.reputation * 12 + Object.keys(state.completedCases).length * 20
    const ending =
      state.reputation >= 5
        ? '药庐的山门没有再关上。有人说，无论江湖闹成什么样，这里总有一盏灯。'
        : state.reputation >= 2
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
