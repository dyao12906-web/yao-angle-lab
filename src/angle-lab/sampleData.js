export const defaultBrief = {
  product: '虚构的衰老干预膳食补充剂',
  audience: '30—45 岁女性',
  pain: '已经开始保养，但仍然容易疲惫、睡眠不好、感觉状态下降',
  platform: '小红书',
  source:
    '产品含维生素、矿物质及抗氧化相关成分，不具备治疗疾病的功能。暂未提供具体配方、剂量、功效研究或检测报告。',
}

export const platforms = ['小红书', '抖音', '视频号']

const platformDetails = {
  小红书: {
    label: '图文笔记 / 搜索友好',
    tone: '像经验分享，信息完整，方便收藏',
  },
  抖音: {
    label: '短口播 / 强钩子',
    tone: '前三秒提出问题，句子短，节奏明确',
  },
  视频号: {
    label: '中长视频 / 信任感',
    tone: '平稳解释概念，强调专业边界',
  },
}

export function getPlatformDetails(platform) {
  return platformDetails[platform] || platformDetails['小红书']
}

export function createSampleAngles(brief) {
  const product = brief.product.trim()
  const audience = brief.audience.trim()
  const platform = brief.platform
  const platformInfo = platformDetails[platform]

  return [
    {
      id: 'angle-1',
      index: '01',
      category: '预期管理',
      title:
        platform === '抖音'
          ? '睡不好两天，不等于突然变老'
          : '最近总觉得“老得快”？先别急着加补剂',
      audience,
      hook:
        platform === '抖音'
          ? '黑眼圈、疲惫、状态差，就是衰老加速？先别下结论。'
          : '连续几天没睡好，就觉得脸垮了、状态差了？短期波动，不一定就是长期趋势。',
      reason: `从“${brief.pain}”这个高频困惑切入，先帮助${audience}区分单次状态和持续趋势，再讨论${product}的合理位置。`,
      risk: '不能把疲惫、睡眠差直接定义为衰老指标，也不能暗示产品能够解决这些状态。',
      format: '先说清问题，再给观察方法',
    },
    {
      id: 'angle-2',
      index: '02',
      category: '成分认知',
      title: '维生素、矿物质和抗氧化成分，标签到底怎么看？',
      audience,
      hook: '别只看“抗氧化”三个字，先找到成分表里的这几个数字。',
      reason:
        '把讨论从抽象概念拉回可核实的标签信息，教用户查看成分名称、含量、营养素参考值和食用方法。',
      risk: '配方与剂量尚未提供，不能判断产品是否合理；抗氧化也不能直接等同于抗衰老。',
      format: '清单式科普 / 标签阅读',
    },
    {
      id: 'angle-3',
      index: '03',
      category: '状态观察',
      title:
        platform === '视频号'
          ? '短期状态波动，和长期衰老不是一回事'
          : '睡眠不好不等于“老得快”：先做一张 7 天观察表',
      audience,
      hook: '一两天睡不好，说明不了长期趋势。更值得记录的是：变化有没有规律。',
      reason:
        '提供睡眠、精力、饮食、压力和运动五个维度的观察清单，让内容从制造焦虑转向帮助用户理解自己。',
      risk: '不提供诊断；持续或严重的不适应建议寻求医生或营养专业人士评估。',
      format: '观察表 / 可收藏清单',
    },
    {
      id: 'angle-4',
      index: '04',
      category: '用户心理',
      title: '为什么别人“有感觉”，你却没什么感觉？',
      audience,
      hook: '体感、期待、使用周期和生活方式，都可能影响你如何判断变化。',
      reason:
        '回应产品比较和消费焦虑，解释个体反馈不能直接证明产品有效或无效，建立更诚实的预期。',
      risk: '不能把“没感觉”归咎于用户没有坚持购买；不能把个人体感包装成疗效证据。',
      format: '问答式拆解 / 反焦虑',
    },
    {
      id: 'angle-5',
      index: '05',
      category: '长期视角',
      title: '30 岁后的状态管理，不该只有一瓶补充剂',
      audience,
      hook: '睡眠、饮食、运动、压力和专业咨询，应该放在同一张状态管理地图里。',
      reason:
        `把${product}放回完整的生活场景中，避免把单一产品塑造成解决${audience}状态问题的万能答案。`,
      risk: '不能泛化为所有 30 岁以上女性都需要补充，也不能给出个体化剂量或医疗建议。',
      format: '框架型内容 / 品牌边界',
    },
  ].map((angle) => ({
    ...angle,
    platform,
    platformLabel: platformInfo.label,
    platformTone: platformInfo.tone,
  }))
}

export const evidenceGaps = [
  '具体成分与含量',
  '推荐用量与适宜人群',
  '可核实的功效研究',
  '原料或成品检测报告',
  '专家身份与引文来源',
]
