import {Component, type ErrorInfo, type ReactNode} from 'react'

interface AppErrorBoundaryProps {
    children: ReactNode
}

interface AppErrorBoundaryState {
    error: Error | null
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
    state: AppErrorBoundaryState = {error: null}

    static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
        return {error}
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
        console.error('[App] Nieobsłużony błąd renderowania:', error, errorInfo)
    }

    render() {
        if (this.state.error) {
            return (
                <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-mt-bg px-6 py-10 text-center text-mt-text">
                    <h1 className="text-2xl font-bold">Wystąpił błąd aplikacji</h1>
                    <p className="max-w-xl text-sm text-mt-sub">
                        Widok nie mógł zostać wyświetlony. Ustawienia i postęp sesji nie zostały celowo usunięte.
                        Odśwież stronę, aby spróbować ponownie.
                    </p>
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="min-h-11 rounded-xl bg-mt-accent px-5 py-2 text-sm font-semibold text-mt-accent-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-mt-accent"
                    >
                        Odśwież stronę
                    </button>
                </main>
            )
        }

        return this.props.children
    }
}
