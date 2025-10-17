import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, FlatList } from 'react-native'
import { apiFetch } from '../../lib/api'

type Activity = { id: string; event_type: string; actor_name?: string; target_name?: string; blood_type?: string; units?: number; created_at: string }
type Camp = { id: string; name: string; address?: string; start_date: string; end_date: string; latitude?: number; longitude?: number }

export default function CommunityScreen() {
  const [activity, setActivity] = useState<Activity[]>([])
  const [camps, setCamps] = useState<Camp[]>([])
  const [loading, setLoading] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await apiFetch('/api/community')
      setActivity(res?.activity || [])
      setCamps(res?.camps || [])
    } catch (e: any) {
      // noop
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Community</Text>
      <Text style={styles.section}>Recent Activity</Text>
      <FlatList
        data={activity}
        refreshing={loading}
        onRefresh={load}
        keyExtractor={(i) => i.id}
        ListEmptyComponent={<Text style={styles.empty}>No recent activity</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.primary}>{prettyActivity(item)}</Text>
            <Text style={styles.meta}>{new Date(item.created_at).toLocaleString()}</Text>
          </View>
        )}
      />

      <Text style={styles.section}>Upcoming & Ongoing Camps</Text>
      <FlatList
        data={camps}
        keyExtractor={(i) => i.id}
        ListEmptyComponent={<Text style={styles.empty}>No upcoming camps</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.primary}>{item.name}</Text>
            {!!item.address && <Text style={styles.meta}>{item.address}</Text>}
            <Text style={styles.meta}>{new Date(item.start_date).toLocaleDateString()} → {new Date(item.end_date).toLocaleDateString()}</Text>
          </View>
        )}
      />
    </View>
  )
}

function prettyActivity(a: Activity) {
  if (a.event_type === 'donor_donation') {
    return `${a.actor_name || 'A donor'} donated ${a.units || ''} unit(s) of ${a.blood_type || ''}`.trim()
  }
  if (a.event_type === 'bank_fulfillment') {
    return `${a.actor_name || 'A blood bank'} fulfilled ${a.units || ''} unit(s) of ${a.blood_type || ''} for ${a.target_name || 'a hospital'}`.trim()
  }
  if (a.event_type === 'hospital_request') {
    return `${a.actor_name || 'A hospital'} created a request for ${a.units || ''} unit(s) of ${a.blood_type || ''}`.trim()
  }
  return `${a.event_type} activity`
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  section: { fontSize: 16, fontWeight: '700', marginTop: 8 },
  empty: { color: '#6b7280' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e5e7eb', marginBottom: 8 },
  primary: { fontWeight: '700', color: '#0f172a' },
  meta: { color: '#475569' }
})
