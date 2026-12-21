import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { useApp, useL, useT } from '../store'
import { Bar, Btn, IconBtn, Ring, Rise, Screen } from '../ui/kit'
import { Icon, Tile } from '../ui/icons'
import { EASE, haptic } from '../ui/motion'
import { useDates } from './shared'
import { LESSONS, exercises, isBuilt, nextLesson, scored, type Exercise, type Lesson, type Word } from '../domain/course'
import { buildPlan } from '../domain/plan'

/* ---------- Speech: the browser reads the German aloud, if it can ---------- */

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window
function say(text: string) {
  if (!canSpeak) return
  const synth = window.speechSynthesis
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'de-DE'
  u.rate = 0.85
  const voice = synth.getVoices().find(v => v.lang.toLowerCase().startsWith('de'))
  if (voice) u.voice = voice
  synth.speak(u)
}

function Speak({ text, big = false }: { text: string; big?: boolean }) {
  const t = useT()
  if (!canSpeak) return null
  return (
    <button type="button" className={`speak ${big ? 'big' : ''}`} aria-label={t('course.play')} onClick={e => { e.stopPropagation(); haptic(); say(text) }}>
      <Icon name="volume" size={big ? 30 : 20} />
    </button>
  )
}

/* ---------- Overview ---------- */

export function Course() {
  const t = useT()
  const l = useL()
  const { me } = useApp()
  const { day } = useDates()
  const [active, setActive] = useState<Lesson | null>(null)
  const done = me.course ?? {}
  const finished = LESSONS.filter(x => x.id in done).length
  const next = nextLesson(done)

  // The language step in the plan sets the goal and the date.
  const plan = useMemo(() => buildPlan(me), [me])
  const step = plan.items.find(x => x.id === 'german' || (x.id === 'lang' && me.profile.path === 'job'))
  const spouse = me.profile.path === 'family' && step?.id === 'german'
  const goal = me.profile.path === 'ausbildung' || me.profile.path === 'job' ? 'B1' : spouse ? 'A1' : null
  const level = me.profile.german && me.profile.german !== 'none' ? me.profile.german : null

  if (active) return <Player lesson={active} onClose={() => setActive(null)} />

  return (
    <Screen className="course">
      <Rise as="header" className="page-h">
        <h1 className="title">{t('course.h')}</h1>
        <p className="lead">{t('course.p')}</p>
      </Rise>

      <Rise className="course-top">
        <div className="course-goal">
          <Tile icon="course" size={44} />
          <div>
            <b>{goal && step ? t('course.goal', { lvl: goal, x: day(step.due) }) : t(`course.aim.${me.profile.path === 'seasonal' ? 'seasonal' : me.profile.path === 'visit' ? 'visit' : 'study'}`)}</b>
            <small>{level ? t('course.level', { lvl: level }) : t('course.nolevel')}</small>
          </div>
        </div>
        <div className="course-progress">
          {finished === 0
            ? <small>{t('course.count', { m: LESSONS.length })}</small>
            : <><small>{finished === 1 ? t('course.firstdone') : t('course.lessons', { n: finished })}</small><Bar value={(finished / LESSONS.length) * 100} /></>}
        </div>
      </Rise>

      <Rise>
        <button id="course-continue" className="nextcard course-next" onClick={() => { haptic(); setActive(next) }}>
          <Tile icon="volume" size={48} />
          <span className="next-t">
            <small>{t(finished === 0 ? 'course.begin' : 'course.continue')}</small>
            <b>{l(next.title)}</b>
            <span>{t('course.minutes', { n: next.words.length })}</span>
          </span>
          <span className="next-go"><Icon name="arrow-right" size={18} /></span>
        </button>
      </Rise>

      <Rise as="section" className="block">
        <div className="block-h"><h2>A1</h2></div>
        <ol className="lessons">
          {LESSONS.map((x, i) => {
            const best = done[x.id]
            return (
              <li key={x.id}>
                <button id={`lesson-${x.id}`} className={`lesson-row ${best !== undefined ? 'is-done' : ''}`} onClick={() => { haptic(); setActive(x) }}>
                  <span className="lesson-n">{best !== undefined ? <Icon name="check" size={16} /> : i + 1}</span>
                  <span className="lesson-t">
                    <b>{l(x.title)}</b>
                    <small>{t('course.lesson', { n: i + 1 })} · {x.words.slice(0, 3).map(w => w.de).join(', ')}…</small>
                  </span>
                  {best !== undefined
                    ? <span className="pill pill-ok">{t('course.best', { p: best })}</span>
                    : <span className="pill">{t('course.start')}</span>}
                </button>
              </li>
            )
          })}
        </ol>
      </Rise>

      <Rise className="course-cards">
        <div className="panel soft">
          <Tile icon="lock" size={40} />
          <h3>{t('course.soon.h')}</h3>
          <p className="muted small">{t('course.soon.p')}</p>
        </div>
        <div className="panel soft">
          <Tile icon="stamp" size={40} />
          <h3>{t('course.exam.h')}</h3>
          <p className="muted small">{t('course.exam.p')}</p>
        </div>
      </Rise>
    </Screen>
  )
}

/* ---------- One lesson ---------- */

type Result = 'right' | 'wrong' | null

function Player({ lesson, onClose }: { lesson: Lesson; onClose: () => void }) {
  const t = useT()
  const l = useL()
  const saveLesson = useApp(s => s.saveLesson)
  const run = useMemo(() => exercises(lesson), [lesson])
  const [i, setI] = useState(0)
  const [right, setRight] = useState(0)
  const [result, setResult] = useState<Result>(null)
  const total = scored(run)
  const ex = run[i]
  const finished = i >= run.length
  const pct = total ? Math.round((right / total) * 100) : 100
  // Keep the result the moment the lesson ends, even if the learner leaves from here.
  useEffect(() => { if (finished) saveLesson(lesson.id, pct) }, [finished, lesson.id, pct, saveLesson])

  const answer = (ok: boolean) => {
    if (result) return
    haptic(ok ? 10 : [12, 40, 12])
    setResult(ok ? 'right' : 'wrong')
    if (ok) setRight(r => r + 1)
  }
  const advance = () => { setResult(null); setI(n => n + 1) }

  return (
    <div className="player">
      <div className="player-top">
        <IconBtn name="x" label={t('course.close')} onClick={onClose} />
        <Bar value={(Math.min(i, run.length) / run.length) * 100} className="player-bar" />
        <span className="player-count">{Math.min(i + 1, run.length)}/{run.length}</span>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.section key={finished ? 'done' : i} className="player-body"
          initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0, transition: { duration: 0.26, ease: EASE } }}
          exit={{ opacity: 0, x: -12, transition: { duration: 0.12 } }}>
          {finished
            ? (
              <div className="player-done">
                <Ring value={pct} size={140} label={t('course.done')} />
                <h1 className="title">{t('course.done')}</h1>
                <p className="lead">{t('course.score', { n: right, m: total })}</p>
                <Btn id="lesson-finish" onClick={onClose}>{t('course.finish')} <Icon name="check" size={18} /></Btn>
              </div>
            )
            : <Step ex={ex} result={result} onAnswer={answer} key={i} l={l} />}
        </motion.section>
      </AnimatePresence>

      {!finished && (ex.kind === 'card' || result) && (
        <div className={`player-foot ${result ?? ''}`}>
          {result && (
            <p className="verdict">
              <Icon name={result === 'right' ? 'check' : 'info'} size={18} />
              {result === 'right' ? t('course.right') : <>{t('course.wrong')} <b>{solution(ex, l)}</b></>}
            </p>
          )}
          <Btn id="lesson-next" onClick={advance}>{t('course.go')} <Icon name="arrow-right" size={18} /></Btn>
        </div>
      )}
    </div>
  )
}

/** The right answer, written out, for when the learner got it wrong. */
function solution(ex: Exercise, l: (v: Word['m']) => string): string {
  if (ex.kind === 'build') return ex.sentence.de
  if (ex.kind === 'listen') return ex.word.de
  if (ex.kind === 'meaning') return l(ex.word.m)
  return ''
}

function Step({ ex, result, onAnswer, l }: { ex: Exercise; result: Result; onAnswer: (ok: boolean) => void; l: (v: Word['m']) => string }) {
  const t = useT()
  // Without speech in this browser, a listening task becomes a reading one.
  const kind = ex.kind === 'listen' && !canSpeak ? 'meaning' : ex.kind

  if (ex.kind === 'card') return <Card word={ex.word} l={l} />

  if (ex.kind === 'build') return <Build ex={ex} result={result} onAnswer={onAnswer} l={l} />

  const { word, options } = ex
  return <Choose kind={kind as 'meaning' | 'listen'} word={word} options={options} result={result} onAnswer={onAnswer} l={l} t={t} />
}

function Card({ word, l }: { word: Word; l: (v: Word['m']) => string }) {
  const t = useT()
  const [flipped, setFlipped] = useState(false)
  useEffect(() => { say(word.de) }, [word])
  return (
    <>
      <small className="eyebrow">{t('course.cards')}</small>
      <button type="button" className={`flash ${flipped ? 'flipped' : ''}`} onClick={() => { haptic(); setFlipped(f => !f) }} aria-pressed={flipped}>
        <span className="flash-face front"><b lang="de">{word.de}</b></span>
        <span className="flash-face back"><b>{l(word.m)}</b><small lang="de">{word.de}</small></span>
      </button>
      <div className="flash-foot"><Speak text={word.de} /><p className="muted small">{t('course.tap')}</p></div>
    </>
  )
}

function Choose({ kind, word, options, result, onAnswer, l, t }: {
  kind: 'meaning' | 'listen'; word: Word; options: Word[]; result: Result
  onAnswer: (ok: boolean) => void; l: (v: Word['m']) => string; t: ReturnType<typeof useT>
}) {
  const [picked, setPicked] = useState<Word | null>(null)
  useEffect(() => { if (kind === 'listen') say(word.de) }, [kind, word])
  return (
    <>
      <small className="eyebrow">{t(kind === 'listen' ? 'course.listen' : 'course.mean')}</small>
      <div className="prompt">
        {kind === 'listen' ? <Speak text={word.de} big /> : <><b lang="de">{word.de}</b><Speak text={word.de} /></>}
      </div>
      <div className="answers">
        {options.map(o => {
          const state = !result ? '' : o === word ? 'is-right' : o === picked ? 'is-wrong' : 'is-dim'
          return (
            <button key={o.de} type="button" className={`answer ${state}`} disabled={!!result}
              onClick={() => { setPicked(o); onAnswer(o === word) }} lang={kind === 'listen' ? 'de' : undefined}>
              {kind === 'listen' ? o.de : l(o.m)}
            </button>
          )
        })}
      </div>
    </>
  )
}

function Build({ ex, result, onAnswer, l }: { ex: Extract<Exercise, { kind: 'build' }>; result: Result; onAnswer: (ok: boolean) => void; l: (v: Word['m']) => string }) {
  const t = useT()
  // Tiles are tracked by position, so repeated words stay separate.
  const [picked, setPicked] = useState<number[]>([])
  const words = picked.map(k => ex.tiles[k])
  return (
    <>
      <small className="eyebrow">{t('course.build')}</small>
      <div className="prompt small"><b>{l(ex.sentence.m)}</b></div>
      <div className={`built ${result ? `is-${result}` : ''}`} lang="de">
        {words.length === 0 && <span className="built-ph" />}
        {picked.map(k => (
          <button key={k} type="button" className="tile-word" disabled={!!result} onClick={() => { haptic(); setPicked(p => p.filter(x => x !== k)) }}>{ex.tiles[k]}</button>
        ))}
      </div>
      <div className="bank" lang="de">
        {ex.tiles.map((w, k) => (
          <button key={k} type="button" className={`tile-word ${picked.includes(k) ? 'used' : ''}`} disabled={picked.includes(k) || !!result}
            onClick={() => { haptic(); setPicked(p => [...p, k]) }}>{w}</button>
        ))}
      </div>
      {!result && (
        <div className="build-actions">
          <Btn kind="ghost" onClick={() => setPicked([])} disabled={!picked.length}>{t('course.clear')}</Btn>
          <Btn id="build-check" disabled={picked.length !== ex.tiles.length} onClick={() => { const ok = isBuilt(ex.sentence, words); onAnswer(ok); if (ok) say(ex.sentence.de) }}>{t('course.check')}</Btn>
        </div>
      )}
    </>
  )
}
