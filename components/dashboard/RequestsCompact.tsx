import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

type Item = {
  id: string
  hospitalName?: string
  blood_type: string
  units_needed: number
  urgency: 'critical' | 'urgent' | 'normal'
  distance_m?: number
}

export function RequestsCompact({ requests, onRespond }: { requests: Item[]; onRespond?: (id: string) => void }) {
  return (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Text style={styles.title}>Active Emergency Requests</Text>
        <Text style={{ color: '#2563eb', fontWeight: '600' }}>View all</Text>
      </View>
      {requests.length === 0 && <Text style={styles.empty}>No active requests</Text>}
      {requests.slice(0, 6).map((r) => (
        <View key={r.id} style={styles.row}>
          <View style={styles.pill}><Text style={styles.pillText}>{r.blood_type}</Text></View>
          <Text style={styles.meta}>{r.units_needed} units</Text>
          <UrgencyLabel u={r.urgency} />
          {!!r.distance_m && <Text style={styles.distance}>{Math.round(r.distance_m/1000)} km</Text>}
          <Text onPress={() => onRespond?.(r.id)} style={styles.link}>Respond ↗</Text>
        </View>
      ))}
    </View>
  )
}

function UrgencyLabel({ u }: { u: Item['urgency'] }) {
  const tone = u === 'critical' ? '#ef4444' : u === 'urgent' ? '#f97316' : '#64748b'
  const bg = tone + '22'
  return (
    <View style={{ backgroundColor: bg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 2 }}>
      <Text style={{ color: tone, fontWeight: '700' }}>{u[0].toUpperCase() + u.slice(1)}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#e5e7eb' },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 8, color: '#0f172a' },
  empty: { color: '#6b7280' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, borderTopWidth: 1, borderColor: '#f1f5f9' },
  pill: { backgroundColor: '#eff6ff', borderRadius: 9999, paddingHorizontal: 10, paddingVertical: 4 },
  pillText: { color: '#2563eb', fontWeight: '800' },
  meta: { color: '#0f172a', fontWeight: '600' },
  distance: { marginLeft: 'auto', color: '#475569' },
  link: { color: '#2563eb', fontWeight: '700', marginLeft: 8 }
})
