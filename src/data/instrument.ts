import {readStoredValue, writeStoredValue} from './safeStorage'

export type Instrument = 'piano' | 'harpsichord'

const INSTRUMENT_KEY = 'ear-trainer-instrument'

export function getInstrumentPreference(): Instrument {
    return readStoredValue(INSTRUMENT_KEY) === 'harpsichord' ? 'harpsichord' : 'piano'
}

export function saveInstrumentPreference(instrument: Instrument): void {
    writeStoredValue(INSTRUMENT_KEY, instrument)
}
