import {useEffect, useState} from 'react'
import {getNameDisplayMode, getPlaybackSpeedPreference, saveNameDisplayMode, savePlaybackSpeedPreference} from './data/preferences'
import type {PlaybackSpeed} from './data/preferences'
import {getInstrumentPreference, saveInstrumentPreference, type Instrument} from './data/instrument'
import {initSamples, setPlaybackSpeed} from './audio/engine'
import {ChordSettings} from './components/ChordSettings'
import {InfoPage} from './components/InfoPage'
import {QuizArea} from './components/QuizArea'
import {ResultsArea} from './components/ResultsArea'
import {SessionSettings} from './components/SessionSettings'
import {SettingsPage} from './components/SettingsPage'
import {type AppView, TopBar} from './components/TopBar'
import {TriadSettings} from './components/TriadSettings'
import {useSession} from './hooks/useSession'
import {useTheme} from './hooks/useTheme'

function App() {
    const [triadNameMode, setTriadNameMode] = useState(getNameDisplayMode)
    const session = useSession(triadNameMode)
    const {theme, accentColor, changeTheme, changeAccentColor} = useTheme()
    const [instrument, setInstrument] = useState<Instrument>(getInstrumentPreference)
    const [playbackSpeed, setPlaybackSpeedPreference] = useState<PlaybackSpeed>(getPlaybackSpeedPreference)
    const [view, setView] = useState<AppView>('trainer')

    useEffect(() => {
        initSamples(instrument)
    }, [instrument])

    useEffect(() => {
        setPlaybackSpeed(playbackSpeed)
    }, [playbackSpeed])

    const changeInstrument = (nextInstrument: Instrument) => {
        saveInstrumentPreference(nextInstrument)
        initSamples(nextInstrument)
        setInstrument(nextInstrument)
    }

    if (session.phase === 'running') {
        return (
            <div className="flex min-h-dvh flex-col bg-mt-bg font-sans text-mt-text">
                <QuizArea
                    config={session.config}
                    question={session.question}
                    answerOptions={session.answerOptions}
                    correctKey={session.correctKey}
                    feedback={session.feedback}
                    correct={session.correct}
                    wrong={session.wrong}
                    answered={session.answered}
                    timeLeft={session.timeLeft}
                    nameDisplayMode={triadNameMode}
                    onAnswer={session.answer}
                    onRepeat={session.repeat}
                    onQuit={session.quit}
                />
            </div>
        )
    }

    return (
        <div className="flex min-h-dvh flex-col items-center bg-mt-bg px-4 py-5 font-sans text-mt-text sm:px-6 sm:py-8">
            <div className="flex w-full max-w-5xl flex-col gap-8 sm:gap-10">
                <TopBar
                    config={session.config}
                    locked={session.phase !== 'setup'}
                    showTrainerControls={view === 'trainer' && session.phase === 'setup'}
                    view={view}
                    onSelectView={setView}
                    onSelectCategory={session.setCategory}
                    onSelectCount={session.setCount}
                    onSelectTime={session.setSeconds}
                    onSelectDirection={session.setDirection}
                />

                {view === 'trainer' && session.phase === 'setup' && (
                    <>
                        {session.config.category === 'intervals' && (
                            <SessionSettings
                                selected={session.selectedIntervals}
                                samplesStatus={session.samplesStatus}
                                nameMode={triadNameMode}
                                onToggle={session.toggleInterval}
                                onSetGroupSelected={session.setIntervalsSelected}
                                onSelectAll={session.selectAllIntervals}
                                onClear={session.clearIntervals}
                                onStart={session.start}
                            />
                        )}
                        {session.config.category === 'triads' && (
                            <TriadSettings
                                selectedTriads={session.selectedTriads}
                                samplesStatus={session.samplesStatus}
                                nameMode={triadNameMode}
                                onToggleCombination={session.toggleTriadCombination}
                                onToggleType={session.toggleTriadType}
                                onSetSelection={session.setTriadSelection}
                                onStart={session.start}
                            />
                        )}
                        {session.config.category === 'chords' && (
                            <ChordSettings
                                selectedChords={session.selectedChords}
                                samplesStatus={session.samplesStatus}
                                nameMode={triadNameMode}
                                onToggleCombination={session.toggleChordCombination}
                                onToggleType={session.toggleChordType}
                                onSetSelection={session.setChordSelection}
                                onStart={session.start}
                            />
                        )}
                    </>
                )}

                {view === 'trainer' && session.phase === 'results' && (
                    <ResultsArea
                        config={session.config}
                        correct={session.correct}
                        wrong={session.wrong}
                        history={session.history}
                        nameDisplayMode={triadNameMode}
                        onNewSession={session.goToSetup}
                        onReplayTask={session.replayTask}
                    />
                )}
                {view === 'settings' && (
                    <SettingsPage
                        nameDisplayMode={triadNameMode}
                        theme={theme}
                        accentColor={accentColor}
                        instrument={instrument}
                        playbackSpeed={playbackSpeed}
                        onThemeChange={changeTheme}
                        onAccentColorChange={changeAccentColor}
                        onInstrumentChange={changeInstrument}
                        onPlaybackSpeedChange={(speed) => {
                            savePlaybackSpeedPreference(speed)
                            setPlaybackSpeedPreference(speed)
                        }}
                        onNameDisplayModeChange={(mode) => {
                            saveNameDisplayMode(mode)
                            setTriadNameMode(mode)
                        }}
                    />
                )}
                {view === 'info' && <InfoPage/>}
            </div>
        </div>
    )
}

export default App
