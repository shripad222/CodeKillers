import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

export function InventorySnapshot({ items }: { items: Array<{ blood_type: string; quantity: number; expiry_date?: string }> }) {
  return (
    <View style={styles.card}>
      <Text style={styles.title}>Blood Inventory Snapshot</Text>
      {items.length === 0 && <Text style={styles.empty}>No inventory data</Text>}
      {items.slice(0, 8).map((x) => (
        <View key={x.blood_type} style={styles.row}>
          <View style={styles.pill}><Text style={styles.pillText}>{x.blood_type}</Text></View>
          <Text style={styles.qty}>{x.quantity} units</Text>
          {!!x.expiry_date && <Text style={styles.exp}>Soonest: {new Date(x.expiry_date).toLocaleDateString()}</Text>}
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#e5e7eb' },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 8, color: '#0f172a' },
  empty: { color: '#6b7280' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 6 },
  pill: { backgroundColor: '#eef2ff', borderRadius: 9999, paddingHorizontal: 12, paddingVertical: 4 },
  pillText: { color: '#4f46e5', fontWeight: '700' },
  qty: { color: '#0f172a', fontWeight: '600' },
  exp: { marginLeft: 'auto', color: '#475569' }
})
