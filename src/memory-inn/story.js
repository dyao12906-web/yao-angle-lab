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
    startedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
}

export function loadSession() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    if (!parsed || parsed.version !== 1) return null
    return parsed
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
    history: [
      ...session.history,
      { role: 'player', text: patch.playerChoice },
      { role: 'npc', text: patch.npcLine },
    ].slice(-12),
    lastLine: patch.npcLine,
    options: patch.ending ? [] : patch.options,
    phase: patch.ending || round >= 5 ? 'complete' : 'active',
    updatedAt: new Date().toISOString(),
  }
}

export function createFallbackReply(session, choice) {
  const nextRound = session.round + 1
  if (nextRound >= 5) {
    return {
      playerChoice: choice.label,
      npcLine:
        '岚没有说再见。她只是把“营业中”的牌子翻了过去。\n“灯会亮到天亮。你来过，这件事我会记得。”',
      options: [],
      trustDelta: 1,
      newMemories: {
        facts: [],
        preferences: [],
        promises: [choice.label],
      },
      ending: true,
    }
  }

  const beat = fallbackBeats[Math.min(nextRound - 1, fallbackBeats.length - 1)]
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
    ending: false,
  }
}

export function memorySummary(session) {
  const promise = session.promises.at(-1)
  const fact = session.facts.at(-1)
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
  if (session.trust >= 4) return '被记住的客人'
  if (session.trust >= 2) return '尚未离开的名字'
  return '没有留下姓名的人'
}
