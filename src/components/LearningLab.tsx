import { useState } from 'react'
import { Check, ChevronRight, RotateCcw, Sparkles, Trophy } from 'lucide-react'
import quizData from '../data/quiz.json'

type Question = typeof quizData[number]
type ChoiceTask = { title: string; prompt: string; options: string[]; answer: number; explanation: string }

const questions = quizData as Question[]
const tasks: ChoiceTask[] = [
  {
    title: 'Аудан мен түрді сәйкестендір',
    prompt: 'Құлан су қоймасы маңында жиналған сирек бұта қай ауданға қатысты?',
    options: ['Қазығұрт ауданы · Achillea millefolium', 'Түлкібас ауданы · Cotoneaster karatavicus', 'Отырар ауданы · Ferula varia'],
    answer: 1,
    explanation: '2025 жылғы экспедициялық мақалада Құлан су қоймасы Түлкібас ауданының локалитеті деп көрсетілген.'
  },
  {
    title: 'Карта дәлелін түсіндір',
    prompt: 'Картада су қоймасының бағдары берілсе, оны қалай атаған дұрыс?',
    options: ['Өсімдіктің дәл координаты', 'Локалитетті бағдарлау нүктесі', 'Популяция орталығы'],
    answer: 1,
    explanation: 'Су айдынының координаты жер бағдарын көрсетеді; ол үлгінің немесе дара өсімдіктің координаты емес.'
  },
  {
    title: 'Сирек түрді қорға',
    prompt: 'Қызыл кітапқа енгізілген түрге қатысты қай тұжырым дұрыс?',
    options: ['Табиғаттан жинауға болады', 'Дәрілік әсері дәлелденген', 'Жинамау және қорғау дерегін басшылыққа алу керек'],
    answer: 2,
    explanation: 'Сирек түрдің жиналу дерегі оны жинауға рұқсат бермейді. Каталог сақтау мәртебесін ғана көрсетеді.'
  }
]

function MiniTask({ task, index }: { task: ChoiceTask; index: number }) {
  const [choice, setChoice] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  return <article className="mini-task-card">
    <span className="mini-task-index">0{index + 1} / ҚЫСҚА ТАПСЫРМА</span>
    <h3>{task.title}</h3>
    <p>{task.prompt}</p>
    <div className="mini-task-options">{task.options.map((option, optionIndex) => <button key={option} className={`quiz-option ${choice === optionIndex ? 'chosen' : ''} ${checked && optionIndex === task.answer ? 'correct' : ''} ${checked && choice === optionIndex && choice !== task.answer ? 'incorrect' : ''}`} onClick={() => { setChoice(optionIndex); setChecked(false) }}>
      <span className="option-marker">{String.fromCharCode(65 + optionIndex)}</span>{option}
    </button>)}</div>
    <button className="task-check-button" disabled={choice === null} onClick={() => setChecked(true)}><Check size={15} /> Жауабын тексеру</button>
    {checked && <p className={`quiz-feedback ${choice === task.answer ? 'is-correct' : 'is-incorrect'}`}>{choice === task.answer ? 'Дұрыс.' : 'Бұл жауап сәйкес келмейді.'} {task.explanation}</p>}
  </article>
}

export default function LearningLab() {
  const [questionIndex, setQuestionIndex] = useState(0)
  const [choice, setChoice] = useState<number | null>(null)
  const [answered, setAnswered] = useState(false)
  const [score, setScore] = useState(0)
  const [finished, setFinished] = useState(false)
  const question = questions[questionIndex]
  const resetQuiz = () => { setQuestionIndex(0); setChoice(null); setAnswered(false); setScore(0); setFinished(false) }
  const answerQuestion = () => {
    if (choice === null || answered) return
    if (choice === question.answer) setScore((value) => value + 1)
    setAnswered(true)
  }
  const nextQuestion = () => {
    if (questionIndex === questions.length - 1) setFinished(true)
    else { setQuestionIndex((value) => value + 1); setChoice(null); setAnswered(false) }
  }

  return <section className="content-section learning-section">
    <div className="section-title">
      <p className="eyebrow">09 / БІЛІМДІ БЕКІТУ</p>
      <h2>Шағын тапсырмалар мен тест</h2>
      <p className="section-description">Аудандық деректі оқып, картадағы дәлелді ажыратыңыз. Алдымен үш қысқа тапсырма, одан кейін 12 сұрақтық тест.</p>
    </div>
    <div className="learning-intro"><Sparkles size={18} /><span>Ғылыми паспорт пен дереккөздерге сүйеніп жауап беріңіз.</span><span className="quiz-count">12 СҰРАҚ</span></div>
    <div className="mini-task-grid">{tasks.map((task, index) => <MiniTask key={task.title} task={task} index={index} />)}</div>

    <div className="quiz-panel">
      <div className="quiz-panel-heading"><div><span className="eyebrow">ӨЗІҢДІ ТЕКСЕР</span><h3>{finished ? 'Тест аяқталды' : `Сұрақ ${questionIndex + 1} / ${questions.length}`}</h3></div><span className="quiz-score-mark"><Trophy size={17} /> {score} ұпай</span></div>
      {!finished && <div className="quiz-progress"><i style={{ width: `${((questionIndex + 1) / questions.length) * 100}%` }} /></div>}
      {finished ? <div className="quiz-result"><div className="result-seal"><Trophy size={27} /></div><h4>{score >= 10 ? 'Өте жақсы нәтиже!' : score >= 7 ? 'Жақсы нәтиже!' : 'Тағы бір рет қайталап көріңіз.'}</h4><p>{questions.length} сұрақтың {score}-іне дұрыс жауап бердіңіз. Деректерді аудандық карта мен ғылыми паспорттан қайта қарап шығыңыз.</p><button className="button-primary" onClick={resetQuiz}><RotateCcw size={15} /> Қайта бастау</button></div> : <>
        <p className="quiz-question">{question.question}</p>
        <div className="quiz-options">{question.options.map((option, index) => <button key={option} disabled={answered} className={`quiz-option ${choice === index ? 'chosen' : ''} ${answered && index === question.answer ? 'correct' : ''} ${answered && choice === index && choice !== question.answer ? 'incorrect' : ''}`} onClick={() => setChoice(index)}>
          <span className="option-marker">{String.fromCharCode(65 + index)}</span>{option}
        </button>)}</div>
        {answered && <div className={`quiz-feedback ${choice === question.answer ? 'is-correct' : 'is-incorrect'}`}>{choice === question.answer ? 'Дұрыс жауап.' : 'Дұрыс жауап белгіленді.'} {question.explanation}</div>}
        <div className="quiz-actions">{!answered ? <button className="button-primary" disabled={choice === null} onClick={answerQuestion}><Check size={15} /> Жауапты тексеру</button> : <button className="button-primary" onClick={nextQuestion}>{questionIndex === questions.length - 1 ? 'Нәтижені көру' : 'Келесі сұрақ'} <ChevronRight size={16} /></button>}</div>
      </>}
    </div>
  </section>
}

