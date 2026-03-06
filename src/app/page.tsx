import { createClient } from '@/utils/supabase/server'
import CalendarView from '@/components/CalendarView'
import AddEventForm from '@/components/AddEventForm'
import { redirect } from 'next/navigation'

export default async function Home() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return redirect('/login')
  }

  const isRita = user.email?.toLowerCase().includes('rita')
  const userColor = isRita ? '#ec4899' : '#3b82f6'

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8">
      {/* Compact color key */}
      <div className="flex items-center gap-4 mb-4">
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
          <span className="w-3 h-3 rounded-full bg-blue-500 flex-shrink-0" />
          João
        </div>
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>
          <span className="w-3 h-3 rounded-full bg-pink-500 flex-shrink-0" />
          Rita
        </div>
      </div>

      {/* Full-width calendar */}
      <CalendarView userEmail={user.email} userId={user.id} />

      {/* Floating Add Event button + modal */}
      <AddEventForm userEmail={user.email} userId={user.id} userColor={userColor} />
    </div>
  )
}
