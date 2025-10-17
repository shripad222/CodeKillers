import { StyleSheet, View, TouchableOpacity, ScrollView } from 'react-native';
import { Text } from '@/components/Themed';
import { useRouter } from 'expo-router';
import { useAuth } from '../../context/AuthContext'
import Colors from '@/constants/Colors'
import { StatCard } from '../../components/dashboard/StatCard'
import { InventorySnapshot } from '../../components/dashboard/InventorySnapshot'
import { RequestsCompact } from '../../components/dashboard/RequestsCompact'
import React from 'react'
import { apiFetch } from '../../lib/api'

export default function TabOneScreen() {
  const router = useRouter()
  const { user } = useAuth()
  const [inv, setInv] = React.useState<any[]>([])
  const [reqs, setReqs] = React.useState<any[]>([])

  React.useEffect(() => {
    if (user?.role === 'blood-bank') {
      apiFetch('/api/inventory/mine').then((r) => setInv(r?.items || [])).catch(()=>{})
    }
    // Requests feed placeholder (backend has no GET /api/requests)
  }, [user?.role])
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Command Center Overview</Text>
      <View style={styles.row}>
        <StatCard title="Critical Inventory Alerts" value={3} subtitle="3 facilities" tone="warning" />
        <StatCard title="Ready Donors" value={186} subtitle="nearby" tone="success" />
      </View>
      <View style={styles.row}>
        <StatCard title="Active Emergencies" value={4} subtitle="cases" tone="primary" />
        <StatCard title="Fulfillment Rate" value={'92%'} subtitle="Past 30 days" />
      </View>

      {user?.role === 'blood-bank' && (
        <View style={styles.block}>
          <InventorySnapshot items={inv} />
        </View>
      )}

      <View style={styles.block}>
        <RequestsCompact requests={reqs} onRespond={(id) => router.push('/(tabs)/requests')} />
      </View>

      <View style={styles.grid}>
        <TouchableOpacity style={styles.card} onPress={() => router.push('/(tabs)/requests')}>
          <Text style={styles.cardTitle}>Requests</Text>
          <Text style={styles.cardDesc}>Create and view emergency requests</Text>
        </TouchableOpacity>
        {user?.role === 'blood-bank' && (
          <TouchableOpacity style={styles.card} onPress={() => router.push('/(tabs)/inventory')}>
            <Text style={styles.cardTitle}>Inventory</Text>
            <Text style={styles.cardDesc}>Check your blood stock levels</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.card} onPress={() => router.push('/(tabs)/map')}>
          <Text style={styles.cardTitle}>Map</Text>
          <Text style={styles.cardDesc}>Nearby donors and camps</Text>
        </TouchableOpacity>
  <TouchableOpacity style={styles.card} onPress={() => router.push({ pathname: '/diagnostics' })}>
          <Text style={styles.cardTitle}>Diagnostics</Text>
          <Text style={styles.cardDesc}>Check API connectivity</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingVertical: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '700', marginBottom: 4, paddingHorizontal: 16 },
  separator: { marginVertical: 30, height: 1, width: '80%' },
  grid: { width: '100%', gap: 12, paddingHorizontal: 16 },
  row: { flexDirection: 'row', gap: 12, paddingHorizontal: 16 },
  block: { paddingHorizontal: 16 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, borderWidth: 1, borderColor: '#eee' },
  cardTitle: { fontSize: 18, fontWeight: '600', color: Colors.light.text },
  cardDesc: { color: '#6b7280', marginTop: 4 }
});
