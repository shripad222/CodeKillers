import React, { useEffect, useMemo, useState } from 'react'
import { View, Text, StyleSheet, Dimensions, Pressable, FlatList } from 'react-native'
import { PrimaryButton } from '../../components/ui/Form'
import { apiFetch } from '../../lib/api'
import * as Location from 'expo-location'
import { WebView } from 'react-native-webview'
import { useAuth } from '../../context/AuthContext'

export default function RequestsScreen() {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null)
  const [addr, setAddr] = useState<string | undefined>()
  const [showPicker, setShowPicker] = useState(false)
  const [items, setItems] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const { user } = useAuth()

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
      <div class="hint">Tap to place marker. Tap "Pick" to confirm.</div>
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

  async function captureLocation() {
    const { status } = await Location.requestForegroundPermissionsAsync()
    if (status !== 'granted') {
      alert('Location permission is required to tag the request location')
      return
    }
    const loc = await Location.getCurrentPositionAsync({})
    setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude })
  }

  async function createSample() {
    try {
      const body: any = { blood_type: 'O+', units_needed: 2, urgency: 'urgent' }
      if (coords) {
        body.latitude = coords.lat
        body.longitude = coords.lng
      }
      const res = await apiFetch('/api/requests', {
        method: 'POST',
        body: JSON.stringify(body)
      })
      alert('Created request id: ' + res.id)
    } catch (e: any) {
      alert(e.message)
    }
  }
  async function loadRequests() {
    setLoading(true)
    try {
      const data = await apiFetch('/api/requests')
      setItems(data?.items || [])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadRequests() }, [user?.role])

  async function approve(id: string) {
    await apiFetch(`/api/requests/${id}/approve`, { method: 'POST' })
    alert('Approved')
  }
  async function acknowledge(id: string) {
    await apiFetch(`/api/requests/${id}/acknowledge`, { method: 'POST' })
    alert('Acknowledged')
  }
  async function respond(id: string, units?: number) {
    await apiFetch(`/api/requests/${id}/respond`, { method: 'POST', body: JSON.stringify({ units }) })
    alert('Responded')
  }
  const role = user?.role
  const isHospital = role === 'hospital'
  const isBank = role === 'blood-bank'
  const isDonor = role === 'donor'

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Requests</Text>

      {isHospital && (
        <>
          <Text style={{ color:'#475569' }}>Create a new emergency request. Your hospital’s permanent location from Profile will be used.</Text>
          <PrimaryButton title="Create sample request" onPress={createSample} />
          <Text style={{ fontWeight:'700', marginTop: 12 }}>Your recent requests</Text>
        </>
      )}

      {isBank && (
        <Text style={{ color:'#475569' }}>Incoming pending requests for your region. Your facility location is set in Profile.</Text>
      )}

      {isDonor && (
        <Text style={{ color:'#475569' }}>Nearby urgent requests from hospitals. You can respond by contacting the hospital or visiting the nearest blood bank.</Text>
      )}

      <FlatList
        data={items}
        refreshing={loading}
        onRefresh={loadRequests}
        keyExtractor={(i) => i.id}
        ListEmptyComponent={<Text style={{ color: '#6b7280' }}>No requests to show</Text>}
        renderItem={({ item }) => (
          <View style={{ backgroundColor:'#fff', borderWidth:1, borderColor:'#e5e7eb', borderRadius:12, padding:12, marginBottom:12 }}>
            <Text style={{ fontWeight:'700' }}>{item.blood_type} • {item.units_needed} units • {item.urgency}</Text>
            <View style={{ height:8 }} />
            <View style={{ flexDirection:'row', gap:8 }}>
              {isBank && (
                <PrimaryButton title="Approve" onPress={() => approve(item.id)} />
              )}
              {isHospital && (
                <PrimaryButton title="Acknowledge" onPress={() => acknowledge(item.id)} />
              )}
              {isBank && (
                <PrimaryButton title="Respond" onPress={() => respond(item.id)} />
              )}
              {isDonor && (
                <Text style={{ color:'#2563eb', fontWeight:'600' }}>Contact hospital/bank to donate</Text>
              )}
            </View>
          </View>
        )}
      />

  {showPicker && (
        <View style={styles.overlay}>
          <WebView originWhitelist={["*"]} source={{ html: pickerHtml, baseUrl: 'https://localhost' }} onMessage={(e) => {
            try { const data = JSON.parse(e.nativeEvent.data); if (data?.lat && data?.lng) { setCoords({ lat: data.lat, lng: data.lng }); } } catch {}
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

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '600' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: '#000' },
  closeBtn: { position: 'absolute', top: 40, right: 16, backgroundColor: 'rgba(0,0,0,0.6)', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 }
})
