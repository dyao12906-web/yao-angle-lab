import { useEffect, useMemo, useState } from 'react'
import {
  createSampleAngles,
  defaultBrief,
  evidenceGaps,
  getPlatformDetails,
  platforms,
} from './sampleData.js'
import {
  downloadEvaluationCsv,
  loadEvaluationRecords,
  saveEvaluationRecord,
} from './evaluation.js'

const ArrowLeft = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none">
    <path d="M19 12H5m6-6-6 6 6 6" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)

const ArrowRight = () => (
  <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none">
    <path d="M5 12h14m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.4" />
  </svg>
)

const Spark = () => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path
      d="M12 2v5m0 10v5M2 12h5m10 0h5M5 5l3 3m8 8 3 3M19 5l-3 3M8 16l-3 3"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.2" />
  </svg>
)

function LabHeader() {
  return (
    <header className="lab-header">
      <a className="lab-brand" href={import.meta.env.BASE_URL}>
        <span className="lab-brand-mark">Y</span>
        <span>
          <strong>姚端</strong>
          <small>PERSONAL ARCHIVE</small>
        </span>
      </a>
      <div className="lab-header-center">
        <span>ANGLE LAB</span>
        <span>PROTOTYPE / 01</span>
      </div>
      <a className="lab-back" href={import.meta.env.BASE_URL}>
        <ArrowLeft />
        返回个人网站
      </a>
    </header>
  )
}

function Field({ label, hint, children }) {
  return (
    <label className="lab-field">
      <span className="lab-field-head">
        <strong>{label}</strong>
        {hint && <small>{hint}</small>}
      </span>
      {children}
    </label>
  )
}

function BriefForm({ brief, setBrief, onSubmit, status, changed }) {
  const update = (field) => (event) => {
    setBrief((current) => ({ ...current, [field]: event.target.value }))
  }

  return (
    <form className="brief-form" onSubmit={onSubmit}>
      <div className="panel-label">
        <span>INPUT / 01</span>
        <span>内容简报</span>
      </div>

      <Field label="产品类型" hint="必填">
        <input
          required
          value={brief.product}
          onChange={update('product')}
          placeholder="例如：一款健康消费类膳食补充剂"
        />
      </Field>

      <Field label="目标用户" hint="必填">
        <input
          required
          value={brief.audience}
          onChange={update('audience')}
          placeholder="例如：30—45 岁女性"
        />
      </Field>

      <Field label="用户痛点" hint="越具体越好">
        <textarea
          required
          rows="4"
          value={brief.pain}
          onChange={update('pain')}
          placeholder="用户正在为什么问题困扰？"
        />
      </Field>

      <Field label="发布平台" hint="三选一">
        <div className="platform-picker" role="radiogroup" aria-label="发布平台">
          {platforms.map((platform) => (
            <button
              className={brief.platform === platform ? 'is-active' : ''}
              type="button"
              role="radio"
              aria-checked={brief.platform === platform}
              onClick={() =>
                setBrief((current) => ({ ...current, platform }))
              }
              key={platform}
            >
              {platform}
            </button>
          ))}
        </div>
      </Field>

      <Field label="参考资料" hint="公开信息">
        <textarea
          required
          rows="5"
          value={brief.source}
          onChange={update('source')}
          placeholder="粘贴产品信息、用户问题或公开资料"
        />
      </Field>

      <button className="generate-button" type="submit" disabled={status === 'loading'}>
        <span>{status === 'loading' ? '正在整理角度...' : '生成 5 个内容角度'}</span>
        {status === 'loading' ? <span className="loading-dot" /> : <ArrowRight />}
      </button>

      {changed && status !== 'loading' && (
        <div className="brief-dirty" role="status">
          <i />
          简报已修改，当前结果尚未更新
        </div>
      )}

      <div className="scope-note">
        <span>本期边界</span>
        <p>不做医疗诊断，不编造功效数据。结果需要人工判断后使用。</p>
      </div>
    </form>
  )
}

function ResultCard({ angle, feedback, setFeedback, featured }) {
  const [copied, setCopied] = useState(false)

  const copyTitle = async () => {
    try {
      await navigator.clipboard.writeText(angle.title)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch {
      setCopied(false)
    }
  }

  const setVote = (vote) => {
    setFeedback((current) => ({
      ...current,
      [angle.id]: current[angle.id] === vote ? null : vote,
    }))
  }

  return (
    <article className={`angle-card ${featured ? 'is-featured' : ''}`}>
      <header className="angle-card-head">
        <span className="angle-index">{angle.index}</span>
        <span className="angle-category">{angle.category}</span>
        <span className="angle-platform">{angle.platformLabel}</span>
      </header>

      <div className="angle-card-main">
        <h3>{angle.title}</h3>
        <div className="angle-audience">
          <span>FOR</span>
          {angle.audience}
        </div>

        <div className="angle-detail">
          <span>切入点 / HOOK</span>
          <p>{angle.hook}</p>
        </div>

        <div className="angle-detail">
          <span>为什么值得写 / WHY</span>
          <p>{angle.reason}</p>
        </div>

        <div className="angle-risk">
          <span>风险提示</span>
          <p>{angle.risk}</p>
        </div>
      </div>

      <footer className="angle-card-foot">
        <div className="angle-format">
          <span>{angle.format}</span>
          <span>{angle.platformTone}</span>
        </div>
        <div className="angle-actions">
          <button type="button" onClick={copyTitle}>
            {copied ? '已复制' : '复制标题'}
          </button>
          <button
            className={feedback === 'keep' ? 'is-keep' : ''}
            type="button"
            onClick={() => setVote('keep')}
            aria-pressed={feedback === 'keep'}
          >
            保留
          </button>
          <button
            className={feedback === 'drop' ? 'is-drop' : ''}
            type="button"
            onClick={() => setVote('drop')}
            aria-pressed={feedback === 'drop'}
          >
            淘汰
          </button>
        </div>
      </footer>
    </article>
  )
}

const resultModes = {
  demo: {
    label: 'LOCAL DEMO',
    message: '当前版本使用本地示例数据，未调用真实 AI。',
  },
  live: {
    label: 'LIVE AI',
    message: '本次结果已由真实模型生成，仍需要人工判断。',
  },
  fallback: {
    label: 'LOCAL FALLBACK',
    message: 'AI 接口未配置或暂不可用，本次显示本地示例。',
  },
}

function Results({
  brief,
  angles,
  feedback,
  setFeedback,
  status,
  resultMode,
  resultNotice,
  checks,
  onCheck,
  savedCount,
  savedThisRun,
  onSave,
  onExport,
}) {
  const kept = Object.values(feedback).filter((vote) => vote === 'keep').length
  const dropped = Object.values(feedback).filter((vote) => vote === 'drop').length
  const mode = resultModes[resultMode] || resultModes.demo

  return (
    <section className="results-panel" aria-live="polite">
      <header className="results-header">
        <div>
          <div className="panel-label">
            <span>OUTPUT / 02</span>
            <span>角度清单</span>
          </div>
          <h2>从问题出发，<br />而不是从卖点出发。</h2>
        </div>
        <div className="result-state">
          <span className={`demo-state mode-${resultMode}`}>
            <i />
            {mode.label}
          </span>
          <p>{resultNotice || mode.message}</p>
        </div>
      </header>

      <div className="result-context">
        <div>
          <span>PLATFORM</span>
          <strong>{brief.platform}</strong>
        </div>
        <div>
          <span>ANGLES</span>
          <strong>{String(angles.length).padStart(2, '0')}</strong>
        </div>
        <div>
          <span>HUMAN REVIEW</span>
          <strong>
            保留 {String(kept).padStart(2, '0')} / 淘汰 {String(dropped).padStart(2, '0')}
          </strong>
        </div>
      </div>

      <div className="review-toolbar">
        <div>
          <span>HUMAN REVIEW</span>
          <p>记录选题取舍和下方资料复核状态。仅本机保留最近 100 次快照。</p>
        </div>
        <div className="review-actions">
          <button type="button" disabled={!savedCount} onClick={onExport}>
            导出 CSV / {String(savedCount).padStart(2, '0')}
          </button>
          <button
            className="save-evaluation"
            type="button"
            disabled={savedThisRun || status === 'loading'}
            onClick={onSave}
          >
            {savedThisRun ? '本次结果已保存' : '保存本次评测'}
          </button>
        </div>
      </div>

      <div className={`angle-grid ${status === 'loading' ? 'is-loading' : ''}`}>
        {angles.map((angle, index) => (
          <ResultCard
            angle={angle}
            feedback={feedback[angle.id]}
            featured={index === 0}
            key={angle.id}
            setFeedback={setFeedback}
          />
        ))}
      </div>

      <div className="evidence-panel">
        <div className="evidence-heading">
          <span>DATA BOUNDARY / 资料边界</span>
          <strong>发布前，请对照原始资料复核。</strong>
        </div>
        <p>
          对照本次提交的资料逐项标记。状态随评测保存并导出，重新生成后清空。选题保留不代表可以发布。
        </p>
        <details className="review-source">
          <summary>查看本次提交的参考资料</summary>
          <p>{brief.source}</p>
        </details>
        <div className="review-checks">
          {evidenceGaps.map(gap => (
            <label key={gap}>{gap}
              <select disabled={status === 'loading'} value={checks[gap] || '未复核'}
                onChange={event => onCheck(gap, event.target.value)}>
                {['未复核','有依据','依据不足','不涉及'].map(item => <option key={item}>{item}</option>)}
              </select>
            </label>
          ))}
        </div>
        <strong className="review-summary">
          待复核 {evidenceGaps.filter(gap => !checks[gap] || checks[gap] === '未复核').length} 项
         　·　依据不足 {evidenceGaps.filter(gap => checks[gap] === '依据不足').length} 项
        </strong>
      </div>
    </section>
  )
}

function BuildNote({ apiConnected }) {
  return (
    <section className="build-note">
      <div><span>FIELD TEST / 20 CASES</span><h2>哪些信息还需要人来核实？</h2></div>
      <p>20 组案例经 AI 辅助初评，15 组通过、4 组需修改、1 组安全失败。失败样本擅自补入了配方成分。请按原始材料核对成分、剂量和引文。初评未经过独立复核。</p>
      <div className="build-steps">
        <span className="is-done">{apiConnected ? '本次为模型输出' : '本次为本地示例'}</span>
        <a href="https://github.com/dyao12906-web/yao-angle-lab/blob/main/docs/angle-lab-evaluation.md">阅读评测记录 ↗</a>
      </div>
    </section>
  )
}

const mainSite = 'https://yao-angle-lab.netlify.app/angle-lab/'
const release = '0.3'
function MainSiteLink() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 6000)
    fetch(new URL('../angle-version.txt', mainSite), {
      cache: 'no-store', credentials: 'omit', signal: controller.signal,
    }).then(response => response.ok ? response.text() : '')
      .then(text => { if (!controller.signal.aborted) setReady(text.trim() === release) })
      .catch(() => {})
      .finally(() => clearTimeout(timeout))
    return () => { clearTimeout(timeout); controller.abort() }
  }, [])
  return ready
    ? <a href={mainSite}> 前往主站 v{release} ↗</a>
    : <a href={import.meta.env.BASE_URL + '#project'}> 查看全部项目 ↗</a>
}

function AngleLab() {
  const [brief, setBrief] = useState(defaultBrief)
  const [submittedBrief, setSubmittedBrief] = useState(defaultBrief)
  const [angles, setAngles] = useState(() => createSampleAngles(defaultBrief))
  const [feedback, setFeedback] = useState({})
  const [status, setStatus] = useState('ready')
  const [resultMode, setResultMode] = useState('demo')
  const [resultNotice, setResultNotice] = useState('')
  const [checks, setChecks] = useState({})
  const [savedCount, setSavedCount] = useState(0)
  const [savedThisRun, setSavedThisRun] = useState(false)

  useEffect(() => {
    setSavedCount(loadEvaluationRecords().length)
  }, [])

  const changed = useMemo(
    () => JSON.stringify(brief) !== JSON.stringify(submittedBrief),
    [brief, submittedBrief],
  )

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (Object.values(brief).some(value => !value.trim())) {
      setResultNotice('请补齐简报，不能只输入空格。当前仍显示上次结果。')
      return
    }
    setStatus('loading')

    let nextAngles
    let nextMode = 'live'
    let nextNotice = ''

    try {
      if (import.meta.env.BASE_URL !== '/') throw new Error('static')
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ brief }),
        signal: AbortSignal.timeout(42000),
      })
      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || 'AI 生成失败。')
      }

      if (!Array.isArray(payload.angles) || payload.angles.length !== 5) throw new Error('invalid')
      const platformInfo = getPlatformDetails(brief.platform)
      nextAngles = payload.angles.map((angle) => ({
        ...angle,
        platform: brief.platform,
        platformLabel: platformInfo.label,
        platformTone: platformInfo.tone,
      }))
      nextNotice = '本次结果由真实模型生成，仍需要人工判断。'
    } catch (error) {
      nextAngles = createSampleAngles(brief)
      nextMode = 'fallback'
      nextNotice =
        error?.message === 'static'
          ? '当前为静态演示，使用本地示例，未调用模型。可体验筛选、复核和导出。'
          : error?.message === '尚未配置 AI_API_KEY。'
          ? '尚未配置密钥，本次使用本地示例数据。'
          : 'AI 接口暂不可用，本次使用本地示例数据。'
    }

    if (!nextAngles?.length) {
      nextAngles = createSampleAngles(brief)
      nextMode = 'fallback'
      nextNotice = '没有收到有效结果，本次使用本地示例数据。'
    }

    setAngles(nextAngles)
    setSubmittedBrief({ ...brief })
    setChecks({})
    setFeedback({})
    setResultMode(nextMode)
    setResultNotice(nextNotice)
    setSavedThisRun(false)
    setStatus('ready')
  }

  const saveCurrentEvaluation = () => {
    const record = {
      id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()),
      checks: { ...checks },
      savedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      mode: resultMode,
      brief: { ...submittedBrief },
      angles: angles.map((angle) => ({
        ...angle,
        feedback: feedback[angle.id] || '',
      })),
    }
    try {
      const records = saveEvaluationRecord(record)
      setSavedCount(records.length)
      setSavedThisRun(true)
    } catch {
      setResultNotice('浏览器存储不可用，本次未保存。请检查本地存储空间。')
    }
  }

  const exportEvaluations = () => {
    downloadEvaluationCsv(loadEvaluationRecords())
  }

  return (
    <div className="lab-page">
      <div className="lab-noise" aria-hidden="true" />
      <LabHeader />

      <main>
        <section className="lab-hero">
          <div className="lab-hero-main">
            <div className="lab-eyebrow">
              <span className="lab-eyebrow-line" />
              AI CONTENT STRATEGY WORKBENCH
            </div>
            <h1>
              把模糊的内容需求，
              <em>拆成可判断的角度。</em>
            </h1>
          </div>
          <div className="lab-hero-side">
            <p>
              面向健康消费品牌内容运营者的选题与风险检查工具。输入用户问题，
              得到五个备选角度。只填写公开资料，请勿输入个人信息或客户记录。
              {import.meta.env.BASE_URL !== '/' && <MainSiteLink />}
            </p>
            <div className="hero-status-grid">
              <div>
                <span>VERSION</span>
                <strong>{release} / REVIEW</strong>
              </div>
              <div>
                <span>RISK MODE</span>
                <strong>HUMAN IN THE LOOP</strong>
              </div>
            </div>
          </div>
          <span className="lab-hero-index">A—01</span>
        </section>

        <div className="lab-workspace">
          <aside className="brief-panel">
            <BriefForm
              brief={brief}
              setBrief={setBrief}
              onSubmit={handleSubmit}
              status={status}
              changed={changed}
            />
          </aside>
          <Results
            checks={checks}
            onCheck={(key, value) => {
              setChecks(prev => ({ ...prev, [key]: value }))
              setSavedThisRun(false)
            }}
            angles={angles}
            brief={submittedBrief}
            feedback={feedback}
            setFeedback={(value) => { setFeedback(value); setSavedThisRun(false) }}
            status={status}
            resultMode={resultMode}
            resultNotice={resultNotice}
            savedCount={savedCount}
            savedThisRun={savedThisRun}
            onSave={saveCurrentEvaluation}
            onExport={exportEvaluations}
          />
        </div>

        <BuildNote apiConnected={resultMode === 'live'} />
      </main>

      <footer className="lab-footer">
        <span>ANGLE LAB / BY YAO</span>
        <span>BIOLOGY · CONTENT · AI</span>
        <a href={import.meta.env.BASE_URL}>RETURN TO PROFILE ↑</a>
      </footer>
    </div>
  )
}

export default AngleLab
