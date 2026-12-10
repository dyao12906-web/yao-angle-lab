import { useEffect, useMemo, useRef, useState } from 'react'
import Phaser from 'phaser'
import {
  advanceDay,
  canMakeRecipe,
  clearGame,
  createInitialState,
  crops,
  FINAL_DAY,
  legacyStartingSilver,
  loadLegacy,
  loadGame,
  patients,
  recordRun,
  recipes,
  saveGame,
  weathers,
} from './gameData.js'
import { HerbWorldScene } from './game/HerbWorldScene.js'

const INTRO_KEY = 'herb-jianghu-intro-seen-v1'
const INTRO_SLIDES = [
  {
    kicker: '序章 · 封山',
    title: '十二年前，药庐关上了门。',
    body: '一场大雪掩盖了山路，也带走了药庐旧主的名字。你只在山下留下了一间空屋、十八畦药圃，和一盏没有熄灭的灯。',
  },
  {
    kicker: '第一夜 · 来客',
    title: '十二个人，带着十二段未说完的话。',
    body: '有人来求药，有人来问旧案。他们未必都是病人，但每个人都在找同一个答案。完成药案会得到银两或声望，也会改变药庐最后的结局。',
  },
  {
    kicker: '经营 · 草木',
    title: '种下去，等到天亮。',
    body: '空地播种，未浇水的药草需要浇水，成熟后采收。收获会返还 1 份种子；如果某种种子用尽，第二天清晨会补回 1 份，不会卡死进度。',
  },
  {
    kicker: '操作 · 入江湖',
    title: '走到他们身边，听故事开始。',
    body: 'WASD 或方向键移动；靠近人物、药圃或药庐门口后按 E。也可以直接点击附近的地块。Esc 关闭面板，回屋即可结束当天。',
  },
]

function pushLog(current, message) {
  return {
    ...current,
    journal: [...current.journal, message].slice(-12),
  }
}

function CinematicIntro({ onFinish }) {
  const [slide, setSlide] = useState(0)
  const current = INTRO_SLIDES[slide]

  useEffect(() => {
    if (slide >= INTRO_SLIDES.length - 1) return undefined
    const timer = window.setTimeout(
      () => setSlide((currentSlide) => Math.min(currentSlide + 1, INTRO_SLIDES.length - 1)),
      5000,
    )
    return () => window.clearTimeout(timer)
  }, [slide])

  return (
    <div className="world-intro">
      <div className="intro-grain" />
      <div className="intro-mountains" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
      <button type="button" className="intro-skip" onClick={onFinish}>
        跳过序章
      </button>
      <div className="intro-content" key={slide}>
        <span>{current.kicker}</span>
        <h1>{current.title}</h1>
        <p>{current.body}</p>
        {slide === INTRO_SLIDES.length - 1 && (
          <div className="intro-controls">
            <span><kbd>WASD</kbd> 移动</span>
            <span><kbd>E</kbd> 互动</span>
            <span><kbd>鼠标</kbd> 点击地块</span>
            <span><kbd>Esc</kbd> 关闭</span>
          </div>
        )}
      </div>
      <div className="intro-footer">
        <div className="intro-dots">
          {INTRO_SLIDES.map((item, index) => (
            <button
              type="button"
              className={index === slide ? 'is-active' : ''}
              aria-label={`第 ${index + 1} 页：${item.kicker}`}
              onClick={() => setSlide(index)}
              key={item.kicker}
            />
          ))}
        </div>
        <button
          type="button"
          className="intro-next"
          onClick={() =>
            slide < INTRO_SLIDES.length - 1 ? setSlide(slide + 1) : onFinish()
          }
        >
          {slide < INTRO_SLIDES.length - 1 ? '继续' : '推开药庐的门'}
        </button>
      </div>
    </div>
  )
}

function Panel({ eyebrow, title, onClose, children, wide = false }) {
  return (
    <div className="world-panel-backdrop">
      <section
        className={`world-panel ${wide ? 'is-wide' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <header className="world-panel-head">
          <div>
            <span>{eyebrow}</span>
            <h2>{title}</h2>
          </div>
          <button type="button" className="world-close" onClick={onClose}>
            关闭 <kbd>Esc</kbd>
          </button>
        </header>
        {children}
      </section>
    </div>
  )
}

function PatientPanel({ patient, state, onResolve }) {
  if (!patient) {
    return (
      <div className="patient-idle">
        <span className="patient-idle-seal">闲</span>
        <strong>门外暂时没有来客</strong>
        <p>照顾药圃，或回屋结束这一天。新的故事会在明早出现。</p>
      </div>
    )
  }

  const recipe = recipes[patient.recipe]
  const canMake = canMakeRecipe(state, patient.recipe)
  const completed = state.completedCases[patient.id]

  return (
    <div className="patient-world">
      <div className="patient-world-head">
        <span className="patient-world-avatar">{patient.portrait}</span>
        <div>
          <span>第 {patient.day} 日 · 到访来客</span>
          <h3>{patient.name}</h3>
          <p>{patient.title}</p>
        </div>
      </div>

      <blockquote>{patient.request}</blockquote>
      <div className="patient-dialogue">
        {patient.dialogue.map((line, index) => (
          <p key={line}>
            <span>{index === 0 ? patient.name : '……'}</span>
            {line}
          </p>
        ))}
      </div>
      <div className="patient-observation">
        <span>你注意到</span>
        <p>{patient.secret}</p>
      </div>

      <section className="world-recipe">
        <header>
          <span>所需药方</span>
          <strong>{recipe.name}</strong>
          <p>{recipe.description}</p>
        </header>
        <div>
          {Object.entries(recipe.ingredients).map(([cropId, quantity]) => {
            const crop = crops[cropId]
            const owned = state.herbs[cropId] || 0
            return (
              <span className={owned >= quantity ? 'is-ready' : ''} key={cropId}>
                <i style={{ color: crop.color }}>{crop.sigil}</i>
                {crop.name} × {quantity}
                <small>药篓现有 {owned}</small>
              </span>
            )
          })}
        </div>
      </section>

      {completed ? (
        <div className="patient-resolved">
          <span>药案已成</span>
          <strong>{patient.memory}</strong>
        </div>
      ) : (
        <div className="world-choices">
          <button
            type="button"
            className="world-primary"
            disabled={!canMake}
            onClick={() => onResolve(patient, 'paid')}
          >
            <span>
              配药收银
              <small>{canMake ? `银两 +${patient.pay}` : '药篓里的药材不足'}</small>
            </span>
            <b>成交</b>
          </button>
          <button
            type="button"
            className="world-primary is-kind"
            disabled={!canMake}
            onClick={() => onResolve(patient, 'kind')}
          >
            <span>
              分文不取
              <small>{canMake ? `声望 +${patient.reputation}` : '药篓里的药材不足'}</small>
            </span>
            <b>赠药</b>
          </button>
        </div>
      )}
    </div>
  )
}

export default function HerbWorldGame() {
  const mountRef = useRef(null)
  const gameRef = useRef(null)
  const sceneRef = useRef(null)
  const interactionRef = useRef(null)
  const recordedRunRef = useRef(null)
  const [state, setState] = useState(() => loadGame())
  const latestStateRef = useRef(state)
  const [nearby, setNearby] = useState(null)
  const [panel, setPanel] = useState(null)
  const [introOpen, setIntroOpen] = useState(
    () => !window.localStorage.getItem(INTRO_KEY),
  )
  const [legacy, setLegacy] = useState(() => loadLegacy())
  const [toast, setToast] = useState('')

  latestStateRef.current = state

  const weather = weathers[state.weatherIndex]
  const homeHref = import.meta.env.BASE_URL || '/'
  const availablePatients = useMemo(
    () => patients.filter((patient) => patient.day <= state.day),
    [state.day],
  )
  const activePatient =
    availablePatients.find((patient) => patient.id === state.selectedCase) ||
    availablePatients.find((patient) => !state.completedCases[patient.id]) ||
    availablePatients.at(-1)
  const openCases = availablePatients.filter(
    (patient) => !state.completedCases[patient.id],
  ).length
  const completedCount = Object.keys(state.completedCases).length

  const closePanel = () => setPanel(null)

  const notify = (message) => {
    setToast(message)
  }

  useEffect(() => {
    saveGame(state)
  }, [state])

  useEffect(() => {
    if (!state.ended || recordedRunRef.current === state.runId) return
    recordedRunRef.current = state.runId
    setLegacy(recordRun(state))
  }, [state.ended, state.runId])

  useEffect(() => {
    if (!toast) return undefined
    const timeout = window.setTimeout(() => setToast(''), 2800)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    interactionRef.current = (target) => {
      if (!target) return
      if (target.type === 'plot') {
        const current = latestStateRef.current
        const plot = current.plots.find((item) => item.id === target.id)
        if (!plot) return
        const crop = plot.crop ? crops[plot.crop] : null
        if (!crop) {
          actOnPlot(target.id, 'plant')
        } else if (plot.stage >= crop.days) {
          actOnPlot(target.id, 'harvest')
        } else {
          actOnPlot(target.id, 'water')
        }
        return
      }
      if (target.type === 'npc') {
        setState((current) => ({
          ...current,
          selectedCase: target.patientId || current.selectedCase,
        }))
        setPanel('patient')
        return
      }
      if (target.type === 'door') {
        setPanel('rest')
      }
    }
  })

  useEffect(() => {
    if (!mountRef.current || gameRef.current) return undefined

    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: mountRef.current,
      backgroundColor: '#8fa582',
      scale: {
        mode: Phaser.Scale.RESIZE,
        width: mountRef.current.clientWidth || 1280,
        height: mountRef.current.clientHeight || 720,
      },
      physics: {
        default: 'arcade',
        arcade: {
          gravity: { x: 0, y: 0 },
          debug: false,
        },
      },
      render: {
        antialias: true,
        pixelArt: false,
        roundPixels: true,
      },
      callbacks: {
        preBoot: (phaserGame) => {
          phaserGame.registry.set('herbWorldCallbacks', {
            onReady: (scene) => {
              sceneRef.current = scene
              scene.setWorldState(latestStateRef.current)
            },
            onNearby: (target) => setNearby(target),
            onInteract: (target) => interactionRef.current?.(target),
          })
        },
      },
      scene: [HerbWorldScene],
    })

    gameRef.current = game
    game.canvas?.setAttribute(
      'aria-label',
      '草木江湖俯视地图。使用 WASD 或方向键移动，靠近药圃后按 E 或点击地块自动操作。',
    )

    return () => {
      gameRef.current = null
      sceneRef.current = null
      game.destroy(true)
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setWorldState(state)
  }, [state])

  useEffect(() => {
    sceneRef.current?.setModalOpen(Boolean(panel) || state.ended || introOpen)
  }, [panel, state.ended, introOpen])

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && panel) {
        event.preventDefault()
        closePanel()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [panel])

  const actOnPlot = (plotId, action) => {
    setState((current) => {
      const plot = current.plots.find((item) => item.id === plotId)
      if (!plot) return current
      const crop = plot.crop ? crops[plot.crop] : null
      if (current.energy <= 0 || current.ended) {
        notify('今天已经没有精力了，回屋休息吧。')
        return current
      }

      if (action === 'plant') {
        const nextCrop = crops[current.selectedCrop]
        if (plot.crop) {
          notify('这块地已经种了草药。')
          return current
        }
        if (!current.seeds[nextCrop.id]) {
          notify(`${nextCrop.name}的种子已经用完了。`)
          return current
        }
        const next = {
          ...current,
          energy: current.energy - 1,
          seeds: {
            ...current.seeds,
            [nextCrop.id]: current.seeds[nextCrop.id] - 1,
          },
          plots: current.plots.map((item) =>
            item.id === plotId
              ? { ...item, crop: nextCrop.id, stage: 0, watered: false }
              : item,
          ),
        }
        notify(`在第 ${plotId + 1} 号药圃种下${nextCrop.name}。`)
        return pushLog(next, `你在第 ${plotId + 1} 号药圃种下${nextCrop.name}。`)
      }

      if (action === 'water') {
        if (!crop) {
          notify('这块地还没有种下草药。')
          return current
        }
        if (plot.stage >= crop.days) {
          notify(`${crop.name}已经成熟，应该采收。`)
          return current
        }
        if (plot.watered) {
          notify(`${crop.name}今天已经浇过水了。`)
          return current
        }
        const next = {
          ...current,
          energy: current.energy - 1,
          plots: current.plots.map((item) =>
            item.id === plotId ? { ...item, watered: true } : item,
          ),
        }
        notify(`给${crop.name}浇了水，明早会继续生长。`)
        return pushLog(next, `给${crop.name}浇了水。`)
      }

      if (action === 'harvest') {
        if (!crop || plot.stage < crop.days) {
          notify(`${crop?.name || '这株草药'}还没有成熟。`)
          return current
        }
        const next = {
          ...current,
          energy: current.energy - 1,
          herbs: {
            ...current.herbs,
            [crop.id]: (current.herbs[crop.id] || 0) + 1,
          },
          seeds: {
            ...current.seeds,
            [crop.id]: (current.seeds[crop.id] || 0) + 1,
          },
          plots: current.plots.map((item) =>
            item.id === plotId
              ? { ...item, crop: null, stage: 0, watered: false }
              : item,
          ),
        }
        notify(`收获一株${crop.name}，并留下了 1 份种子。`)
        return pushLog(next, `收获一株${crop.name}，留下 1 份种子。`)
      }

      return current
    })
  }

  const resolveCase = (patient, choice) => {
    setState((current) => {
      if (!canMakeRecipe(current, patient.recipe)) {
        notify('药篓里的药材不足，先回去照顾药圃。')
        return current
      }
      const recipe = recipes[patient.recipe]
      const herbs = { ...current.herbs }
      for (const [cropId, quantity] of Object.entries(recipe.ingredients)) {
        herbs[cropId] -= quantity
      }
      const completedCases = {
        ...current.completedCases,
        [patient.id]: { choice, day: current.day },
      }
      const nextPatient = patients.find(
        (item) => item.day <= current.day && !completedCases[item.id],
      )
      const next = {
        ...current,
        herbs,
        silver: current.silver + (choice === 'paid' ? patient.pay : 0),
        reputation:
          current.reputation + (choice === 'kind' ? patient.reputation : 0),
        completedCases,
        selectedCase: nextPatient?.id || current.selectedCase,
      }
      return pushLog(
        next,
        choice === 'paid'
          ? `${patient.name}留下 ${patient.pay} 文，带走了${recipe.name}。`
          : `你没有收${patient.name}的银两，药庐的名声传远了一点。`,
      )
    })
    setPanel(null)
    notify(
      choice === 'paid'
        ? `${patient.name}收下了${recipes[patient.recipe].name}。`
        : `${patient.name}带着药离开了，声望有所提升。`,
    )
  }

  const endDay = () => {
    setState((current) => {
      const next = advanceDay(current)
      const nextPatient = patients.find(
        (patient) => patient.day <= next.day && !next.completedCases[patient.id],
      )
      return nextPatient ? { ...next, selectedCase: nextPatient.id } : next
    })
    setPanel(null)
    notify(
      state.day >= FINAL_DAY
        ? '十二日已尽，药庐的故事有了结果。'
        : '夜色落下，药圃进入了新的一天。',
    )
  }

  const restart = () => {
    clearGame()
    const fresh = createInitialState()
    const currentLegacy = loadLegacy()
    const bonus = legacyStartingSilver(currentLegacy)
    if (bonus > 0) {
      fresh.silver += bonus
      fresh.journal.push(`旧日传承让药庐多留下了 ${bonus} 两银子。`)
    }
    recordedRunRef.current = null
    setState(fresh)
    setPanel(null)
    setNearby(null)
    sceneRef.current?.setWorldState(fresh)
    notify('药庐重新开张。')
  }

  const finishIntro = () => {
    window.localStorage.setItem(INTRO_KEY, '1')
    setIntroOpen(false)
  }

  const nearbyTitle = nearby
    ? nearby.type === 'plot'
      ? `${nearby.id + 1} 号药圃`
      : nearby.type === 'npc'
        ? patients.find((patient) => patient.id === nearby.patientId)?.name || '来客'
        : '药庐门口'
    : ''

  return (
    <main className="herb-world-page">
      <div className="world-stage" ref={mountRef} />

      <header className="world-topbar">
        <a className="world-brand" href={homeHref} aria-label="返回个人网站">
          <span>草</span>
          <div>
            <strong>草木江湖</strong>
            <small>HERB &amp; BLADE</small>
          </div>
        </a>
        <div className="world-day">
          <span>第 {state.day} 日</span>
          <strong>{weather.name}</strong>
          <small>{weather.note}</small>
        </div>
        <div className="world-stats" aria-label="角色状态">
          <span>
            <small>精力</small>
            <strong>{state.energy}</strong>
          </span>
          <span>
            <small>银两</small>
            <strong>{state.silver}</strong>
          </span>
          <span>
            <small>声望</small>
            <strong>{state.reputation}</strong>
          </span>
        </div>
        <div className="world-header-actions">
          <button type="button" className="world-help" onClick={() => setIntroOpen(true)}>
            故事 / 操作
          </button>
          <button type="button" className="world-reset" onClick={() => setPanel('reset')}>
            重新开庐
          </button>
        </div>
      </header>

      <aside className="world-objective">
        <span>
          {state.day <= 4
            ? '第一卷 · 门前来客'
            : state.day <= 8
              ? '第二卷 · 药庐旧事'
              : '第三卷 · 山门之外'}{' '}
          / 第 {state.day} 日
        </span>
        <strong>照顾药圃，听完来客的话。</strong>
        <p>
          {openCases > 0
            ? `门外还有 ${openCases} 位来客。靠近人物按 E 交谈。`
            : '今日来客已经安顿，回屋休息吧。'}
        </p>
        <div>
          <span>已解药案</span>
          <b>{completedCount} / {patients.length}</b>
        </div>
        <div className="world-journal">
          <span>药庐手记</span>
          <p>{state.journal.at(-1)}</p>
        </div>
      </aside>

      <aside className="world-pouch" aria-label="种子与药篓">
        <header>
          <span>种子袋 / 药篓</span>
          <small>收获返种 · 用尽次日补给</small>
        </header>
        <div>
          {Object.values(crops).map((crop) => (
            <button
              type="button"
              className={state.selectedCrop === crop.id ? 'is-selected' : ''}
              onClick={() =>
                setState((current) => ({ ...current, selectedCrop: crop.id }))
              }
              disabled={!state.seeds[crop.id]}
              key={crop.id}
              style={{ '--seed-color': crop.color }}
              title={`${crop.name}：种子 ${state.seeds[crop.id] || 0}，药篓 ${state.herbs[crop.id] || 0}`}
            >
              <i>{crop.sigil}</i>
              <span>
                <strong>{crop.name}</strong>
                <small>种 {state.seeds[crop.id] || 0} · 药 {state.herbs[crop.id] || 0}</small>
              </span>
            </button>
          ))}
        </div>
      </aside>

      <div className="world-controls">
        <span><kbd>WASD</kbd> / <kbd>方向键</kbd> 移动</span>
        <span><kbd>E</kbd> / 点击地块 自动操作</span>
        <span><kbd>Esc</kbd> 关闭</span>
      </div>

      <div className={`world-nearby ${nearby ? 'is-visible' : ''}`} aria-live="polite">
        {nearby ? (
          <>
            <kbd>E</kbd>
            <span>
              <small>{nearbyTitle}</small>
              {nearby.label}
            </span>
          </>
        ) : (
          <span className="world-nearby-idle">四处走走，靠近药圃、来客或药庐门口</span>
        )}
      </div>

      {toast && <div className="world-toast" role="status">{toast}</div>}

      {panel === 'patient' && (
        <Panel
          eyebrow="门外来客"
          title={activePatient ? `${activePatient.name}的药案` : '门外无人'}
          onClose={closePanel}
          wide
        >
          <PatientPanel patient={activePatient} state={state} onResolve={resolveCase} />
        </Panel>
      )}

      {panel === 'rest' && (
        <Panel eyebrow="药庐门口" title="要结束今天吗？" onClose={closePanel}>
          <div className="rest-panel">
            <span className="rest-moon">夜</span>
            <p>
              已经浇水的草药会在明早生长。未浇水的草药会停在当前阶段。
              新的一天会恢复精力，也可能有新的来客。
            </p>
            <div>
              <button type="button" className="world-secondary" onClick={closePanel}>
                再忙一会
              </button>
              <button type="button" className="world-primary" onClick={endDay}>
                <span>
                  收工入夜
                  <small>进入第 {state.day + 1} 日</small>
                </span>
                <b>休息</b>
              </button>
            </div>
          </div>
        </Panel>
      )}

      {panel === 'reset' && (
        <Panel eyebrow="重新开始" title="要重新开庐吗？" onClose={closePanel}>
          <div className="reset-panel">
            <p>当前药圃、药材、银两和来客记忆都会被覆盖。这个操作无法撤销。</p>
            <div>
              <button type="button" className="world-secondary" onClick={closePanel}>
                保留当前进度
              </button>
              <button type="button" className="world-danger" onClick={restart}>
                确认重新开庐
              </button>
            </div>
          </div>
        </Panel>
      )}

      {state.ended && (
        <div className="world-ending">
          <div className="world-ending-card">
            <span>TWELVE DAYS AT THE HERB HUT</span>
            <i>终</i>
            <h1>
              {state.endingTitle || '山河药引'}
            </h1>
            <p>{state.ending}</p>
            <div className="world-ending-stats">
              <span><small>银两</small><strong>{state.silver}</strong></span>
              <span><small>声望</small><strong>{state.reputation}</strong></span>
              <span><small>药案</small><strong>{completedCount}</strong></span>
              <span><small>评分</small><strong>{state.finalScore}</strong></span>
            </div>
            <div className="world-ending-actions">
              <a href={homeHref}>返回作品集</a>
              <button type="button" onClick={restart}>
                带传承再开一炉
              </button>
            </div>
            <div className="world-legacy">
              <span>已完成轮回 {legacy.runs}</span>
              <span>历史评分 {legacy.bestScore}</span>
              <span>下次起步银两 +{legacyStartingSilver(legacy)}</span>
            </div>
          </div>
        </div>
      )}

      {introOpen && !state.ended && <CinematicIntro onFinish={finishIntro} />}
    </main>
  )
}
