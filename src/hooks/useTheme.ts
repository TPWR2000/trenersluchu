import { useCallback, useLayoutEffect, useState } from 'react'
import {readStoredValue, writeStoredValue} from '../data/safeStorage'

export type Theme = 'light' | 'dark'
export type AccentColor = 'gold' | 'blue' | 'emerald' | 'violet' | 'coral'

const STORAGE_KEY = 'ear-trainer-theme'
const ACCENT_STORAGE_KEY = 'ear-trainer-accent'

export const ACCENT_COLORS: { value: AccentColor; label: string; swatch: string }[] = [
  { value: 'gold', label: 'Złoty', swatch: '#e6b300' },
  { value: 'blue', label: 'Niebieski', swatch: '#2563eb' },
  { value: 'emerald', label: 'Szmaragdowy', swatch: '#059669' },
  { value: 'violet', label: 'Fioletowy', swatch: '#7c3aed' },
  { value: 'coral', label: 'Koralowy', swatch: '#e85353' },
]

const ACCENT_TOKENS: Record<AccentColor, Record<Theme, {
  accent: string
  hover: string
  foreground: string
  soft: string
  border: string
}>> = {
  gold: {
    light: { accent: '#805400', hover: '#684300', foreground: '#ffffff', soft: '#fff0bd', border: '#a66f00' },
    dark: { accent: '#ffd026', hover: '#ffe08a', foreground: '#121316', soft: 'rgba(255, 208, 38, 0.16)', border: '#ffd026' },
  },
  blue: {
    light: { accent: '#1d4ed8', hover: '#1e40af', foreground: '#ffffff', soft: '#dbeafe', border: '#2563eb' },
    dark: { accent: '#60a5fa', hover: '#93c5fd', foreground: '#0c1a2a', soft: 'rgba(96, 165, 250, 0.16)', border: '#60a5fa' },
  },
  emerald: {
    light: { accent: '#047857', hover: '#065f46', foreground: '#ffffff', soft: '#d1fae5', border: '#059669' },
    dark: { accent: '#4ade80', hover: '#86efac', foreground: '#052e16', soft: 'rgba(74, 222, 128, 0.16)', border: '#4ade80' },
  },
  violet: {
    light: { accent: '#6d28d9', hover: '#5b21b6', foreground: '#ffffff', soft: '#ede9fe', border: '#7c3aed' },
    dark: { accent: '#c084fc', hover: '#d8b4fe', foreground: '#2e1065', soft: 'rgba(192, 132, 252, 0.16)', border: '#c084fc' },
  },
  coral: {
    light: { accent: '#c2410c', hover: '#9a3412', foreground: '#ffffff', soft: '#ffedd5', border: '#e85353' },
    dark: { accent: '#fb7185', hover: '#fda4af', foreground: '#4c0519', soft: 'rgba(251, 113, 133, 0.16)', border: '#fb7185' },
  },
}

function isAccentColor(value: string | null): value is AccentColor {
  return ACCENT_COLORS.some((color) => color.value === value)
}

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light'
  const stored = readStoredValue(STORAGE_KEY)
  return stored === 'dark' ? 'dark' : 'light'
}

function getInitialAccentColor(): AccentColor {
  if (typeof window === 'undefined') return 'blue'
  const stored = readStoredValue(ACCENT_STORAGE_KEY)
  return isAccentColor(stored) ? stored : 'blue'
}

export interface UseThemeResult {
  theme: Theme
  accentColor: AccentColor
  changeTheme: (theme: Theme) => void
  changeAccentColor: (accentColor: AccentColor) => void
}

export function useTheme(): UseThemeResult {
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [accentColor, setAccentColor] = useState<AccentColor>(getInitialAccentColor)

  useLayoutEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    writeStoredValue(STORAGE_KEY, theme)
  }, [theme])

  useLayoutEffect(() => {
    const root = document.documentElement
    const tokens = ACCENT_TOKENS[accentColor][theme]
    root.style.setProperty('--color-mt-accent', tokens.accent)
    root.style.setProperty('--color-mt-accent-hover', tokens.hover)
    root.style.setProperty('--color-mt-accent-foreground', tokens.foreground)
    root.style.setProperty('--color-mt-accent-soft', tokens.soft)
    root.style.setProperty('--color-mt-accent-border', tokens.border)
    writeStoredValue(ACCENT_STORAGE_KEY, accentColor)
  }, [accentColor, theme])

  const changeTheme = useCallback((nextTheme: Theme) => {
    setTheme(nextTheme)
  }, [])

  const changeAccentColor = useCallback((nextAccentColor: AccentColor) => {
    setAccentColor(nextAccentColor)
  }, [])

  return { theme, accentColor, changeTheme, changeAccentColor }
}
