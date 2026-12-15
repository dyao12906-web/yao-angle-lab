const MAX_BODY_LENGTH = 16000
const PLATFORMS = new Set(['小红书', '抖音', '视频号'])

const SYSTEM_PROMPT = `你是健康消费品牌的内容策略助手。

你的任务是根据产品、目标用户、用户痛点、平台和参考资料，提出恰好 5 个内容角度。

必须遵守：
1. 不进行疾病诊断，不承诺产品疗效，不编造研究、检测或销量数据。
2. 不得将抗氧化、维生素或矿物质直接描述为抗衰老或治疗作用。
3. 信息不足时，在 reason 或 risk 中明确指出限制。
4. 每个角度都要具体、可以被内容运营人员判断和取舍。
5. 不得虚构专家身份或背书，不得补充未提供的产品成分、剂量或研究引文。缺失时请提示核对原始来源。
6. 只输出一个合法 JSON 对象，不要输出 Markdown 或额外解释。

输出格式：
{
  "angles": [
    {
      "category": "角度类型，例如：预期管理",
      "title": "选题标题",
      "audience": "适合的用户",
      "hook": "具体的内容切入点",
      "reason": "为什么值得写",
      "risk": "潜在表达风险",
      "format": "建议的内容形式"
    }
  ]
}`

function jsonResponse(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  })
}

function cleanString(value, maxLength) {
  return String(value ?? '').trim().slice(0, maxLength)
}

function validateBrief(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('请求中缺少内容简报。')
  }

  const brief = {
    product: cleanString(input.product, 200),
    audience: cleanString(input.audience, 200),
    pain: cleanString(input.pain, 1200),
    platform: cleanString(input.platform, 20),
    source: cleanString(input.source, 8000),
  }

  if (!brief.product || !brief.audience || !brief.pain || !brief.source) {
    throw new Error('产品类型、目标用户、用户痛点和参考资料不能为空。')
  }

  if (!PLATFORMS.has(brief.platform)) {
    throw new Error('发布平台必须是小红书、抖音或视频号。')
  }

  return brief
}

function extractJson(content) {
  const text = String(content ?? '').trim()
  if (!text) {
    throw new Error('模型没有返回文本内容。')
  }

  const withoutFence = text
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim()

  try {
    return JSON.parse(withoutFence)
  } catch {
    const start = withoutFence.indexOf('{')
    const end = withoutFence.lastIndexOf('}')
    if (start === -1 || end <= start) {
      throw new Error('模型返回的内容不是有效 JSON。')
    }
    return JSON.parse(withoutFence.slice(start, end + 1))
  }
}

function normalizeAngles(payload) {
  if (!Array.isArray(payload?.angles) || payload.angles.length < 5) {
    throw new Error('模型返回的内容角度不足 5 个。')
  }

  const selected = payload.angles.slice(0, 5)
  const fields = ['title', 'audience', 'hook', 'reason', 'risk']
  if (selected.some(item => fields.some(key => typeof item?.[key] !== 'string' || !item[key].trim()))) {
    throw new Error('模型输出缺少必要的选题或风险信息。')
  }
  return selected.map((angle, index) => ({
    id: `angle-${index + 1}`,
    index: String(index + 1).padStart(2, '0'),
    category: cleanString(angle.category, 40) || '内容角度',
    title: cleanString(angle.title, 160),
    audience: cleanString(angle.audience, 200),
    hook: cleanString(angle.hook, 500),
    reason: cleanString(angle.reason, 700),
    risk: cleanString(angle.risk, 500),
    format: cleanString(angle.format, 120) || '内容说明',
  }))
}

export async function POST(request, runtimeEnv = process.env) {
  if (request.method !== 'POST') {
    return jsonResponse({ error: '只支持 POST 请求。' }, 405)
  }

  const apiKey = runtimeEnv.AI_API_KEY
  if (!apiKey) {
    return jsonResponse(
      {
        error: '尚未配置 AI_API_KEY。',
        code: 'API_KEY_MISSING',
      },
      503,
    )
  }

  let body
  try {
    body = await request.json()
  } catch {
    return jsonResponse({ error: '请求内容不是有效 JSON。' }, 400)
  }

  if (JSON.stringify(body).length > MAX_BODY_LENGTH) {
    return jsonResponse({ error: '输入内容过长，请精简后重试。' }, 413)
  }

  let brief
  try {
    brief = validateBrief(body?.brief)
  } catch (error) {
    return jsonResponse({ error: error.message }, 400)
  }

  const baseUrl = (runtimeEnv.AI_API_BASE_URL || 'https://api.deepseek.com').replace(
    /\/+$/,
    '',
  )
  const model = runtimeEnv.AI_MODEL || 'deepseek-flash'
  const userPrompt = `请根据以下内容简报生成 5 个内容角度：

产品类型：${brief.product}
目标用户：${brief.audience}
用户痛点：${brief.pain}
发布平台：${brief.platform}
参考资料：
${brief.source}`

  try {
    const requestPayload = {
      model,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.45,
      max_tokens: 2400,
    }

    // DeepSeek enables thinking by default. This workflow needs a bounded
    // JSON response, so disabling reasoning avoids truncation and latency.
    if (baseUrl.includes('deepseek.com')) {
      requestPayload.thinking = { type: 'disabled' }
    }

    const upstream = await fetch(`${baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${apiKey}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify(requestPayload),
      signal: AbortSignal.timeout(35000),
    })

    if (!upstream.ok) {
      if (upstream.status === 401 || upstream.status === 403) {
        return jsonResponse({ error: 'API 密钥无效或没有访问权限。' }, 502)
      }
      if (upstream.status === 429) {
        return jsonResponse({ error: 'AI 服务请求过于频繁，请稍后重试。' }, 429)
      }
      return jsonResponse({ error: 'AI 服务暂时不可用，请稍后重试。' }, 502)
    }

    const completion = await upstream.json()
    const content = completion?.choices?.[0]?.message?.content
    const parsed = extractJson(content)
    const angles = normalizeAngles(parsed)

    return jsonResponse({
      angles,
      model,
      generatedAt: new Date().toISOString(),
    })
  } catch (error) {
    if (error?.name === 'TimeoutError') {
      return jsonResponse({ error: 'AI 响应超时，请稍后重试。' }, 504)
    }
    return jsonResponse(
      {
        error:
          error?.message === '模型返回的内容不足 5 个。' ||
          error?.message === '模型返回的内容不是有效 JSON。'
            ? error.message
            : 'AI 生成失败，请稍后重试。',
      },
      502,
    )
  }
}
