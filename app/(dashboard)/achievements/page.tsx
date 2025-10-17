import { getCurrentUserFromCookie, supabaseAdmin } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'

function formatDate(d = new Date()) {
  // dd/MM/yyyy
  const day = String(d.getDate()).padStart(2, '0')
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const year = d.getFullYear()
  return `${day}/${month}/${year}`
}

export default async function AchievementsPage() {
  const session = await getCurrentUserFromCookie()
  if (!session || session.role !== 'donor') {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-semibold mb-2">Achievements</h1>
        <p className="text-gray-500">Achievements are available for donor accounts.</p>
      </div>
    )
  }

  const admin = supabaseAdmin()
  const [{ count }, { data: user }] = await Promise.all([
    admin.from('donation_history').select('id', { count: 'exact', head: true }).eq('donor_id', session.sub),
    admin.from('users').select('name, email, blood_type').eq('id', session.sub).maybeSingle()
  ])

  const total = count ?? 0
  const displayName = (user as any)?.name || (user as any)?.email?.split('@')[0] || 'Donor'
  const bloodType = ((user as any)?.blood_type as string | undefined) || '—'

  const tiers = [
    { key: 'bronze', name: 'Bronze', threshold: 1 },
    { key: 'silver', name: 'Silver', threshold: 3 },
    { key: 'gold', name: 'Gold', threshold: 5 },
    { key: 'platinum', name: 'Platinum', threshold: 10 },
    { key: 'diamond', name: 'Diamond', threshold: 20 }
  ] as const

  const achieved = tiers.filter(t => total >= t.threshold)
  const highest = achieved.length ? achieved[achieved.length - 1] : null
  const nextTier = tiers.find(t => total < t.threshold)
  const progressNumerator = nextTier ? Math.max(0, total - (highest?.threshold ?? 0)) : (tiers[tiers.length - 1].threshold)
  const progressDenominator = nextTier ? nextTier.threshold - (highest?.threshold ?? 0) : tiers[tiers.length - 1].threshold
  const progressPct = Math.min(100, Math.round((progressNumerator / Math.max(1, progressDenominator)) * 100))

  const certificateUrl = `/api/achievements/certificate?donorId=${encodeURIComponent(session.sub)}`

  return (
    <div className="px-4 py-6 sm:p-6">
      <h1 className="text-2xl font-semibold">Achievements</h1>
      <p className="mt-1 text-gray-600">Celebrate your impact and share your certificate to inspire others.</p>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left panel */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border bg-white p-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-50 text-blue-600">🏅</span>
              <span>Your Milestones</span>
              <span className="ml-auto text-xs text-gray-500">{total} total donations</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {tiers.map(t => (
                <span
                  key={t.key}
                  className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium border ${
                    total >= t.threshold ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-500 border-gray-200'
                  }`}
                >
                  {t.name} ({t.threshold})
                </span>
              ))}
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between text-xs text-gray-600">
                <span>Progress to {nextTier ? nextTier.name : highest?.name}</span>
                <span>
                  {progressNumerator}/{progressDenominator}
                </span>
              </div>
              <div className="mt-1 h-2 rounded-full bg-gray-100">
                <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl border p-2">
                <div className="text-xs text-gray-500">Highest Tier</div>
                <div className="text-sm font-semibold">{highest ? highest.name : '—'}</div>
              </div>
              <div className="rounded-xl border p-2">
                <div className="text-xs text-gray-500">Total Donat</div>
                <div className="text-sm font-semibold">{total}</div>
              </div>
              <div className="rounded-xl border p-2">
                <div className="text-xs text-gray-500">Blood Type</div>
                <div className="text-sm font-semibold">{bloodType}</div>
              </div>
            </div>
          </div>
        </aside>

        {/* Right panel - Certificate */}
        <section className="lg:col-span-9">
          <div className="rounded-2xl border bg-white p-4">
            <h2 className="text-lg font-medium">Your Certificate</h2>
            <div className="mt-3">
              {/* Gradient border card */}
              <div className="rounded-2xl p-1" style={{ background: 'linear-gradient(135deg, #f59e0b, #22c55e)' }}>
                <div className="rounded-2xl bg-white p-6 sm:p-8">
                  <div className="relative overflow-hidden">
                    {/* decorative circles */}
                    <div className="absolute -left-6 -top-6 h-24 w-24 rounded-full opacity-30" style={{ background: 'radial-gradient(circle at 30% 30%, #fde68a, #86efac)' }} />
                    <div className="absolute -right-8 -bottom-8 h-28 w-28 rounded-full opacity-30" style={{ background: 'radial-gradient(circle at 70% 70%, #fde68a, #86efac)' }} />

                    <div className="relative">
                      <div className="text-center text-gray-500">Certificate of Appreciation</div>
                      <div className="mt-2 text-center text-3xl font-extrabold tracking-tight text-slate-800">{displayName}</div>
                      <div className="mt-2 text-center text-gray-600">for outstanding contribution to saving lives through blood donation.</div>

                      <div className="mt-4 flex w-full justify-center">
                        <span className="inline-flex items-center rounded-full bg-gray-100 px-4 py-1 text-sm font-medium text-gray-700">Tier: {highest ? highest.name : '—'}</span>
                      </div>

                      <div className="mt-4 text-center">
                        <div className="text-sm text-gray-600">Total Donations</div>
                        <div className="mt-1 text-2xl font-extrabold text-emerald-600">{total}</div>
                      </div>

                      <div className="mt-8 flex items-center justify-between text-sm text-gray-600">
                        <div>Date: {formatDate()}</div>
                        <div className="font-medium">BloodConnect</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-4 flex justify-end">
              <a href={certificateUrl} download className="inline-flex items-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800">Download as PNG</a>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
