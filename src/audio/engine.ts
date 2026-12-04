import * as Tone from 'tone'
import {
  DIRECTION_SOURCE_LABELS,
  PLAY_MODE_LABELS,
} from '../data/directions'
import {
  getPlaybackSpeedPreference,
  getSequenceGapPreference,
  SEQUENCE_GAP_KEY,
  type PlaybackSpeed,
} from '../data/preferences'
import type {Instrument} from '../data/instrument'
import {writeStoredValue} from '../data/safeStorage'
import type { DirectionSource, PlayMode } from '../types'

export type SamplesStatus = 'idle' | 'loading' | 'ready' | 'error'

export interface PlaybackRequest {
  notes: number[]
  name: string
  playMode: PlayMode
  directionSource: DirectionSource
}

const PIANO_BASE_URL = `${import.meta.env.BASE_URL}audio/salamander/`
const HARPISCHORD_BASE_URL = `${import.meta.env.BASE_URL}audio/harpsichord/`

const PIANO_URLS: Tone.SamplerOptions['urls'] = {
  A0: 'A0.mp3',
  C1: 'C1.mp3',
  'D#1': 'Ds1.mp3',
  'F#1': 'Fs1.mp3',
  A1: 'A1.mp3',
  C2: 'C2.mp3',
  'D#2': 'Ds2.mp3',
  'F#2': 'Fs2.mp3',
  A2: 'A2.mp3',
  C3: 'C3.mp3',
  'D#3': 'Ds3.mp3',
  'F#3': 'Fs3.mp3',
  A3: 'A3.mp3',
  C4: 'C4.mp3',
  'D#4': 'Ds4.mp3',
  'F#4': 'Fs4.mp3',
  A4: 'A4.mp3',
  C5: 'C5.mp3',
  'D#5': 'Ds5.mp3',
  'F#5': 'Fs5.mp3',
  A5: 'A5.mp3',
  C6: 'C6.mp3',
  'D#6': 'Ds6.mp3',
  'F#6': 'Fs6.mp3',
  A6: 'A6.mp3',
  C7: 'C7.mp3',
  'D#7': 'Ds7.mp3',
  'F#7': 'Fs7.mp3',
  A7: 'A7.mp3',
  C8: 'C8.mp3',
}

const HARPISCHORD_URLS: Tone.SamplerOptions['urls'] = {
  A2: 'KSHarp_A2_mf.mp3',
  A4: 'KSHarp_A4_mf.mp3',
  A6: 'KSHarp_A6_mf.mp3',
  B1: 'KSHarp_B1_mf.mp3',
  B3: 'KSHarp_B3_mf.mp3',
  B5: 'KSHarp_B5_mf.mp3',
  B6: 'KSHarp_B6_mf.mp3',
  C3: 'KSHarp_C3_mf.mp3',
  C5: 'KSHarp_C5_mf.mp3',
  D2: 'KSHarp_D2_mf.mp3',
  D4: 'KSHarp_D4_mf.mp3',
  D6: 'KSHarp_D6_mf.mp3',
  D7: 'KSHarp_D7_f.mp3',
  E1: 'KSHarp_E1_f.mp3',
  E3: 'KSHarp_E3_mf.mp3',
  E5: 'KSHarp_E5_mf.mp3',
  F2: 'KSHarp_F2_mf.mp3',
  F4: 'KSHarp_F4_mf.mp3',
  F6: 'KSHarp_F6_mf.mp3',
  F7: 'KSHarp_F7_f.mp3',
  G1: 'KSHarp_G1_mp.mp3',
  G3: 'KSHarp_G3_mf.mp3',
  G5: 'KSHarp_G5_mf.mp3',
}

const HARMONIC_DURATION = '2n'
const SEQUENCE_NOTE_DURATION = '4n'
const PLAYBACK_SPEED_MULTIPLIERS: Record<PlaybackSpeed, number> = {
  faster: 0.7,
  normal: 1,
  slower: 1.4,
}
let sequenceGap = getSequenceGapPreference()
let playbackSpeed = getPlaybackSpeedPreference()

let activeInstrument: Instrument = 'piano'
const samplers: Partial<Record<Instrument, Tone.Sampler>> = {}
const instrumentStatuses: Record<Instrument, SamplesStatus> = {
  piano: 'idle',
  harpsichord: 'idle',
}
let samplesStatus: SamplesStatus = 'idle'
const listeners = new Set<(status: SamplesStatus) => void>()

function setStatus(next: SamplesStatus): void {
  if (samplesStatus === next) return
  samplesStatus = next
  listeners.forEach((listener) => {
    try {
      listener(next)
    } catch (error) {
      console.error('[AudioEngine] Błąd odbiorcy statusu sampli:', error)
    }
  })
}

export function getSamplesStatus(): SamplesStatus {
  return samplesStatus
}

export function setSequenceGap(seconds: number): void {
  if (!Number.isFinite(seconds) || seconds < 0.1 || seconds > 1) {
    throw new RangeError('Odstęp między nutami musi wynosić od 0,1 do 1 sekundy.')
  }
  sequenceGap = seconds
  writeStoredValue(SEQUENCE_GAP_KEY, String(seconds))
}

export function setPlaybackSpeed(speed: PlaybackSpeed): void {
  playbackSpeed = speed
}

export function subscribeSamplesStatus(listener: (status: SamplesStatus) => void): () => void {
  listener(samplesStatus)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function initSamples(instrument: Instrument = activeInstrument): void {
  activeInstrument = instrument
  const instrumentStatus = instrumentStatuses[instrument]
  if (instrumentStatus === 'ready' || instrumentStatus === 'loading') {
    setStatus(instrumentStatus)
    return
  }

  setStatus('loading')
  instrumentStatuses[instrument] = 'loading'
  console.log(`[AudioEngine] Rozpoczęto ładowanie sampli: ${instrument}...`)

  try {
    const sampler = new Tone.Sampler({
      urls: instrument === 'piano' ? PIANO_URLS : HARPISCHORD_URLS,
      baseUrl: instrument === 'piano' ? PIANO_BASE_URL : HARPISCHORD_BASE_URL,
      volume: instrument === 'harpsichord' ? +12 : +6,
      onload: () => {
        console.log(`[AudioEngine] Sample ${instrument} zostały załadowane.`)
        instrumentStatuses[instrument] = 'ready'
        if (activeInstrument === instrument) setStatus('ready')
      },
      onerror: (error: Error) => {
        console.error(`[AudioEngine] Nie udało się załadować sampli ${instrument}:`, error)
        instrumentStatuses[instrument] = 'error'
        delete samplers[instrument]
        if (activeInstrument === instrument) setStatus('error')
      },
    })
    if (instrument === 'harpsichord') {
      sampler.connect(new Tone.Limiter(-1).toDestination())
    } else {
      sampler.toDestination()
    }
    samplers[instrument] = sampler
  } catch (error) {
    delete samplers[instrument]
    instrumentStatuses[instrument] = 'error'
    console.error(`[AudioEngine] Nie udało się zainicjalizować samplera ${instrument}:`, error)
    if (activeInstrument === instrument) setStatus('error')
  }
}

export async function ensureAudio(): Promise<void> {
  await Tone.start()
  const context = Tone.getContext()
  if (context.state !== 'running') {
    await context.resume()
  }
  console.log(`[AudioEngine] Kontekst audio uruchomiony (stan: ${context.state}).`)
}

export function midiToNote(midi: number): string {
  return Tone.Frequency(midi, 'midi').toNote()
}

function describeMode(request: PlaybackRequest): string {
  const label = PLAY_MODE_LABELS[request.playMode]
  if (request.directionSource === 'chosen') return label
  return `${label} (${DIRECTION_SOURCE_LABELS[request.directionSource]})`
}

export function playNotes(request: PlaybackRequest): void {
  const sampler = samplers[activeInstrument]
  if (!sampler || samplesStatus !== 'ready') {
    console.warn(
      `[AudioEngine] Odtwarzanie pominięte — sample instrumentu ${activeInstrument} nie są gotowe (status: ${samplesStatus}).`,
    )
    return
  }

  sampler.releaseAll()

  const sortedNotes = [...new Set(request.notes)].sort((a, b) => a - b)
  const noteNames = sortedNotes.map(midiToNote)
  const playModeLabel = describeMode(request)

  console.log(
    [
      '========================================',
      '[AUDIO PLAYBACK]',
      `Tryb odtwarzania: ${playModeLabel}`,
      `Nazwa: ${request.name}`,
      `Nuty: ${noteNames.join(', ')} (MIDI: ${sortedNotes.join(', ')})`,
      '========================================',
    ].join('\n'),
  )

  if (request.playMode === 'harmonic') {
    const duration = Tone.Time(HARMONIC_DURATION).toSeconds() * PLAYBACK_SPEED_MULTIPLIERS[playbackSpeed]
    sampler.triggerAttackRelease(noteNames, duration)
    return
  }

  const orderedNames = request.playMode === 'desc' ? [...noteNames].reverse() : noteNames
  const start = Tone.now()
  const speedMultiplier = PLAYBACK_SPEED_MULTIPLIERS[playbackSpeed]
  const noteDuration = Tone.Time(SEQUENCE_NOTE_DURATION).toSeconds() * speedMultiplier
  orderedNames.forEach((note, index) => {
    sampler?.triggerAttackRelease(note, noteDuration, start + index * sequenceGap * speedMultiplier)
  })
}

export function releaseAll(): void {
  samplers[activeInstrument]?.releaseAll()
}
