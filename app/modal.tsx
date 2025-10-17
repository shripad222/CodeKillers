import { StatusBar } from 'expo-status-bar'
import { Platform, StyleSheet, Linking, ScrollView, View, Text, Image } from 'react-native'

export default function ModalScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>About the creators</Text>
      <Text style={styles.subtitle}>This app was built by:</Text>

      <OwnerCard
        name="Shreyash Sawant"
        role="Full‑stack & Mobile"
        email="shreyash@example.com"
      />
      <OwnerCard
        name="Moses Rodrigues"
        role="Backend & Data"
        email="moses@example.com"
      />
      <OwnerCard
        name="Ved Rankale"
        role="Maps & UX"
        email="ved@example.com"
      />

      <View style={{ height: 24 }} />
      <Text style={styles.note}>Thank you for reviewing our project!</Text>

      <StatusBar style={Platform.OS === 'ios' ? 'light' : 'auto'} />
    </ScrollView>
  )
}

function OwnerCard({ name, role, email }: { name: string; role: string; email?: string }) {
  return (
    <View style={styles.card}>
      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.role}>{role}</Text>
        {!!email && (
          <Text style={styles.link} onPress={() => Linking.openURL(`mailto:${email}`)}>
            {email}
          </Text>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
    alignItems: 'stretch'
  },
  title: { fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
  subtitle: { textAlign: 'center', color: '#4b5563', marginBottom: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 12
  },
  name: { fontSize: 16, fontWeight: '700', color: '#111827' },
  role: { color: '#374151', marginTop: 2 },
  link: { color: '#2563eb', marginTop: 6 },
  note: { textAlign: 'center', color: '#374151' }
})
