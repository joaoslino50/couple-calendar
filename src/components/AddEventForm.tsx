'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Plus, X, CalendarDays, Clock, RefreshCw, CalendarRange } from 'lucide-react'

export default function AddEventForm({
    userEmail,
    userId,
    userColor,
}: {
    userEmail: string | undefined
    userId: string | undefined
    userColor?: string
}) {
    const supabase = createClient()
    const [open, setOpen] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const [isMultiDay, setIsMultiDay] = useState(false)
    const [isRecurring, setIsRecurring] = useState(false)

    const accentColor = userColor || 'var(--theme-primary)'

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setSuccess(false)

        const formData = new FormData(e.currentTarget)
        const title = formData.get('title') as string
        const dateStr = formData.get('date') as string
        const startTimeStr = formData.get('start_time') as string
        const endDateStr = isMultiDay ? (formData.get('end_date') as string) : dateStr

        if (!userId || !userEmail) {
            setError('You must be logged in.')
            setLoading(false)
            return
        }

        if (!dateStr || !startTimeStr) {
            setError('Please fill in all required fields.')
            setLoading(false)
            return
        }

        // Start: chosen date + time
        const startTime = new Date(`${dateStr}T${startTimeStr}:00`).toISOString()
        // End: same day (or multi-day end date) + start time + 1hr (or same time for multi-day)
        const endDt = new Date(`${endDateStr}T${startTimeStr}:00`)
        if (!isMultiDay) endDt.setHours(endDt.getHours() + 1)
        const endTime = endDt.toISOString()

        const { error: dbError } = await supabase.from('events').insert({
            title,
            start_time: startTime,
            end_time: endTime,
            is_recurring: isRecurring,
            owner_email: userEmail,
            user_id: userId,
        })

        if (dbError) {
            setError(dbError.message)
        } else {
            setSuccess(true)
            setIsMultiDay(false)
            setIsRecurring(false)
                ; (e.target as HTMLFormElement).reset()
            setTimeout(() => {
                setSuccess(false)
                setOpen(false)
            }, 1200)
        }

        setLoading(false)
    }

    // Today's date in YYYY-MM-DD for default value
    const today = new Date().toISOString().split('T')[0]

    return (
        <>
            {/* Floating Action Button */}
            <button
                onClick={() => setOpen(true)}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full flex items-center justify-center shadow-2xl transition-all duration-200 active:scale-95 hover:scale-110"
                style={{
                    background: `linear-gradient(135deg, var(--theme-primary), var(--theme-accent))`,
                    boxShadow: `0 8px 32px rgba(0,0,0,0.35), 0 0 0 3px rgba(255,255,255,0.1)`,
                }}
                aria-label="Add event"
            >
                <Plus className="w-7 h-7 text-white" strokeWidth={2.5} />
            </button>

            {/* Modal backdrop */}
            {open && (
                <div
                    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
                    style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
                    onClick={(e) => { if (e.target === e.currentTarget) setOpen(false) }}
                >
                    {/* Modal card */}
                    <div
                        className="w-full max-w-md rounded-3xl p-6 relative"
                        style={{
                            background: 'linear-gradient(160deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            boxShadow: '0 32px 64px rgba(0,0,0,0.6)',
                        }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between mb-6">
                            <div className="flex items-center gap-3">
                                <div
                                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                                    style={{ background: 'rgba(255,255,255,0.08)' }}
                                >
                                    <CalendarDays className="w-5 h-5" style={{ color: 'var(--theme-primary)' }} />
                                </div>
                                <h2 className="text-lg font-bold text-white">New Event</h2>
                            </div>
                            <button
                                onClick={() => setOpen(false)}
                                className="w-8 h-8 rounded-full flex items-center justify-center transition-colors"
                                style={{ background: 'rgba(255,255,255,0.08)' }}
                            >
                                <X className="w-4 h-4 text-white opacity-70" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Title */}
                            <div>
                                <label className="block text-xs font-semibold tracking-widest uppercase mb-2"
                                    style={{ color: 'rgba(255,255,255,0.45)' }}>
                                    Event Title
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    required
                                    placeholder="What's happening?"
                                    className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none transition-all"
                                    style={{
                                        background: 'rgba(255,255,255,0.07)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                    }}
                                />
                            </div>

                            {/* Date & Start Time */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-semibold tracking-widest uppercase mb-2"
                                        style={{ color: 'rgba(255,255,255,0.45)' }}>
                                        Date
                                    </label>
                                    <div className="relative">
                                        <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40 pointer-events-none text-white" />
                                        <input
                                            type="date"
                                            name="date"
                                            required
                                            defaultValue={today}
                                            className="w-full pl-9 pr-3 py-3 rounded-xl text-sm text-white outline-none"
                                            style={{
                                                background: 'rgba(255,255,255,0.07)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                colorScheme: 'dark',
                                            }}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-semibold tracking-widest uppercase mb-2"
                                        style={{ color: 'rgba(255,255,255,0.45)' }}>
                                        Time
                                    </label>
                                    <div className="relative">
                                        <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40 pointer-events-none text-white" />
                                        <input
                                            type="time"
                                            name="start_time"
                                            required
                                            className="w-full pl-9 pr-3 py-3 rounded-xl text-sm text-white outline-none"
                                            style={{
                                                background: 'rgba(255,255,255,0.07)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                colorScheme: 'dark',
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Multi-day toggle */}
                            <label className="flex items-center gap-3 cursor-pointer select-none group">
                                <div
                                    className="relative w-10 h-6 rounded-full transition-all duration-200 flex-shrink-0"
                                    style={{ background: isMultiDay ? 'var(--theme-primary)' : 'rgba(255,255,255,0.12)' }}
                                    onClick={() => setIsMultiDay(v => !v)}
                                >
                                    <div
                                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-200"
                                        style={{ left: isMultiDay ? '22px' : '4px' }}
                                    />
                                    <input type="checkbox" className="sr-only" checked={isMultiDay} onChange={() => setIsMultiDay(v => !v)} />
                                </div>
                                <div className="flex items-center gap-2">
                                    <CalendarRange className="w-4 h-4 opacity-50 text-white" />
                                    <span className="text-sm text-white opacity-70">Multi-day event</span>
                                </div>
                            </label>

                            {/* End date — only if multi-day */}
                            {isMultiDay && (
                                <div>
                                    <label className="block text-xs font-semibold tracking-widest uppercase mb-2"
                                        style={{ color: 'rgba(255,255,255,0.45)' }}>
                                        End Date
                                    </label>
                                    <div className="relative">
                                        <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40 pointer-events-none text-white" />
                                        <input
                                            type="date"
                                            name="end_date"
                                            required={isMultiDay}
                                            defaultValue={today}
                                            className="w-full pl-9 pr-3 py-3 rounded-xl text-sm text-white outline-none"
                                            style={{
                                                background: 'rgba(255,255,255,0.07)',
                                                border: '1px solid rgba(255,255,255,0.1)',
                                                colorScheme: 'dark',
                                            }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Repeats Weekly toggle */}
                            <label className="flex items-center gap-3 cursor-pointer select-none">
                                <div
                                    className="relative w-10 h-6 rounded-full transition-all duration-200 flex-shrink-0"
                                    style={{ background: isRecurring ? 'var(--theme-primary)' : 'rgba(255,255,255,0.12)' }}
                                    onClick={() => setIsRecurring(v => !v)}
                                >
                                    <div
                                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-200"
                                        style={{ left: isRecurring ? '22px' : '4px' }}
                                    />
                                    <input type="checkbox" className="sr-only" checked={isRecurring} onChange={() => setIsRecurring(v => !v)} />
                                </div>
                                <div className="flex items-center gap-2">
                                    <RefreshCw className="w-4 h-4 opacity-50 text-white" />
                                    <span className="text-sm text-white opacity-70">Repeats weekly</span>
                                </div>
                            </label>

                            {/* Error */}
                            {error && (
                                <div className="px-4 py-3 rounded-xl text-sm flex items-center gap-2"
                                    style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
                                    <span>⚠️</span> {error}
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                type="submit"
                                disabled={loading || success}
                                className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all duration-200 active:scale-[0.98] disabled:opacity-60 mt-1"
                                style={{
                                    background: success
                                        ? 'rgba(34,197,94,0.6)'
                                        : `linear-gradient(135deg, var(--theme-primary), var(--theme-accent))`,
                                    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                                }}
                            >
                                {success ? '✓ Added!' : loading ? 'Adding…' : 'Add Event'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </>
    )
}
