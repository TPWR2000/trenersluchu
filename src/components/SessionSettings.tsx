import type {SamplesStatus} from '../audio/engine'
import {INTERVALS} from '../data/intervals'
import type {NameDisplayMode} from '../types'
import {IntervalName} from './IntervalName'
import {StartControls} from './StartControls'

interface SessionSettingsProps {
    selected: number[]
    samplesStatus: SamplesStatus
    nameMode: NameDisplayMode
    onToggle: (semitones: number) => void
    onSetGroupSelected: (semitones: number[], selected: boolean) => void
    onSelectAll: () => void
    onClear: () => void
    onStart: () => void
}

export function SessionSettings({
                                    selected,
                                    samplesStatus,
                                    nameMode,
                                    onToggle,
                                    onSetGroupSelected,
                                    onSelectAll,
                                    onClear,
                                    onStart,
                                }: SessionSettingsProps) {
                                    const insufficientSelection = selected.length < 2
                                    const actionClass = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-mt-border px-4 text-sm font-medium text-mt-sub transition-colors outline-none hover:border-mt-accent hover:bg-mt-bg hover:text-mt-text focus-visible:ring-2 focus-visible:ring-mt-accent'

    const groups = [
        {
            title: 'Konsonanse doskonałe',
            semitones: [0, 5, 7, 12],
        },
        {
            title: 'Konsonanse niedoskonałe',
            semitones: [3, 4, 8, 9],
        },
        {
            title: 'Dysonanse',
            semitones: [1, 2, 6, 10, 11],
        },
    ]

    return (
        <section className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="font-mono text-xs uppercase tracking-[0.2em] text-mt-accent">01 / zakres</p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-mt-text">Wybierz interwały</h1>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
                    <span className="shrink-0 rounded-lg border border-mt-border bg-mt-bg px-3 py-2 font-mono text-xs text-mt-sub">
                        {selected.length}/{INTERVALS.length} wybrane
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={onSelectAll}
                            className={actionClass}
                        >
                            Zaznacz wszystkie
                        </button>
                        <button
                            type="button"
                            onClick={onClear}
                            className={actionClass}
                        >
                            Wyczyść
                        </button>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                {groups.map((group) => {
                    const intervals = INTERVALS.filter((interval) => group.semitones.includes(interval.semitones))
                    const activeCount = intervals.filter((interval) => selected.includes(interval.semitones)).length
                    const allActive = activeCount === intervals.length

                    return (
                        <section
                            key={group.title}
                            aria-label={group.title}
                            className="flex flex-col gap-3 rounded-2xl border border-mt-border/60 bg-mt-sub-alt p-4"
                        >
                            <header className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-sm font-semibold text-mt-text">{group.title}</h2>
                                <div className="flex flex-wrap items-center justify-end gap-2">
                                    <span className={[
                                        'rounded-full px-2 py-1 font-mono text-xs font-semibold tabular-nums',
                                        activeCount > 0
                                            ? 'bg-mt-accent text-mt-accent-foreground'
                                            : 'bg-mt-bg text-mt-sub',
                                    ].join(' ')}>
                                        {activeCount}/{intervals.length}
                                    </span>
                                    <button
                                        type="button"
                                        aria-label={`${allActive ? 'Odznacz' : 'Zaznacz'} grupę ${group.title}`}
                                        onClick={() => onSetGroupSelected(group.semitones, !allActive)}
                                        className={actionClass}
                                    >
                                        {allActive ? 'Odznacz grupę' : 'Zaznacz grupę'}
                                    </button>
                                </div>
                            </header>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                                {intervals.map((interval) => {
                                    const active = selected.includes(interval.semitones)
                                    return (
                                        <button
                                            key={interval.semitones}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => onToggle(interval.semitones)}
                                            className={[
                                                'flex min-h-20 touch-manipulation flex-col items-center justify-center gap-1 rounded-xl border-2 px-3 py-3 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-mt-accent',
                                                active
                                                    ? 'border-mt-accent-border bg-mt-accent text-mt-accent-foreground shadow-sm'
                                                    : 'border-transparent bg-mt-bg text-mt-sub hover:border-mt-border hover:bg-mt-sub-alt hover:text-mt-text',
                                            ].join(' ')}
                                        >
                                            <IntervalName
                                                symbol={interval.short}
                                                name={interval.name}
                                                mode={nameMode}
                                            />
                                        </button>
                                    )
                                })}
                            </div>
                        </section>
                    )
                })}
            </div>

            <div className="flex flex-col items-center gap-3">
                <StartControls
                    samplesStatus={samplesStatus}
                    disabled={insufficientSelection}
                    onStart={onStart}
                >
                    {insufficientSelection && (
                        <p className="text-center text-sm text-mt-error">
                            Zaznacz co najmniej 2 interwały, aby rozpocząć sesję.
                        </p>
                    )}
                </StartControls>
            </div>
        </section>
    )
}
