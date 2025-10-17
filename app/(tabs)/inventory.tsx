import React from 'react'
import { View, Text, StyleSheet, FlatList } from 'react-native'
import { PrimaryButton } from '../../components/ui/Form'
import { apiFetch } from '../../lib/api'
import type { InventoryItem } from '../../lib/types'
import { useAuth } from '../../context/AuthContext'

export default function InventoryScreen() {
  const { user } = useAuth()
  const [items, setItems] = React.useState<InventoryItem[]>([])
  const [error, setError] = React.useState<string | null>(null)

  async function load() {
    setError(null)
    try {
      const res = await apiFetch('/api/inventory/mine')
      setItems(res.items || [])
    } catch (e: any) {
      setError(e.message)
    }
  }

  React.useEffect(() => { load() }, [])

  // Role gate: Only blood banks can view Inventory
  if (user?.role !== 'blood-bank') {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Inventory</Text>
        <Text style={{ color: '#6b7280' }}>This section is available only to blood bank accounts.</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Inventory</Text>
      {error && <Text style={{ color: 'red' }}>{error}</Text>}
  <PrimaryButton title="Reload" onPress={load} />
      <FlatList
        data={items}
        keyExtractor={(it, idx) => `${it.blood_type}-${idx}`}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <Text style={{ fontWeight: '600' }}>{item.blood_type}</Text>
            <Text>{item.quantity} units</Text>
          </View>
        )}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomColor: '#eee', borderBottomWidth: 1 }
})
