import type {NameDisplayMode} from '../types'
import type {Instrument} from '../data/instrument'
import type {PlaybackSpeed} from '../data/preferences'
import {ACCENT_COLORS, type AccentColor, type Theme} from '../hooks/useTheme'

interface SettingsPageProps {
    nameDisplayMode: NameDisplayMode
    theme: Theme
    accentColor: AccentColor
    instrument: Instrument
    playbackSpeed: PlaybackSpeed
    onThemeChange: (theme: Theme) => void
    onAccentColorChange: (accentColor: AccentColor) => void
    onInstrumentChange: (instrument: Instrument) => void
    onPlaybackSpeedChange: (speed: PlaybackSpeed) => void
    onNameDisplayModeChange: (mode: NameDisplayMode) => void
}

const themeOptions: {value: Theme; label: string; description: string}[] = [
    {value: 'light', label: 'Jasny', description: 'Jasne tło i ciemny tekst'},
    {value: 'dark', label: 'Ciemny', description: 'Ciemne tło i jasny tekst'},
]

const nameDisplayOptions: {value: NameDisplayMode; label: string}[] = [
    {value: 'words', label: 'Słownie'},
    {value: 'symbols', label: 'Same oznaczenia'},
    {value: 'both', label: 'Oznaczenia z nazwą słowną'},
]

const instrumentOptions: {value: Instrument; label: string; description: string}[] = [
    {value: 'piano', label: 'Fortepian', description: 'Salamander Grand Piano'},
    {value: 'harpsichord', label: 'Klawesyn', description: 'VSCO 2 Community Edition'},
]

const playbackSpeedOptions: {value: PlaybackSpeed; label: string; description: string}[] = [
    {value: 'faster', label: 'Szybciej', description: 'Krótsze dźwięki i odstępy'},
    {value: 'normal', label: 'Normalnie', description: 'Domyślne tempo grania'},
    {value: 'slower', label: 'Wolniej', description: 'Dłuższe dźwięki i odstępy'},
]

export function SettingsPage({
                                  nameDisplayMode,
                                  theme,
                                  accentColor,
                                  instrument,
                                  playbackSpeed,
                                  onThemeChange,
                                  onAccentColorChange,
                                  onInstrumentChange,
                                  onPlaybackSpeedChange,
                                  onNameDisplayModeChange,
                              }: SettingsPageProps) {
    const accentSwatch = ACCENT_COLORS.find((color) => color.value === accentColor)?.swatch ?? '#2563eb'

    return (
        <section className="flex flex-col gap-6">
            <header>
                <p className="font-mono text-xs uppercase tracking-[0.2em] text-mt-accent">Konfiguracja</p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-mt-text">Ustawienia</h1>
            </header>

            <fieldset className="flex flex-col gap-4 rounded-2xl border border-mt-border bg-mt-sub-alt p-5">
                <legend className="px-1 text-sm font-medium text-mt-text">Motyw interfejsu</legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {themeOptions.map((option) => {
                        const selected = theme === option.value
                        const isLight = option.value === 'light'
                        return (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => onThemeChange(option.value)}
                                className={[
                                    'flex min-h-40 flex-col gap-3 rounded-xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mt-accent',
                                    selected
                                        ? 'border-mt-accent ring-1 ring-mt-accent/40'
                                        : 'border-mt-border hover:border-mt-accent/60',
                                ].join(' ')}
                            >
                                <span
                                    aria-hidden="true"
                                    className={[
                                        'block w-full overflow-hidden rounded-lg border p-2',
                                        isLight ? 'border-zinc-300 bg-zinc-100' : 'border-zinc-700 bg-zinc-900',
                                    ].join(' ')}
                                >
                                    <span className="flex h-4 items-center gap-1.5">
                                        <span className={['h-1.5 w-1.5 rounded-full', isLight ? 'bg-zinc-400' : 'bg-zinc-600'].join(' ')}/>
                                        <span className={['h-1.5 w-1.5 rounded-full', isLight ? 'bg-zinc-400' : 'bg-zinc-600'].join(' ')}/>
                                        <span className={['ml-1 h-1.5 w-16 rounded-full', isLight ? 'bg-zinc-300' : 'bg-zinc-700'].join(' ')}/>
                                    </span>
                                    <span className="mt-1 flex h-16 gap-2">
                                        <span className={['w-1/4 rounded', isLight ? 'bg-white' : 'bg-zinc-800'].join(' ')}/>
                                        <span className={['flex flex-1 flex-col gap-1 rounded p-1.5', isLight ? 'bg-white' : 'bg-zinc-800'].join(' ')}>
                                            <span className={['h-2 w-1/2 rounded', isLight ? 'bg-zinc-300' : 'bg-zinc-700'].join(' ')}/>
                                            <span
                                                className="h-7 rounded"
                                                style={{backgroundColor: accentSwatch}}
                                            />
                                            <span className={['h-1.5 w-2/3 rounded', isLight ? 'bg-zinc-200' : 'bg-zinc-700'].join(' ')}/>
                                        </span>
                                    </span>
                                </span>
                                <span>
                                    <span className="block text-sm font-semibold text-mt-text">{option.label}</span>
                                    <span className="mt-0.5 block text-xs text-mt-sub">{option.description}</span>
                                </span>
                            </button>
                        )
                    })}
                </div>
            </fieldset>

            <fieldset className="flex flex-col gap-4 rounded-2xl border border-mt-border bg-mt-sub-alt p-5">
                <legend className="px-1 text-sm font-medium text-mt-text">Długość / tempo grania</legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {playbackSpeedOptions.map((option) => {
                        const selected = playbackSpeed === option.value
                        return (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => onPlaybackSpeedChange(option.value)}
                                className={[
                                    'flex min-h-16 flex-col justify-center rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mt-accent',
                                    selected
                                        ? 'border-mt-accent bg-mt-accent/10 ring-1 ring-mt-accent/40'
                                        : 'border-mt-border bg-mt-bg hover:border-mt-accent/60',
                                ].join(' ')}
                            >
                                <span className="text-sm font-semibold text-mt-text">{option.label}</span>
                                <span className="mt-0.5 text-xs text-mt-sub">{option.description}</span>
                            </button>
                        )
                    })}
                </div>
            </fieldset>

            <fieldset className="flex flex-col gap-4 rounded-2xl border border-mt-border bg-mt-sub-alt p-5">
                <legend className="px-1 text-sm font-medium text-mt-text">Instrument</legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {instrumentOptions.map((option) => {
                        const selected = instrument === option.value
                        return (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => onInstrumentChange(option.value)}
                                className={[
                                    'flex min-h-16 flex-col justify-center rounded-xl border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mt-accent',
                                    selected
                                        ? 'border-mt-accent bg-mt-accent/10 ring-1 ring-mt-accent/40'
                                        : 'border-mt-border bg-mt-bg hover:border-mt-accent/60',
                                ].join(' ')}
                            >
                                <span className="text-sm font-semibold text-mt-text">{option.label}</span>
                                <span className="mt-0.5 text-xs text-mt-sub">{option.description}</span>
                            </button>
                        )
                    })}
                </div>
            </fieldset>

            <fieldset className="flex flex-col gap-4 rounded-2xl border border-mt-border bg-mt-sub-alt p-5">
                <legend className="px-1 text-sm font-medium text-mt-text">Główny kolor motywu</legend>
                <p className="text-sm text-mt-sub">Wybierz kolor akcentu używany w przyciskach i wyróżnieniach.</p>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    {ACCENT_COLORS.map((option) => {
                        const selected = accentColor === option.value
                        return (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => onAccentColorChange(option.value)}
                                className={[
                                    'flex min-h-20 items-center gap-3 rounded-xl border px-3 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mt-accent',
                                    selected
                                        ? 'border-mt-accent bg-mt-accent/10 ring-1 ring-mt-accent/40'
                                        : 'border-mt-border bg-mt-bg hover:border-mt-accent/60',
                                ].join(' ')}
                            >
                                <span
                                    aria-hidden="true"
                                    className="h-8 w-8 shrink-0 rounded-full border border-black/10 shadow-sm"
                                    style={{backgroundColor: option.swatch}}
                                />
                                <span className="min-w-0">
                                    <span className="block text-sm font-medium text-mt-text">{option.label}</span>
                                    {selected && <span className="mt-0.5 block text-xs text-mt-accent">Wybrany</span>}
                                </span>
                            </button>
                        )
                    })}
                </div>
            </fieldset>

            <fieldset className="flex flex-col gap-4 rounded-2xl border border-mt-border bg-mt-sub-alt p-5">
                <legend className="px-1 text-sm font-medium text-mt-text">Styl wyświetlania nazw i oznaczeń</legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {nameDisplayOptions.map((option) => {
                        const selected = nameDisplayMode === option.value
                        return (
                            <button
                                key={option.value}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => onNameDisplayModeChange(option.value)}
                                className={[
                                    'min-h-12 rounded-xl border px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mt-accent',
                                    selected
                                        ? 'border-mt-accent bg-mt-accent/15 text-mt-accent ring-1 ring-mt-accent/40'
                                        : 'border-mt-border bg-mt-bg text-mt-sub hover:border-mt-accent/60 hover:text-mt-text',
                                ].join(' ')}
                            >
                                {option.label}
                            </button>
                        )
                    })}
                </div>
            </fieldset>
        </section>
    )
}
