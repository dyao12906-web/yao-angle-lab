import { useEffect, useRef, useState } from 'react'
import { ThreeGame } from './game/ThreeGame.js'

const PROFILE_KEY = 'greyline-3d-profile-v1'
const LOADOUTS = {
  silent: {
    name: '静音鞋垫',
    tag: 'STEALTH',
    description: '移动噪音降低 38%，适合绕开巡逻和搜索。',
  },
  carrier: {
    name: '加固背带',
    tag: 'CARGO',
    description: '负重对速度的影响降低约 47%，适合多拿高价值物资。',
  },
}
const INITIAL_STATE = {
  timeLeft: 150,
  loot: 0,
  requiredCores: 2,
  weight: 0,
  lootValue: 0,
  noise: 0,
  interaction: '',
  alert: 'QUIET',
  flashlight: true,
  hidden: false,
  loadout: 'silent',
  stunAmmo: 2,
  stunFlash: false,
  logs: ['进入封锁区。尽量别让手电照到守卫。'],
}

function loadProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || '{}')
  } catch {
    return {}
  }
}

function saveProfile(profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
}

function Arrow() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function HomeLink() {
  return (
    <a className="g3-home" href={import.meta.env.BASE_URL}>
      <span>Y</span>
      返回个人网站
    </a>
  )
}

function Menu({ onStart, profile, loadout, setLoadout }) {
  return (
    <div className="g3-menu">
      <div className="g3-noise" />
      <header className="g3-menu-header">
        <HomeLink />
        <span>FIRST-PERSON STEALTH / BUILD 03</span>
        <span>POINTER LOCK REQUIRED</span>
      </header>

      <div className="g3-menu-body">
        <section className="g3-menu-copy">
          <div className="g3-kicker">
            <i />
            ORIGINAL FIRST-PERSON EXTRACTION
          </div>
          <h1>
            灰线
            <em>FIRST CONTACT</em>
          </h1>
          <p>
            封控旅馆已经断电。
            <br />
            你还听得到信号，但守卫也听得到你。
          </p>

          <div className="g3-brief">
            <div>
              <span>任务</span>
              <strong>回收 2 枚数据核心</strong>
            </div>
            <div>
              <span>时限</span>
              <strong>150 秒</strong>
            </div>
            <div>
              <span>风险</span>
              <strong>手电暴露位置</strong>
            </div>
          </div>

          <div className="g3-loadout">
            <div className="g3-loadout-head">
              <span>LOADOUT / 行动装备</span>
              <span>二选一</span>
            </div>
            <div className="g3-loadout-options">
              {Object.entries(LOADOUTS).map(([key, item]) => (
                <button
                  className={loadout === key ? 'is-active' : ''}
                  type="button"
                  onClick={() => setLoadout(key)}
                  key={key}
                >
                  <span>{item.tag}</span>
                  <strong>{item.name}</strong>
                  <small>{item.description}</small>
                </button>
              ))}
            </div>
          </div>

          <button className="g3-start" type="button" onClick={onStart}>
            <span>
              进入封锁区
              <small>点击后需要再点击画面锁定鼠标</small>
            </span>
            <Arrow />
          </button>

          <div className="g3-profile">
            <span>行动 {profile.runs || 0}</span>
            <span>撤离 {profile.successes || 0}</span>
            <span>最高评分 {profile.bestScore || 0}</span>
            <span>累计价值 {profile.totalValue || 0}</span>
          </div>
        </section>

        <section className="g3-viewfinder">
          <div className="g3-grid" />
          <div className="g3-scene-label">
            <span>CAMERA / PLAYER 01</span>
            <span>NO SIGNAL</span>
          </div>
          <div className="g3-corridor">
            <div className="g3-wall g3-wall-left" />
            <div className="g3-wall g3-wall-right" />
            <div className="g3-door">
              <span>207</span>
            </div>
            <div className="g3-guard-shadow">
              <span />
              <i />
            </div>
            <div className="g3-core-signal">◆</div>
          </div>
          <div className="g3-crosshair">+</div>
          <div className="g3-viewfinder-meta">
            <span>WASD / MOVE</span>
            <span>MOUSE / LOOK</span>
            <span>F / LIGHT</span>
          </div>
        </section>
      </div>

      <footer className="g3-menu-footer">
        <span>WASD 移动</span>
        <span>SHIFT 奔跑</span>
        <span>C 蹲伏</span>
        <span>E 搜刮 / 撤离</span>
        <span>左键 电击</span>
        <span>F 手电</span>
        <span>P 暂停</span>
      </footer>
    </div>
  )
}

function Hud({ state, onPause, onHome }) {
  const alertClass = state.alert.toLowerCase()
  return (
    <div className="g3-hud">
      <div className="g3-hud-top">
        <button type="button" onClick={onHome}>← 任务简报</button>
        <div className="g3-location">
          <span>SECTOR 07</span>
          <strong>封控旅馆</strong>
        </div>
        <div className={`g3-alert alert-${alertClass}`}>
          <span>ALERT</span>
          <strong>{state.alert}</strong>
        </div>
        <div className="g3-timer">
          <span>EXTRACTION WINDOW</span>
          <strong>
            {String(Math.floor(state.timeLeft / 60)).padStart(2, '0')}:
            {String(Math.ceil(state.timeLeft % 60)).padStart(2, '0')}
          </strong>
        </div>
        <button type="button" className="g3-pause-button" onClick={onPause}>
          P / PAUSE
        </button>
      </div>

      <div className={`g3-crosshair ${state.stunFlash ? 'is-firing' : ''}`} aria-hidden="true">
        <span />
      </div>

      {state.hidden && (
        <div className="g3-hidden-state">
          <span>CONCEALED</span>
          <strong>你正在藏身</strong>
          <small>按 E 离开 · 守卫暂时看不见你</small>
        </div>
      )}

      <aside className="g3-objective">
        <span>OBJECTIVE / 当前目标</span>
        <strong>回收数据核心</strong>
        <div className="g3-core-count">
          {Array.from({ length: state.requiredCores }).map((_, index) => (
            <i className={index < state.loot ? 'is-filled' : ''} key={index} />
          ))}
          <span>{state.loot} / {state.requiredCores}</span>
        </div>
        <p>负重 {state.weight.toFixed(1)} KG · 价值 {state.lootValue}</p>
      </aside>

      <aside className="g3-log">
        <span>FIELD LOG / 现场记录</span>
        {state.logs.map((log, index) => (
          <p key={`${log}-${index}`}>{log}</p>
        ))}
      </aside>

      <div className="g3-loadout-chip">
        <span>LOADOUT</span>
        <strong>{LOADOUTS[state.loadout]?.name || LOADOUTS.silent.name}</strong>
        <span>STUN {state.stunAmmo}/2</span>
      </div>

      <div className="g3-interaction">
        {state.interaction && <span>[E] {state.interaction}</span>}
      </div>

      <div className="g3-bottom">
        <div className="g3-controls">
          <span><b>WASD</b> 移动</span>
          <span><b>SHIFT</b> 奔跑</span>
          <span><b>C</b> 蹲伏</span>
          <span><b>E</b> 交互</span>
          <span><b>LMB</b> 电击</span>
        </div>
        <div className="g3-sensors">
          <span>NOISE</span>
          <div><i style={{ width: `${state.noise}%` }} /></div>
          <span>LIGHT {state.flashlight ? 'ON' : 'OFF'}</span>
          <span>VALUE {state.lootValue}</span>
        </div>
      </div>
    </div>
  )
}

function Result({ result, profile, onRetry, onMenu }) {
  const success = result.type === 'success'
  return (
    <div className={`g3-result ${success ? 'is-success' : 'is-failure'}`}>
      <div className="g3-result-grid" />
      <span>{success ? 'EXTRACTION COMPLETE' : 'OPERATION TERMINATED'}</span>
      <h2>{success ? '信号已带出。' : '你没能离开。'}</h2>
      <p>{result.reason}</p>
      <div className="g3-result-stats">
        <div><span>物资</span><strong>{result.loot}</strong></div>
        <div><span>价值</span><strong>{result.lootValue}</strong></div>
        <div><span>剩余时间</span><strong>{Math.ceil(result.timeLeft)}s</strong></div>
        <div><span>评分</span><strong>{result.score}</strong></div>
      </div>
      <div className="g3-result-profile">
        <span>累计成功撤离</span>
        <strong>{profile.successes || 0}</strong>
        <span>最高评分</span>
        <strong>{profile.bestScore || 0}</strong>
        <span>累计价值</span>
        <strong>{profile.totalValue || 0}</strong>
      </div>
      <div className="g3-result-actions">
        <button type="button" onClick={onRetry}>再次进入 <Arrow /></button>
        <button type="button" onClick={onMenu}>返回任务简报</button>
      </div>
    </div>
  )
}

function Greyline3D() {
  const hostRef = useRef(null)
  const gameRef = useRef(null)
  const [screen, setScreen] = useState('menu')
  const [state, setState] = useState(INITIAL_STATE)
  const [result, setResult] = useState(null)
  const [paused, setPaused] = useState(false)
  const [locked, setLocked] = useState(false)
  const [loadout, setLoadout] = useState('silent')
  const [profile, setProfile] = useState(() => loadProfile())

  const destroyGame = () => {
    gameRef.current?.destroy()
    gameRef.current = null
  }

  useEffect(() => () => destroyGame(), [])

  useEffect(() => {
    if (screen !== 'playing' || !hostRef.current || gameRef.current) return
    const game = new ThreeGame(hostRef.current, {
      onState: setState,
      onPauseChange: setPaused,
      onLockChange: setLocked,
      onEnd: (runResult) => {
        const current = loadProfile()
        const nextProfile = {
          runs: (current.runs || 0) + 1,
          successes: (current.successes || 0) + (runResult.type === 'success' ? 1 : 0),
          bestScore: Math.max(current.bestScore || 0, runResult.score || 0),
          totalValue:
            (current.totalValue || 0) +
            (runResult.type === 'success' ? runResult.lootValue || 0 : 0),
        }
        saveProfile(nextProfile)
        setProfile(nextProfile)
        setResult(runResult)
        setScreen('result')
      },
    }, { loadout })
    gameRef.current = game
    if (import.meta.env.DEV) window.__GREYLINE3D_GAME__ = game
    window.setTimeout(() => game.requestLock(), 120)
  }, [screen, loadout])

  const start = () => {
    destroyGame()
    setState(INITIAL_STATE)
    setResult(null)
    setPaused(false)
    setLocked(false)
    setScreen('playing')
  }

  const resume = () => {
    gameRef.current?.resume()
  }

  const pause = () => {
    gameRef.current?.pause()
  }

  const backToMenu = () => {
    destroyGame()
    setScreen('menu')
    setPaused(false)
    setLocked(false)
  }

  return (
    <div className="g3-page">
      {screen === 'menu' && (
        <Menu
          onStart={start}
          profile={profile}
          loadout={loadout}
          setLoadout={setLoadout}
        />
      )}

      {screen === 'playing' && (
        <div className="g3-game">
          <div ref={hostRef} className="g3-canvas-host" />
          <Hud state={state} onPause={pause} onHome={backToMenu} />

          {!locked && !paused && (
            <button className="g3-lock" type="button" onClick={() => gameRef.current?.requestLock()}>
              <span>点击进入第一人称</span>
              <small>鼠标将被锁定，按 ESC 可释放</small>
            </button>
          )}

          {paused && (
            <div className="g3-pause">
              <span>OPERATION PAUSED</span>
              <h2>行动暂停</h2>
              <p>鼠标已经释放。准备好后继续行动。</p>
              <button type="button" onClick={resume}>继续行动</button>
              <button type="button" onClick={backToMenu}>放弃任务</button>
            </div>
          )}
        </div>
      )}

      {screen === 'result' && result && (
        <Result
          result={result}
          profile={profile}
          onRetry={start}
          onMenu={backToMenu}
        />
      )}
    </div>
  )
}

export default Greyline3D
