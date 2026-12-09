export const SESSION_KEY = 'memory-inn-session-v1'
export const NPC_NAME = '岚'

export const openingLine =
  '门轴响了很久。柜台后面的人没有抬头，只把一盏快没电的灯往你这边推了推。\n“外面在下灰。进来可以，先告诉我，你身上有没有会响的东西？”'

export const openingChoices = [
  {
    id: 'radio',
    label: '我带着一台坏掉的收音机。',
    tone: '坦白',
  },
  {
    id: 'name',
    label: '有人让我来这里找一个名字。',
    tone: '试探',
  },
  {
    id: 'rest',
    label: '外面太冷了，我只想坐十分钟。',
    tone: '回避',
  },
]

export const chapterMeta = {
  1: {
    label: 'NIGHT 01 / 灰声',
    title: '灰声',
    objective: '找出收音机为什么在停电后仍然发出声音。',
    beats: [
      {
        title: '柜台',
        objective: '确认收音机是否值得留下。',
      },
      {
        title: '楼梯',
        objective: '判断墙后的敲击声是否与收音机有关。',
      },
      {
        title: '207 房',
        objective: '找到上一位客人留下的痕迹。',
      },
      {
        title: '电闸',
        objective: '在恢复供电和保住证据之间做选择。',
      },
      {
        title: '天亮前',
        objective: '决定是否回应收音机里的呼唤。',
      },
    ],
  },
  2: {
    label: 'NIGHT 02 / 地下频率',
    title: '地下频率',
    objective: '追踪信号来源，并决定是否让岚和你一起离开。',
    beats: [
      {
        title: '地下室',
        objective: '找到持续发信的旧电台。',
      },
      {
        title: '频率 19.7',
        objective: '辨认录音里的声音属于谁。',
      },
      {
        title: '空房间',
        objective: '查清旅馆里是否真的还有第三个人。',
      },
      {
        title: '门外的脚步',
        objective: '决定开门、关灯，还是继续追问岚。',
      },
      {
        title: '第二封信',
        objective: '在天亮前决定留下或离开。',
      },
    ],
  },
}

export const secondNightLine =
  '第二夜。你本来不打算再回来，但天亮以后，那台坏掉的收音机在旅馆外又响了一次。\n岚站在地下室的门口。\n“你听见了。那现在，你还觉得这里只是家旅馆吗？”'

export const secondNightChoices = [
  {
    id: 'returned',
    label: '我回来了。昨晚的收音机还在响。',
    tone: '约定',
  },
  {
    id: 'room',
    label: '我在 207 房找到了一样东西。',
    tone: '坦白',
  },
  {
    id: 'lan',
    label: '先说清楚，你为什么知道它会再响？',
    tone: '怀疑',
  },
]

export const fallbackBeats = [
  {
    npcLine:
      '岚终于抬起头。你的回答在空荡的大厅里停了一会儿。\n“这里不问来历，但会记住你说过的话。今晚只剩下二楼最里面那间房。”',
    options: [
      { id: 'accept', label: '我住下。但我想知道旅馆发生过什么。', tone: '直接' },
      { id: 'ask-key', label: '钥匙为什么只有一把？', tone: '观察' },
      { id: 'leave-bag', label: '我先把包放下，再下来和你聊。', tone: '缓和' },
    ],
  },
  {
    npcLine:
      '岚把钥匙放在柜台上，没有松手。\n“上一个住进那间房的人，说第二天会回来。后来只回来了一双鞋。”',
    options: [
      { id: 'promise', label: '我答应你，天亮前一定下来。', tone: '承诺' },
      { id: 'question', label: '那双鞋是谁的？', tone: '追问' },
      { id: 'refuse', label: '我不做自己做不到的保证。', tone: '克制' },
    ],
  },
  {
    npcLine:
      '楼上传来了两下很轻的敲墙声。岚没有看楼梯。\n“如果你听见有人叫你的名字，不要答。至少在我把电闸修好之前，不要答。”',
    options: [
      { id: 'trust', label: '我信你。你在这里守了多久？', tone: '信任' },
      { id: 'doubt', label: '你到底是在保护我，还是不想让我上楼？', tone: '怀疑' },
      { id: 'help', label: '我懂一点电路，可以帮你。', tone: '合作' },
    ],
  },
  {
    npcLine:
      '岚的眼神第一次有了变化。她把钥匙推到你面前。\n“记住你刚才的选择。这里不缺活着的人，缺的是愿意回来把话说完的人。”',
    options: [
      { id: 'return', label: '我会回来。下次你还认得我吗？', tone: '约定' },
      { id: 'stay', label: '今晚我就在大厅等天亮。', tone: '陪伴' },
      { id: 'truth', label: '如果我发现了真相，我还是会下来。', tone: '承诺' },
    ],
  },
]

export const secondNightFallbackBeats = [
  {
    npcLine:
      '岚推开地下室的门。霉味和电流声一起涌出来。\n“信号不是从外面来的。它一直在旅馆下面。”',
    options: [
      { id: 'listen', label: '先别动，我把频率记下来。', tone: '合作' },
      { id: 'ask', label: '你早就知道，却一直没告诉我？', tone: '怀疑' },
      { id: 'wire', label: '我来接上线。你帮我看着门。', tone: '信任' },
    ],
  },
  {
    npcLine:
      '旧电台忽然亮了。沙沙声里，有人在反复念一个名字。\n岚的手停在开关上。\n“这不是录音。至少，不是今晚第一次播放。”',
    options: [
      { id: 'name', label: '那个名字是谁？', tone: '追问' },
      { id: 'reply', label: '让我回应它。', tone: '直接' },
      { id: 'lan-choice', label: '先由你决定要不要关掉。', tone: '信任' },
    ],
  },
  {
    npcLine:
      '楼上传来第三把椅子的拖动声。可你记得，大厅里只有两把。\n岚压低声音：“别上楼。现在开始，不要相信你听到的脚步。”',
    options: [
      { id: 'stay', label: '我留在这里继续听频率。', tone: '克制' },
      { id: 'check', label: '我必须上楼确认。', tone: '直接' },
      { id: 'protect', label: '你跟我一起上去。', tone: '信任' },
    ],
  },
  {
    npcLine:
      '电台里终于传来一句完整的话：“不要让守夜人离开旅馆。”\n岚听见后没有惊讶。她只是看着你。\n“现在你知道了。还要我跟你走吗？”',
    options: [
      { id: 'leave-together', label: '要。我们一起离开。', tone: '约定' },
      { id: 'stay-together', label: '不走。先把这里的事查完。', tone: '陪伴' },
      { id: 'alone', label: '你留下。我去找信号源头。', tone: '克制' },
    ],
  },
]

export function createInitialSession() {
  return {
    version: 1,
    phase: 'active',
    round: 0,
    trust: 1,
    facts: [],
    preferences: [],
    promises: [],
    history: [{ role: 'npc', text: openingLine }],
    lastLine: openingLine,
    options: openingChoices,
    chapter: 1,
    clues: [],
    lastClue: '',
    startedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export function loadSession() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    if (!parsed || parsed.version !== 1) return null
    return {
      ...parsed,
      chapter: parsed.chapter || 1,
      clues: Array.isArray(parsed.clues) ? parsed.clues : [],
      lastClue: parsed.lastClue || '',
    }
  } catch {
    return null
  }
}

export function saveSession(session) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY)
}

function addMemory(list, values) {
  const normalize = (text) =>
    String(text)
      .replace(/^(玩家|我)/, '')
      .replace(/[，。！？,.!?\s]/g, '')
      .trim()

  const result = [...list]
  const seen = new Set(result.map(normalize))
  for (const value of Array.isArray(values) ? values : []) {
    const text = String(value ?? '').trim()
    const key = normalize(text)
    if (!text || !key || seen.has(key)) continue
    result.push(text)
    seen.add(key)
  }
  return result.slice(-8)
}

export function mergeMemory(session, patch) {
  const round = session.round + 1
  const trust = Math.max(
    0,
    Math.min(5, session.trust + Number(patch.trustDelta || 0)),
  )
  return {
    ...session,
    round,
    trust,
    facts: addMemory(session.facts, patch.newMemories?.facts),
    preferences: addMemory(session.preferences, patch.newMemories?.preferences),
    promises: addMemory(session.promises, patch.newMemories?.promises),
    clues: addMemory(session.clues || [], patch.clue ? [patch.clue] : []),
    history: [
      ...session.history,
      { role: 'player', text: patch.playerChoice },
      { role: 'npc', text: patch.npcLine },
    ].slice(-12),
    lastLine: patch.npcLine,
    lastClue: patch.clue || '',
    options: patch.ending ? [] : patch.options,
    phase: patch.ending || round >= 5 ? 'complete' : 'active',
    updatedAt: new Date().toISOString(),
  }
}

export function createFallbackReply(session, choice) {
  const nextRound = session.round + 1
  const chapter = session.chapter || 1
  if (nextRound >= 5) {
    return {
      playerChoice: choice.label,
      npcLine: chapter === 1
        ? '岚没有说再见。她只是把“营业中”的牌子翻了过去。\n收音机里有人轻轻叫了一声你的名字。'
        : '门外没有脚步。只有天光从地下室的缝隙里落下来。\n岚把电台的最后一盘磁带交给了你，却没有松开手。',
      options: [],
      trustDelta: 1,
      newMemories: {
        facts: [],
        preferences: [],
        promises: [choice.label],
      },
      clue: chapter === 1 ? '收音机在呼唤玩家' : '岚握住了那盘磁带',
      ending: true,
    }
  }

  const beats = chapter === 2 ? secondNightFallbackBeats : fallbackBeats
  const beat = beats[Math.min(nextRound - 1, beats.length - 1)]
  return {
    playerChoice: choice.label,
    npcLine: beat.npcLine,
    options: beat.options,
    trustDelta: choice.tone === '怀疑' ? -1 : 1,
    newMemories: {
      facts: [choice.label],
      preferences: choice.tone ? [choice.tone] : [],
      promises: choice.tone === '承诺' || choice.tone === '约定' ? [choice.label] : [],
    },
    clue: `${chapterMeta[chapter].beats[Math.min(nextRound - 1, 4)].title}：${choice.label}`,
    ending: false,
  }
}

export function createSecondNight(session) {
  const now = new Date().toISOString()
  return {
    ...session,
    chapter: 2,
    phase: 'active',
    round: 0,
    clues: session.clues || [],
    lastClue: '',
    history: [
      ...session.history,
      { role: 'npc', text: secondNightLine },
    ].slice(-12),
    lastLine: secondNightLine,
    options: secondNightChoices,
    updatedAt: now,
  }
}

export function memorySummary(session) {
  const promise = session.promises.at(-1)
  const fact = session.facts.at(-1)
  const clueText = (session.clues || []).at(-1)
  if (session.chapter === 2) {
    if (session.trust >= 4) {
      return clueText
        ? `岚最终愿意相信你。你们一起记住了地下频率里留下的线索：“${clueText}”。`
        : '第二夜结束时，岚站到了你这一边。她愿意和你一起离开。'
    }
    return '电台仍然在地下运转。岚没有给出答案，只答应下一次见面时再多说一点。'
  }
  if (session.trust >= 4) {
    return promise
      ? `岚相信你还会回来。她记住了你的承诺：“${promise}”。`
      : '岚开始把你当作可以再次见面的人，而不只是一个躲灰的陌生人。'
  }
  if (session.trust >= 2) {
    return fact
      ? `岚没有完全相信你，但记住了你说过的那句话：“${fact}”。`
      : '岚对你的态度有所缓和。她仍保留着戒心。'
  }
  return '岚没有挽留你。门关上前，她似乎已经把你归进了不会回来的人。'
}

export function memoryTitle(session) {
  if (session.chapter === 2 && session.trust >= 4) return '共同守夜的人'
  if (session.trust >= 4) return '被记住的客人'
  if ((session.clues || []).length >= 2) return '听见灰声的人'
  if (session.trust >= 2) return '尚未离开的名字'
  return '没有留下姓名的人'
}
