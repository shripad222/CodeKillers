import React, { useEffect, useMemo, useState } from 'react'
import { View, Text, StyleSheet, Switch, Alert, Pressable, ScrollView } from 'react-native'
import { apiFetch } from '../../lib/api'
import { registerForPushNotificationsAsync } from '../../lib/notifications'
import { PrimaryButton } from '../../components/ui/Form'
import { useAuth } from '../../context/AuthContext'
import * as Location from 'expo-location'
import { WebView } from 'react-native-webview'

type Me = {
  id: string
  email: string
  role: 'donor' | 'hospital' | 'blood-bank' | 'ngo'
  name: string
  phone?: string | null
  address?: string | null
  blood_type?: string | null
  is_available?: boolean | null
  latitude?: number | null
  longitude?: number | null
  expo_push_token?: string | null
}

export default function ProfileScreen() {
  const { user, logout } = useAuth()
  const [me, setMe] = useState<Me | null>(null)
  const [loading, setLoading] = useState(false)
  const [showPicker, setShowPicker] = useState(false)

  async function load() {
    setLoading(true)
    try {
      const res = await apiFetch('/api/auth/me')
      setMe(res?.user || null)
    } catch (e: any) {
      console.warn(e.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function update(fields: any) {
    try {
      await apiFetch('/api/auth/me', { method: 'POST', body: JSON.stringify(fields) })
      await load()
    } catch (e: any) {
      Alert.alert('Update failed', e.message)
    }
  }

  async function shareLocation() {
    const { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== 'granted') {
      Alert.alert('Permission required', 'Location permission is needed to share your location.')
      return
    }
    const loc = await Location.getCurrentPositionAsync({})
    await update({ latitude: loc.coords.latitude, longitude: loc.coords.longitude })
    Alert.alert('Location updated', 'Your current location is now shared for proximity lookups.')
  }

  async function testPush() {
    try {
      // Ensure the device is registered and token saved on the server
      const token = await registerForPushNotificationsAsync()
      if (!token) {
        Alert.alert('Push not enabled', 'No push token. Open system settings and allow notifications for this app, then try again.')
        return
      }
      // Best-effort: re-save token explicitly in case previous POST failed
      try { await apiFetch('/api/auth/me', { method: 'POST', body: JSON.stringify({ expo_push_token: token }) }) } catch {}

      await apiFetch('/api/notifications/test', { method: 'POST' })
      Alert.alert('Push sent', 'Check your device notification tray.')
    } catch (e: any) {
      Alert.alert('Push failed', e.message || 'Unable to send push. Ensure you allowed notifications and have a saved token.')
    }
  }

  const pickerHtml = useMemo(() => `
    <!doctype html>
    <html>
    <head>
      <meta name="viewport" content="initial-scale=1, maximum-scale=1" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
      <style> html, body, #map { height: 100%; margin: 0 } .hint {position:absolute;top:8px;left:8px;background:#fff;padding:6px 8px;border-radius:8px;font-family:sans-serif;box-shadow:0 1px 4px rgba(0,0,0,.1);} </style>
    </head>
    <body>
      <div id="map"></div>
      <div class="hint">Tap to place marker. Tap "Pick" to save as permanent location.</div>
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <script>
        const map = L.map('map').setView([20.5937, 78.9629], 5);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
        let marker;
        function postSelection(lat, lng){
          window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify({ lat, lng }));
        }
        map.on('click', (e) => {
          const { lat, lng } = e.latlng;
          if (marker) marker.setLatLng(e.latlng); else marker = L.marker(e.latlng, {draggable:true}).addTo(map);
          marker.bindPopup('<button id="pickBtn" style="padding:6px 10px">Pick</button>').openPopup();
          setTimeout(()=>{
            const btn = document.getElementById('pickBtn'); if(btn){ btn.onclick = () => postSelection(lat, lng); }
          }, 0);
        });
      </script>
    </body>
    </html>
  `, [])

  if (!me) {
    return (
      <View style={styles.root}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.title}>Profile</Text>
          <Text style={{ color: '#6b7280' }}>{loading ? 'Loading…' : 'No data'}</Text>
        </ScrollView>
      </View>
    )
  }

  const isDonor = me.role === 'donor'
  const isHospital = me.role === 'hospital'
  const isBank = me.role === 'blood-bank'

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Profile</Text>
        <View style={styles.card}>
        <Row label="Name" value={me.name} />
        <Row label="Email" value={me.email} />
        <Row label="Role" value={me.role} />
        {!!me.phone && <Row label="Phone" value={me.phone} />}
        {!!me.address && <Row label="Address" value={me.address} />}        
        {!!me.blood_type && <Row label="Blood Type" value={me.blood_type} />}
        </View>

        {isDonor && (
          <View style={styles.card}>
          <Text style={styles.sectionTitle}>Donor visibility</Text>
          <View style={styles.rowBetween}>
            <Text style={styles.label}>Visible to nearby search</Text>
            <Switch
              value={!!me.is_available}
              onValueChange={(v) => update({ is_available: v })}
            />
          </View>
          <View style={{ height: 12 }} />
          <PrimaryButton title="Share my current location" onPress={shareLocation} />
          {me.latitude != null && me.longitude != null && (
            <Text style={{ marginTop: 8, color: '#374151' }}>Current: {me.latitude.toFixed(5)}, {me.longitude.toFixed(5)}</Text>
          )}
          </View>
        )}

        {(isHospital || isBank) && (
          <View style={styles.card}>
          <Text style={styles.sectionTitle}>Permanent Location</Text>
          <Text style={{ color:'#475569' }}>This location will be used for requests, inventory proximity, and visibility.</Text>
          <View style={{ height: 12 }} />
          <PrimaryButton title={me.latitude!=null&&me.longitude!=null ? `Set to current (${me.latitude.toFixed(3)}, ${me.longitude.toFixed(3)})` : 'Use my current GPS location'} onPress={shareLocation} />
          <View style={{ height: 8 }} />
          <PrimaryButton title="Pick location on map" onPress={() => setShowPicker(true)} />
          <Text style={{ marginTop: 8, color: '#374151' }}>Tip: For precise pin, open Map tab and verify marker for your facility.</Text>
          </View>
        )}

        <View style={styles.card}>
        <Text style={styles.sectionTitle}>Notifications</Text>
        <Text style={{ color:'#374151', marginBottom: 8 }}>Status: {me?.expo_push_token ? 'Push token saved' : 'No push token saved'}</Text>
        <PrimaryButton title="Register for push" onPress={async ()=>{ const t = await registerForPushNotificationsAsync(); if (t) { try { await apiFetch('/api/auth/me', { method:'POST', body: JSON.stringify({ expo_push_token: t }) }); } catch {} await load(); Alert.alert('Registered', 'Push token saved. You can now send a test push.'); } else { Alert.alert('Permission needed', 'Enable notifications for this app in system settings and try again.'); } }} />
        <View style={{ height: 8 }} />
        <PrimaryButton title="Send test push" onPress={testPush} />
        <Text style={{ color:'#6b7280', marginTop: 6 }}>Requires a physical device and that you granted notification permission.</Text>
        </View>

        <PrimaryButton title="Sign out" onPress={logout} />
      </ScrollView>

      {showPicker && (
        <View style={styles.overlay}>
          <WebView originWhitelist={["*"]} source={{ html: pickerHtml, baseUrl: 'https://localhost' }} onMessage={async (e) => {
            try { const data = JSON.parse(e.nativeEvent.data); if (data?.lat && data?.lng) { await update({ latitude: data.lat, longitude: data.lng }); } } catch {}
            setShowPicker(false)
          }} />
          <Pressable style={styles.closeBtn} onPress={() => setShowPicker(false)}>
            <Text style={{ color: '#fff', fontWeight: '600' }}>Close</Text>
          </Pressable>
        </View>
      )}
    </View>
  )
}

function Row({ label, value }: { label: string; value?: string | null }) {
  return (
    <View style={styles.row}> 
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.value}>{value || '-'}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  content: { padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  label: { color: '#374151', fontWeight: '600' },
  value: { color: '#111827' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 8 },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000' },
  closeBtn: { position: 'absolute', top: 40, right: 16, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 }
})
