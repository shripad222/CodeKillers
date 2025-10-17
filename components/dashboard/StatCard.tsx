import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

type Props = {
  title: string
  value: string | number
  subtitle?: string
  tone?: 'primary' | 'warning' | 'success' | 'info'
}

export function StatCard({ title, value, subtitle, tone = 'info' }: Props) {
  const badgeColor = tone === 'warning' ? '#f97316' : tone === 'success' ? '#10b981' : tone === 'primary' ? '#0ea5e9' : '#64748b'
  const badgeBg = badgeColor + '22'

  return (
    <View style={styles.card}>
      <View style={[styles.badge, { backgroundColor: badgeBg }]}>
        <View style={[styles.dot, { backgroundColor: badgeColor }]} />
        <Text style={[styles.label, { color: badgeColor }]}>{title}</Text>
      </View>
      <Text style={styles.value}>{String(value)}</Text>
      {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 14, borderWidth: 1, borderColor: '#e5e7eb' },
  badge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 9999, marginBottom: 8 },
  dot: { width: 8, height: 8, borderRadius: 9999, marginRight: 6 },
  label: { fontSize: 12, fontWeight: '700' },
  value: { fontSize: 24, fontWeight: '800', color: '#0f172a' },
  subtitle: { color: '#475569', marginTop: 2 }
})
