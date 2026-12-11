import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Activity, ArrowRight, Brain, CheckCircle2, Clock3, MapPin, ShieldCheck } from 'lucide-react'
import { Badge, Button, Dialog, PageIntro, TaskCard, VerificationBadge } from '../components'
import { tasks } from '../data'
import { useAuth } from '../lib/auth'
import { useDemo } from '../state'
import { getOpenRun, getRunHistory } from '../features/run-one-mile/run-api'
import type { RunSession } from '../features/run-one-mile/types'
import type { Task } from '../types'

function dayKey() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

function clockLabel(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

export function TodayPage() {
  const { user, loading: authLoading, configured } = useAuth()
  const { taskProgress, startTask, tickTask, recordTaskAttempt, completeTask, cancelTask } = useDemo()
  const [latest, setLatest] = useState<RunSession | null>(null)
  const [unfinished, setUnfinished] = useState<RunSession | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedTask, setSelectedTask] = useState<Task | null>(null)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [confirmed, setConfirmed] = useState(false)
  const [feedback, setFeedback] = useState('')
  const runTask = tasks.find((task) => task.id === 'run-one-mile')!
  const dailyTasks = tasks.filter((task) => task.verification === 'Self-reported' || task.verification === 'App-verified')
  const selfReportedTasks = dailyTasks.filter((task) => task.verification === 'Self-reported')
  const appVerifiedTasks = dailyTasks.filter((task) => task.verification === 'App-verified')
  const today = dayKey()
  const todayProgress = useMemo(() => taskProgress.filter((record) => record.dateKey === today), [taskProgress, today])
  const progressFor = (taskId: string) => todayProgress.find((record) => record.taskId === taskId)
  const completedCount = todayProgress.filter((record) => record.status === 'completed').length
  const earnedXp = todayProgress.reduce((sum, record) => sum + (record.xp ?? 0), 0)
  const selectedProgress = selectedTask ? progressFor(selectedTask.id) : undefined
  const minimumSeconds = selectedTask?.minimumActiveDurationSeconds ?? 0
  const elapsedSeconds = selectedProgress?.elapsedSeconds ?? 0
  const remainingSeconds = Math.max(0, minimumSeconds - elapsedSeconds)
  const completedToday = selectedProgress?.status === 'completed'

  useEffect(() => {
    if (!user || !configured) return
    let active = true
    setLoading(true)
    void Promise.all([getOpenRun(), getRunHistory()]).then(([openRun, history]) => {
      if (!active) return
      setUnfinished(openRun)
      setLatest(history.find((run) => run.status === 'completed') ?? null)
    }).catch((cause: unknown) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Saved run data could not be loaded.')
    }).finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [user, configured])

  useEffect(() => {
    if (!selectedTask || selectedProgress?.status !== 'in_progress') return
    const timer = window.setInterval(() => tickTask(selectedTask.id), 1000)
    return () => window.clearInterval(timer)
  }, [selectedTask, selectedProgress?.status, tickTask])

  function openTask(task: Task) {
    setSelectedTask(task)
    setSelectedAnswer(null)
    setConfirmed(false)
    setFeedback('')
  }

  function beginTask() {
    if (selectedTask) startTask(selectedTask.id)
  }

  function cancelCurrentTask() {
    if (!selectedTask) return
    cancelTask(selectedTask.id)
    closeTask()
  }

  function closeTask() {
    setSelectedTask(null)
    setSelectedAnswer(null)
    setConfirmed(false)
    setFeedback('')
  }

  function confirmSelfReport() {
    if (!selectedTask || !confirmed) return
    const saved = completeTask(selectedTask.id, selectedTask.minimumActiveDurationSeconds, selectedTask.reward)
    setFeedback(saved ? 'Saved on this device as a self-reported activity.' : 'Keep the task open until the active-time requirement is complete.')
  }

  function submitQuiz() {
    if (!selectedTask?.quiz || selectedAnswer === null) return
    recordTaskAttempt(selectedTask.id)
    if (selectedAnswer !== selectedTask.quiz.answer) {
      setFeedback('That answer did not match. Try again; the task is still in progress.')
      return
    }
    const saved = completeTask(selectedTask.id, selectedTask.minimumActiveDurationSeconds, selectedTask.reward)
    setFeedback(saved ? 'Correct. The app-verified demo result is saved on this device.' : 'Keep the task open until the active-time requirement is complete.')
  }

  const statusFor = (taskId: string): 'Not started' | 'In progress' | 'Completed' => {
    const record = progressFor(taskId)
    return record?.status === 'completed' ? 'Completed' : record ? 'In progress' : 'Not started'
  }
  const status = unfinished ? 'In progress' : latest ? 'Previously completed' : 'Ready'

  return <>
    <PageIntro eyebrow="Today’s plan" title="Today">Choose a small activity, track the time, and record what you completed.</PageIntro>

    <section className="today-task-section card">
      <div className="today-task-heading">
        <div><p className="eyebrow"><span />Daily activities</p><h2>Your tasks</h2><p>{completedCount} of {dailyTasks.length} tasks completed · {earnedXp} XP earned today</p></div>
        <Badge tone={completedCount ? 'green' : 'neutral'}><CheckCircle2 size={13} />{completedCount} completed</Badge>
      </div>
      <p className="today-task-disclosure">Timers and results save on this device. Self-reports are your own confirmation; the timer tracks elapsed time, not steps. Quiz answers are checked in this browser demo.</p>
      <div className="today-task-groups">
        <section className="today-task-group">
          <div className="today-task-group-heading"><Activity size={17} /><div><h3>Self-reported</h3><p>Confirm after the active timer finishes.</p></div></div>
          <div className="today-task-list">{selfReportedTasks.map((task) => <TaskCard key={task.id} task={task} status={statusFor(task.id)} onOpen={() => openTask(task)} />)}</div>
        </section>
        <section className="today-task-group">
          <div className="today-task-group-heading"><Brain size={17} /><div><h3>App-verified</h3><p>Complete the timer, then answer the short quiz.</p></div></div>
          <div className="today-task-list">{appVerifiedTasks.map((task) => <TaskCard key={task.id} task={task} status={statusFor(task.id)} onOpen={() => openTask(task)} />)}</div>
        </section>
      </div>
    </section>

    <section className="card real-task-card">
      <div className="real-task-heading"><div><p className="eyebrow"><span />Physical · Endurance</p><h2>{runTask.title}</h2></div><Badge tone={latest ? 'green' : 'blue'}>{status}</Badge></div>
      <p>{runTask.instructions}</p>
      <div className="real-task-facts"><span><MapPin size={16} />GPS distance</span><span><Activity size={16} />Accelerometer + gyroscope check</span><span><Clock3 size={16} />Time varies</span></div>
      <div className="real-task-disclosure"><ShieldCheck size={17} /><span>Use a phone with GPS and motion sensors. Keep this HTTPS page visible during the run; it may pause when backgrounded.</span></div>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {loading && <p className="muted" role="status">Loading your saved run…</p>}
      {!user && !authLoading && <p className="muted">Sign in before starting so the server can create and save your private run session.</p>}
      <div className="real-task-actions"><Link className="button button-blue" to="/run-one-mile">{unfinished ? 'Open unfinished run' : 'Start Run 1 mile'}<ArrowRight size={15} /></Link>{user && <Link className="button button-plain" to="/runs">Private run history</Link>}</div>
      {latest && <p className="real-task-latest">Most recent verified mile: {((latest.distance_meters ?? 0) / 1609.344).toFixed(2)} mi · {new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(latest.ended_at ?? latest.created_at))}</p>}
    </section>

    {selectedTask && <Dialog title={selectedTask.title} onClose={closeTask}>
      <p className="task-dialog-meta">{selectedTask.category} · {selectedTask.level} · about {selectedTask.duration} min</p>
      <p className="task-dialog-copy">{selectedTask.instructions}</p>
      <VerificationBadge level={selectedTask.verification} />
      {completedToday ? <div className="success-panel" role="status"><span className="success-icon"><CheckCircle2 size={18} /></span><div><strong>Task complete · +{selectedProgress?.xp ?? selectedTask.reward} XP</strong><p>{selectedTask.verification === 'App-verified' ? `${selectedProgress?.attempts ?? 0} quiz ${selectedProgress?.attempts === 1 ? 'attempt' : 'attempts'} recorded` : 'Your self-report was saved'} · {selectedProgress?.completedAt ? new Date(selectedProgress.completedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : 'today'}.</p></div></div> : selectedProgress?.status === 'in_progress' ? <>
        <section className="timer-panel" aria-live="polite">
          <strong>{remainingSeconds > 0 ? `${clockLabel(remainingSeconds)} remaining` : `${clockLabel(elapsedSeconds)} active`}</strong>
          <p>{remainingSeconds > 0 ? 'Keep this task open and visible. Closing it pauses the timer; you can continue later.' : 'Minimum active time complete. You can finish this task now.'}</p>
        </section>
        {remainingSeconds === 0 && selectedTask.verification === 'Self-reported' && <div className="self-report-confirm">
          <label><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /> I completed this activity.</label>
          <Button variant="green" onClick={confirmSelfReport} disabled={!confirmed}>Confirm completion</Button>
        </div>}
        {remainingSeconds === 0 && selectedTask.quiz && <div className="quiz-panel">
          <h3>{selectedTask.quiz.question}</h3>
          <div className="quiz-options">{selectedTask.quiz.options.map((option, index) => <button type="button" key={option} className={`choice ${selectedAnswer === index ? 'choice-selected' : ''}`} aria-pressed={selectedAnswer === index} onClick={() => setSelectedAnswer(index)}>{option}</button>)}</div>
          <Button variant="blue" onClick={submitQuiz} disabled={selectedAnswer === null}>Check answer</Button>
        </div>}
        {feedback && <p className={feedback.startsWith('Correct') || feedback.startsWith('Saved') ? 'auth-success' : 'run-notice'} role="status">{feedback}</p>}
        <div className="task-dialog-actions"><Button onClick={closeTask}>Pause and close</Button><Button className="cancel-task-button" onClick={cancelCurrentTask}>Cancel task</Button></div>
      </> : <>
        <section className="timer-panel">
          <strong>{clockLabel(minimumSeconds)} minimum timer</strong>
          <p>The timer has not started. Start it when you’re ready; completion stays hidden until the timer finishes.</p>
          <Button variant="blue" onClick={beginTask}>Start task timer</Button>
        </section>
        <div className="task-dialog-actions"><Button onClick={closeTask}>Not now</Button></div>
      </>}
      {completedToday && <div className="task-dialog-actions"><Button onClick={closeTask}>Done</Button></div>}
    </Dialog>}
  </>
}
