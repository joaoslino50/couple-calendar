'use client'

import { use, useState } from 'react'
import { login } from './actions'
import { CalendarHeart } from 'lucide-react'

const USERS = [
    {
        key: 'joao',
        name: 'João',
        email: 'joao@test.com',
        emoji: '💙',
        color: '#3b82f6',
        colorHover: '#2563eb',
        glow: 'rgba(59,130,246,0.45)',
        border: 'rgba(59,130,246,0.5)',
        bg: 'rgba(59,130,246,0.12)',
    },
    {
        key: 'rita',
        name: 'Rita',
        email: 'rita@test.com',
        emoji: '🩷',
        color: '#ec4899',
        colorHover: '#db2777',
        glow: 'rgba(236,72,153,0.45)',
        border: 'rgba(236,72,153,0.5)',
        bg: 'rgba(236,72,153,0.12)',
    },
]

export default function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ error?: string }>
}) {
    const params = use(searchParams)
    const [selected, setSelected] = useState<'joao' | 'rita' | null>(null)
    const user = USERS.find(u => u.key === selected)

    return (
        <div
            className="min-h-screen flex items-center justify-center relative overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' }}
        >
            {/* Ambient blobs */}
            <div className="absolute top-[-10%] left-[-10%] w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, #3b82f6, transparent)' }} />
            <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 rounded-full opacity-20 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, #ec4899, transparent)' }} />

            <div className="relative z-10 w-full max-w-sm px-4">
                {/* Header */}
                <div className="flex flex-col items-center mb-10">
                    <div className="relative mb-4">
                        <div className="absolute inset-0 rounded-full blur-xl opacity-60"
                            style={{ background: 'linear-gradient(135deg, #3b82f6, #ec4899)' }} />
                        <div className="relative flex items-center justify-center w-16 h-16 rounded-full"
                            style={{ background: 'linear-gradient(135deg, #3b82f6, #ec4899)' }}>
                            <CalendarHeart className="h-8 w-8 text-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold text-white tracking-tight">
                        Who are you?
                    </h1>
                    <p className="mt-1 text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
                        Choose your name to sign in
                    </p>
                </div>

                {/* User selection tiles */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    {USERS.map(u => (
                        <button
                            key={u.key}
                            type="button"
                            onClick={() => setSelected(u.key as 'joao' | 'rita')}
                            className="flex flex-col items-center justify-center gap-3 py-7 rounded-2xl transition-all duration-200 active:scale-95"
                            style={{
                                background: selected === u.key ? u.bg : 'rgba(255,255,255,0.06)',
                                border: `1.5px solid ${selected === u.key ? u.border : 'rgba(255,255,255,0.1)'}`,
                                boxShadow: selected === u.key ? `0 0 24px ${u.glow}` : 'none',
                                cursor: 'pointer',
                            }}
                        >
                            <span className="text-4xl">{u.emoji}</span>
                            <span
                                className="text-base font-semibold"
                                style={{ color: selected === u.key ? u.color : 'rgba(255,255,255,0.7)' }}
                            >
                                {u.name}
                            </span>
                            {selected === u.key && (
                                <span
                                    className="text-xs px-3 py-0.5 rounded-full font-medium"
                                    style={{ background: u.bg, color: u.color, border: `1px solid ${u.border}` }}
                                >
                                    selected
                                </span>
                            )}
                        </button>
                    ))}
                </div>

                {/* Password form — slides in when a user is selected */}
                {user && (
                    <div
                        className="rounded-2xl p-6"
                        style={{
                            background: 'rgba(255,255,255,0.07)',
                            backdropFilter: 'blur(20px)',
                            WebkitBackdropFilter: 'blur(20px)',
                            border: '1px solid rgba(255,255,255,0.12)',
                            boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
                        }}
                    >
                        <p className="text-xs font-semibold tracking-widest uppercase mb-4" style={{ color: 'rgba(255,255,255,0.45)' }}>
                            Sign in as <span style={{ color: user.color }}>{user.name}</span>
                        </p>

                        <form action={login} className="space-y-4">
                            {/* Hidden email field */}
                            <input type="hidden" name="email" value={user.email} />

                            {/* Password */}
                            <div>
                                <label
                                    htmlFor="password"
                                    className="block text-xs font-semibold tracking-widest uppercase mb-2"
                                    style={{ color: 'rgba(255,255,255,0.45)' }}
                                >
                                    Password
                                </label>
                                <input
                                    id="password"
                                    name="password"
                                    type="password"
                                    autoComplete="current-password"
                                    required
                                    autoFocus
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 rounded-xl text-sm text-white outline-none transition-all duration-200"
                                    style={{
                                        background: 'rgba(255,255,255,0.08)',
                                        border: '1px solid rgba(255,255,255,0.12)',
                                        caretColor: user.color,
                                    }}
                                />
                            </div>

                            {/* Error */}
                            {params?.error && (
                                <div
                                    className="flex items-center gap-2 px-4 py-3 rounded-xl text-sm"
                                    style={{
                                        background: 'rgba(239,68,68,0.15)',
                                        border: '1px solid rgba(239,68,68,0.3)',
                                        color: '#fca5a5',
                                    }}
                                >
                                    <span>⚠️</span> {params.error}
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                className="w-full py-3 px-4 rounded-xl text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98] mt-2"
                                style={{
                                    background: `linear-gradient(135deg, ${user.color}, ${user.key === 'joao' ? '#8b5cf6' : '#f472b6'})`,
                                    boxShadow: `0 4px 20px ${user.glow}`,
                                }}
                            >
                                Sign in as {user.name}
                            </button>
                        </form>
                    </div>
                )}

                <p className="mt-6 text-center text-xs" style={{ color: 'rgba(255,255,255,0.2)' }}>
                    Private — invite only
                </p>
            </div>
        </div>
    )
}
