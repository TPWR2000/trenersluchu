import type {ButtonHTMLAttributes, ReactNode} from 'react'

interface SelectionActionBarProps {
    count: ReactNode
    children: ReactNode
}

interface SelectionActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    children: ReactNode
}

export function SelectionActionBar({count, children}: SelectionActionBarProps) {
    return (
        <div className="flex flex-wrap items-center justify-between gap-2">
            <span
                className="shrink-0 rounded-lg border border-mt-border bg-mt-bg px-3 py-2 font-mono text-xs text-mt-sub">
                {count}
            </span>
            <div className="flex flex-wrap items-center gap-2">
                {children}
            </div>
        </div>
    )
}

export function SelectionActionButton({children, className = '', ...props}: SelectionActionButtonProps) {
    return (
        <button
            type="button"
            className={[
                'inline-flex min-h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-mt-border px-4 text-sm font-medium text-mt-sub transition-colors outline-none hover:border-mt-accent hover:bg-mt-bg hover:text-mt-text focus-visible:ring-2 focus-visible:ring-mt-accent disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-mt-border disabled:hover:bg-transparent disabled:hover:text-mt-sub',
                className,
            ].filter(Boolean).join(' ')}
            {...props}
        >
            {children}
        </button>
    )
}
