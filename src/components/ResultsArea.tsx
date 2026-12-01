import {PLAY_MODE_GLYPHS, PLAY_MODE_LABELS} from '../data/directions'
import type {NameDisplayMode, SessionConfig, TaskResult} from '../types'
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome'
import {faArrowRotateRight, faVolumeHigh} from '@fortawesome/free-solid-svg-icons'
import {TriadName} from './TriadName'
import {ChordName} from './ChordName'
import {IntervalName} from './IntervalName'
import {INTERVAL_BY_SEMITONES} from '../data/intervals'

interface ResultsAreaProps {
    config: SessionConfig
    correct: number
    wrong: number
    history: TaskResult[]
    nameDisplayMode: NameDisplayMode
    onNewSession: () => void
    onReplayTask: (task: TaskResult) => void
}

function TaskAnswer({
                        task,
                        answer,
                        nameDisplayMode,
                    }: {
    task: TaskResult
    answer: 'chosen' | 'correct'
    nameDisplayMode: NameDisplayMode
}) {
    if (task.triad) {
        const triad = answer === 'correct' ? task.triad.correct : task.triad.chosen
        return triad ? (
            <TriadName type={triad.type} inversion={triad.inversion} mode={nameDisplayMode}/>
        ) : task.userAnswer
    }

    if (task.chord) {
        const chord = answer === 'correct' ? task.chord.correct : task.chord.chosen
        return chord ? (
            <ChordName type={chord.type} inversion={chord.inversion} mode={nameDisplayMode}/>
        ) : task.userAnswer
    }

    if (task.interval) {
        const semitones = answer === 'correct' ? task.interval.correct : task.interval.chosen
        return semitones === null ? task.userAnswer : (
            <IntervalName
                symbol={INTERVAL_BY_SEMITONES[semitones]?.short ?? ''}
                name={INTERVAL_BY_SEMITONES[semitones]?.name ?? (answer === 'correct' ? task.correctAnswer : task.userAnswer)}
                mode={nameDisplayMode}
            />
        )
    }

    return answer === 'correct' ? task.correctAnswer : task.userAnswer
}

export function ResultsArea({
                                config,
                                correct,
                                wrong,
                                history,
                                nameDisplayMode,
                                onNewSession,
                                onReplayTask,
                            }: ResultsAreaProps) {
    const total = correct + wrong
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0
    const averageMs =
        history.length > 0
            ? history.reduce((sum, task) => sum + task.elapsedMs, 0) / history.length
            : 0
    const averageLabel = `${(averageMs / 1000).toFixed(1)}s`

    return (
        <section className="flex flex-col gap-6">
            <header className="flex items-center justify-between">
                <div>
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-mt-accent">Podsumowanie</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-mt-text">
                        {config.mode === 'count' ? 'Koniec sesji' : `Sesja ${config.seconds}s`}
                    </h1>
                </div>
            </header>

            <div
                className="grid grid-cols-3 gap-2 rounded-2xl border border-mt-border bg-mt-sub-alt p-3 sm:gap-4 sm:p-6">
                <div className="rounded-xl border border-mt-border bg-mt-bg p-3 text-center sm:p-5">
                    <p className="text-[10px] uppercase tracking-wider text-mt-sub sm:text-xs">Wynik</p>
                    <p className="mt-2 font-mono text-xl font-bold tabular-nums text-mt-accent sm:text-3xl">
                        {correct}<span className="text-sm text-mt-sub sm:text-lg">/{total}</span>
                    </p>
                </div>
                <div className="rounded-xl border border-mt-border bg-mt-bg p-3 text-center sm:p-5">
                    <p className="text-[10px] uppercase tracking-wider text-mt-sub sm:text-xs">Skuteczność</p>
                    <p className="mt-2 font-mono text-xl font-bold tabular-nums text-mt-accent sm:text-3xl">
                        {accuracy}%
                    </p>
                </div>
                <div className="rounded-xl border border-mt-border bg-mt-bg p-3 text-center sm:p-5">
                    <p className="text-[10px] uppercase tracking-wider text-mt-sub sm:text-xs">Śr. czas</p>
                    <p className="mt-2 font-mono text-xl font-bold tabular-nums text-mt-text sm:text-3xl">
                        {averageLabel}
                    </p>
                </div>
            </div>
            <p className="text-center text-xs text-mt-sub">
                Trafienia: <span className="font-mono text-mt-success">{correct}</span>
                <span className="px-2">·</span>
                Błędy: <span className="font-mono text-mt-error">{wrong}</span>
            </p>

            {history.length > 0 ? (
                <ul className="flex max-h-[35vh] flex-col gap-2 overflow-y-auto pr-1 sm:max-h-[40vh]">
                    {history.map((task) => (
                        <li
                            key={task.taskId}
                            className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 rounded-xl border border-mt-border bg-mt-sub-alt p-3 sm:p-4"
                        >
                            <div className="min-w-0">
                                <div className="flex items-center gap-2 text-sm text-mt-sub">
                                    <span className="font-mono tabular-nums">#{task.taskId}</span>
                                    <span
                                        className="whitespace-nowrap text-base"
                                        title={PLAY_MODE_LABELS[task.playMode]}
                                        aria-label={`Tryb odtwarzania: ${PLAY_MODE_LABELS[task.playMode]}`}
                                    >
                                        {PLAY_MODE_GLYPHS[task.playMode]}
                                    </span>
                                </div>
                                <div className="mt-2 grid gap-2">
                                    <div className="grid gap-1 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-start sm:gap-2">
                                        <span className="text-xs font-medium text-mt-sub">Twoja odpowiedź</span>
                                        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-sm">
                                            <span className="min-w-0 max-w-full text-mt-text">
                                                <TaskAnswer task={task} answer="chosen" nameDisplayMode={nameDisplayMode}/>
                                            </span>
                                            <span
                                                aria-label={task.isCorrect ? 'Poprawna odpowiedź' : 'Niepoprawna odpowiedź'}
                                                className={task.isCorrect ? 'text-mt-success' : 'text-mt-error'}
                                            >
                                                {task.isCorrect ? '✓' : '✕'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="grid gap-1 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-start sm:gap-2">
                                        <span className="text-xs font-medium text-mt-sub">Poprawna</span>
                                        <span className="min-w-0 max-w-full text-sm text-mt-success">
                                            <TaskAnswer task={task} answer="correct" nameDisplayMode={nameDisplayMode}/>
                                        </span>
                                    </div>
                                </div>
                                <p className="mt-2 border-t border-mt-border/70 pt-2 text-xs leading-relaxed tabular-nums text-mt-sub/80">
                                    {task.notesToPlay.join(', ')}
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => onReplayTask(task)}
                                aria-label={`Odsłuchaj zadanie #${task.taskId}`}
                                title="Odsłuchaj"
                                className="flex h-10 w-10 shrink-0 touch-manipulation items-center justify-center self-start rounded-xl border border-mt-border text-mt-sub transition-colors duration-150 hover:border-mt-accent hover:text-mt-accent active:scale-95"
                            >
                                <FontAwesomeIcon icon={faVolumeHigh} aria-hidden="true"/>
                            </button>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="text-center text-sm text-mt-sub">Brak rozwiązanych zadań w tej sesji.</p>
            )}

            <div className="flex w-full justify-center pt-2">
                <button
                    type="button"
                    onClick={onNewSession}
                    className="min-h-12 w-full touch-manipulation rounded-xl bg-mt-accent px-8 py-3 text-sm font-bold uppercase tracking-widest text-mt-accent-foreground shadow-lg shadow-brand-400/10 transition-all duration-150 hover:-translate-y-0.5 hover:bg-brand-300 active:scale-[0.99] sm:w-auto sm:min-w-72"
                >
                    <FontAwesomeIcon icon={faArrowRotateRight} className="mr-2" aria-hidden="true"/>
                    Nowa sesja
                </button>
            </div>
        </section>
    )
}
