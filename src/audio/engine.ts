import * as Tone from 'tone'
import {
  DIRECTION_SOURCE_LABELS,
  PLAY_MODE_LABELS,
} from '../data/directions'
import { getSequenceGapPreference, SEQUENCE_GAP_KEY } from '../data/preferences'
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

const PIANO_URLS = {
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

const HARMONIC_DURATION = '2n' //1n oznacza całąnute 2n półnute i itp
const SEQUENCE_NOTE_DURATION = '4n'
let sequenceGap = getSequenceGapPreference()

let sampler: Tone.Sampler | null = null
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

export function subscribeSamplesStatus(listener: (status: SamplesStatus) => void): () => void {
  listener(samplesStatus)
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function initSamples(): void {
  if (sampler || samplesStatus === 'loading' || samplesStatus === 'ready') return

  setStatus('loading')
  console.log('[AudioEngine] Rozpoczęto ładowanie sampli pianina...')

  try {
    sampler = new Tone.Sampler({
      urls: PIANO_URLS,
      baseUrl: PIANO_BASE_URL,
      volume: +6,
      onload: () => {
        console.log('[AudioEngine] Pianino zostało pomyślnie załadowane.')
        setStatus('ready')
      },
      onerror: (error: Error) => {
        console.error('[AudioEngine] Nie udało się załadować sampli pianina:', error)
        sampler = null
        setStatus('error')
      },
    }).toDestination()
  } catch (error) {
    sampler = null
    console.error('[AudioEngine] Nie udało się zainicjalizować samplera pianina:', error)
    setStatus('error')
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
  if (!sampler || samplesStatus !== 'ready') {
    console.warn(
      `[AudioEngine] Odtwarzanie pominięte — sample pianina nie są gotowe (status: ${samplesStatus}).`,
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
    sampler.triggerAttackRelease(noteNames, HARMONIC_DURATION)
    return
  }

  const orderedNames = request.playMode === 'desc' ? [...noteNames].reverse() : noteNames
  const start = Tone.now()
  orderedNames.forEach((note, index) => {
    sampler?.triggerAttackRelease(note, SEQUENCE_NOTE_DURATION, start + index * sequenceGap)
  })
}

export function releaseAll(): void {
  sampler?.releaseAll()
}
