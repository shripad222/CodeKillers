import React from 'react'
import { View, StyleSheet } from 'react-native'
import { WebView } from 'react-native-webview'
import * as Location from 'expo-location'
import { API_BASE_URL, apiFetch } from '../../lib/api'

const leafletHTML = (lat?: number, lng?: number) => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
  <style>
    html, body, #map { height: 100%; margin: 0; padding: 0; }
    .leaflet-container { background: #fff; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <script>
    const center = [${lat ?? 20}, ${lng ?? 77}];
    const map = L.map('map').setView(center, 12);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    // Current location marker if provided
    if (${lat ? 'true' : 'false'}) {
      L.marker(center).addTo(map).bindPopup('You are here');
    }

    // React Native will call this to add markers dynamically
    window.addMarkers = function(items) {
      if (!Array.isArray(items)) return;
      items.forEach(m => {
        if (typeof m.lat === 'number' && typeof m.lng === 'number') {
          L.marker([m.lat, m.lng]).addTo(map).bindPopup(m.title || '');
        }
      })
    }
  </script>
</body>
</html>`

export default function MapScreen() {
  const [coords, setCoords] = React.useState<{lat: number, lng: number} | null>(null)
  const [markers, setMarkers] = React.useState<Array<{lat: number, lng: number, title?: string}>>([])
  const webRef = React.useRef<WebView>(null)
  React.useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({})
        setCoords({ lat: loc.coords.latitude, lng: loc.coords.longitude })
      }
    })()
  }, [])

  React.useEffect(() => {
    (async () => {
      try {
        // Attempt to load camps; adjust if your API returns a different shape
        const data = await apiFetch('/api/camps')
        const items = Array.isArray(data?.camps) ? data.camps : (Array.isArray(data) ? data : [])
        const mapped = items.map((c: any) => ({
          lat: c?.coordinates?.[0] ?? c?.latitude ?? 0,
          lng: c?.coordinates?.[1] ?? c?.longitude ?? 0,
          title: c?.name || 'Camp'
        })).filter((m: any) => typeof m.lat === 'number' && typeof m.lng === 'number')
        setMarkers(mapped)
      } catch {
        // ignore fetch errors for now
      }
    })()
  }, [])

  const onWebLoad = React.useCallback(() => {
    if (!webRef.current) return
    if (!markers?.length) return
    const js = `window.addMarkers(${JSON.stringify(markers)}); true;`
    webRef.current.injectJavaScript(js)
  }, [markers])

  return (
    <View style={styles.container}>
      <WebView
        ref={webRef}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled
        style={{ flex: 1 }}
        source={{ html: leafletHTML(coords?.lat, coords?.lng) }}
        onLoadEnd={onWebLoad}
      />
    </View>
  )
}

const styles = StyleSheet.create({ container: { flex: 1 } })
