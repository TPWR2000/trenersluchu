const warnedKeys = new Set<string>()

function warnStorageFailure(operation: 'odczytać' | 'zapisać', key: string, error: unknown): void {
    if (warnedKeys.has(key)) return
    warnedKeys.add(key)
    console.warn(`[Storage] Nie udało się ${operation} ustawienia „${key}”. Użyto wartości domyślnej.`, error)
}

export function readStoredValue(key: string): string | null {
    try {
        return typeof window === 'undefined' ? null : window.localStorage.getItem(key)
    } catch (error) {
        warnStorageFailure('odczytać', key, error)
        return null
    }
}

export function writeStoredValue(key: string, value: string): boolean {
    try {
        if (typeof window === 'undefined') return false
        window.localStorage.setItem(key, value)
        return true
    } catch (error) {
        warnStorageFailure('zapisać', key, error)
        return false
    }
}
