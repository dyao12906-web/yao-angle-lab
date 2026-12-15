import { useEffect, useMemo, useState } from 'react'
import {
  advanceDay,
  canMakeRecipe,
  clearGame,
  createInitialState,
  crops,
  loadGame,
  patients,
  recipes,
  saveGame,
  weathers,
} from './gameData.js'

function Seal({ children }) {
  return <span className="herb-seal">{children}</span>
}

function Arrow() {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none">
      <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  )
}

function Plot({ plot, tool, onAct }) {
  const crop = plot.crop ? crops[plot.crop] : null
  const mature = crop && plot.stage >= crop.days
  const canAct =
    (tool === 'plant' && !crop) ||
    (tool === 'water' && crop && !plot.watered && !mature) ||
    (tool === 'harvest' && mature)

  const blocked = !canAct

  return (
    <button
      className={`garden-plot ${crop ? 'has-crop' : 'is-empty'} ${
        mature ? 'is-mature' : ''
      } ${canAct ? 'can-act' : ''} ${blocked ? 'is-blocked' : ''}`}
      type="button"
      onClick={() => onAct(plot)}
      style={
        crop
          ? {
              '--crop-color': crop.color,
              '--crop-accent': crop.accent,
            }
          : undefined
      }
      aria-label={
        crop
          ? `${crop.name}，生长 ${plot.stage}/${crop.days}${
              plot.watered ? '，已浇水' : ''
            }${mature ? '，可收获' : ''}`
          : '空地'
      }
    >
      <span className="plot-grid-mark" />
      {crop ? (
        <>
          <span className={`plant plant-stage-${Math.min(plot.stage + 1, crop.days)}`}>
            <i />
            <i />
            <b>{crop.sigil}</b>
          </span>
          <span className="plot-crop-name">{crop.name}</span>
          <span className="plot-status">
            {mature
              ? '成熟 · 可收获'
              : plot.watered
                ? '已浇水 · 明日生长'
                : `缺水 · ${plot.stage}/${crop.days} 日`}
          </span>
          <span className="growth-dots" aria-hidden="true">
            {Array.from({ length: crop.days }).map((_, index) => (
              <i className={index < plot.stage ? 'is-filled' : ''} key={index} />
            ))}
          </span>
        </>
      ) : (
        <span className="empty-mark">+</span>
      )}
      {canAct && (
        <span className="plot-action">
          {tool === 'plant' ? '播种' : tool === 'water' ? '浇水' : '采收'}
        </span>
      )}
    </button>
  )
}

function PatientPanel({ patient, state, onResolve }) {
  if (!patient) {
    return (
      <div className="patient-empty">
        <Seal>闲</Seal>
        <p>今日没有来客。</p>
        <span>照顾药圃，等待下一位叩门的人。</span>
      </div>
    )
  }

  const recipe = recipes[patient.recipe]
  const canMake = canMakeRecipe(state, patient.recipe)
  const completed = state.completedCases[patient.id]

  return (
    <article className="patient-card">
      <div className="patient-head">
        <div className="patient-avatar">{patient.portrait}</div>
        <div>
          <span>第 {patient.day} 日 · 江湖来客</span>
          <h3>{patient.name}</h3>
          <p>{patient.title}</p>
        </div>
      </div>

      <p className="patient-request">{patient.request}</p>
      <div className="patient-secret">
        <span>你注意到</span>
        {patient.secret}
      </div>

      <div className="recipe-card">
        <div className="recipe-heading">
          <span>药案</span>
          <strong>{recipe.name}</strong>
          <small>{recipe.description}</small>
        </div>
        <div className="recipe-ingredients">
          {Object.entries(recipe.ingredients).map(([cropId, quantity]) => {
            const crop = crops[cropId]
            const owned = state.herbs[cropId] || 0
            return (
              <span className={owned >= quantity ? 'is-ready' : ''} key={cropId}>
                {crop.name} × {quantity}
                <small>现有 {owned}</small>
              </span>
            )
          })}
        </div>
      </div>

      {completed ? (
        <div className="case-resolved">
          <Seal>成</Seal>
          <div>
            <strong>
              {completed.choice === 'kind'
                ? '你分文未取，只收下了对方一句承诺。'
                : '银货两讫，来客没有多留。'}
            </strong>
            <span>{patient.memory}</span>
          </div>
        </div>
      ) : (
        <div className="patient-choices">
          <button
            type="button"
            disabled={!canMake}
            onClick={() => onResolve(patient, 'paid')}
          >
            <span>
              配药收银
              <small>{canMake ? `获得 ${patient.pay} 文` : '药材不足'}</small>
            </span>
            <Arrow />
          </button>
          <button
            type="button"
            disabled={!canMake}
            onClick={() => onResolve(patient, 'kind')}
          >
            <span>
              分文不取
              <small>
                {canMake ? `声望 +${patient.reputation}` : '药材不足'}
              </small>
            </span>
          </button>
        </div>
      )}
    </article>
  )
}

function GardenGame() {
  const [state, setState] = useState(() => loadGame())
  const weather = weathers[state.weatherIndex]
  const availablePatients = useMemo(
    () => patients.filter((patient) => patient.day <= state.day),
    [state.day],
  )
  const activePatient =
    availablePatients.find((patient) => patient.id === state.selectedCase) ||
    availablePatients.find((patient) => !state.completedCases[patient.id]) ||
    availablePatients.at(-1)
  const actionableCount = state.plots.filter((plot) => {
    const crop = plot.crop ? crops[plot.crop] : null
    const mature = crop && plot.stage >= crop.days
    if (state.selectedTool === 'plant') return !crop
    if (state.selectedTool === 'water') return crop && !plot.watered && !mature
    return mature
  }).length
  const toolCopy = {
    plant: {
      title: '播种',
      hint: '选择下方种子，再点击发光空地。',
    },
    water: {
      title: '浇水',
      hint: '只点击标着“缺水”的药草；已浇水和成熟地块不可再浇水。',
    },
    harvest: {
      title: '采收',
      hint: '只点击标着“成熟”的药草，收获后进入药篓。',
    },
  }

  useEffect(() => {
    saveGame(state)
  }, [state])

  const pushLog = (current, message) => ({
    ...current,
    journal: [...current.journal, message].slice(-12),
  })

  const actOnPlot = (plot) => {
    if (state.energy <= 0 || state.ended) {
      setState((current) => pushLog(current, '今天已经没有精力了，先收工入夜吧。'))
      return
    }

    if (state.selectedTool === 'plant') {
      if (plot.crop) {
        setState((current) =>
          pushLog(current, `这块地已经种了${crops[plot.crop].name}。`),
        )
        return
      }
      const crop = crops[state.selectedCrop]
      if (!state.seeds[crop.id]) {
        setState((current) =>
          pushLog(current, `${crop.name}的种子已经用完了。`),
        )
        return
      }
      setState((current) => {
        const next = {
          ...current,
          energy: current.energy - 1,
          seeds: {
            ...current.seeds,
            [crop.id]: current.seeds[crop.id] - 1,
          },
          plots: current.plots.map((item) =>
            item.id === plot.id
              ? { ...item, crop: crop.id, stage: 0, watered: false }
              : item,
          ),
        }
        return pushLog(next, `你在第 ${plot.id + 1} 号药圃种下${crop.name}。`)
      })
      return
    }

    if (state.selectedTool === 'water') {
      if (!plot.crop) {
        setState((current) => pushLog(current, '这块地还没有种下草药。'))
        return
      }
      if (plot.stage >= crops[plot.crop].days) {
        setState((current) =>
          pushLog(current, `${crops[plot.crop].name}已经成熟，切到“采收”收获。`),
        )
        return
      }
      if (plot.watered) {
        setState((current) =>
          pushLog(current, `${crops[plot.crop].name}今天已经浇过水了。`),
        )
        return
      }
      setState((current) => {
        const next = {
          ...current,
          energy: current.energy - 1,
          plots: current.plots.map((item) =>
            item.id === plot.id ? { ...item, watered: true } : item,
          ),
        }
        return pushLog(
          next,
          `给${crops[plot.crop].name}浇了水。它会在明早继续生长。`,
        )
      })
      return
    }

    if (state.selectedTool === 'harvest') {
      const crop = plot.crop ? crops[plot.crop] : null
      if (!crop) {
        setState((current) => pushLog(current, '这块空地暂时没有可以采收的草药。'))
        return
      }
      if (plot.stage < crop.days) {
        setState((current) =>
          pushLog(current, `${crop.name}还没有成熟，记得先浇水再结束今天。`),
        )
        return
      }
      setState((current) => {
        const next = {
          ...current,
          energy: current.energy - 1,
          herbs: {
            ...current.herbs,
            [crop.id]: (current.herbs[crop.id] || 0) + 1,
          },
          plots: current.plots.map((item) =>
            item.id === plot.id
              ? { ...item, crop: null, stage: 0, watered: false }
              : item,
          ),
        }
        return pushLog(next, `收获一株${crop.name}，药篓里多了一点${crop.property}。`)
      })
    }
  }

  const resolveCase = (patient, choice) => {
    if (!canMakeRecipe(state, patient.recipe)) return
    const recipe = recipes[patient.recipe]
    setState((current) => {
      const herbs = { ...current.herbs }
      for (const [cropId, quantity] of Object.entries(recipe.ingredients)) {
        herbs[cropId] -= quantity
      }
      const next = {
        ...current,
        herbs,
        silver: current.silver + (choice === 'paid' ? patient.pay : 0),
        reputation:
          current.reputation + (choice === 'kind' ? patient.reputation : 0),
        completedCases: {
          ...current.completedCases,
          [patient.id]: { choice, day: current.day },
        },
      }
      const nextPatient = patients.find(
        (item) => item.day <= current.day && !next.completedCases[item.id],
      )
      if (nextPatient) next.selectedCase = nextPatient.id
      return pushLog(
        next,
        choice === 'paid'
          ? `${patient.name}留下 ${patient.pay} 文，带走了${recipe.name}。`
          : `你没有收${patient.name}的银两。药庐的灯，今夜似乎更亮了一点。`,
      )
    })
  }

  const endDay = () => {
    setState((current) => {
      const next = advanceDay(current)
      const nextPatient = patients.find(
        (patient) => patient.day <= next.day && !next.completedCases[patient.id],
      )
      return nextPatient ? { ...next, selectedCase: nextPatient.id } : next
    })
  }

  const newGame = () => {
    if (!window.confirm('重新开庐将覆盖当前药圃、药材和来客记忆。继续吗？')) return
    clearGame()
    setState(createInitialState())
  }

  const completedCount = Object.keys(state.completedCases).length

  return (
    <div className="herb-page">
      <header className="herb-header">
        <a className="herb-brand" href={import.meta.env.BASE_URL}>
          <span>草</span>
          <div>
            <strong>草木江湖</strong>
            <small>HERB & BLADE</small>
          </div>
        </a>
        <div className="herb-day">
          <span>第 {state.day} 日</span>
          <strong>{weather.name}</strong>
          <small>{weather.note}</small>
        </div>
        <div className="herb-stats">
          <div><span>精力</span><strong>{state.energy}</strong></div>
          <div><span>银两</span><strong>{state.silver}</strong></div>
          <div><span>声望</span><strong>{state.reputation}</strong></div>
        </div>
        <button type="button" className="herb-restart" onClick={newGame}>
          重新开庐
        </button>
      </header>

      <main className="herb-main">
        <section className="garden-panel">
          <div className="garden-heading">
            <div>
              <span>山脚药圃 / 十八畦</span>
              <h1>让草木自己，替江湖说话。</h1>
            </div>
            <div className="garden-goal">
              <span>本日目标</span>
              <strong>至少完成一个药案</strong>
              <small>四日之后，药庐会留下你的选择。</small>
            </div>
          </div>

          <div className={`tool-instruction tool-${state.selectedTool}`}>
            <div>
              <span>当前操作</span>
              <strong>{toolCopy[state.selectedTool].title}</strong>
            </div>
            <p>{toolCopy[state.selectedTool].hint}</p>
            <b>{actionableCount} 块地可操作</b>
          </div>

          <div className="garden-scene">
            <div className="garden-moon" />
            <div className="garden-mountains" />
            <div className="garden-grid">
              {state.plots.map((plot) => (
                <Plot
                  key={plot.id}
                  plot={plot}
                  tool={state.selectedTool}
                  onAct={actOnPlot}
                />
              ))}
            </div>
          </div>

          <div className="garden-toolbar">
            <div className="tool-switcher">
              {[
                ['plant', '播种', '在空地种下草药'],
                ['water', '浇水', '已浇水草药次日生长'],
                ['harvest', '采收', '成熟后收入药篓'],
              ].map(([tool, label, hint]) => (
                <button
                  className={state.selectedTool === tool ? 'is-active' : ''}
                  type="button"
                  onClick={() =>
                    setState((current) => ({ ...current, selectedTool: tool }))
                  }
                  key={tool}
                >
                  <strong>{label}</strong>
                  <small>{hint}</small>
                </button>
              ))}
            </div>
            <button className="end-day" type="button" onClick={endDay}>
              <span>
                收工入夜
                <small>草药生长一日 · 明日有新客</small>
              </span>
              <Arrow />
            </button>
          </div>

          <div className="seed-tray">
            <div>
              <span>SEED POUCH</span>
              <strong>种子袋</strong>
            </div>
            <div className="seed-list">
              {Object.values(crops).map((crop) => (
                <button
                  className={state.selectedCrop === crop.id ? 'is-selected' : ''}
                  type="button"
                  onClick={() =>
                    setState((current) => ({
                      ...current,
                      selectedCrop: crop.id,
                      selectedTool: 'plant',
                    }))
                  }
                  disabled={!state.seeds[crop.id]}
                  key={crop.id}
                  style={{ '--seed-color': crop.color }}
                >
                  <span>{crop.sigil}</span>
                  <div>
                    <strong>{crop.name}</strong>
                    <small>
                      {crop.property} · {crop.days} 日 · 余 {state.seeds[crop.id]}
                    </small>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        <aside className="story-panel">
          <div className="story-tabs">
            <span>今日来客</span>
            <span>
              已解药案 {completedCount}/{patients.length}
            </span>
          </div>

          <div className="patient-switcher">
            {availablePatients.map((patient) => (
              <button
                className={`${activePatient?.id === patient.id ? 'is-active' : ''} ${
                  state.completedCases[patient.id] ? 'is-complete' : ''
                }`}
                type="button"
                onClick={() =>
                  setState((current) => ({
                    ...current,
                    selectedCase: patient.id,
                  }))
                }
                key={patient.id}
              >
                <span>{patient.portrait}</span>
                <small>{patient.name}</small>
              </button>
            ))}
          </div>

          <PatientPanel patient={activePatient} state={state} onResolve={resolveCase} />

          <section className="herb-inventory">
            <div className="inventory-heading">
              <span>HERB RACK</span>
              <strong>药篓</strong>
            </div>
            <div className="inventory-list">
              {Object.values(crops).map((crop) => (
                <div key={crop.id}>
                  <span style={{ color: crop.color }}>{crop.sigil}</span>
                  <p>{crop.name}</p>
                  <strong>{state.herbs[crop.id] || 0}</strong>
                </div>
              ))}
            </div>
          </section>

          <section className="herb-journal">
            <div className="inventory-heading">
              <span>DAY NOTES</span>
              <strong>药庐手记</strong>
            </div>
            {state.journal.slice(-4).map((entry, index) => (
              <p key={`${entry}-${index}`}>{entry}</p>
            ))}
          </section>
        </aside>
      </main>

      {state.ended && (
        <div className="herb-ending">
          <span>FOUR DAYS AT THE HERB HUT</span>
          <Seal>终</Seal>
          <h2>{state.reputation >= 5 ? '草木有灵' : state.reputation >= 2 ? '药庐初成' : '门可罗雀'}</h2>
          <p>{state.ending}</p>
          <div className="ending-stats">
            <div><span>银两</span><strong>{state.silver}</strong></div>
            <div><span>声望</span><strong>{state.reputation}</strong></div>
            <div><span>药案</span><strong>{completedCount}</strong></div>
            <div><span>评分</span><strong>{state.finalScore}</strong></div>
          </div>
          <button type="button" onClick={newGame}>再开一炉</button>
        </div>
      )}

      <footer className="herb-footer">
        <span>草木江湖 / PROTOTYPE 01</span>
        <span>虚构草药与人物，不构成现实用药建议</span>
        <a href={import.meta.env.BASE_URL}>返回个人网站 ↑</a>
      </footer>
    </div>
  )
}

export default GardenGame
