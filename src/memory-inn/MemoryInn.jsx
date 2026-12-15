import { useEffect, useMemo, useState } from 'react'
import {
  chapterMeta,
  clearSession,
  createFallbackReply,
  createInitialSession,
  createSecondNight,
  loadSession,
  memorySummary,
  memoryTitle,
  mergeMemory,
  NPC_NAME,
  saveSession,
} from './story.js'

const positiveTones = new Set(['坦白', '信任', '合作', '陪伴', '承诺', '约定', '缓和', '直接'])
const negativeTones = new Set(['怀疑', '回避', '拒绝'])

function strengthenMemory(patch, choice) {
  const shouldRememberPromise = /答应|回来|约定|承诺/.test(choice.label)
  const inferredTrust = positiveTones.has(choice.tone)
    ? 1
    : negativeTones.has(choice.tone)
      ? -1
      : 0

  return {
    ...patch,
    trustDelta: patch.trustDelta || inferredTrust,
    newMemories: {
      facts: [...(patch.newMemories?.facts || []), choice.label],
      preferences: [...(patch.newMemories?.preferences || []), choice.tone].filter(Boolean),
      promises: [
        ...(patch.newMemories?.promises || []),
        ...(shouldRememberPromise ? [choice.label] : []),
      ],
    },
  }
}

const Arrow = () => (
  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none">
    <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)

const Restart = () => (
  <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none">
    <path
      d="M20 11a8 8 0 1 0-2.2 5.5M20 4v7h-7"
      stroke="currentColor"
      strokeWidth="1.3"
    />
  </svg>
)

function WardenPortrait({ speaking = false }) {
  return (
    <div className={`warden-portrait ${speaking ? 'is-speaking' : ''}`}>
      <svg viewBox="0 0 560 760" role="img" aria-label="守夜人岚的抽象人物剪影">
        <defs>
          <radialGradient id="warden-light" cx="52%" cy="29%" r="58%">
            <stop offset="0%" stopColor="#d9ff65" stopOpacity=".17" />
            <stop offset="45%" stopColor="#95663f" stopOpacity=".11" />
            <stop offset="100%" stopColor="#090b0b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="warden-coat" x1="130" y1="400" x2="450" y2="760">
            <stop offset="0%" stopColor="#20241e" />
            <stop offset="55%" stopColor="#111410" />
            <stop offset="100%" stopColor="#080909" />
          </linearGradient>
        </defs>
        <rect width="560" height="760" fill="url(#warden-light)" />
        <g opacity=".16" stroke="#d6d2c4" strokeWidth=".7">
          {Array.from({ length: 9 }).map((_, index) => (
            <line key={`h-${index}`} x1="0" x2="560" y1={80 + index * 76} y2={80 + index * 76} />
          ))}
          {Array.from({ length: 7 }).map((_, index) => (
            <line key={`v-${index}`} y1="0" y2="760" x1={50 + index * 78} x2={50 + index * 78} />
          ))}
        </g>
        <circle cx="280" cy="300" r="188" fill="none" stroke="#d9ff65" strokeOpacity=".11" />
        <circle cx="280" cy="300" r="230" fill="none" stroke="#d6d2c4" strokeOpacity=".07" />
        <path
          d="M185 326c0-93 38-154 96-154 61 0 98 60 98 154 0 35-13 74-38 110-20 28-40 40-61 40-27 0-54-24-73-57-15-26-22-58-22-93Z"
          fill="#111310"
          stroke="#59604f"
          strokeWidth="1.2"
        />
        <path
          d="M190 292c4-84 36-124 91-124 54 0 89 41 91 124-27-15-51-20-91-20-38 0-63 5-91 20Z"
          fill="#070808"
          stroke="#495043"
          strokeWidth="1.2"
        />
        <path
          d="M203 295c-37 6-47 43-22 70M357 295c38 3 49 40 25 69"
          fill="none"
          stroke="#4a5144"
          strokeWidth="1.2"
        />
        <path
          d="M236 294c13 5 28 5 42 0M305 294c12 5 25 5 37 0M270 313c5 11 5 22 0 31"
          fill="none"
          stroke="#d9ff65"
          strokeOpacity=".7"
          strokeWidth="1.2"
        />
        <path
          d="M248 357c21 11 47 11 68-1"
          fill="none"
          stroke="#7b846d"
          strokeOpacity=".9"
          strokeWidth="1"
        />
        <path
          d="M282 404v82M226 489c38 22 77 22 116 0M177 546c-46 45-68 118-75 214h356c-8-97-31-170-78-215-35-33-68-47-109-47-39 0-75 16-94 48Z"
          fill="url(#warden-coat)"
          stroke="#3a4137"
          strokeWidth="1.2"
        />
        <path
          d="M223 486c7 71 113 71 123-1l-21-4c-21 28-59 28-81 1l-21 4Z"
          fill="#151813"
          stroke="#59604f"
          strokeWidth="1"
        />
        <path
          d="M205 506c51 37 101 37 157-2M174 601l37 89M396 602l-35 88"
          fill="none"
          stroke="#68735d"
          strokeOpacity=".45"
          strokeDasharray="2 8"
        />
        <path
          d="M46 83h62M46 83v18M514 678H452M514 678v-18"
          stroke="#d6d2c4"
          strokeOpacity=".35"
        />
        <text x="46" y="118" fill="#8f948a" fontSize="9" letterSpacing="3">
          WARDEN / LAN
        </text>
        <text x="514" y="650" fill="#8f948a" fontSize="9" textAnchor="end" letterSpacing="3">
          NO SIGNAL
        </text>
        <circle cx="448" cy="210" r="4" fill="#d9ff65" />
      </svg>
      <div className="warden-scan" />
    </div>
  )
}

function Header({ onHome, apiMode, chapter = 1 }) {
  return (
    <header className="memory-header">
      <a className="memory-brand" href={import.meta.env.BASE_URL}>
        <span className="memory-brand-mark">M</span>
        <span>
          <strong>MEMORY INN</strong>
          <small>AN INTERACTIVE STORY</small>
        </span>
      </a>
      <div className="memory-header-center">
        <span>AFTER BLACKOUT / DAY {chapter === 2 ? 138 : 137}</span>
        <span>CHAPTER 0{chapter}</span>
      </div>
      <div className="memory-header-actions">
        <span className={`memory-api-mode mode-${apiMode}`}>
          <i />
          {apiMode === 'live' ? 'AI CONNECTED' : apiMode === 'fallback' ? 'LOCAL FALLBACK' : 'READY'}
        </span>
        <button type="button" onClick={onHome}>
          返回网站
          <Arrow />
        </button>
      </div>
    </header>
  )
}

function SavedMemory({ session, onContinue, onCard, onNextChapter, onNew }) {
  const firstNightComplete = session.phase === 'complete' && session.chapter !== 2
  return (
    <div className="saved-memory">
      <div className="saved-memory-head">
        <span>FOUND / 上次访问</span>
        <span>{new Date(session.updatedAt).toLocaleDateString('zh-CN')}</span>
      </div>
      <p>
        {NPC_NAME}记住了{' '}
        {session.facts.length +
          session.preferences.length +
          session.promises.length +
          (session.clues || []).length}{' '}
        条关于你的信息。
      </p>
      <div className="saved-memory-stats">
        <span>信任 {session.trust}/5</span>
        <span>第 {session.round}/5 轮</span>
        <span>{session.phase === 'complete' ? '本轮已结束' : '还有未说完的话'}</span>
      </div>
      <div className="saved-memory-actions">
        {firstNightComplete ? (
          <button type="button" onClick={onNextChapter}>
            进入第二夜
            <Arrow />
          </button>
        ) : session.phase === 'complete' ? (
          <button type="button" onClick={onCard}>
            查看上次记忆
            <Arrow />
          </button>
        ) : (
          <button type="button" onClick={onContinue}>
            继续上次对话
            <Arrow />
          </button>
        )}
        <button className="memory-reset-button" type="button" onClick={onNew}>
          <Restart />
          新的夜晚
        </button>
      </div>
    </div>
  )
}

function Cover({ session, onNew, onContinue, onCard, onNextChapter }) {
  return (
    <main className="memory-cover">
      <div className="cover-grid" aria-hidden="true" />
      <div className="cover-copy">
        <div className="cover-kicker">
          <span />
          POST-APOCALYPTIC AI NARRATIVE / PROTOTYPE
        </div>
        <h1>
          记忆
          <em>旅馆。</em>
        </h1>
        <p>
          灰烬落下以后，语言成了最稀缺的东西。
          <br />
          今夜，守夜人会记住你说的哪一句话？
        </p>

        {session?.history?.length > 1 ? (
          <SavedMemory
            session={session}
            onContinue={onContinue}
            onCard={onCard}
            onNextChapter={onNextChapter}
            onNew={onNew}
          />
        ) : (
          <button className="memory-enter" type="button" onClick={onNew}>
            <span>
              推门进入
              <small>本次选择会保存在当前浏览器</small>
            </span>
            <Arrow />
          </button>
        )}
      </div>

      <div className="cover-visual">
        <div className="cover-scene-label">
          <span>SCENE 01</span>
          <span>THE EMBER INN</span>
        </div>
        <WardenPortrait />
        <div className="cover-visual-bottom">
          <span>岚 / WARDEN</span>
          <span>“先告诉我，你身上有没有会响的东西？”</span>
        </div>
      </div>

      <div className="cover-side-note">
        <span>虚构故事</span>
        <span>AI 角色记忆实验</span>
        <span>2026</span>
      </div>
    </main>
  )
}

function TrustMeter({ trust }) {
  return (
    <div className="trust-meter">
      <div className="trust-label">
        <span>TRUST</span>
        <strong>{trust} / 5</strong>
      </div>
      <div className="trust-track">
        {Array.from({ length: 5 }).map((_, index) => (
          <span className={index < trust ? 'is-filled' : ''} key={index} />
        ))}
      </div>
    </div>
  )
}

function MemoryChips({ session }) {
  const memories = [
    ...session.facts.slice(-2).map((text) => ({ type: 'FACT', text })),
    ...session.preferences.slice(-1).map((text) => ({ type: 'TONE', text })),
    ...session.promises.slice(-1).map((text) => ({ type: 'PROMISE', text })),
    ...(session.clues || []).slice(-2).map((text) => ({ type: 'CLUE', text })),
  ]

  if (!memories.length) {
    return <p className="no-memory">岚还没有把你告诉她的信息留下来。</p>
  }

  return (
    <div className="memory-chips">
      {memories.map((memory) => (
        <div key={`${memory.type}-${memory.text}`}>
          <span>{memory.type}</span>
          <p>{memory.text}</p>
        </div>
      ))}
    </div>
  )
}

function Game({ session, busy, error, onChoose, onHome }) {
  const lastPlayer = [...session.history].reverse().find((item) => item.role === 'player')
  const chapter = chapterMeta[session.chapter || 1]
  const currentEvent = chapter.beats[Math.min(session.round, chapter.beats.length - 1)]
  const returnLine = useMemo(() => {
    if (session.round === 0 || session.phase === 'complete') return null
    const lastFact = session.lastClue || session.facts.at(-1)
    return lastFact
      ? `她记得上一轮留下的线索：“${lastFact}”`
      : '她记得你回来过。'
  }, [session])

  return (
    <main className="memory-game">
      <section className="game-visual">
        <div className="game-scene-grid" aria-hidden="true" />
        <div className="game-scene-title">
          <span>{chapter.label}</span>
          <small>{chapter.title || '仍在营业'}</small>
        </div>
        <WardenPortrait speaking={busy} />
        <div className="game-visual-caption">
          <div>
            <span>CHARACTER</span>
            <strong>岚</strong>
          </div>
          <div>
            <span>LOCATION</span>
            <strong>余烬旅馆</strong>
          </div>
        </div>
      </section>

      <section className="dialogue-panel">
        <div className="dialogue-head">
          <div>
            <span>NIGHT 0{session.chapter || 1} / EVENT {String(session.round + 1).padStart(2, '0')} OF 05</span>
            <strong>停电后第 {session.chapter === 2 ? 138 : 137} 天</strong>
          </div>
          <button type="button" onClick={onHome}>
            离开
          </button>
        </div>

        <TrustMeter trust={session.trust} />

        <div className="scene-objective">
          <div>
            <span>本夜目标</span>
            <p>{chapter.objective}</p>
          </div>
          <div>
            <span>当前事件</span>
            <strong>{currentEvent.title}</strong>
            <p>{currentEvent.objective}</p>
          </div>
        </div>

        {returnLine && <div className="return-note">{returnLine}</div>}

        <div className="dialogue-transcript">
          {lastPlayer && (
            <div className="player-line">
              <span>你</span>
              <p>{lastPlayer.text}</p>
            </div>
          )}
          <div className="npc-line">
            <span>{NPC_NAME}</span>
            <p>{session.lastLine}</p>
          </div>
        </div>

        {error && <div className="memory-error">{error}</div>}

        <div className="dialogue-options">
          <div className="options-label">
            <span>你的回应</span>
            <span>{busy ? '岚正在判断你的话' : '选择会改变她记住的事'}</span>
          </div>
          {(session.options || []).map((option, index) => (
            <button
              type="button"
              disabled={busy}
              onClick={() => onChoose(option)}
              key={option.id || index}
            >
              <span className="option-index">0{index + 1}</span>
              <span>{option.label}</span>
              <small>{option.tone}</small>
            </button>
          ))}
        </div>

        <div className="memory-inspect">
          <span>MEMORY TRACE / 她正在记住</span>
          <MemoryChips session={session} />
        </div>
      </section>
    </main>
  )
}

function MemoryCard({ session, onReturn, onNextChapter, onNew }) {
  const summary = memorySummary(session)
  const title = memoryTitle(session)
  const canContinue = session.chapter !== 2

  return (
    <main className="memory-card-screen">
      <div className="memory-card-orbit" aria-hidden="true" />
      <div className="memory-card-kicker">
        <span>SESSION COMPLETE</span>
        <span>MEMORY ARCHIVED</span>
      </div>
      <div className="memory-card">
        <div className="memory-card-head">
          <span>MEMORY / 001</span>
          <span>{new Date(session.updatedAt).toLocaleString('zh-CN')}</span>
        </div>
        <p className="memory-card-eyebrow">岚对你的记忆</p>
        <h1>{title}</h1>
        <p className="memory-card-summary">{summary}</p>

        <div className="memory-card-grid">
          <div>
            <span>信任值</span>
            <strong>{session.trust} / 5</strong>
          </div>
          <div>
            <span>对话轮次</span>
            <strong>{session.round} / 5</strong>
          </div>
          <div>
            <span>记忆条目</span>
            <strong>
              {session.facts.length +
                session.preferences.length +
                session.promises.length +
                (session.clues || []).length}
            </strong>
          </div>
        </div>

        <div className="memory-card-details">
          <div>
            <span>FACTS / 事实</span>
            <ul>
              {session.facts.length ? (
                session.facts.map((fact) => <li key={fact}>{fact}</li>)
              ) : (
                <li>没有留下明确事实</li>
              )}
            </ul>
          </div>
          <div>
            <span>PROMISES / 承诺</span>
            <ul>
              {session.promises.length ? (
                session.promises.map((promise) => <li key={promise}>{promise}</li>)
              ) : (
                <li>没有未完成的约定</li>
              )}
            </ul>
          </div>
          <div>
            <span>CLUES / 线索</span>
            <ul>
              {(session.clues || []).length ? (
                session.clues.map((clue) => <li key={clue}>{clue}</li>)
              ) : (
                <li>没有找到可用于后续的线索</li>
              )}
            </ul>
          </div>
        </div>
        <div className="memory-card-seal">
          <span>MI</span>
          <small>THE INN REMEMBERS</small>
        </div>
      </div>
      <div className="memory-card-actions">
        {canContinue ? (
          <button type="button" onClick={onNextChapter}>
            进入第二夜
            <Arrow />
          </button>
        ) : (
          <button type="button" onClick={onReturn}>
            返回旅馆门口
            <Arrow />
          </button>
        )}
        <button type="button" onClick={onNew}>
          <Restart />
          覆盖记忆，重新开始
        </button>
      </div>
      <p className="memory-card-note">
        这个故事和你记住的内容只保存在当前浏览器中。
      </p>
    </main>
  )
}

function Footer() {
  return (
    <footer className="memory-footer">
      <span>MEMORY INN / BY 姚端</span>
      <span>AI CHARACTER MEMORY EXPERIMENT</span>
      <span>ALL EVENTS FICTIONAL</span>
    </footer>
  )
}

function MemoryInn() {
  const [session, setSession] = useState(() => loadSession())
  const [screen, setScreen] = useState('cover')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [apiMode, setApiMode] = useState(session?.history?.length > 1 ? 'live' : 'ready')

  useEffect(() => {
    if (session) saveSession(session)
  }, [session])

  const goHome = () => {
    window.location.href = import.meta.env.BASE_URL
  }

  const startNew = () => {
    const next = createInitialSession()
    setSession(next)
    setApiMode('ready')
    setError('')
    setScreen('game')
  }

  const continueSession = () => {
    setError('')
    setScreen('game')
  }

  const showMemory = () => {
    setScreen('card')
  }

  const startNextChapter = () => {
    if (!session) return
    const next = createSecondNight(session)
    setSession(next)
    setApiMode('live')
    setError('')
    setScreen('game')
  }

  const choose = async (choice) => {
    if (!session || busy) return
    setBusy(true)
    setError('')

    let patch
    let nextMode = 'live'
    try {
      const response = await fetch('/api/memory', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          round: session.round + 1,
          chapter: session.chapter || 1,
          trust: session.trust,
          playerChoice: choice.label,
          objective: chapterMeta[session.chapter || 1].objective,
          eventTitle:
            chapterMeta[session.chapter || 1].beats[
              Math.min(session.round, chapterMeta[session.chapter || 1].beats.length - 1)
            ].title,
          memory: {
            facts: session.facts,
            preferences: session.preferences,
            promises: session.promises,
            clues: session.clues || [],
          },
          history: session.history,
        }),
      })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || '叙事服务暂时不可用。')
      patch = payload
    } catch (requestError) {
      patch = createFallbackReply(session, choice)
      nextMode = 'fallback'
      setError('AI 叙事暂不可用，本轮由本地剧情继续。')
    }

    const next = mergeMemory(session, {
      ...strengthenMemory(patch, choice),
      playerChoice: choice.label,
    })
    setSession(next)
    setApiMode(nextMode)
    setBusy(false)
    if (next.phase === 'complete') {
      window.setTimeout(() => setScreen('card'), 900)
    }
  }

  const newNight = () => {
    if (session?.history?.length > 1) {
      const confirmed = window.confirm('开始新的夜晚会覆盖当前保存的记忆。继续吗？')
      if (!confirmed) return
    }
    clearSession()
    startNew()
  }

  return (
    <div className="memory-page">
      <div className="memory-noise" aria-hidden="true" />
      <Header onHome={goHome} apiMode={apiMode} chapter={session?.chapter || 1} />

      {screen === 'cover' && (
        <Cover
          session={session}
          onNew={newNight}
          onContinue={continueSession}
          onCard={showMemory}
          onNextChapter={startNextChapter}
        />
      )}
      {screen === 'game' && session && (
        <Game
          session={session}
          busy={busy}
          error={error}
          onChoose={choose}
          onHome={() => setScreen('cover')}
        />
      )}
      {screen === 'card' && session && (
        <MemoryCard
          session={session}
          onReturn={() => setScreen('cover')}
          onNextChapter={startNextChapter}
          onNew={newNight}
        />
      )}

      <Footer />
    </div>
  )
}

export default MemoryInn
