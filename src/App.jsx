import { useEffect, useRef, useState, useCallback, useMemo } from 'react'
import './App.css'

const HEART_COUNT = 22
const PETAL_COUNT = 8
const LIGHT_COUNT = 5

const hearts = Array.from({ length: HEART_COUNT }, (_, i) => ({
  id: i, left: Math.random() * 100,
  size: 0.4 + Math.random() * 1.6,
  duration: 8 + Math.random() * 20,
  delay: Math.random() * 16,
  drift: (Math.random() - 0.5) * 60,
  wobble: Math.random() * 8 + 3,
  emoji: ['❤️', '💖', '💕', '💗', '💝', '❤️‍🔥'][Math.floor(Math.random() * 6)],
  x: Math.random() * 100,
}))

const petals = Array.from({ length: PETAL_COUNT }, (_, i) => ({
  id: i, left: Math.random() * 100,
  size: 0.6 + Math.random() * 0.8,
  duration: 12 + Math.random() * 18,
  delay: Math.random() * 20,
  drift: (Math.random() - 0.5) * 40,
  rotation: Math.random() * 360,
  emoji: ['🌸', '🌹', '🌺', '💐', '🌷'][Math.floor(Math.random() * 5)],
}))

const lightOrbs = Array.from({ length: LIGHT_COUNT }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  y: Math.random() * 100,
  size: 80 + Math.random() * 200,
  duration: 8 + Math.random() * 12,
  delay: Math.random() * 10,
  color: ['rgba(236,72,153,0.04)', 'rgba(168,85,247,0.04)', 'rgba(99,102,241,0.03)', 'rgba(244,114,182,0.04)'][i % 4],
}))

const galleryImages = [
  { src: '/photo1.jpg', alt: 'Mayar', caption: 'ابتسامتكِ تضيء عالمي' },
  { src: '/photo2.jpg', alt: 'Mayar', caption: 'أجمل ملاك في الوجود' },
  { src: '/photo1.jpg', alt: 'Mayar', caption: 'عيناكِ وطن روحي' },
  { src: '/photo2.jpg', alt: 'Mayar', caption: 'أنتِ قصيدتي' },
]

const quizData = [
  { q: 'أول مرة شفتك فيها كانت على؟', options: ['انستغرام', 'فيس بوك', 'سناب شات', 'تويتر'], answer: 0 },
  { q: 'ما هو لوني المفضل؟', options: ['أحمر', 'أسود', 'أزرق', 'بنفسجي'], answer: 3 },
  { q: 'أي هدية أحبها أكثر؟', options: ['ورود', 'شوكولاتة', 'خاتم', 'كتاب'], answer: 2 },
  { q: 'أكثر شيء نحب فعله سوياً؟', options: ['نتكلم ساعات', 'نلعب أونلاين', 'نتفرج فيلم', 'نسولف'], answer: 0 },
  { q: 'أول رسالة بينا كانت على؟', options: ['انستغرام', 'سناب شات', 'واتساب', 'تيليجرام'], answer: 2 },
]

const loveMessages = [
  'أنتِ أجمل شيء في الكون يا ميار ❤️', 'كل لحظة معكِ هي جنة على الأرض',
  'عيناكِ تكتبان أجمل قصيدة حب', 'ضحكتكِ هي الموسيقى التي تعزف في قلبي',
  'أنتِ الحلم الذي لا أريد أن أستيقظ منه أبداً', 'يا ميار، أنتِ كل شيء بالنسبة لي',
  'قلبي ينبض باسمك كل صباح', 'أنتِ النور في عتمة أيامي',
  'وجودكِ في حياتي هو أجمل هدية من الله', 'أحبكِ اليوم أكثر من الأمس وأقل من الغد',
]

const poems = [
  { title: 'يا ميار', verses: ['يا ميار يا أجمل الأسماء', 'في قلبي لكِ ألف رجاء', 'أن تكوني لي سنداً وسماء', 'وأن تبقى حياتي بكِ خضراء'] },
  { title: 'عيناكِ', verses: ['عيناكِ يا ميار بحر من سحر', 'فيه غرقت من دون حذر', 'وفي ضحكتكِ دنيا من قمر', 'تكتمل روعة العمر'] },
  { title: 'حكاية حب', verses: ['كتبت لنا الأيام قصة عشق', 'تجمع روحينا في درب واحد', 'جمعتنا الأقدار بلقاء الصدف', 'فصرت أنتِ أجمل ما في الوجود'] },
  { title: 'نبض', verses: ['أنتِ نبضي الذي لا يتوقف', 'وأنتِ حلمي الذي لا يتحقق', 'إلا عندما تكونين بقربي', 'فيكِ تكتمل كل أمنية'] },
  { title: 'لأنكِ أنتِ', verses: ['لأنكِ أنتِ، أصبح عمري وردة', 'تتفتح كل صباح بحب جديد', 'لأنكِ أنتِ، صارت الدنيا جميلة', 'وصار القلب ينبض بعمق السعيد'] },
  { title: 'إلى حبيبتي', verses: ['يا من ملكتِ قلبي بجمال الروح', 'يا من أضاءت حياتي كالفصول', 'أحبكِ حباً ليس له حدود', 'يكبر مع الأيام مثل الزهور'] },
]

const songs = [
  { title: 'كل ما فيني', artist: 'أصيل هميم', lyrics: 'كل ما فيني يُحبك كل ما فيني يهواك\nكل ما فيني يتمنى لحظة يبقى معاك\nأنا من دونك يا روحي ما أقدر أعيش\nحبي الوحيد و أغلى ما في الوجود' },
  { title: 'ما عرفتك', artist: 'وائل كفوري', lyrics: 'ما عرفتك من يومين و لا شهرين\nما عرفتك من سنين\nقلبي تعرف عليك من أول نظرة\nو حبك صار عمري الجديد' },
  { title: 'إنتِ الحياة', artist: 'بهاء سلطان', lyrics: 'إنتِ الحياة مش مجرد حب\nإنتِ الأمان و الحضن الدافي\nلما تكوني جانبي بنسى التعب\nو الدنيا كلها بقت صافية' },
  { title: 'أحلى حب', artist: 'فضل شاكر', lyrics: 'أحلى حب و أروع حب و أجمل حب\nإنتِ الحب الوحيد اللي في قلبي\nولا في غيرك أبد يقدر يسكن فيه\nإنتِ العمر اللي عشته و اللي جاي' },
  { title: 'كل القصايد', artist: 'أصالة', lyrics: 'كل القصايد في هواكِ تغنى\nو كل الأغاني باسمكِ تبدأ\nيا أجمل من في الوجود معنى\nأنتِ الحب اللي بلا مدى' },
  { title: 'سهرت الليل', artist: 'ملحم بركات', lyrics: 'سهرت الليل أكتب في هواكِ\nوأقول الشعر في محياكِ\nأنتِ أجمل من في الكون\nيا أغلى من عيوني و روح' },
]

const fortunes = [
  'سيكون يومكِ مليئاً بالحب والفرح! 🌸', 'أرى في مستقبلكِ عشقاً أبدياً! 💕',
  'قلبكِ سينبض بالكثير من السعادة قريباً 🌹', 'الحب الحقيقي في انتظاركِ... إنه هنا! ❤️',
  'قبلة على جبينكِ من القدر! 😘', 'سوف تمطر السماء وروداً من أجلك 🌺',
  'أحلامكِ الجميلة ستتحقق قريباً ✨', 'هناك شخص ما يفكر فيكِ الآن بكل حب 💭',
  'السعادة تطرق بابكِ يا ميار 🚪❤️', 'أنتِ أجمل ما حدث هذا العام 🏆',
]

const memoryEmojis = ['❤️', '💖', '💕', '🌹', '💋', '🌸', '✨', '🦋']

function useReveal(threshold = 0.1) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('visible'); o.unobserve(el) } }, { threshold })
    o.observe(el)
    return () => o.disconnect()
  }, [threshold])
  return ref
}

function Reveal({ children, className = '', threshold = 0.1, style = {} }) {
  const ref = useReveal(threshold)
  return <div ref={ref} className={`reveal ${className}`} style={style}>{children}</div>
}

function SparkleCursor() {
  useEffect(() => {
    const chars = ['❤️', '✨', '💖', '🌸', '🦋', '⭐', '🌹']
    let timer
    const onMove = (e) => {
      const el = document.createElement('span')
      el.className = 'sparkle'
      el.textContent = chars[Math.floor(Math.random() * chars.length)]
      el.style.left = `${e.clientX}px`
      el.style.top = `${e.clientY}px`
      el.style.fontSize = `${0.7 + Math.random() * 0.8}rem`
      document.body.appendChild(el)
      clearTimeout(timer)
      timer = setTimeout(() => el.remove(), 900)
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])
  return null
}

function ConfettiBurst({ x, y }) {
  useEffect(() => {
    const emojis = ['❤️', '💖', '✨', '🌸', '🎉', '💕', '🌹']
    for (let i = 0; i < 12; i++) {
      const el = document.createElement('span')
      el.className = 'confetti-piece'
      el.textContent = emojis[Math.floor(Math.random() * emojis.length)]
      el.style.left = `${x + (Math.random() - 0.5) * 40}px`
      el.style.top = `${y + (Math.random() - 0.5) * 20}px`
      el.style.fontSize = `${0.8 + Math.random() * 0.8}rem`
      el.style.setProperty('--dx', `${(Math.random() - 0.5) * 120}px`)
      el.style.setProperty('--dy', `${-60 - Math.random() * 80}px`)
      el.style.setProperty('--rot', `${(Math.random() - 0.5) * 360}deg`)
      document.body.appendChild(el)
      setTimeout(() => el.remove(), 1200)
    }
  }, [x, y])
  return null
}

function FloatingBackground() {
  return (
    <>
      <div className="ambient-orbs" aria-hidden="true">
        {lightOrbs.map((o) => (
          <div key={o.id} className="ambient-orb" style={{
            left: `${o.x}%`, top: `${o.y}%`, width: `${o.size}px`, height: `${o.size}px`,
            animationDuration: `${o.duration}s`, animationDelay: `${o.delay}s`,
            background: `radial-gradient(circle, ${o.color}, transparent)`,
          }} />
        ))}
      </div>
      <div className="hearts-bg" aria-hidden="true">
        {hearts.map((h) => (
          <span key={h.id} className="heart" style={{
            left: `${h.left}%`, fontSize: `${h.size}rem`,
            animationDuration: `${h.duration}s`, animationDelay: `${h.delay}s`,
            '--drift': `${h.drift}px`, '--wobble': `${h.wobble}s`,
          }}>
            {h.emoji}
          </span>
        ))}
      </div>
      <div className="petals-bg" aria-hidden="true">
        {petals.map((p) => (
          <span key={p.id} className="petal" style={{
            left: `${p.left}%`, fontSize: `${p.size}rem`,
            animationDuration: `${p.duration}s`, animationDelay: `${p.delay}s`,
            '--drift': `${p.drift}px`, '--rot': `${p.rotation}deg`,
          }}>
            {p.emoji}
          </span>
        ))}
      </div>
    </>
  )
}

function LoveMeter() {
  const [level, setLevel] = useState(0)
  const [pulsing, setPulsing] = useState(false)
  const btnRef = useRef(null)
  const pump = () => {
    setPulsing(true)
    setLevel((p) => { const next = p + 8 + Math.floor(Math.random() * 10); return next > 100 ? 100 : next })
    setTimeout(() => setPulsing(false), 400)
  }
  const reset = () => setLevel(0)
  const pct = level
  const hue = 310 + (pct / 100) * 30
  return (
    <div className="game-card">
      <div className="game-icon">💕</div>
      <h3 className="game-title">مقياس الحب</h3>
      <p className="game-desc">إضغطي على الزر لزيادة الحب!</p>
      <div className="meter-wrapper">
        <div className="meter-track">
          <div className={`meter-fill ${pulsing ? 'meter-pulse' : ''}`} style={{ width: `${pct}%`, background: `linear-gradient(90deg, #ec4899, hsl(${hue}, 80%, 65%))` }}>
            {pct > 15 && <span className="meter-text">{pct}%</span>}
          </div>
        </div>
      </div>
      <div className="meter-hearts">
        {Array.from({ length: Math.floor(pct / 10) }, (_, i) => (
          <span key={i} className="meter-heart" style={{ animationDelay: `${i * 0.06}s` }}>❤️</span>
        ))}
      </div>
      <div className="game-actions">
        <button ref={btnRef} className="game-btn ripple-btn" onClick={(e) => { pump(); createRipple(e) }}>💖 زود الحب</button>
        {pct > 0 && <button className="game-btn game-btn-secondary" onClick={reset}>🔄 إعادة</button>}
      </div>
      {pct === 100 && <div className="meter-win">وصلتي لـ ١٠٠٪ حب! أنا أحبكِ بكل هذا القلب ❤️</div>}
    </div>
  )
}

function createRipple(e) {
  const btn = e.currentTarget
  const rect = btn.getBoundingClientRect()
  const ripple = document.createElement('span')
  ripple.className = 'ripple-effect'
  const size = Math.max(btn.offsetWidth, btn.offsetHeight)
  ripple.style.width = ripple.style.height = `${size}px`
  ripple.style.left = `${e.clientX - rect.left - size / 2}px`
  ripple.style.top = `${e.clientY - rect.top - size / 2}px`
  btn.appendChild(ripple)
  setTimeout(() => ripple.remove(), 600)
}

function HeartCatcher() {
  const [items, setItems] = useState([]); const [score, setScore] = useState(0)
  const [gameOver, setGameOver] = useState(false); const timerRef = useRef(null); const gameRef = useRef(false)
  const spawn = useCallback(() => {
    if (!gameRef.current) return
    const id = Date.now() + Math.random()
    setItems((p) => [...p, { id, x: Math.random() * 85 + 5, emoji: Math.random() > 0.25 ? ['❤️','💖','💕','💗'][Math.floor(Math.random()*4)] : '⭐' }].slice(-25))
  }, [])
  const start = () => { clearInterval(timerRef.current); setScore(0); setItems([]); setGameOver(false); gameRef.current = true; spawn(); timerRef.current = setInterval(() => { if (gameRef.current) spawn() }, 700); setTimeout(() => { gameRef.current = false; clearInterval(timerRef.current); setGameOver(true) }, 15000) }
  const catchItem = (id, emoji) => { if (gameOver) return; setItems((p) => p.filter((i) => i.id !== id)); if (emoji !== '⭐') setScore((s) => s + 1) }
  useEffect(() => () => { clearInterval(timerRef.current); gameRef.current = false }, [])
  return (
    <div className="game-card">
      <div className="game-icon">🎯</div>
      <h3 className="game-title">صيد القلوب</h3>
      {!gameRef.current && !gameOver && (<><p className="game-desc">إلتقطي أكبر عدد من القلوب المتساقطة!</p><button className="game-btn" onClick={start}>💕 إبدأي اللعب</button></>)}
      {gameRef.current && (<div className="catcher-area"><div className="catcher-score">💖 {score}</div><div className="catcher-field">{items.map((item) => (<button key={item.id} className="catcher-item catcher-heart" style={{ left: `${item.x}%` }} onClick={() => catchItem(item.id, item.emoji)}>{item.emoji}</button>))}</div></div>)}
      {gameOver && (<div className="catcher-result"><p>لقد إلتقطتِ <strong>{score}</strong> قلباً!</p><p className="catcher-msg">{score >= 15 ? 'أنتِ بطلة حقيقية! أحبكِ 😍' : score >= 10 ? 'ممتازة! حبك يملأ قلبي ❤️' : score >= 5 ? 'جيد جداً! دعينا نلعب مرة أخرى 💕' : 'لا بأس، الأهم أننا معاً 🥰'}</p><button className="game-btn" onClick={start}>🔄 العبي مرة أخرى</button></div>)}
    </div>
  )
}

function LoveQuiz() {
  const [idx, setIdx] = useState(0); const [score, setScore] = useState(0); const [done, setDone] = useState(false); const [selected, setSelected] = useState(null)
  const answer = (i) => { if (selected !== null) return; setSelected(i); if (i === quizData[idx].answer) setScore((s) => s + 1); setTimeout(() => { setSelected(null); setIdx((p) => p + 1 < quizData.length ? p + 1 : (setDone(true), p)) }, 1000) }
  const restart = () => { setIdx(0); setScore(0); setDone(false); setSelected(null) }
  const q = quizData[idx]
  return (
    <div className="game-card">
      <div className="game-icon">🧠</div>
      <h3 className="game-title">مسابقة الحب</h3>
      {!done ? (<><div className="quiz-counter">{idx + 1} / {quizData.length}</div><p className="quiz-question">{q.q}</p><div className="quiz-options">{q.options.map((opt, i) => (<button key={i} className={`quiz-option ${selected === i ? (i === q.answer ? 'quiz-correct' : 'quiz-wrong') : ''}`} onClick={() => answer(i)} disabled={selected !== null}>{selected === i && i === q.answer && '✅ '}{selected === i && i !== q.answer && '❌ '}{opt}</button>))}</div>{selected !== null && <p className="quiz-feedback">{selected === q.answer ? 'أحسنتي! 🎉' : 'للأسف 😅'}</p>}</>) : (<div className="quiz-result"><p className="quiz-final-score">{score} / {quizData.length}</p><p className="quiz-msg">{score === quizData.length ? 'ممتازة! تعرفيني عن ظهر قلب ❤️' : score >= quizData.length - 1 ? 'تقريباً! أحبكِ كثيراً 💕' : 'لا بأس، المهم أننا سوية 🥰'}</p><button className="game-btn" onClick={restart}>🔄 إعادة</button></div>)}
    </div>
  )
}

function LoveMemory() {
  const [cards, setCards] = useState([]); const [flipped, setFlipped] = useState([]); const [matched, setMatched] = useState([]); const [moves, setMoves] = useState(0); const [started, setStarted] = useState(false); const lock = useRef(false)
  const init = () => { const pairs = [...memoryEmojis.slice(0, 6), ...memoryEmojis.slice(0, 6)]; for (let i = pairs.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pairs[i], pairs[j]] = [pairs[j], pairs[i]] }; setCards(pairs.map((emoji, i) => ({ id: i, emoji }))); setFlipped([]); setMatched([]); setMoves(0); setStarted(true); lock.current = false }
  const flip = (id) => { if (lock.current || flipped.includes(id) || matched.includes(id) || flipped.length === 2) return; const nf = [...flipped, id]; setFlipped(nf); if (nf.length === 2) { setMoves((m) => m + 1); lock.current = true; const [a, b] = nf; if (cards[a].emoji === cards[b].emoji) { setMatched((m) => [...m, a, b]); setFlipped([]); lock.current = false } else { setTimeout(() => { setFlipped([]); lock.current = false }, 700) } } }
  return (
    <div className="game-card">
      <div className="game-icon">🧠</div>
      <h3 className="game-title">لعبة الذاكرة</h3><p className="game-desc">إجعلي الأزواج متطابقة!</p>
      {!started ? (<button className="game-btn" onClick={init}>💕 إبدئي اللعب</button>) : (<><div className="memory-moves">حركات: {moves} | {matched.length === cards.length ? '🎉 فوز!' : `${matched.length / 2}/${cards.length / 2}`}</div><div className="memory-grid">{cards.map((card) => (<button key={card.id} className={`memory-card ${flipped.includes(card.id) || matched.includes(card.id) ? 'memory-flipped' : ''}`} onClick={() => flip(card.id)}>{flipped.includes(card.id) || matched.includes(card.id) ? card.emoji : '❓'}</button>))}</div>{matched.length === cards.length && (<div className="meter-win" style={{ marginTop: '1rem' }}>أحسنتي! ذاكرتك قوية مثلك يا ميار ❤️<button className="game-btn" style={{ marginTop: '0.6rem', display: 'block', marginInline: 'auto' }} onClick={init}>🔄 إعادة</button></div>)}</>)}
    </div>
  )
}

function TicTacLove() {
  const [board, setBoard] = useState(Array(9).fill(null)); const [turn, setTurn] = useState(true); const [winner, setWinner] = useState(null)
  const lines = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
  const check = (b) => { for (const [a,bc,c] of lines) { if (b[a] && b[a] === b[bc] && b[a] === b[c]) return b[a] }; if (b.every(Boolean)) return 'draw'; return null }
  const move = (i) => { if (board[i] || winner) return; const nb = [...board]; nb[i] = turn ? '❤️' : '💋'; setBoard(nb); setTurn(!turn); const w = check(nb); if (w) setWinner(w) }
  const reset = () => { setBoard(Array(9).fill(null)); setTurn(true); setWinner(null) }
  return (
    <div className="game-card">
      <div className="game-icon">❌⭕</div><h3 className="game-title">تيك تاك لوف</h3><p className="game-desc">هذه اللعبة خاصة بنا يا ميار، سنلعبها معاً قريباً</p>
      <div className="tictac-board">{board.map((cell, i) => (<button key={i} className={`tictac-cell ${cell ? 'tictac-taken' : ''}`} onClick={() => move(i)}>{cell || ''}</button>))}</div>
      {winner && (<div className="meter-win" style={{ marginTop: '1rem' }}>{winner === 'draw' ? 'تعادل! كما نحن دائماً 🥰' : winner === '❤️' ? 'فزتي! أنتِ البطلة 🎉' : 'فزت أنا! قبليني 💋'}<button className="game-btn" style={{ marginTop: '0.6rem', display: 'block', marginInline: 'auto' }} onClick={reset}>🔄 إعادة</button></div>)}
      {!winner && <p style={{ color: '#a89bb5', fontSize: '0.85rem', marginTop: '0.6rem' }}>دور: {turn ? '❤️ ميار' : '💋 أنا'}</p>}
    </div>
  )
}

function LoveFortune() {
  const [fortune, setFortune] = useState(''); const [show, setShow] = useState(false)
  const tell = () => { const f = fortunes[Math.floor(Math.random() * fortunes.length)]; setFortune(f); setShow(true); setTimeout(() => setShow(false), 5000) }
  return (
    <div className="game-card">
      <div className="game-icon">🔮</div><h3 className="game-title">كرة الحب السحرية</h3><p className="game-desc">إضغطي لتعرفي حظكِ في الحب!</p>
      <button className={`fortune-btn ${show ? 'fortune-active' : ''}`} onClick={tell}>{show ? '✨' : '🔮'}</button>
      {show && <div className="fortune-text">{fortune}</div>}
    </div>
  )
}

function MagicMessage() {
  const [msg, setMsg] = useState(''); const [show, setShow] = useState(false)
  const reveal = () => { const m = loveMessages[Math.floor(Math.random() * loveMessages.length)]; setMsg(m); setShow(true); setTimeout(() => setShow(false), 4000) }
  return (
    <div className="magic-card">
      <p className="magic-prompt">إضغطي على القلب لترَي رسالة حب!</p>
      <button className={`magic-btn ${show ? 'magic-active' : ''}`} onClick={reveal}>{show ? '💖' : '💌'}</button>
      {show && <div className="magic-message">{msg}</div>}
    </div>
  )
}

function PoemsSection() {
  const [openIdx, setOpenIdx] = useState(null)
  return (
    <div className="poems-grid">
      {poems.map((poem, i) => (
        <div key={i} className={`poem-card ${openIdx === i ? 'poem-open' : ''}`} onClick={() => setOpenIdx(openIdx === i ? null : i)}>
          <div className="poem-header"><span className="poem-icon">🌹</span><h4>{poem.title}</h4><span className="poem-toggle">{openIdx === i ? '▲' : '▼'}</span></div>
          <div className="poem-body">{poem.verses.map((v, j) => <p key={j}>{v}</p>)}</div>
        </div>
      ))}
    </div>
  )
}

function SongsSection() {
  const [activeIdx, setActiveIdx] = useState(null)
  return (
    <div className="songs-grid">
      {songs.map((song, i) => (
        <div key={i} className={`song-card ${activeIdx === i ? 'song-active' : ''}`} onClick={() => setActiveIdx(activeIdx === i ? null : i)}>
          <div className="song-header"><span className="song-icon">🎵</span><div className="song-info"><h4>{song.title}</h4><small>{song.artist}</small></div><span className="song-toggle">{activeIdx === i ? '▲' : '▼'}</span></div>
          <div className="song-body"><p>{song.lyrics}</p><div className="song-note">🎶 كل الكلمات تعبر عن حبي لكِ يا ميار</div></div>
        </div>
      ))}
    </div>
  )
}

const playlist = [
  { title: 'أنغام - مش حبيبي بس', url: '/01.mp3' },
  { title: 'بهاء سلطان - معايا', url: '/02.mp3' },
  { title: 'تامر عاشور - خليني في حضنك', url: '/03.mp3' },
  { title: 'بتشبه عليا', url: '/04.mp3' },
  { title: 'مهى فتوني - أول حب', url: '/05.mp3' },
  { title: 'وائل جسار - نخبي ليه', url: '/06.mp3' },
  { title: 'تامر عاشور - حبك رزق', url: '/07.mp3' },
]

function MusicPlayer() {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [open, setOpen] = useState(false)
  const [currentIdx, setCurrentIdx] = useState(0)
  const [progress, setProgress] = useState(0)
  const [volume, setVolume] = useState(0.5)

  const current = playlist[currentIdx]

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    const update = () => setProgress(audio.currentTime / (audio.duration || 1) * 100)
    const ended = () => {
      setCurrentIdx((p) => (p + 1) % playlist.length)
    }
    audio.addEventListener('timeupdate', update)
    audio.addEventListener('ended', ended)
    return () => { audio.removeEventListener('timeupdate', update); audio.removeEventListener('ended', ended) }
  }, [currentIdx])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.volume = volume
  }, [volume])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    audio.src = current.url
    audio.load()
    if (playing) audio.play().catch(() => setPlaying(false))
  }, [currentIdx])

  const togglePlay = () => {
    const audio = audioRef.current
    if (!audio) return
    if (playing) { audio.pause(); setPlaying(false) }
    else { audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false)) }
  }

  const next = () => setCurrentIdx((p) => (p + 1) % playlist.length)
  const prev = () => setCurrentIdx((p) => (p - 1 + playlist.length) % playlist.length)
  const seek = (e) => {
    const audio = audioRef.current
    if (!audio) return
    const rect = e.currentTarget.getBoundingClientRect()
    const pct = (e.clientX - rect.left) / rect.width
    audio.currentTime = pct * audio.duration
    setProgress(pct * 100)
  }

  return (
    <>
      <audio ref={audioRef} preload="none" />
      <button className={`music-fab ${open ? 'music-fab-open' : ''}`} onClick={() => setOpen((p) => !p)} aria-label="Music Player">
        {playing && open ? '🎵' : playing ? '🎶' : open ? '🎵' : '🎵'}
        {playing && !open && <span className="music-equalizer"><span /><span /><span /><span /></span>}
      </button>
      {open && (
        <div className="music-player">
          <div className="music-header">
            <span className="music-icon">🎵</span>
            <span className="music-label">أغاني رومانسية</span>
            <button className="music-close" onClick={() => setOpen(false)}>✕</button>
          </div>
          <div className="music-current">{current.title}</div>
          <div className="music-progress" onClick={seek}>
            <div className="music-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="music-controls">
            <button className="music-ctrl" onClick={prev}>⏮</button>
            <button className={`music-ctrl music-play-btn ${playing ? 'music-playing' : ''}`} onClick={togglePlay}>
              {playing ? '⏸' : '▶️'}
            </button>
            <button className="music-ctrl" onClick={next}>⏭</button>
          </div>
          <div className="music-volume">
            <span>🔊</span>
            <input type="range" min="0" max="1" step="0.05" value={volume} onChange={(e) => setVolume(parseFloat(e.target.value))} className="music-range" />
          </div>
          <div className="music-list">
            {playlist.map((s, i) => (
              <button key={i} className={`music-list-item ${i === currentIdx ? 'music-list-active' : ''}`} onClick={() => { setCurrentIdx(i); setPlaying(true) }}>
                {i === currentIdx && playing ? '🔊' : '🎵'} {s.title}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}

function Navbar() {
  const [scrolled, setScrolled] = useState(false); const [open, setOpen] = useState(false)
  useEffect(() => { const onScroll = () => setScrolled(window.scrollY > 60); window.addEventListener('scroll', onScroll); return () => window.removeEventListener('scroll', onScroll) }, [])
  const links = [{ href: '#hero', label: 'الرئيسية' }, { href: '#story', label: 'قصتنا' }, { href: '#gallery', label: 'صورنا' }, { href: '#games', label: 'ألعابنا' }, { href: '#poems', label: 'قصائد' }, { href: '#songs', label: 'أغانينا' }, { href: '#letter', label: 'رسالة' }]
  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
      <div className="logo">لميار ❤</div>
      <button className={`hamburger ${open ? 'hamburger-open' : ''}`} onClick={() => setOpen((p) => !p)} aria-label="Menu"><span /><span /><span /></button>
      {open && <div className="nav-overlay" onClick={() => setOpen(false)} />}
      <ul className={`nav-links ${open ? 'nav-open' : ''}`}>{links.map((l) => <li key={l.href}><a href={l.href} onClick={() => setOpen(false)}>{l.label}</a></li>)}</ul>
    </nav>
  )
}

function TypingText({ text, className }) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (done) return
    let i = 0
    const interval = setInterval(() => {
      setDisplayed(text.slice(0, i + 1))
      i++
      if (i >= text.length) { clearInterval(interval); setDone(true) }
    }, 50)
    return () => clearInterval(interval)
  }, [text, done])
  return <span className={`typing-text ${className || ''} ${done ? 'typing-done' : ''}`}>{displayed}{!done && <span className="typing-cursor">|</span>}</span>
}

function App() {
  return (
    <>
      <SparkleCursor />
      <FloatingBackground />

      <Navbar />

      <section id="hero" className="hero">
        <div className="hero-glow" /><div className="hero-stars" />
        <div className="hero-lights"><span /><span /><span /><span /><span /><span /></div>
        <p className="hero-subtitle">To My Beloved</p>
        <h1 className="hero-title" dir="ltr">{'Mayar'.split('').map((c, i) => (<span key={i} className="hero-char" style={{ animationDelay: `${0.1 + i * 0.08}s` }}>{c}</span>))}</h1>
        <p className="hero-title-arabic">لميار</p>
        <p className="hero-description">
          <TypingText text="هذا الموقع أهديه إليكِ يا أجمل ما في حياتي، كل بكسل فيه كتب بحب لا ينتهي" />
        </p>
        <a href="#games" className="hero-btn"><span>🎮 إلعبي معي يا ميار</span></a>
        <div className="scroll-indicator"><svg stroke="currentColor" fill="none" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" /></svg></div>
      </section>

      <section id="story" className="section">
        <Reveal><div className="section-header"><span className="section-label">قصتنا</span><h2 className="section-title">Our Story</h2><p className="section-subtitle">كيف بدأت حكاية حبنا الجميلة</p></div></Reveal>
        <Reveal>
          <div className="story-grid">
            <div className="story-image-wrapper"><div className="story-image-border" /><img src="/photo2.jpg" alt="Mayar" className="story-image" /></div>
            <div className="story-content">
              <h3>يا ميار...</h3>
              <p>من أول مرة كلمتك، حسيت بشيء مختلف. ضحكتكِ من ورا الشاشة نورت حياتي، وكل رسالة منكِ بتخليني أعيش أجمل لحظاتي.</p>
              <p>يمكن لم نلتقِ في الواقع بعد، لكن قلبي حسّ فيكِ من أول يوم. أنتِ مش بس حبيبتي على الإنترنت، أنتِ حبيبة قلبي وروحي، وأجمل جزء في حياتي.</p>
              <p>أنتظر اليوم الذي نلتقي فيه وجهاً لوجه، ونعيش أحلامنا سوياً. بعدها ما رح نفترق أبداً يا ميار.</p>
              <div className="quote-box">"يا ميار، المسافة ما تفرق بين قلوبنا. أنتِ أقرب إلي من أي حد، حتى لو بينا بحار."</div>
            </div>
          </div>
        </Reveal>
      </section>

      <section id="gallery" className="section">
        <Reveal><div className="section-header"><span className="section-label">صورنا</span><h2 className="section-title">Our Gallery</h2><p className="section-subtitle">لحظات جميلة جمعتنا معاً</p></div></Reveal>
        <div className="gallery-grid">{galleryImages.map((img, i) => (<Reveal key={i} threshold={0.1}><div className="gallery-item"><div className="gallery-shine" /><img src={img.src} alt={img.alt} loading="lazy" /><div className="gallery-overlay"><span>{img.caption}</span><small>♥</small></div></div></Reveal>))}</div>
      </section>

      <section id="games" className="section section-dark">
        <Reveal><div className="section-header"><span className="section-label">ألعابنا</span><h2 className="section-title">Fun &amp; Love Games</h2><p className="section-subtitle">ألعاب تفاعلية جميلة خاصة بنا ❤️</p></div></Reveal>
        <MagicMessage />
        <div className="games-grid">
          <Reveal threshold={0.08}><LoveMeter /></Reveal>
          <Reveal threshold={0.08}><HeartCatcher /></Reveal>
          <Reveal threshold={0.08}><LoveQuiz /></Reveal>
          <Reveal threshold={0.08}><LoveMemory /></Reveal>
          <Reveal threshold={0.08}><TicTacLove /></Reveal>
          <Reveal threshold={0.08}><LoveFortune /></Reveal>
        </div>
      </section>

      <section id="poems" className="section">
        <Reveal><div className="section-header"><span className="section-label">قصائد</span><h2 className="section-title">Love Poems</h2><p className="section-subtitle">قصائد حب من قلبي لميار ❤️</p></div></Reveal>
        <Reveal><PoemsSection /></Reveal>
      </section>

      <section id="songs" className="section section-dark">
        <Reveal><div className="section-header"><span className="section-label">أغانينا</span><h2 className="section-title">Our Songs</h2><p className="section-subtitle">أغاني رومانسية تعبر عن حبنا 🎵</p></div></Reveal>
        <Reveal><SongsSection /></Reveal>
      </section>

      <section id="letter" className="section">
        <Reveal><div className="section-header"><span className="section-label">رسالة حب</span><h2 className="section-title">A Love Letter</h2></div></Reveal>
        <Reveal>
          <div className="love-letter">
            <div className="letter-floating-hearts"><span>❤️</span><span>💖</span><span>❤️</span></div>
            <h3>إلى ميار، نور عيوني</h3>
            <p>حبيبتي ميار، كل كلمة في هذه الصفحة مكتوبة من أعماق قلبي. أنتِ البسمة في صباحي، والأمل في مسائي، والنور في دربي.</p>
            <p>مهما كتبت من كلمات، لا أستطيع أن أوصف حبي لكِ. أنتِ أجمل هدية من ربنا، وأنا ممتن لكل لحظة بقربكِ.</p>
            <p>أحبكِ اليوم أكثر من الأمس، وأقل من الغد. كل سنة وأنتِ أجمل ما في حياتي يا ميار.</p>
            <div className="signature">إلى الأبد، ❤️</div>
          </div>
        </Reveal>
      </section>

      <MusicPlayer />

      <footer className="footer">
        <p>Made with <span className="big">∞</span> love for <span className="big">Mayar</span></p>
        <p style={{ marginTop: '0.5rem' }}>© {new Date().getFullYear()} — You are my everything</p>
      </footer>
    </>
  )
}

export default App
