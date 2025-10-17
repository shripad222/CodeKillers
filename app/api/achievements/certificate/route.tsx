import { ImageResponse } from 'next/og'
import { supabaseAdmin } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

export const runtime = 'edge'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const donorId = searchParams.get('donorId')
    if (!donorId) return NextResponse.json({ error: 'donorId required' }, { status: 400 })

    const admin = supabaseAdmin()
    // Minimal info: name/email and donation count
    const [{ data: user }, { count }] = await Promise.all([
      admin.from('users').select('email, name').eq('id', donorId).maybeSingle(),
      admin.from('donation_history').select('id', { count: 'exact', head: true }).eq('donor_id', donorId)
    ])

    const total = (count ?? 0) as number
    const displayName = (user as any)?.name || (user as any)?.email?.split('@')[0] || 'Donor'

    // Tier mapping per screenshot: Bronze (1), Silver (3), Gold (5), Platinum (10), Diamond (20)
    const tier = total >= 20 ? 'Diamond' : total >= 10 ? 'Platinum' : total >= 5 ? 'Gold' : total >= 3 ? 'Silver' : total >= 1 ? 'Bronze' : '—'

    const d = new Date()
    const dd = String(d.getDate()).padStart(2, '0')
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const yyyy = d.getFullYear()
    const dateStr = `${dd}/${mm}/${yyyy}`

    return new ImageResponse(
      (
        <div
          style={{
            height: '100%',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#ffffff'
          }}
        >
          {/* Outer gradient border with rounded corners */}
          <div style={{
            borderRadius: 24,
            padding: 8,
            background: 'linear-gradient(135deg, #f59e0b, #22c55e)'
          }}>
            <div style={{
              width: 1000,
              height: 520,
              borderRadius: 20,
              backgroundColor: '#ffffff',
              padding: 32,
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center'
            }}>
              {/* decorative circles */}
              <div style={{ position: 'absolute', top: -24, left: -24, width: 140, height: 140, borderRadius: 9999, opacity: 0.25, background: 'radial-gradient(circle at 30% 30%, #fde68a, #86efac)' }} />
              <div style={{ position: 'absolute', bottom: -32, right: -32, width: 160, height: 160, borderRadius: 9999, opacity: 0.25, background: 'radial-gradient(circle at 70% 70%, #fde68a, #86efac)' }} />

              <div style={{ textAlign: 'center', color: '#6b7280', fontSize: 22 }}>Certificate of Appreciation</div>
              <div style={{ marginTop: 8, textAlign: 'center', color: '#111827', fontSize: 56, fontWeight: 800 }}>{displayName}</div>
              <div style={{ marginTop: 8, textAlign: 'center', color: '#4b5563', fontSize: 22 }}>for outstanding contribution to saving lives through blood donation.</div>

              <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center' }}>
                <div style={{ backgroundColor: '#f3f4f6', color: '#374151', padding: '8px 16px', borderRadius: 9999, fontSize: 20, fontWeight: 600 }}>Tier: {tier}</div>
              </div>

              <div style={{ marginTop: 16, textAlign: 'center' }}>
                <div style={{ color: '#6b7280', fontSize: 18 }}>Total Donations</div>
                <div style={{ marginTop: 4, color: '#059669', fontSize: 40, fontWeight: 800 }}>{total}</div>
              </div>

              <div style={{ position: 'absolute', bottom: 28, left: 32, color: '#6b7280', fontSize: 18 }}>Date: {dateStr}</div>
              {/* bottom-right watermark */}
              <div style={{ position: 'absolute', bottom: 16, right: 16, width: 120, height: 120, borderRadius: 9999, opacity: 0.6, background: 'radial-gradient(circle at 70% 70%, #fde68a, #86efac)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#374151', fontWeight: 700 }}>BloodConnect</div>
            </div>
          </div>
        </div>
      ),
      { width: 1200, height: 630 }
    )
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'failed' }, { status: 500 })
  }
}
