import React from 'react'
import { View, Text, StyleSheet, Button } from 'react-native'
import { API_BASE_URL, apiFetch } from '../lib/api'

export default function Diagnostics() {
  const [result, setResult] = React.useState('')
  async function test() {
    setResult('Testing...')
    try {
      const res = await fetch(API_BASE_URL + '/api/ping', { method: 'GET' })
      const json = await res.json()
      setResult(`Reachable: ${res.status} - ${JSON.stringify(json)}`)
    } catch (e: any) {
      setResult('Failed: ' + (e?.message || 'error'))
    }
  }
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Diagnostics</Text>
      <Text>API_BASE_URL: {API_BASE_URL}</Text>
      <Button title="Test connectivity" onPress={test} />
      <Text style={{ marginTop: 12 }}>{result}</Text>
    </View>
  )
}

const styles = StyleSheet.create({ container: { flex: 1, padding: 16, gap: 12, justifyContent: 'center' }, title: { fontSize: 22, fontWeight: '700' } })
