'use client'

import { useState, useEffect } from 'react'
import { Calendar, dateFnsLocalizer } from 'react-big-calendar'
import { format } from 'date-fns/format'
import { parse } from 'date-fns/parse'
import { startOfWeek } from 'date-fns/startOfWeek'
import { getDay } from 'date-fns/getDay'
import { enUS } from 'date-fns/locale/en-US'
import 'react-big-calendar/lib/css/react-big-calendar.css'
import { createClient } from '@/utils/supabase/client'
import { X, CalendarDays, Clock, RefreshCw, CalendarRange, Plus, User, Trash2, ChevronLeft, ChevronRight } from 'lucide-react'
import type { ToolbarProps } from 'react-big-calendar'

const locales = { 'en-US': enUS }

const localizer = dateFnsLocalizer({ format, parse, startOfWeek, getDay, locales })

function CustomToolbar({ label, onNavigate }: ToolbarProps<CalendarEvent>) {
    return (
        <div className="flex items-center justify-between mb-5">
            <h2 className="text-xl font-bold text-white tracking-tight">{label}</h2>
            <div className="flex items-center gap-1">
                <button
                    onClick={() => onNavigate('PREV')}
                    className="w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-95"
                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                    <ChevronLeft className="w-4 h-4 text-white opacity-70" />
                </button>
                <button
                    onClick={() => onNavigate('NEXT')}
                    className="w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-95"
                    style={{ background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                    <ChevronRight className="w-4 h-4 text-white opacity-70" />
                </button>
            </div>
        </div>
    )
}

type CalendarEvent = {
    id: string
    title: string
    start: Date
    end: Date
    owner_email: string
}

type DayModal =
    | { type: 'add'; date: Date }
    | { type: 'view'; event: CalendarEvent; date: Date }
    | null

function ownerColor(email: string) {
    const e = email?.toLowerCase() || ''
    if (e.includes('rita')) return '#ec4899'
    return '#3b82f6'
}

function ownerName(email: string) {
    const e = email?.toLowerCase() || ''
    if (e.includes('rita')) return 'Rita'
    if (e.includes('joao')) return 'João'
    return email.split('@')[0]
}

function formatDateTime(date: Date) {
    return date.toLocaleString([], {
        weekday: 'short', month: 'short', day: 'numeric',
        hour: '2-digit', minute: '2-digit',
    })
}

const MODAL_STYLE = {
    background: 'linear-gradient(160deg, #1a1a2e 0%, #16213e 60%, #0f3460 100%)',
    border: '1px solid rgba(255,255,255,0.1)',
    boxShadow: '0 32px 64px rgba(0,0,0,0.6)',
}

const INPUT_STYLE = {
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.1)',
    colorScheme: 'dark' as const,
}

const LABEL_STYLE = { color: 'rgba(255,255,255,0.45)' }

interface Props {
    userEmail: string | undefined
    userId: string | undefined
}

export default function CalendarView({ userEmail, userId }: Props) {
    const supabase = createClient()
    const [events, setEvents] = useState<CalendarEvent[]>([])
    const [modal, setModal] = useState<DayModal>(null)

    // Add-event form state
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [success, setSuccess] = useState(false)
    const [isMultiDay, setIsMultiDay] = useState(false)
    const [isRecurring, setIsRecurring] = useState(false)

    useEffect(() => {
        fetchEvents()
        const channel = supabase
            .channel('schema-db-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'events' }, fetchEvents)
            .subscribe()
        return () => { supabase.removeChannel(channel) }
    }, [supabase])

    const fetchEvents = async () => {
        const { data } = await supabase.from('events').select('*')
        if (data) {
            setEvents(data.map((e: any) => ({
                id: e.id,
                title: e.title,
                start: new Date(e.start_time),
                end: new Date(e.end_time),
                owner_email: e.owner_email,
            })))
        }
    }

    const closeModal = () => {
        setModal(null)
        setError(null)
        setSuccess(false)
        setIsMultiDay(false)
        setIsRecurring(false)
        setLoading(false)
    }

    const handleSelectSlot = ({ start }: { start: Date }) => {
        setModal({ type: 'add', date: start })
        setIsMultiDay(false)
        setIsRecurring(false)
        setError(null)
        setSuccess(false)
    }

    const handleSelectEvent = (event: CalendarEvent) => {
        setModal({ type: 'view', event, date: event.start })
    }

    const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!userId || !userEmail || !modal) return
        setLoading(true)
        setError(null)

        const fd = new FormData(e.currentTarget)
        const title = fd.get('title') as string
        const timeStr = fd.get('start_time') as string
        const baseDate = modal.date.toISOString().split('T')[0]
        const endDateStr = isMultiDay ? (fd.get('end_date') as string) : baseDate

        const startTime = new Date(`${baseDate}T${timeStr || '09:00'}:00`).toISOString()
        const endDt = new Date(`${endDateStr}T${timeStr || '09:00'}:00`)
        if (!isMultiDay) endDt.setHours(endDt.getHours() + 1)

        const { error: dbError } = await supabase.from('events').insert({
            title,
            start_time: startTime,
            end_time: endDt.toISOString(),
            is_recurring: isRecurring,
            owner_email: userEmail,
            user_id: userId,
        })

        if (dbError) {
            setError(dbError.message)
        } else {
            setSuccess(true)
            setTimeout(closeModal, 1000)
        }
        setLoading(false)
    }

    const handleDelete = async (eventId: string) => {
        setLoading(true)
        const { error: dbError } = await supabase.from('events').delete().eq('id', eventId)
        if (dbError) {
            setError(dbError.message)
        } else {
            closeModal()
        }
        setLoading(false)
    }

    const eventStyleGetter = (event: CalendarEvent) => ({
        style: {
            backgroundColor: ownerColor(event.owner_email),
            borderRadius: '5px',
            opacity: 0.9,
            color: 'white',
            border: '0px',
            display: 'block',
        }
    })

    // Pre-formatted date string for the selected day
    const selectedDate = modal?.date
    const dateLabel = selectedDate
        ? selectedDate.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
        : ''
    const dateValue = selectedDate ? selectedDate.toISOString().split('T')[0] : ''

    return (
        <>
            <div
                className="p-5 rounded-2xl"
                style={{
                    background: 'rgba(255,255,255,0.04)',
                    backdropFilter: 'blur(20px)',
                    WebkitBackdropFilter: 'blur(20px)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    boxShadow: '0 16px 48px rgba(0,0,0,0.4)',
                    height: 'calc(100vh - 160px)',
                    minHeight: '580px',
                }}
            >
                <Calendar
                    localizer={localizer}
                    events={events}
                    startAccessor="start"
                    endAccessor="end"
                    style={{ height: '100%' }}
                    eventPropGetter={eventStyleGetter}
                    views={['month', 'week', 'day']}
                    defaultView="month"
                    components={{ toolbar: CustomToolbar }}
                    selectable
                    onSelectSlot={handleSelectSlot}
                    onSelectEvent={handleSelectEvent}
                    onDrillDown={(date: Date) => handleSelectSlot({ start: date })}
                />
            </div>

            {/* ── Modal backdrop ── */}
            {modal && (
                <div
                    className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
                    style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}
                    onClick={(e) => { if (e.target === e.currentTarget) closeModal() }}
                >
                    <div className="w-full max-w-md rounded-3xl p-6 relative" style={MODAL_STYLE}>

                        {/* Close button */}
                        <button
                            onClick={closeModal}
                            className="absolute top-4 right-4 w-8 h-8 rounded-full flex items-center justify-center"
                            style={{ background: 'rgba(255,255,255,0.08)' }}
                        >
                            <X className="w-4 h-4 text-white opacity-70" />
                        </button>

                        {/* ── EVENT DETAIL VIEW ── */}
                        {modal.type === 'view' && (
                            <div className="space-y-5">
                                <div className="flex items-center gap-3 pr-10">
                                    <div
                                        className="w-3 h-3 rounded-full flex-shrink-0"
                                        style={{ background: ownerColor(modal.event.owner_email) }}
                                    />
                                    <h2 className="text-lg font-bold text-white leading-tight">
                                        {modal.event.title}
                                    </h2>
                                </div>

                                <div className="space-y-3">
                                    <div
                                        className="flex items-center gap-3 px-4 py-3 rounded-xl"
                                        style={{ background: 'rgba(255,255,255,0.06)' }}
                                    >
                                        <User className="w-4 h-4 flex-shrink-0" style={{ color: ownerColor(modal.event.owner_email) }} />
                                        <span className="text-sm text-white opacity-80">
                                            {ownerName(modal.event.owner_email)}'s event
                                        </span>
                                    </div>
                                    <div
                                        className="flex items-start gap-3 px-4 py-3 rounded-xl"
                                        style={{ background: 'rgba(255,255,255,0.06)' }}
                                    >
                                        <Clock className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
                                        <div className="text-sm text-white opacity-80 space-y-0.5">
                                            <div>{formatDateTime(modal.event.start)}</div>
                                            <div className="opacity-60 text-xs">→ {formatDateTime(modal.event.end)}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Delete — only for own events */}
                                {modal.event.owner_email === userEmail && (
                                    <button
                                        onClick={() => handleDelete(modal.event.id)}
                                        disabled={loading}
                                        className="w-full py-3 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50"
                                        style={{
                                            background: 'rgba(239,68,68,0.12)',
                                            border: '1px solid rgba(239,68,68,0.3)',
                                            color: '#fca5a5',
                                        }}
                                    >
                                        <Trash2 className="w-4 h-4" />
                                        {loading ? 'Deleting…' : 'Delete event'}
                                    </button>
                                )}

                                {/* Add another event on this day */}
                                <button
                                    onClick={() => setModal({ type: 'add', date: modal.date })}
                                    className="w-full py-3 rounded-xl text-sm font-semibold text-white transition-all duration-200 active:scale-[0.98] flex items-center justify-center gap-2"
                                    style={{
                                        background: 'rgba(255,255,255,0.08)',
                                        border: '1px solid rgba(255,255,255,0.12)',
                                    }}
                                >
                                    <Plus className="w-4 h-4" />
                                    Add another event on this day
                                </button>
                            </div>
                        )}

                        {/* ── ADD EVENT FORM ── */}
                        {modal.type === 'add' && (
                            <>
                                <div className="flex items-center gap-3 mb-5">
                                    <div
                                        className="w-9 h-9 rounded-xl flex items-center justify-center"
                                        style={{ background: 'rgba(255,255,255,0.08)' }}
                                    >
                                        <CalendarDays className="w-5 h-5" style={{ color: 'var(--theme-primary)' }} />
                                    </div>
                                    <div>
                                        <h2 className="text-base font-bold text-white">New Event</h2>
                                        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{dateLabel}</p>
                                    </div>
                                </div>

                                <form onSubmit={handleAddSubmit} className="space-y-4">
                                    {/* Title */}
                                    <div>
                                        <label className="block text-xs font-semibold tracking-widest uppercase mb-2" style={LABEL_STYLE}>
                                            Event Title
                                        </label>
                                        <input
                                            type="text" name="title" required
                                            placeholder="What's happening?"
                                            className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder-white/30 outline-none"
                                            style={INPUT_STYLE}
                                        />
                                    </div>

                                    {/* Time */}
                                    <div>
                                        <label className="block text-xs font-semibold tracking-widest uppercase mb-2" style={LABEL_STYLE}>
                                            Time
                                        </label>
                                        <div className="relative">
                                            <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40 pointer-events-none text-white" />
                                            <input
                                                type="time" name="start_time" required
                                                className="w-full pl-9 pr-3 py-3 rounded-xl text-sm text-white outline-none"
                                                style={INPUT_STYLE}
                                            />
                                        </div>
                                    </div>

                                    {/* Multi-day toggle */}
                                    <label className="flex items-center gap-3 cursor-pointer select-none">
                                        <div
                                            className="relative w-10 h-6 rounded-full transition-all duration-200 flex-shrink-0"
                                            style={{ background: isMultiDay ? 'var(--theme-primary)' : 'rgba(255,255,255,0.12)' }}
                                            onClick={() => setIsMultiDay(v => !v)}
                                        >
                                            <div
                                                className="absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all duration-200"
                                                style={{ left: isMultiDay ? '22px' : '4px' }}
                                            />
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <CalendarRange className="w-4 h-4 opacity-50 text-white" />
                                            <span className="text-sm opacity-70 text-white">Multi-day event</span>
                                        </div>
                                    </label>

                                    {/* End date — only if multi-day */}
                                    {isMultiDay && (
                                        <div>
                                            <label className="block text-xs font-semibold tracking-widest uppercase mb-2" style={LABEL_STYLE}>
                                                End Date
                                            </label>
                                            <div className="relative">
                                                <CalendarDays className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-40 pointer-events-none text-white" />
                                                <input
                                                    type="date" name="end_date" required={isMultiDay}
                                                    defaultValue={dateValue}
                                                    className="w-full pl-9 pr-3 py-3 rounded-xl text-sm text-white outline-none"
                                                    style={INPUT_STYLE}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Repeats Weekly */}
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
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <RefreshCw className="w-4 h-4 opacity-50 text-white" />
                                            <span className="text-sm opacity-70 text-white">Repeats weekly</span>
                                        </div>
                                    </label>

                                    {error && (
                                        <div className="px-4 py-3 rounded-xl text-sm flex items-center gap-2"
                                            style={{ background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', color: '#fca5a5' }}>
                                            <span>⚠️</span> {error}
                                        </div>
                                    )}

                                    <button
                                        type="submit"
                                        disabled={loading || success}
                                        className="w-full py-3 rounded-xl text-sm font-bold text-white transition-all duration-200 active:scale-[0.98] disabled:opacity-60"
                                        style={{
                                            background: success
                                                ? 'rgba(34,197,94,0.6)'
                                                : 'linear-gradient(135deg, var(--theme-primary), var(--theme-accent))',
                                            boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
                                        }}
                                    >
                                        {success ? '✓ Added!' : loading ? 'Adding…' : 'Add Event'}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    )
}
