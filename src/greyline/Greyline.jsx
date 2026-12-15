import { useEffect, useRef, useState } from 'react'
import Phaser from 'phaser'
import { GreylineScene } from './game/GreylineScene.js'

const PROFILE_KEY = 'greyline-profile-v1'
const INITIAL_STATE = {
  timeLeft: 120,
  loot: 0,
  requiredLoot: 2,
  weight: 0,
  noise: 0,
  alert: 'QUIET',
  interaction: '',
  guards: [],
  logs: ['行动开始：回收至少 2 枚数据核心，然后撤离。'],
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

function HomeButton() {
  return (
    <a className="grey-home" href={import.meta.env.BASE_URL}>
      <span className="grey-home-mark">Y</span>
      <span>返回个人网站</span>
    </a>
  )
}

function Menu({ onStart, profile }) {
  return (
    <div className="grey-menu">
      <div className="grey-menu-grid" />
      <header className="grey-header">
        <HomeButton />
        <span>CORE PROTOTYPE / BUILD 02</span>
        <span>KEYBOARD RECOMMENDED</span>
      </header>
      <div className="grey-menu-main">
        <div className="grey-title-block">
          <div className="grey-kicker">
            <span />
            ORIGINAL TOP-DOWN STEALTH EXTRACTION
          </div>
          <h1>
            灰线
            <em>GREYLINE</em>
          </h1>
          <p>
            封控旅馆里还有三枚数据核心。
            <br />
            守卫会循着声音改变路线，也会记住最后一次看见你的位置。
          </p>
          <div className="grey-mission-brief">
            <div>
              <span>OBJECTIVE</span>
              <strong>回收至少 2 枚核心并撤离</strong>
            </div>
            <div>
              <span>WINDOW</span>
              <strong>120 秒</strong>
            </div>
            <div>
              <span>RISK</span>
              <strong>被发现即失去携带物资</strong>
            </div>
          </div>
          <button className="grey-start" type="button" onClick={onStart}>
            <span>
              开始行动
              <small>单机原型 / 本局成绩保存在浏览器</small>
            </span>
            <Arrow />
          </button>
          {profile.runs ? (
            <div className="grey-profile">
              <span>历史行动 {profile.runs}</span>
              <span>成功撤离 {profile.successes || 0}</span>
              <span>最高评分 {profile.bestScore || 0}</span>
            </div>
          ) : null}
        </div>

        <div className="grey-schematic">
          <div className="schematic-head">
            <span>SECTOR MAP / 07</span>
            <span>LIVE PLAN</span>
          </div>
          <div className="schematic-map" aria-hidden="true">
            <span className="map-room room-a">ARCHIVE</span>
            <span className="map-room room-b">LAB</span>
            <span className="map-room room-c">STORAGE</span>
            <span className="map-room room-d">SECURITY</span>
            <span className="map-corridor" />
            <span className="map-player">YOU</span>
            <span className="map-guard guard-a" />
            <span className="map-guard guard-b" />
            <span className="map-guard guard-c" />
            <span className="map-exit exit-a">EXIT A</span>
            <span className="map-exit exit-b">EXIT B</span>
          </div>
          <div className="schematic-legend">
            <span>■ 可搜刮</span>
            <span>△ 巡逻守卫</span>
            <span>● 撤离点</span>
          </div>
        </div>
      </div>
      <footer className="grey-menu-footer">
        <span>WASD 移动</span>
        <span>SHIFT 冲刺</span>
        <span>C 潜行</span>
        <span>E 交互</span>
        <span>P 暂停</span>
      </footer>
    </div>
  )
}

function Hud({ state, onPause }) {
  const alertClass = state.alert.toLowerCase()
  return (
    <div className="grey-hud">
      <div className="hud-top">
        <HomeButton />
        <div className="hud-mission">
          <span>GREYLINE / SECTOR 07</span>
          <strong>封控旅馆</strong>
        </div>
        <div className="hud-alert">
          <span>ALERT</span>
          <strong className={`status-${alertClass}`}>{state.alert}</strong>
        </div>
        <button className="hud-pause" type="button" onClick={onPause}>
          PAUSE [P]
        </button>
      </div>

      <div className="hud-left">
        <div className="hud-panel objective-panel">
          <span>当前任务</span>
          <strong>回收数据核心</strong>
          <div className="loot-count">
            {Array.from({ length: state.requiredLoot }).map((_, index) => (
              <i className={index < state.loot ? 'is-filled' : ''} key={index} />
            ))}
            <span>{state.loot} / {state.requiredLoot}</span>
          </div>
          <p>{state.weight.toFixed(1)} KG / 移动速度随重量降低</p>
        </div>

        <div className="hud-panel log-panel">
          <span>行动记录</span>
          {state.logs.slice(-4).map((log, index) => (
            <p key={`${log}-${index}`}>{log}</p>
          ))}
        </div>
      </div>

      <div className="hud-bottom">
        <div className="hud-controls">
          <span><b>WASD</b> 移动</span>
          <span><b>SHIFT</b> 冲刺</span>
          <span><b>C</b> 潜行</span>
          <span><b>E</b> 交互</span>
        </div>
        <div className="hud-center">
          {state.interaction && <div className="interaction-prompt">[E] {state.interaction}</div>}
          <div className="noise-meter">
            <span>NOISE</span>
            <div><i style={{ width: `${state.noise}%` }} /></div>
          </div>
        </div>
        <div className="hud-time">
          <span>TIME</span>
          <strong>{String(Math.floor(state.timeLeft / 60)).padStart(2, '0')}:{String(Math.ceil(state.timeLeft % 60)).padStart(2, '0')}</strong>
        </div>
      </div>
    </div>
  )
}

function Result({ result, onRetry, onMenu, profile }) {
  const success = result.type === 'success'
  return (
    <div className={`grey-result ${success ? 'is-success' : 'is-failure'}`}>
      <div className="result-noise" />
      <span className="result-kicker">{success ? 'EXTRACTION SUCCESSFUL' : 'EXTRACTION FAILED'}</span>
      <h2>{success ? '你活着回来了。' : '行动终止。'}</h2>
      <p>{result.reason}</p>
      <div className="result-stats">
        <div>
          <span>回收核心</span>
          <strong>{result.loot}</strong>
        </div>
        <div>
          <span>剩余时间</span>
          <strong>{Math.ceil(result.timeLeft)}s</strong>
        </div>
        <div>
          <span>本局评分</span>
          <strong>{result.score}</strong>
        </div>
      </div>
      {success && (
        <div className="result-bank">
          <span>累计成功撤离</span>
          <strong>{profile.successes || 0}</strong>
          <span>最高评分</span>
          <strong>{profile.bestScore || 0}</strong>
        </div>
      )}
      <div className="result-actions">
        <button type="button" onClick={onRetry}>
          再次进入
          <Arrow />
        </button>
        <button type="button" onClick={onMenu}>返回任务简报</button>
      </div>
    </div>
  )
}

function Greyline() {
  const gameHostRef = useRef(null)
  const gameRef = useRef(null)
  const [screen, setScreen] = useState('menu')
  const [hud, setHud] = useState(INITIAL_STATE)
  const [result, setResult] = useState(null)
  const [profile, setProfile] = useState(() => loadProfile())
  const [paused, setPaused] = useState(false)

  const destroyGame = () => {
    if (gameRef.current) {
      gameRef.current.destroy(true)
      gameRef.current = null
    }
  }

  useEffect(() => () => destroyGame(), [])

  const startGame = () => {
    destroyGame()
    setHud(INITIAL_STATE)
    setResult(null)
    setPaused(false)
    setScreen('playing')

    window.setTimeout(() => {
      if (!gameHostRef.current) return
      const game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: gameHostRef.current,
        width: 1500,
        height: 850,
        backgroundColor: '#070a09',
        physics: {
          default: 'arcade',
          arcade: { gravity: { x: 0, y: 0 }, debug: false },
        },
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        render: {
          antialias: true,
          pixelArt: false,
        },
        scene: [GreylineScene],
        callbacks: {
          preBoot: (gameInstance) => {
            gameInstance.registry.set('sceneData', {
              onState: setHud,
              onPauseChange: setPaused,
              onEnd: (runResult) => {
                const current = loadProfile()
                const nextProfile = {
                  runs: (current.runs || 0) + 1,
                  successes: (current.successes || 0) + (runResult.type === 'success' ? 1 : 0),
                  bestScore: Math.max(current.bestScore || 0, runResult.score || 0),
                }
                saveProfile(nextProfile)
                setProfile(nextProfile)
                setResult(runResult)
                setScreen('result')
              },
            })
          },
        },
      })
      gameRef.current = game
    }, 30)
  }

  const togglePause = () => {
    const scene = gameRef.current?.scene.getScene('GreylineScene')
    if (scene) scene.togglePause()
  }

  const backToMenu = () => {
    destroyGame()
    setScreen('menu')
    setPaused(false)
  }

  return (
    <div className="grey-page">
      {screen === 'menu' && <Menu onStart={startGame} profile={profile} />}

      {screen === 'playing' && (
        <div className="grey-game-screen">
          <div ref={gameHostRef} className="grey-canvas" />
          <Hud state={hud} onPause={togglePause} />
          {paused && (
            <div className="grey-pause">
              <span>OPERATION PAUSED</span>
              <h2>行动暂停</h2>
              <button type="button" onClick={togglePause}>继续行动</button>
              <button type="button" onClick={backToMenu}>放弃任务</button>
            </div>
          )}
        </div>
      )}

      {screen === 'result' && result && (
        <Result
          result={result}
          profile={profile}
          onRetry={startGame}
          onMenu={backToMenu}
        />
      )}
    </div>
  )
}

export default Greyline
