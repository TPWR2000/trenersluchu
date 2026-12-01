import type {SamplesStatus} from '../audio/engine'
import {ALL_CHORD_COMBINATIONS, chordInversionsFor, chordKey, chordPool, SEVENTH_CHORDS} from '../data/chords'
import type {NameDisplayMode, SeventhChordInversion, SeventhChordType} from '../types'
import {ChordName} from './ChordName'
import {StartControls} from './StartControls'

interface ChordSettingsProps {
    selectedChords: string[]
    samplesStatus: SamplesStatus
    nameMode: NameDisplayMode
    onToggleCombination: (type: SeventhChordType, inversion: SeventhChordInversion) => void
    onToggleType: (type: SeventhChordType) => void
    onSetSelection: (selection: 'all' | 'none' | SeventhChordInversion) => void
    onStart: () => void
}

export function ChordSettings({
                                  selectedChords,
                                  samplesStatus,
                                  nameMode,
                                  onToggleCombination,
                                  onToggleType,
                                  onSetSelection,
                                  onStart,
                              }: ChordSettingsProps) {
    const selected = new Set(selectedChords)
    const combinations = chordPool(selectedChords).length
    const insufficientSelection = combinations < 2

    const actionClass = 'inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-mt-border px-4 text-sm font-medium text-mt-sub transition-colors outline-none hover:border-mt-accent hover:bg-mt-bg hover:text-mt-text focus-visible:ring-2 focus-visible:ring-mt-accent'

    const optionClass = (active: boolean) =>
        [
            'flex min-h-20 touch-manipulation flex-col items-center justify-center gap-1 rounded-xl border-2 px-3 py-3 font-medium transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-mt-accent',
            active
                ? 'border-mt-accent-border bg-mt-accent text-mt-accent-foreground shadow-sm'
                : 'border-transparent bg-mt-bg text-mt-sub hover:border-mt-border hover:bg-mt-sub-alt hover:text-mt-text',
        ].join(' ')

    return (
        <section className="flex flex-col gap-5">
            <div>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-mt-accent">03 / zakres</p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-mt-text">Wybierz czterodźwięki</h1>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl border border-mt-border/60 bg-mt-sub-alt p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-lg border border-mt-border bg-mt-bg px-3 py-2 font-mono text-xs text-mt-sub">
                    {combinations}/{ALL_CHORD_COMBINATIONS.length} kombinacji
                </span>
                    <div className="flex min-w-0 flex-wrap gap-2">
                        <button type="button" onClick={() => onSetSelection('all')} className={actionClass}>
                            Zaznacz wszystko
                        </button>
                        <button type="button" onClick={() => onSetSelection('none')} className={actionClass}>
                            Wyczyść
                        </button>
                        {(['root', 'first', 'second', 'third'] as const).map((inversion) => {
                            const keys = SEVENTH_CHORDS.flatMap((chord) =>
                                chordInversionsFor(chord.value)
                                    .filter((option) => option.value === inversion)
                                    .map((option) => chordKey(chord.value, option.value)),
                            )
                            const allSelected = keys.every((key) => selected.has(key))
                            const label = inversion === 'root'
                                ? 'postać zasadniczą'
                                : `${inversion === 'first' ? 'I' : inversion === 'second' ? 'II' : 'III'} przewrót`
                            return (
                                <button
                                    key={inversion}
                                    type="button"
                                    aria-pressed={allSelected}
                                    onClick={() => onSetSelection(inversion)}
                                    className={actionClass}
                                >
                                    {allSelected ? 'Odznacz' : 'Zaznacz'} {label}
                                </button>
                            )
                        })}
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-4">
                {SEVENTH_CHORDS.map((chord) => {
                    const allowedInversions = chordInversionsFor(chord.value)
                    const activeCount = allowedInversions.filter((inversion) =>
                        selected.has(chordKey(chord.value, inversion.value)),
                    ).length
                    const allActive = activeCount === allowedInversions.length

                    return (
                        <div
                            key={chord.value}
                            className="flex flex-col gap-3 rounded-2xl border border-mt-border/60 bg-mt-sub-alt p-4"
                        >
                            <header className="flex flex-wrap items-center justify-between gap-2">
                                <div
                                    className="flex flex-1 flex-wrap items-center gap-x-2 gap-y-1 text-left text-mt-text">
                                    <ChordName
                                        type={chord.value}
                                        inversion="root"
                                        mode={nameMode}
                                        className="text-mt-text"
                                    />
                                </div>
                                <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                                    <span className={[
                                        'rounded-full px-2 py-1 font-mono text-xs font-semibold tabular-nums',
                                        activeCount > 0 ? 'bg-mt-accent text-mt-accent-foreground' : 'bg-mt-bg text-mt-sub',
                                    ].join(' ')}>
                                        {activeCount}/{allowedInversions.length}
                                    </span>
                                    <button
                                        type="button"
                                        aria-pressed={allActive}
                                        aria-label={`${allActive ? 'Odznacz' : 'Zaznacz'} grupę ${chord.name}`}
                                        onClick={() => onToggleType(chord.value)}
                                        className={actionClass}
                                    >
                                        {allActive ? 'Odznacz grupę' : 'Zaznacz grupę'}
                                    </button>
                                </div>
                            </header>

                            <div
                                className={
                                    allowedInversions.length <= 1
                                        ? 'grid grid-cols-1 gap-3'
                                        : 'grid grid-cols-2 gap-3 sm:grid-cols-4'
                                }
                            >
                                {allowedInversions.map((inversion) => {
                                    const key = chordKey(chord.value, inversion.value)
                                    const active = selected.has(key)

                                    return (
                                        <button
                                            key={inversion.value}
                                            type="button"
                                            aria-pressed={active}
                                            onClick={() => onToggleCombination(chord.value, inversion.value)}
                                            className={optionClass(active)}
                                        >
                      <span className="flex min-h-10 items-center justify-center text-base font-bold leading-none">
                          <ChordName
                              type={chord.value}
                              inversion={inversion.value}
                              mode={nameMode}
                          />
                      </span>
                                        </button>
                                    )
                                })}
                            </div>

                            {chord.value === 'dim7' && (
                                <p className="text-[11px] leading-tight text-mt-sub/80">
                                    Ze względu na symetrię budowy akord zmniejszony septymowy w przewrotach brzmi tak
                                    samo jak w postaci zasadniczej — dostępna jest wyłącznie postać zasadnicza.
                                </p>
                            )}
                        </div>
                    )
                })}
            </div>

            <div className="flex flex-col items-center gap-3">
                <StartControls
                    samplesStatus={samplesStatus}
                    disabled={insufficientSelection}
                    onStart={onStart}
                >
                    {insufficientSelection ? (
                        <p className="text-sm text-mt-error">
                            Zaznacz co najmniej 2 kombinacje, aby rozpocząć sesję.
                        </p>
                    ) : (
                        <p className="text-xs text-mt-sub">
                            Dostępnych kombinacji odpowiedzi:{' '}
                            <span className="text-mt-text">{combinations}</span>
                        </p>
                    )}
                </StartControls>
            </div>
        </section>
    )
}
