import { useEffect, useRef, useState } from 'react'
import {
  experiences,
  ideas,
  navItems,
  notes,
  profile,
  strengths,
} from './content.js'

const ArrowUpRight = ({ size = 18 }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
  >
    <path d="M5 19 19 5M8 5h11v11" stroke="currentColor" strokeWidth="1.5" />
  </svg>
)

const ArrowDown = () => (
  <svg aria-hidden="true" width="15" height="22" viewBox="0 0 15 22" fill="none">
    <path d="M7.5 1v19M1 14l6.5 6 6.5-6" stroke="currentColor" strokeWidth="1.2" />
  </svg>
)

function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState('home')

  useEffect(() => {
    const closeMenu = () => setMenuOpen(false)
    window.addEventListener('resize', closeMenu)
    return () => window.removeEventListener('resize', closeMenu)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24)
      const marker = window.innerHeight * 0.42
      let current = 'home'
      navItems.forEach(({ href }) => {
        const section = document.querySelector(href)
        if (section && section.getBoundingClientRect().top <= marker) {
          current = href.slice(1)
        }
      })
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''}`}>
      <a className="wordmark" href="#home" aria-label="返回首页">
        <span className="wordmark-mark">Y</span>
        <span className="wordmark-name">
          {profile.name}
          <small>PERSONAL ARCHIVE</small>
        </span>
      </a>

      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-controls="site-navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span>{menuOpen ? 'CLOSE' : 'MENU'}</span>
      </button>

      <nav
        id="site-navigation"
        className={`site-nav ${menuOpen ? 'is-open' : ''}`}
        aria-label="主导航"
      >
        {navItems.map((item, index) => (
          <a
            key={item.href}
            href={item.href}
            className={active === item.href.slice(1) ? 'active' : ''}
            onClick={() => setMenuOpen(false)}
          >
            <span>0{index + 1}</span>
            {item.label}
          </a>
        ))}
      </nav>

      <a className="header-status" href="#contact">
        <span className="status-dot" />
        <span>{profile.availability}</span>
        <ArrowUpRight size={14} />
      </a>
    </header>
  )
}

function Portrait() {
  return (
    <div className="portrait-shell" aria-label="人物视觉占位图，可在配置中替换为个人照片">
      <div className="portrait-frame">
        {profile.photo ? (
          <img className="portrait-photo" src={profile.photo} alt={`${profile.name}的照片`} />
        ) : (
          <svg
            className="portrait-art"
            viewBox="0 0 440 580"
            role="img"
            aria-label="抽象人物轮廓"
            preserveAspectRatio="xMidYMid slice"
          >
            <defs>
              <radialGradient id="portrait-glow" cx="50%" cy="38%" r="62%">
                <stop offset="0%" stopColor="#d9ff5b" stopOpacity=".2" />
                <stop offset="58%" stopColor="#6f7c46" stopOpacity=".07" />
                <stop offset="100%" stopColor="#0b0c0c" stopOpacity="0" />
              </radialGradient>
              <linearGradient id="body-fill" x1="70" y1="390" x2="390" y2="580">
                <stop offset="0%" stopColor="#252823" />
                <stop offset="100%" stopColor="#090a0a" />
              </linearGradient>
              <clipPath id="portrait-clip">
                <rect width="440" height="580" />
              </clipPath>
            </defs>
            <g clipPath="url(#portrait-clip)">
              <rect width="440" height="580" fill="url(#portrait-glow)" />
              <g className="portrait-grid" opacity=".42">
                {Array.from({ length: 9 }).map((_, i) => (
                  <line
                    key={`h-${i}`}
                    x1="0"
                    x2="440"
                    y1={40 + i * 65}
                    y2={40 + i * 65}
                  />
                ))}
                {Array.from({ length: 7 }).map((_, i) => (
                  <line
                    key={`v-${i}`}
                    y1="0"
                    y2="580"
                    x1={30 + i * 65}
                    x2={30 + i * 65}
                  />
                ))}
              </g>
              <ellipse cx="220" cy="206" rx="82" ry="101" fill="#171a15" />
              <path
                d="M143 192c3-65 32-99 80-99 49 0 75 34 76 98l-9 46c-8-52-31-80-68-80-37 0-62 29-70 80l-9-45Z"
                fill="#080908"
                stroke="#48513e"
                strokeWidth="1.2"
              />
              <path
                d="M184 289v41c14 15 55 15 72-1v-39c-19 15-49 17-72-1Z"
                fill="#111410"
                stroke="#36402f"
                strokeWidth="1.1"
              />
              <path
                d="M220 330c-44 0-91 20-124 60-31 38-47 108-52 190h352c-4-82-21-151-52-190-34-42-80-60-124-60Z"
                fill="url(#body-fill)"
                stroke="#36402f"
                strokeWidth="1.2"
              />
              <path
                d="M195 204c12 6 28 6 42-1M174 151c28-17 65-17 92 1M218 228c5 11 7 21 3 31M187 265c20 9 43 9 65-1"
                fill="none"
                stroke="#d9ff5b"
                strokeOpacity=".6"
                strokeWidth="1"
              />
              <path
                d="M38 470c45 40 107 64 172 69M304 489c28 20 58 44 82 72M52 348c26 54 61 94 104 121M357 376c-10 52-33 98-69 139"
                fill="none"
                stroke="#d9ff5b"
                strokeOpacity=".26"
                strokeDasharray="2 8"
              />
              <circle cx="219" cy="316" r="178" fill="none" stroke="#d9ff5b" strokeOpacity=".18" />
              <circle cx="219" cy="316" r="205" fill="none" stroke="#e7e4d9" strokeOpacity=".08" />
              <circle cx="366" cy="197" r="5" fill="#d9ff5b" />
              <circle cx="61" cy="366" r="3" fill="#d9ff5b" />
              <path
                d="M21 42h74M21 42v16M399 538h-74M399 538v-16"
                stroke="#c9c9bf"
                strokeOpacity=".42"
              />
              <text x="21" y="76" fill="#c9c9bf" fontSize="9" letterSpacing="2">
                PORTRAIT / 001
              </text>
              <text x="399" y="510" fill="#c9c9bf" fontSize="9" textAnchor="end" letterSpacing="2">
                HUMAN SIGNAL
              </text>
            </g>
          </svg>
        )}
        <span className="portrait-corner top-left" />
        <span className="portrait-corner bottom-right" />
        <div className="portrait-meta top">
          <span>01 / PROFILE</span>
          <span>1999 — NOW</span>
        </div>
        <div className="portrait-meta bottom">
          <span>SCIENCE</span>
          <span>STORY</span>
          <span>AI</span>
        </div>
        <div className="portrait-scan" />
      </div>
      <div className="portrait-caption">
        <span>BIOLOGY / CONTENT / AI</span>
        <span>CHINA</span>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-noise" />
      <div className="hero-orbit orbit-one" />
      <div className="hero-orbit orbit-two" />
      <div className="hero-content">
        <div className="hero-copy">
          <div className="hero-kicker">
            <span className="kicker-line" />
            <span>BIOLOGY GRADUATE · CONTENT & AI</span>
          </div>
          <h1>
            把洞察
            <span>变成</span>
            <em>有影响力的表达。</em>
          </h1>
          <p className="hero-intro">{profile.intro}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#project">
              查看精选项目
              <ArrowDown />
            </a>
            <a className="button button-quiet" href="#ideas">
              最近在想什么
              <ArrowUpRight />
            </a>
            <a className="hero-contact-link" href="#contact">
              联系我
            </a>
          </div>
          <div className="hero-facts">
            <div>
              <span>基于</span>
              <strong>{profile.education}</strong>
            </div>
            <div>
              <span>专注</span>
              <strong>内容 × 用户 × AI</strong>
            </div>
            <div>
              <span>坐标</span>
              <strong>{profile.location}</strong>
            </div>
            <div>
              <span>正在做</span>
              <strong>
                <a href="/angle-lab/">Angle Lab / 交互原型</a>
              </strong>
            </div>
          </div>
        </div>
        <Portrait />
      </div>
      <div className="hero-rail">
        <span>SCROLL TO EXPLORE</span>
        <span className="rail-line" />
        <span>001 — 006</span>
      </div>
    </section>
  )
}

function SectionHeading({ index, label, title, description }) {
  return (
    <div className="section-heading reveal">
      <div className="section-label">
        <span>{index}</span>
        <span>{label}</span>
      </div>
      <h2>{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  )
}

function Project() {
  return (
    <section id="project" className="section project-section">
      <div className="project-topline reveal">
        <span>SELECTED BUILD / 2026</span>
        <span className="live-label">
          <i />
          LIVE AI PRODUCT
        </span>
      </div>

      <div className="section-inner">
        <div className="project-grid">
          <div className="project-copy reveal">
            <SectionHeading
              index="01"
              label="FEATURED PROJECT"
              title={
                <>
                  Angle
                  <br />
                  <span>Lab.</span>
                </>
              }
              description="从一个真实的运营问题出发：如何更快看见值得写的角度，同时不越过健康内容的表达边界？"
            />

            <div className="project-statements">
              <div>
                <span>PROBLEM</span>
                <p>内容运营需要同时处理用户问题、产品信息、平台语感和健康宣称风险。</p>
              </div>
              <div>
                <span>BUILD</span>
                <p>一个输入内容简报、调用 AI 生成 5 个内容角度，并进行人工取舍的轻量工作台。</p>
              </div>
              <div>
                <span>PROOF</span>
                <p>真实模型接口与 100 条生成结果已跑通，并完成 20 条案例初评、失败分析与 CSV 导出。</p>
              </div>
            </div>

            <div className="project-tech">
              {['REACT', 'VITE', 'DEEPSEEK', 'SERVER API', 'CSV'].map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>

            <a className="project-launch" href="/angle-lab/">
              <span>
                打开可运行原型
                <small>02—05 MIN / LIVE DEMO</small>
              </span>
              <ArrowUpRight size={28} />
            </a>
          </div>

          <a className="project-preview reveal" href="/angle-lab/" aria-label="打开 Angle Lab">
            <img src="/angle-lab-preview.png" alt="Angle Lab 内容角度工作台界面" />
            <div className="project-preview-shade" />
            <div className="project-preview-meta">
              <span>ANGLE LAB / PRODUCT 01</span>
              <span>VIEW LIVE ↗</span>
            </div>
            <div className="project-preview-callout">
              <span>5</span>
              <p>个内容角度<br />一次判断</p>
            </div>
          </a>
        </div>

        <div className="project-flow reveal">
          <span className="flow-index">FLOW / HOW IT WORKS</span>
          <div className="flow-steps">
            <div>
              <span>01</span>
              <strong>内容简报</strong>
              <small>产品 / 用户 / 痛点 / 平台</small>
            </div>
            <i>→</i>
            <div>
              <span>02</span>
              <strong>AI 生成</strong>
              <small>结构化输出 5 个角度</small>
            </div>
            <i>→</i>
            <div>
              <span>03</span>
              <strong>人工判断</strong>
              <small>保留 / 淘汰 / 风险检查</small>
            </div>
            <i>→</i>
            <div>
              <span>04</span>
              <strong>留下证据</strong>
              <small>保存记录 / 导出 CSV</small>
            </div>
          </div>
        </div>

        <a className="next-build reveal" href="/herb-jianghu/">
          <div className="next-build-index">
            <span>BUILD / 02</span>
            <span>COZY WUXIA PROTOTYPE</span>
          </div>
          <div className="next-build-copy">
            <p>HERBAL GARDEN × JIANGHU STORIES</p>
            <h3>
              草木江湖
              <em>Herb & Blade</em>
            </h3>
          </div>
          <div className="next-build-description">
            <p>
              经营山中药庐，按季节种植草药、完成江湖客的药案，并在银两、
              人情与秘密之间做出选择。
            </p>
            <span>
              进入药庐
              <ArrowUpRight />
            </span>
          </div>
          <div className="next-build-preview">
            <img src="/herb-jianghu-preview.png" alt="草木江湖草药种植与江湖药案界面" />
            <span>PLAYABLE</span>
          </div>
        </a>
      </div>
    </section>
  )
}

function Experience() {
  return (
    <section id="experience" className="section experience-section">
      <div className="section-inner">
        <SectionHeading
          index="02"
          label="EXPERIENCE"
          title={
            <>
              从实验室，
              <br />
              走到<span>真实世界。</span>
            </>
          }
          description="科研训练让我尊重证据；一线运营让我理解，只有被听懂的知识，才真正产生价值。"
        />
        <div className="experience-list">
          {experiences.map((experience, index) => (
            <article className="experience-item reveal" key={`${experience.company}-${index}`}>
              <div className="experience-number">0{index + 1}</div>
              <div className="experience-period">
                <span>{experience.period}</span>
                <small>{experience.type}</small>
              </div>
              <div className="experience-main">
                <div className="experience-title">
                  <h3>{experience.company}</h3>
                  <span>{experience.role}</span>
                </div>
                <p>{experience.summary}</p>
                <ul>
                  {experience.highlights.map((highlight) => (
                    <li key={highlight}>{highlight}</li>
                  ))}
                </ul>
              </div>
              <div className="experience-tags">
                {experience.tags.map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
        <div className="experience-footer reveal">
          <span>CURRENT FOCUS</span>
          <p>
            正在补技术、做作品，把 AI 从“会用”推进到“能解决问题”。
            <br />
            求职方向：AI 应用 / 内容运营 / 文案策划 / 游戏内容。
          </p>
          <a href="#contact">
            聊聊可能性
            <ArrowUpRight />
          </a>
        </div>
      </div>
    </section>
  )
}

function Ideas() {
  return (
    <section id="ideas" className="section ideas-section">
      <div className="ideas-topline">
        <span>LATEST CURIOSITIES</span>
        <span>持续更新中 / VOL. 01</span>
      </div>
      <div className="section-inner">
        <SectionHeading
          index="03"
          label="RECENT IDEAS"
          title={
            <>
              最近让我
              <br />
              <span>停下来想一想的事。</span>
            </>
          }
        />
        <div className="idea-grid">
          {ideas.map((idea, index) => (
            <article
              className={`idea-card idea-${idea.tone} reveal`}
              key={idea.index}
              style={{ '--delay': `${index * 80}ms` }}
            >
              <div className="idea-card-top">
                <span>{idea.eyebrow}</span>
                <span>{idea.index}</span>
              </div>
              <div className="idea-symbol" aria-hidden="true">
                {idea.index === '01' && (
                  <svg viewBox="0 0 180 180" fill="none">
                    <circle cx="90" cy="90" r="64" stroke="currentColor" />
                    <circle cx="90" cy="90" r="43" stroke="currentColor" opacity=".45" />
                    <path d="M90 26v128M26 90h128M45 45l90 90M135 45l-90 90" stroke="currentColor" opacity=".25" />
                    <circle cx="90" cy="90" r="9" fill="currentColor" />
                  </svg>
                )}
                {idea.index === '02' && (
                  <svg viewBox="0 0 180 180" fill="none">
                    <path d="M22 124 58 88l29 29 69-69M114 48h42v42" stroke="currentColor" />
                    <path d="M22 148h136M22 22v136" stroke="currentColor" opacity=".25" />
                    <circle cx="58" cy="88" r="6" fill="currentColor" />
                    <circle cx="87" cy="117" r="6" fill="currentColor" />
                  </svg>
                )}
                {idea.index === '03' && (
                  <svg viewBox="0 0 180 180" fill="none">
                    <path d="m90 20 17 48 51 2-40 31 13 49-41-27-41 27 13-49-40-31 51-2 17-48Z" stroke="currentColor" />
                    <circle cx="90" cy="89" r="19" stroke="currentColor" opacity=".45" />
                    <path d="M90 10v160M10 90h160" stroke="currentColor" opacity=".12" />
                  </svg>
                )}
              </div>
              <div className="idea-card-content">
                <h3>{idea.title}</h3>
                <p>{idea.text}</p>
                <div className="idea-note">{idea.note}</div>
              </div>
              <div className="idea-card-footer">
                <span>THINKING NOTE {idea.index}</span>
                <span className="idea-dot" />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

function Notes() {
  const [openNote, setOpenNote] = useState(0)

  return (
    <section id="notes" className="section notes-section">
      <div className="section-inner notes-layout">
        <div className="notes-intro">
          <SectionHeading
            index="04"
            label="FRAGMENTS"
            title={
              <>
                一些工作现场，
                <br />
                和一些<span>没想完的事。</span>
              </>
            }
            description="不是标准答案，只是把观察记下来。写作也让我更诚实地面对自己的判断。"
          />
          <div className="notes-seal">
            <span>WRITE</span>
            <span>TO THINK</span>
            <span>2026 —</span>
          </div>
        </div>
        <div className="note-list">
          {notes.map((note, index) => {
            const isOpen = openNote === index
            return (
              <article className={`note-item ${isOpen ? 'is-open' : ''} reveal`} key={note.title}>
                <button
                  type="button"
                  className="note-toggle"
                  aria-expanded={isOpen}
                  onClick={() => setOpenNote(isOpen ? -1 : index)}
                >
                  <span className="note-index">0{index + 1}</span>
                  <span className="note-heading">
                    <span className="note-meta">
                      {note.date} / {note.category}
                    </span>
                    <strong>{note.title}</strong>
                  </span>
                  <span className="note-time">{note.readTime}</span>
                  <span className="note-toggle-icon">{isOpen ? '−' : '+'}</span>
                </button>
                <div className="note-body">
                  <div>
                    <p>{note.excerpt}</p>
                    <span>持续书写中 / TO BE CONTINUED</span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function StrengthVisual() {
  return (
    <div className="strength-visual reveal" aria-hidden="true">
      <div className="strength-rings">
        <span className="ring ring-a" />
        <span className="ring ring-b" />
        <span className="ring ring-c" />
        <span className="axis axis-v" />
        <span className="axis axis-h" />
        <div className="strength-core">
          <span>Y</span>
          <small>HYBRID</small>
        </div>
        <span className="node node-1">人</span>
        <span className="node node-2">文</span>
        <span className="node node-3">数据</span>
        <span className="node node-4">AI</span>
      </div>
      <div className="strength-visual-caption">
        <span>BIOLOGY</span>
        <span>CONTENT</span>
        <span>GROWTH</span>
        <span>AI</span>
      </div>
    </div>
  )
}

function Strengths() {
  return (
    <section id="strengths" className="section strengths-section">
      <div className="section-inner">
        <SectionHeading
          index="05"
          label="HOW I WORK"
          title={
            <>
              不只是一种能力，
              <br />
              而是一组<span>连接方式。</span>
            </>
          }
          description="生物学的系统视角，加上运营的用户视角。我的优势不是把两件事都做到 100%，而是让它们彼此解释。"
        />
        <div className="strengths-grid">
          <div className="strength-list">
            {strengths.map((strength) => (
              <article className="strength-item reveal" key={strength.index}>
                <span className="strength-index">{strength.index}</span>
                <div>
                  <h3>{strength.title}</h3>
                  <small>{strength.english}</small>
                </div>
                <p>{strength.text}</p>
              </article>
            ))}
          </div>
          <StrengthVisual />
        </div>
        <div className="toolkit reveal">
          <span className="toolkit-label">CURRENT TOOLKIT</span>
          <div>
            {[
              '内容策划',
              '私域运营',
              '用户洞察',
              '数据分析',
              'AI 工具',
              'Prompt Design',
              '科学研究',
              '快速学习',
            ].map((item) => (
              <span key={item}>{item}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function ContactChannel({ label, type, value }) {
  if (value) {
    const href =
      type === 'email'
        ? `mailto:${value}`
        : type === 'wechat'
          ? `weixin://`
          : value
    return (
      <a className="contact-channel" href={href}>
        <span>{label}</span>
        <strong>{value}</strong>
        <ArrowUpRight />
      </a>
    )
  }

  return (
    <div className="contact-channel is-pending">
      <span>{label}</span>
      <strong>信息待补充</strong>
      <span className="pending-dash">—</span>
    </div>
  )
}

function Contact() {
  return (
    <section id="contact" className="contact-section">
      <div className="contact-grid" aria-hidden="true" />
      <div className="section-inner">
        <div className="contact-topline">
          <span>06 / CONTACT</span>
          <span>{profile.availability}</span>
        </div>
        <div className="contact-main">
          <p>如果你正在寻找一个</p>
          <h2>
            理解用户、会讲故事，
            <br />
            又愿意<span>从零学 AI</span>的人。
          </h2>
          <a
            className="contact-mail"
            href={profile.email ? `mailto:${profile.email}` : '#home'}
            aria-disabled={!profile.email}
          >
            <span>{profile.email || 'LET’S TALK'}</span>
            <ArrowUpRight size={34} />
          </a>
        </div>
        <div className="contact-channels">
          <ContactChannel label="EMAIL" type="email" value={profile.email} />
          <ContactChannel label="WECHAT" type="wechat" value={profile.wechat} />
          {profile.redbook && (
            <ContactChannel label="RED" type="link" value={profile.redbook} />
          )}
        </div>
        <div className="contact-bottom">
          <p>
            AI 应用 / 内容运营 / 文案策划 / 游戏内容
            <br />
            {profile.location}
          </p>
          <p>
            © 2026 {profile.name.toUpperCase()}
            <br />
            BUILT WITH CURIOSITY
          </p>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </div>
    </section>
  )
}

function App() {
  const pageRef = useRef(null)

  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal')
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px' },
    )
    reveals.forEach((element) => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="site" ref={pageRef}>
      <div className="noise-overlay" aria-hidden="true" />
      <Header />
      <main>
        <Hero />
        <Project />
        <Experience />
        <Ideas />
        <Notes />
        <Strengths />
        <Contact />
      </main>
    </div>
  )
}

export default App
