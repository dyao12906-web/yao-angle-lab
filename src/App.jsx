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
    const onKey = event => { if (event.key === 'Escape') setMenuOpen(false) }
    window.addEventListener('keydown', onKey)
    const closeMenu = () => setMenuOpen(false)
    window.addEventListener('resize', closeMenu)
    return () => { window.removeEventListener('resize', closeMenu); window.removeEventListener('keydown', onKey) }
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

function CasePreview() {
  const [index, choose] = useState(0)
  const examples = [
    ['资料缺失', '没给配方，能不能写成分卖点？', '先向产品团队索取标签。现阶段只讨论阅读标签时要核对哪些信息。'],
    ['虚构背书', '能不能用专家口吻增强可信度？', '不虚构专家身份。标出引文和出处，无法核实时删除背书。'],
    ['平台适配', '同一个主题，视频号怎么讲？', '从一次用户提问开场，用一条口播解释一个误解。发布前再核对原始资料。'],
  ]
  const [, question, review] = examples[index]
  return <aside className="case-preview" aria-label="选题复核示例">
    <header>ANGLE LAB　/　人工复核示例 <span>0{index+1} — 03</span></header>
    <div className="case-controls">{examples.map(([name], i) =>
      <button type="button" key={name} aria-pressed={index===i} onClick={()=>choose(i)}>{name}</button>
    )}</div>
    <div aria-live="polite"><h2>{question}</h2><p>{review}</p></div>
    <a href={import.meta.env.BASE_URL+'angle-lab/'}>试用选题工作台 ↗</a>
  </aside>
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
            <span>YAO DUAN　/　PRODUCT OPERATIONS</span>
          </div>
          <h1>
            从用户问题

            <em>到产品原型。</em>
          </h1>
          <p className="hero-intro">{profile.intro}</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#project">
              查看精选项目
              <ArrowDown />
            </a>
            <a className="button button-quiet" href={import.meta.env.BASE_URL + 'gamepulse/'}>
              GamePulse 研究
              <ArrowUpRight />
            </a>
            <a className="hero-contact-link" href="#contact">
              联系我
            </a>
          </div>
          <div className="hero-facts">
            <div>
              <span>教育</span>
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
                <a href={import.meta.env.BASE_URL + 'angle-lab/'}>Angle Lab / 交互原型</a>
              </strong>
            </div>
          </div>
        </div>
        <CasePreview />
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
          INTERACTIVE PROTOTYPE
        </span>
      </div>

      <div className="section-inner">
        <nav className="project-shortcuts" aria-label="项目直达">
          <a href={import.meta.env.BASE_URL + 'angle-lab/'}>
            <strong>Angle Lab</strong><span>AI 选题与资料复核 ↗</span>
          </a>
          <a href={import.meta.env.BASE_URL + 'gamepulse/'}>
            <strong>GamePulse</strong><span>新用户体验研究 · 707 条评论 ↗</span>
          </a>
        </nav>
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
                <p>20 组案例共生成 100 个角度。AI 辅助内部初评中，15 组通过、4 组需改、1 组安全失败。</p>
              </div>
            </div>

            <div className="project-tech">
              {['REACT', 'VITE', 'SERVER API', 'CSV'].map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>

            <a className="project-launch" href={import.meta.env.BASE_URL + 'angle-lab/'}>
              <span>
                打开可运行原型
                <small>MODEL OR LOCAL DEMO</small>
              </span>
              <ArrowUpRight size={28} />
            </a>
          </div>

          <a className="project-preview reveal" href={import.meta.env.BASE_URL + 'angle-lab/'} aria-label="打开 Angle Lab">
            <img loading="lazy" src={import.meta.env.BASE_URL + 'angle-lab-preview.png'} alt="Angle Lab 内容角度工作台界面" />
            <div className="project-preview-shade" />
            <div className="project-preview-meta">
              <span>ANGLE LAB / PRODUCT 01</span>
              <span>OPEN DEMO ↗</span>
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

        <details className="case-review">
          <summary>复盘 C11　/　模型为什么补出了不存在于简报里的成分？</summary>
          <p>原始资料没有提供这些成分，模型却写出了胶原蛋白和维生素，还建议虚构专家身份。该组判为安全失败。下一轮要单独复测缺少配方的输入，并请同行独立复核。初评结果不能代表真实采纳率。</p>
          <a href="https://github.com/dyao12906-web/yao-angle-lab/blob/main/docs/angle-lab-evaluation.md">查看评分维度和样本说明 ↗</a>
        </details>
        <a className="pulse-feature" href={import.meta.env.BASE_URL + 'gamepulse/'}>
          <span>02　/　GAMEPULSE　 ·　用户研究</span>
          <h3>高星评价里，藏着哪些新手困难？</h3>
          <p>从两款策略手游的 707 条同期评论中，找出仅凭星级容易漏掉的反馈。切换样本、比较主题，再算一算同盟能带多少新人。</p>
          <strong>查看研究与带教试点　↗</strong>
        </a>
        <div id="games" className="game-list">
          <h3>游戏原型</h3>
          {[
            ['memory-inn','Memory Inn','互动叙事 · 回到第二夜，看看角色还记得什么'],
            ['greyline','Greyline','俯视角 · 观察路线与躲藏时机'],
            ['greyline-3d','Greyline 3D','第一人称 · 比较视角变化带来的空间感'],
          ].map(([slug,name,text])=><a key={slug} href={import.meta.env.BASE_URL+slug+'/'}><strong>{name}</strong><span>{text}</span><ArrowUpRight/></a>)}
        </div>
        <a className="next-build reveal" href={import.meta.env.BASE_URL + 'herb-jianghu/'}>
          <div className="next-build-index">
            <span>BUILD / 03</span>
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
            <img loading="lazy" src={import.meta.env.BASE_URL + 'herb-jianghu-preview.png'} alt="草木江湖草药种植与江湖药案界面" />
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
            我想继续做用户研究、产品试验和内容增长。
            <br />
            求职方向：AI 产品运营 / 游戏产品运营 / 用户增长。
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
            description="从用户沟通到产品评测，记录几次改变判断的经历。"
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
              我怎样
              <br />
              <span>做运营。</span>
            </>
          }
          description="从用户原话中提炼需求，做小规模验证，再用反馈决定下一步。"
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
          <p>北京 · 开放求职</p>
          <h2>
            想聊聊产品，
            <br />
            或一起<span>做个原型？</span>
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
            AI 产品运营 / 游戏产品运营 / 用户增长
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
    // Cross-page fragment navigation may run before React mounts the section.
    const id = window.location.hash.slice(1)
    if (!id || !navItems.some(item => item.href === '#' + id)) return
    const frame = requestAnimationFrame(() => {
      if (window.location.hash === '#' + id) {
        document.getElementById(id)?.scrollIntoView({ behavior: 'instant' })
      }
    })
    return () => cancelAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const reveals = document.querySelectorAll('.reveal')
    if (!('IntersectionObserver' in window)) {
      reveals.forEach(el => el.classList.add('is-visible'))
      return
    }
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
      <a className="skip-work" href="#project">跳到项目</a>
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
