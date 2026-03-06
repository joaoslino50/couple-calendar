import { CalendarHeart, LogOut } from 'lucide-react'
import { signout } from '@/app/login/actions'

export default function Navbar({ userEmail }: { userEmail: string | undefined }) {
    const isRita = userEmail?.toLowerCase().includes('rita')
    const name = isRita ? 'Rita' : 'João'

    return (
        <nav
            style={{
                background: 'rgba(255,255,255,0.04)',
                backdropFilter: 'blur(20px)',
                WebkitBackdropFilter: 'blur(20px)',
                borderBottom: '1px solid rgba(255,255,255,0.08)',
            }}
        >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between h-16 items-center">
                    {/* Logo */}
                    <div className="flex items-center gap-2">
                        <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center"
                            style={{ background: 'linear-gradient(135deg, var(--theme-primary), var(--theme-accent))' }}
                        >
                            <CalendarHeart className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-base font-bold" style={{ color: 'rgba(255,255,255,0.9)' }}>
                            Our Calendar
                        </span>
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-3">
                        <span className="text-sm hidden sm:block" style={{ color: 'rgba(255,255,255,0.45)' }}>
                            Hi,{' '}
                            <span className="font-semibold" style={{ color: 'var(--theme-primary)' }}>
                                {name}
                            </span>
                        </span>

                        <form action={signout}>
                            <button
                                type="submit"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm font-medium transition-all duration-150 active:scale-95"
                                style={{
                                    background: 'rgba(255,255,255,0.07)',
                                    border: '1px solid rgba(255,255,255,0.1)',
                                    color: 'rgba(255,255,255,0.55)',
                                }}
                            >
                                <LogOut className="h-4 w-4" />
                                <span className="hidden sm:inline">Sign out</span>
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </nav>
    )
}
