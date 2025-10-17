import React, { useEffect, useState } from 'react'
import { View, Text, StyleSheet, FlatList, Image } from 'react-native'
import { apiFetch } from '../../lib/api'
import { PrimaryButton } from '../../components/ui/Form'
import { useAuth } from '../../context/AuthContext'

type Camp = {
  id: string
  name: string
  description?: string
  address: string
  start_date: string
  end_date: string
  banner_url?: string
  contact_phone?: string
  contact_email?: string
  capacity_target?: number
  registered_count?: number
  status: string
  latitude?: number
  longitude?: number
}

export default function CampsScreen() {
  const { user } = useAuth()
  const [camps, setCamps] = useState<Camp[]>([])
  const [loading, setLoading] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await apiFetch('/api/camps')
      setCamps(res?.camps || [])
    } catch (e: any) {
      console.warn(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function register(campId: string) {
    try {
      await apiFetch(`/api/camps/${campId}/register`, { method: 'POST' })
      alert('Registered for camp')
    } catch (e: any) {
      alert(e.message)
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Blood Camps</Text>
      <FlatList
        data={camps}
        refreshing={loading}
        onRefresh={load}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.card}>
            {!!item.banner_url && <Image source={{ uri: item.banner_url }} style={styles.banner} />}
            <Text style={styles.name}>{item.name}</Text>
            <Text style={styles.meta}>{new Date(item.start_date).toLocaleString()} → {new Date(item.end_date).toLocaleString()}</Text>
            <Text style={styles.addr}>{item.address}</Text>
            <View style={{ height: 8 }} />
            {user?.role === 'donor' && (
              <PrimaryButton title="Register" onPress={() => register(item.id)} />
            )}
          </View>
        )}
        ListEmptyComponent={<Text style={{ color: '#6b7280' }}>No upcoming camps</Text>}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  banner: { width: '100%', height: 120, borderRadius: 8, marginBottom: 8 },
  name: { fontSize: 16, fontWeight: '700', color: '#111827' },
  meta: { color: '#374151', marginTop: 4 },
  addr: { color: '#4b5563', marginTop: 4 }
})
