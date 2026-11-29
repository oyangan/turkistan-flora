import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { CartesianGrid, Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Activity, BookOpen, ChevronDown, Flower2, Leaf, Link2, MapPin, Menu, Microscope, Plus, Search, ShieldAlert, Sparkles, X } from 'lucide-react'
import plantsData from './data/plants.json'
import references from './data/references.json'
import districtData from './data/districts.json'
import DistrictAtlas from './components/DistrictAtlas'
import LearningLab from './components/LearningLab'

type Plant = typeof plantsData[number]
type Reference = typeof references[number]
type NavItem = { id: string; label: string; icon: typeof Leaf }

const plants = plantsData as Plant[]
const referenceById = Object.fromEntries(references.map((reference) => [reference.id, reference])) as Record<string, Reference>
const districtUnits = districtData.units as { id: string; name: string }[]
const nav: NavItem[] = [
  { id: 'basty', label: 'Басты бет', icon: Leaf },
  { id: 'catalog', label: 'Өсімдіктер каталогы', icon: BookOpen },
  { id: 'districts', label: 'Аудандар және карта', icon: MapPin },
  { id: 'system', label: 'Систематика және жіктеу', icon: Microscope },
  { id: 'ecology', label: 'Экология', icon: Flower2 },
  { id: 'medicine', label: 'Дәрілік қасиеттері', icon: Activity },
  { id: 'rare', label: 'Сирек өсімдіктер', icon: ShieldAlert },
  { id: 'gallery', label: 'Фотогалерея', icon: Sparkles },
  { id: 'learn', label: 'Шағын тапсырмалар мен тест', icon: BookOpen },
  { id: 'sources', label: 'Ғылыми дереккөздер', icon: BookOpen },
  { id: 'about', label: 'Жоба туралы', icon: Leaf },
]

const photoLevelLabels: Record<string, string> = {
  genus: 'Туыс деңгейіндегі фото',
  illustration: 'Ботаникалық иллюстрация',
  raw: 'Дәрілік шикізат фотосы',
  related: 'Туыстас таксонның фотосы',
  plate: 'Ғылыми мақаладағы фотокесте',
}

function photoUrl(file: string) {
  if (/^https?:\/\//i.test(file)) return file
  return `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file)}?width=1200`
}

function Photo({ plant, className = '', style, sourceLink = true }: { plant: Plant; className?: string; style?: CSSProperties; sourceLink?: boolean }) {
  const [failed, setFailed] = useState(false)
  const hasPhoto = Boolean(plant.photoFile) && !failed
  return <div className={`photo-frame ${className}`} style={style}>
    {hasPhoto ? <img src={photoUrl(plant.photoFile)} alt={plant.photoLevel === 'species' ? `${plant.nameKk} — ${plant.latin}` : `${photoLevelLabels[plant.photoLevel] ?? 'Сурет'}: ${plant.nameKk} (${plant.latin})`} loading="lazy" style={plant.photoLevel === 'plate' ? { objectFit: 'contain', background: '#f6f3e9' } : undefined} onError={() => setFailed(true)} /> : <div className="photo-fallback"><Leaf size={26} strokeWidth={1.2} /><span>{plant.photoFile ? 'Сурет жүктелмеді' : 'Түрлік фото табылмады'}</span></div>}
    {hasPhoto && plant.photoLevel !== 'species' && <span className="photo-level">{photoLevelLabels[plant.photoLevel] ?? 'Түрлік анықтамасы расталмаған'}</span>}
    {plant.photoPage && (sourceLink ? <a className="photo-credit" href={plant.photoPage} target="_blank" rel="noreferrer" title={plant.photoNote}>{plant.photoCredit || 'Сурет дерегі'}</a> : <span className="photo-credit" title={plant.photoNote}>{plant.photoCredit || 'Сурет дерегі'}</span>)}
  </div>
}

function SectionTitle({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return <div className="section-title"><p className="eyebrow">{eyebrow}</p><h2>{title}</h2><p className="section-description">{description}</p></div>
}

function PlantCard({ plant, onOpen, index }: { plant: Plant; onOpen: (plant: Plant) => void; index: number }) {
  const plantDistricts = (plant.districtIds as string[]).map((id) => districtUnits.find((district) => district.id === id)?.name.replace(' ауданы', '')).filter(Boolean)
  return <button className="plant-card" onClick={() => onOpen(plant)} style={{ animationDelay: `${Math.min(index * 35, 300)}ms` }}>
    <Photo plant={plant} className="plant-image" sourceLink={false} />
    <div className="plant-card-content">
      <div className="card-kicker"><span>{plant.family}</span><span className="card-dot" /></div>
      <h3>{plant.nameKk}</h3>
      <p className="latin">{plant.latin}</p>
      {plant.rarity && <span className="plant-rarity-tag">Сирек түр</span>}
      <div className="card-bottom"><span>{plantDistricts.length ? plantDistricts.join(' · ') : plant.group}</span><span className="card-open"><Plus size={15} /></span></div>
    </div>
  </button>
}

function App() {
  const [active, setActive] = useState('basty')
  const [search, setSearch] = useState('')
  const [family, setFamily] = useState('Барлық тұқымдас')
  const [group, setGroup] = useState('Барлық мекен ету ортасы')
  const [districtFilter, setDistrictFilter] = useState('Барлық аудандар')
  const [selected, setSelected] = useState<Plant | null>(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const searchInput = useRef<HTMLInputElement>(null)
  const families = useMemo(() => [...new Set(plants.map((p) => p.family))].sort(), [])
  const groups = useMemo(() => [...new Set(plants.map((p) => p.group))].sort(), [])
  const filtered = useMemo(() => plants.filter((p) => {
    const term = search.toLocaleLowerCase('kk')
    return (!term || `${p.nameKk} ${p.latin} ${p.family}`.toLocaleLowerCase('kk').includes(term)) &&
      (family === 'Барлық тұқымдас' || p.family === family) &&
      (group === 'Барлық мекен ету ортасы' || p.group === group) &&
      (districtFilter === 'Барлық аудандар' || (p.districtIds as string[]).includes(districtFilter))
  }), [search, family, group, districtFilter])
  const familyStats = useMemo(() => families.map((name) => ({ name, саны: plants.filter((p) => p.family === name).length })), [families])

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setActive('catalog')
        window.setTimeout(() => searchInput.current?.focus(), 60)
      }
      if (event.key === 'Escape') setSelected(null)
    }
    window.addEventListener('keydown', handleShortcut)
    return () => window.removeEventListener('keydown', handleShortcut)
  }, [])

  const goTo = (id: string) => {
    setActive(id)
    setMobileMenu(false)
    window.history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => { document.title = `${nav.find((item) => item.id === active)?.label ?? 'Басты бет'} · Türkistan Flora` }, [active])

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
      <a className="brand" href="#basty" onClick={(e) => { e.preventDefault(); goTo('basty') }}>
        <span className="brand-mark"><Leaf size={24} strokeWidth={1.45} /></span>
        <span><strong>Türkistan</strong><em>FLORA</em></span>
      </a>
      <div className="side-caption">ЗЕРТТЕУ АТЛАСЫ</div>
      <nav aria-label="Негізгі навигация" className="side-nav">
        {nav.map((item, i) => { const Icon = item.icon; return <button key={item.id} className={`nav-link ${active === item.id ? 'active' : ''}`} onClick={() => goTo(item.id)}><Icon size={17} strokeWidth={1.6} /><span>{item.label}</span>{i === 1 && <span className="nav-count">{plants.length}</span>}</button> })}
      </nav>
      <div className="sidebar-footer"><span className="status-ring"><span /></span><span>Ғылыми дерекке негізделген<br />электрондық каталог</span></div>
    </aside>

    <div className="mobile-topbar"><button aria-label="Мәзірді ашу" className="menu-button" onClick={() => setMobileMenu(!mobileMenu)}>{mobileMenu ? <X /> : <Menu />}</button><a className="brand mini-brand" href="#basty" onClick={(e) => { e.preventDefault(); goTo('basty') }}><span className="brand-mark"><Leaf size={21} /></span><span><strong>Türkistan</strong><em>FLORA</em></span></a><button className="search-small" onClick={() => goTo('catalog')} aria-label="Каталогтан іздеу"><Search size={19} /></button></div>

    <main className="main-content">
      {active === 'basty' && <div className="home-page"><section id="basty" className="hero-section">
        <div className="hero-top"><span className="issue-label"><span /> ҒЫЛЫМИ ЭЛЕКТРОНДЫҚ АТЛАС</span><span className="hero-edition">Түркістан облысы&nbsp; · &nbsp;2026</span></div>
        <div className="hero-layout">
          <div className="hero-copy">
            <p className="hero-overline">ТҮРКІСТАН ОБЛЫСЫНЫҢ ФЛОРАСЫ</p>
            <h1>Түркістанның<br /><i>дәрілік</i> өсімдіктері</h1>
            <p className="hero-intro">Аудандық зерттеулерге, гербарий жазбаларына және ашық ғылыми дереккөздерге сүйенген электрондық ботаникалық атлас.</p>
            <div className="hero-actions"><button className="button-primary" onClick={() => goTo('catalog')}>Каталогты ашу</button><button className="button-text" onClick={() => goTo('districts')}>Аудандар картасы</button></div>
          </div>
          <div className="hero-image-wrap"><Photo plant={plants[0]} className="hero-image" /><div className="image-note"><span className="note-line" /><span>Қуаң дала экожүйесі<br /><i>шөлейт белдеу</i></span></div><div className="hero-seal"><span>ДАЛА ФЛОРАСЫ<br />ҒЫЛЫМИ КАТАЛОГ</span><Leaf size={22} /></div></div>
        </div>
        <div className="hero-bottom"><span>ӨСІМДІКТЕР · АУДАНДАР · ЭКОЛОГИЯ · ҚОРҒАУ</span><span>Ботаникалық атлас</span></div>
      </section><section className="home-credit-section"><div><span className="eyebrow">ҒЫЛЫМИ-ОҚУ ЖОБАСЫ</span><h2>Зерттеу дерегін<br /><i>ортақ тілде ұсыну.</i></h2></div><div className="home-credit-list"><div><span>АВТОР</span><strong>Асылхан Алима Нурмаханқызы</strong></div><div><span>ЖЕТЕКШІСІ</span><strong>Жаппарбергенова Эльмира Бегимбаевна</strong></div></div><div className="home-shortcuts"><button onClick={() => goTo('districts')}><MapPin size={17} /> Аудандық карта</button><button onClick={() => goTo('learn')}><BookOpen size={17} /> Шағын тапсырмалар мен тест</button></div></section></div>}

      {active === 'catalog' && <section id="catalog" className="content-section catalog-section">
        <SectionTitle eyebrow="01 / КАТАЛОГ" title="Өсімдіктер жинағы" description="23 таксоннан тұратын оқу каталогы. Аудан сүзгісі тек жарияланған еңбекте нақты ауданмен байланыстырылған түрлерді көрсетеді." />
        <div className="catalog-toolbar"><label className="search-box"><Search size={18} /><input ref={searchInput} value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Өсімдік атауын іздеу" aria-label="Өсімдік атауын іздеу" /><kbd>Ctrl K</kbd></label><label className="select-wrap"><span>ТҰҚЫМДАС</span><select value={family} onChange={(e) => setFamily(e.target.value)}><option>Барлық тұқымдас</option>{families.map((x) => <option key={x}>{x}</option>)}</select><ChevronDown size={15} /></label><label className="select-wrap"><span>ЭКОЛОГИЯ</span><select value={group} onChange={(e) => setGroup(e.target.value)}><option>Барлық мекен ету ортасы</option>{groups.map((x) => <option key={x}>{x}</option>)}</select><ChevronDown size={15} /></label><label className="select-wrap"><span>АУДАН</span><select value={districtFilter} onChange={(e) => setDistrictFilter(e.target.value)}><option>Барлық аудандар</option>{districtUnits.map((district) => <option key={district.id} value={district.id}>{district.name}</option>)}</select><ChevronDown size={15} /></label></div>
        <div className="catalog-meta"><span><strong>{filtered.length.toString().padStart(2, '0')}</strong> түр көрсетілді</span><span className="catalog-note"><span className="tiny-leaf" /> Ғылыми атаулар POWO дерегімен салыстырылған</span></div>
        {filtered.length ? <div className="plant-grid">{filtered.map((p, i) => <PlantCard key={p.id} plant={p} index={i} onOpen={setSelected} />)}</div> : <div className="empty-state"><Leaf /><p>Іздеуге сәйкес өсімдік табылмады.</p></div>}
        <div className="catalog-footnote"><ShieldAlert size={17} /><p>Каталог ғылыми-оқу мақсатына арналған. Дәрілік әсер туралы мәліметтер зертханалық не әдеби деңгейде; емдеу нұсқаулығы болып саналмайды.</p></div>
      </section>}

      {active === 'districts' && <DistrictAtlas onOpenPlant={setSelected} />}

      {active === 'system' && <section id="system" className="content-section system-section">
        <SectionTitle eyebrow="03 / ЖҮЙЕЛЕУ" title="Түрлер арасындағы байланыс" description="Каталог таксондары тұқымдастары мен туыстары бойынша топтастырылды. Үлестік көрсеткіш тек осы каталог құрамына қатысты." />
        <div className="system-layout"><div className="system-chart"><div className="chart-heading"><span>ТҰҚЫМДАСҚА БӨЛІНУІ</span><span>{plants.length} ТАКСОН</span></div><div className="chart-box"><ResponsiveContainer width="100%" height="100%"><BarChart data={familyStats} margin={{ top: 8, right: 10, left: -18, bottom: 34 }}><CartesianGrid strokeDasharray="3 4" vertical={false} stroke="#e7e2d7" /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#72766a', fontSize: 11 }} angle={-23} textAnchor="end" interval={0} /><YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#94968b', fontSize: 11 }} /><Tooltip cursor={{ fill: '#eee9dd' }} contentStyle={{ borderRadius: 8, border: '1px solid #e8e2d6', fontFamily: 'DM Sans' }} /><Bar dataKey="саны" fill="#365642" radius={[5, 5, 0, 0]} maxBarSize={32} /></BarChart></ResponsiveContainer></div><div className="chart-legend"><span><i /> Каталогтағы түр саны</span><span>Ескерту: флораның жалпы саны емес</span></div></div>
          <div className="system-notes"><div className="note-card"><div className="note-icon"><Leaf size={19} /></div><div><span>БАСЫМ ТҰҚЫМДАС</span><strong>Asteraceae</strong><p>Жусан және түймедақ өкілдері каталогтағы ең үлкен топты құрайды.</p></div></div><div className="note-card"><div className="note-icon gold"><Flower2 size={19} /></div><div><span>ТАКСОНОМИЯЛЫҚ ЕСКЕРТПЕ</span><strong>Атауларды салыстыру</strong><p>Синоним ретінде қолданылған атаулар жеке жолда сақталған; қабылданған атау POWO-мен тексеріледі.</p></div></div><div className="taxonomy-stamp">APG IV<br /><b>Өсімдіктер жүйесі</b></div></div></div>
      </section>}

      {active === 'ecology' && <section id="ecology" className="content-section ecology-section">
        <SectionTitle eyebrow="04 / ЭКОЛОГИЯ" title="Қуаң белдеудің тіршілігі" description="Өңірдің жартылай шөлейтінен тау етегіне дейінгі орта өсімдіктердің таралуы мен құрамына ықпал етеді." />
        <div className="ecology-feature"><div className="eco-photo"><Photo plant={plants[3]} className="eco-image" /><div className="eco-caption">Қуаң дала белдеуі <span>Түркістан өңірі</span></div></div><div className="eco-copy"><p className="eyebrow">ОРТА ЖӘНЕ БЕЙІМДЕЛУ</p><h3>Ыстық жаз.<br /><i>Тамыры терең.</i></h3><p>Түркістан облысында шөлейт пен құрғақ дала, өзен аңғары және тау етегінің өсімдік қауымдары қатар орналасады. Жусан, жантақ және ферула сияқты таксондар қуаң ашық ортада тіршілік етеді.</p><div className="eco-tags"><span>Қуаң дала</span><span>Жартылай шөлейт</span><span>Сортаң топырақ</span><span>Өзен аңғары</span></div><div className="life-form-row"><span>ТІРШІЛІК ФОРМАЛАРЫ</span><div><strong>Шөптесін</strong><strong>Жартылай бұта</strong><strong>Бұта</strong></div></div><p className="micro-note">Экологиялық топтар каталогтағы түр сипаттамалары негізінде берілді; сандық экологиялық үлес есептелмеген.</p></div></div>
      </section>}

      {active === 'medicine' && <section id="medicine" className="content-section medicine-section">
        <SectionTitle eyebrow="05 / БЕЛСЕНДІ ҚОСЫЛЫСТАР" title="Дәстүр және зертхана" description="Өсімдік қасиеттері дәлел деңгейіне қарай сипатталады: дәстүрлі мәлімет, зертханалық нәтиже және өңірлік деректің айырмасы сақталады." />
        <div className="medicine-grid"><article className="medicine-panel primary-panel"><span className="panel-index">01 — ҚҰРАМ</span><div className="molecule-mark"><span /><span /><span /><span /></div><h3>Биологиялық<br />белсенділік</h3><p>Алкалоидтар, эфирмайлар, кумариндер мен флавоноидтар — зерттелген қосылыстар тобы. Белсенділік зертханалық нәтиже мен клиникалық емнің баламасы емес.</p><button className="panel-link" onClick={() => goTo('sources')}>Дереккөздерді қарау</button></article>
          <article className="medicine-panel"><span className="panel-index">02 — ҚАУІПСІЗДІК</span><div className="medicine-line-icon"><ShieldAlert size={23} /></div><h3>Сақтық —<br />ғылыми ұстаным</h3><p>Адыраспанда уытты алкалоидтар, Cullen drupaceum түрінде фотосезімтал қосылыстар сипатталған. Каталог өзін-өзі емдеуге кеңес бермейді.</p><span className="pill-label">Клиникалық кеңес емес</span></article>
          <article className="medicine-panel"><span className="panel-index">03 — ЗЕРТТЕУ КЕМШІЛІГІ</span><div className="medicine-line-icon gold-icon"><Microscope size={23} /></div><h3>Өңірлік материал<br />әлі аз зерттелген</h3><p>Жарияланған шолуда көптеген фармакологиялық нәтижелер Орталық Азиядан тыс алынған материалға сүйенетіні және өңірлік қауіпсіздік дерегі аз екені атап өтіледі.</p><span className="pill-label">Дерек шектеулі деп белгіленген</span></article></div>
        <div className="evidence-key"><span><i className="key-dot key-local" /> Өңірлік дерек</span><span><i className="key-dot key-lab" /> Зертханалық зерттеу</span><span><i className="key-dot key-lit" /> Әдебиет / дәстүр</span><span><i className="key-dot key-gap" /> Дерек жеткіліксіз</span></div>
      </section>}

      {active === 'rare' && <section className="content-section rare-section">
        <SectionTitle eyebrow="06 / ҚОРҒАУ" title="Сирек кездесетін түрлер" description="Сирек мәртебе тек ғылыми немесе ресми дереккөзде көрсетілген кезде беріледі. Қорғау белгісі өсімдікті жинауға ұсыныс емес." />
        {plants.some((plant) => plant.rarity) ? <div className="plant-grid">{plants.filter((plant) => plant.rarity).map((plant, index) => <PlantCard key={plant.id} plant={plant} index={index} onOpen={setSelected} />)}</div> : <div className="empty-state"><Leaf /><p>Қызыл кітап мәртебесі расталған таксон әзірге қосылмады.</p></div>}
        <div className="catalog-footnote"><ShieldAlert size={17} /><p>Сирек түрлерді табиғаттан жинауға болмайды. Мәртебе мен қорғау дерегін әр паспорттағы бастапқы ғылыми дереккөзден тексеріңіз.</p></div>
      </section>}

      {active === 'gallery' && <section id="gallery" className="content-section gallery-section">
        <SectionTitle eyebrow="06 / ФОТОЖИНАҚ" title="Өсімдік бейнесі" description="Wikimedia Commons қорындағы фотоматериалдар. Әр файлға сілтеме мен дерек деңгейі берілген; түрі расталмаған сурет бөлек белгіленеді." />
        <div className="gallery-grid">{plants.filter((p) => p.photoFile && ['species', 'raw', 'plate'].includes(p.photoLevel)).slice(0, 12).map((p, i) => <button className={`gallery-item gallery-item-${(i % 5) + 1}`} key={p.id} onClick={() => setSelected(p)}><Photo plant={p} className="gallery-photo" sourceLink={false} /><div className="gallery-label"><strong>{p.nameKk}</strong><em>{p.latin}</em></div></button>)}</div><div className="gallery-note"><span className="gold-rule" /> Автор, лицензия және суретті сәйкестендіру деңгейі дереккөзіне сілтемемен берілген.</div>
      </section>}

      {active === 'learn' && <LearningLab />}

      {active === 'sources' && <section id="sources" className="content-section sources-section">
        <SectionTitle eyebrow="08 / ДӘЙЕКТЕР" title="Ғылыми дереккөздер" description="Каталог мәліметтері бастапқы дереккөзге байланған. Дерек жеткіліксіз тұстар жеке белгіленді; дәлелсіз сан мен координат енгізілмеді." />
        <div className="source-list">{references.map((ref, index) => <article className="source-row" key={ref.id}><span className="source-number">{String(index + 1).padStart(2, '0')}</span><div className="source-main"><span>{ref.type} · {ref.year}</span><h3>{ref.title}</h3><p>{ref.author} — {ref.publisher}</p><small>{ref.note}</small></div><a className="source-open" href={ref.url} target="_blank" rel="noreferrer" aria-label={`${ref.title} дереккөзін ашу`}><Link2 size={15} /></a></article>)}</div>
        <div className="source-caveat"><ShieldAlert size={19} /><p>Атаулар мен синонимдер түр деңгейінде тексерілуі тиіс. Таксономиялық мәртебесі өзгеруі мүмкін түрлер жаңартылған POWO жазбасына сәйкестендірілгенге дейін ескертпемен беріледі.</p></div>
      </section>}

      {active === 'about' && <section id="about" className="content-section about-section">
        <div className="about-panel"><div><p className="eyebrow">11 / ЖОБА ТУРАЛЫ</p><h2>Өңір флорасын<br /><i>түсінікті ету.</i></h2></div><div className="about-text"><p><b>Türkistan Flora</b> — Түркістан облысының дәрілік өсімдік ресурстары туралы деректерді бір кеңістікте жинақтайтын университеттік ғылыми-ағартушылық жоба.</p><p>Каталог толық флоралық түгендеу емес. Ондағы 23 таксон жарияланған зерттеулер мен ашық дереккөздерден құрастырылды. Аудан бойынша дәлел табылмаған жағдайда олқылық ашық белгіленеді.</p><p>Картадағы бағдар нүктелері жеке өсімдіктің координаты емес. Фото түр деңгейінде расталмаса, оның дәлел деңгейі паспортта жазылады.</p><div className="about-meta"><span>АВТОР<br /><strong>Асылхан Алима Нурмаханқызы</strong></span><span>ЖЕТЕКШІСІ<br /><strong>Жаппарбергенова Эльмира Бегимбаевна</strong></span><span>ДЕРЕК ПІШІМІ<br /><strong>Жергілікті JSON каталогы</strong></span></div></div></div>
      </section>}

      <footer className="site-footer"><a className="brand footer-brand" href="#basty" onClick={(e) => { e.preventDefault(); goTo('basty') }}><span className="brand-mark"><Leaf size={20} /></span><span><strong>Türkistan</strong><em>FLORA</em></span></a><p>Оңтүстік өңір флорасының электрондық зерттеу атласы</p><span>© 2026 · Ғылыми-ағартушылық жоба</span></footer>
    </main>

    {selected && <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}><article className="plant-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setSelected(null)} aria-label="Паспортты жабу"><X size={21} /></button><Photo plant={selected} className="modal-photo" /><div className="modal-body"><p className="photo-caption">{selected.photoNote}</p><p className="eyebrow">ҒЫЛЫМИ ПАСПОРТ · {selected.family}</p><h2 id="modal-title">{selected.nameKk}</h2><p className="latin modal-latin">{selected.latin}</p>{selected.synonym && <p className="synonym-line">Синоним: <i>{selected.synonym}</i></p>}<p className="tax-status">{selected.taxStatus}</p>{selected.rarity && <p className="rare-passport-status"><ShieldAlert size={15} /> {selected.rarity}</p>}{selected.nameStatus === 'жұмыс атауы' && <p className="name-status-note">Қазақша атауы сипаттамалық жұмыс атауы ретінде берілген; тұрақты жергілікті атауы осы деректерден расталмады.</p>}<div className="passport-grid"><div><span>ТҰҚЫМДАС</span><strong>{selected.family}</strong></div><div><span>ТУЫС</span><strong>{selected.genus}</strong></div><div><span>{selected.rank === 'Тармақтүр' ? 'ТАРМАҚТҮР' : 'ТҮР'}</span><strong>{selected.epithet}</strong></div><div><span>ТІРШІЛІК ФОРМАСЫ</span><strong>{selected.form}</strong></div></div><div className="passport-detail"><h3>Морфологиясы</h3><p>{selected.morphology}</p></div><div className="passport-detail"><h3>Экологиясы және таралуы</h3><p>{selected.ecology} {selected.distribution}</p></div><div className="passport-detail"><h3>Гүлдеу мерзімі</h3><p>{selected.flowering}</p></div><div className="passport-detail"><h3>Дәрілік қасиеттері</h3><p>{selected.medicine}</p></div><div className="passport-source"><span>{selected.tier}</span><p>{selected.evidence}</p>{selected.sourceIds.map((id) => referenceById[id]).filter(Boolean).map((reference) => <a key={reference.id} href={reference.url} target="_blank" rel="noreferrer">{reference.type} · {reference.year}</a>)}<a href={`https://powo.science.kew.org/results?q=${encodeURIComponent(selected.latin)}`} target="_blank" rel="noreferrer">POWO таксономиясы</a></div><p className="passport-caution">Бұл паспорт ғылыми-ағартушылық сипатта. Дәрілік қолдану жөнінде дәрігермен кеңесіңіз.</p></div></article></div>}
  </div>
}

export default App

