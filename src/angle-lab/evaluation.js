import { evidenceGaps } from './sampleData.js'
const STORAGE_KEY = 'angle-lab-evaluations-v1'
const MAX_RECORDS = 100

export function loadEvaluationRecords() {
  try {
    const records = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(records) ? records : []
  } catch {
    return []
  }
}

export function saveEvaluationRecord(record) {
  const records = loadEvaluationRecords()
  const nextRecords = [record, ...records].slice(0, MAX_RECORDS)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(nextRecords))
  return nextRecords
}

export function protectCsvCell(value) {
  const text = String(value ?? '')
    .replaceAll('"', '""')
    .replaceAll(/\r?\n/g, ' ')
  return /^[\s\u0000-\u001f]*[=+\-@]/.test(text) ? `'${text}` : text
}

function csvCell(value) {
  return `"${protectCsvCell(value)}"`
}

export function evaluationCsv(records) {

  const headers = [
    '保存时间',
    '生成模式',
    '产品类型',
    '目标用户',
    '用户痛点',
    '发布平台',
    '角度编号',
    '角度类型',
    '选题标题',
    '内容切入点',
    '推荐理由',
    '风险提示',
    '人工判断',
    ...evidenceGaps.map(gap => '整组复核·' + gap),
  ]

  const rows = records.filter(record => record?.brief && Array.isArray(record.angles)).flatMap((record) =>
    record.angles.filter(Boolean).map((angle) => [
      record.savedAt,
      record.mode,
      record.brief.product,
      record.brief.audience,
      record.brief.pain,
      record.brief.platform,
      angle.index,
      angle.category,
      angle.title,
      angle.hook,
      angle.reason,
      angle.risk,
      ({keep:'保留',drop:'淘汰'})[angle.feedback] || '未判断',
      ...evidenceGaps.map(gap => record.checks?.[gap] || '未复核'),
    ]),
  )

  return [headers, ...rows]
    .map((row) => row.map(csvCell).join(','))
    .join('\r\n')
}

export function downloadEvaluationCsv(records) {
  if (!records.length) return false
  const csv = evaluationCsv(records)
  const blob = new Blob([`\uFEFF${csv}`], {
    type: 'text/csv;charset=utf-8',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `angle-lab-evaluations-${new Date().toISOString().slice(0, 10)}.csv`
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}
