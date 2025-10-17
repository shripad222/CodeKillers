import React, { useMemo, useState, useEffect } from 'react'
import { View, Text, StyleSheet, Alert } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { Input, PrimaryButton } from '../../components/ui/Form'
import Colors from '@/constants/Colors'
import { useAuth } from '../../context/AuthContext'

export default function VerifyOtpScreen() {
  const router = useRouter()
  const params = useLocalSearchParams()
  const { verifyOtp, signupAfterOtp, sendOtp } = useAuth()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [cooldown, setCooldown] = useState(0)

  const pending = useMemo(() => {
    try {
      if (typeof params.pending === 'string') return JSON.parse(params.pending)
    } catch {}
    return null
  }, [params])

  useEffect(() => {
    let t: any
    if (cooldown > 0) {
      t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000)
    }
    return () => t && clearTimeout(t)
  }, [cooldown])

  async function onVerify() {
    setError(null)
    if (!pending?.email) {
      setError('Missing signup context')
      return
    }
    try {
      await verifyOtp(pending.email, code.trim())
      await signupAfterOtp(pending)
      // Go to tabs root after auto-login
      router.replace('/(tabs)')
    } catch (e: any) {
      setError(e.message || 'Verification failed')
    }
  }

  async function onResend() {
    if (!pending?.email) return
    if (cooldown > 0) return
    try {
      await sendOtp(pending.email)
      setCooldown(30)
      Alert.alert('OTP sent', `A new code was sent to ${pending.email}`)
    } catch (e: any) {
      Alert.alert('Failed', e.message || 'Could not resend code')
    }
  }

  if (!pending) {
    return (
      <View style={styles.container}> 
        <Text style={styles.title}>Verification</Text>
        <Text>Missing data. Go back and try again.</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Verify your email</Text>
      <Text style={styles.subtitle}>We sent a 6-digit code to {pending.email}</Text>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Input placeholder="Enter 6-digit code" keyboardType="number-pad" value={code} onChangeText={setCode} />
      <PrimaryButton title="Verify & Create account" onPress={onVerify} />
      <PrimaryButton title={cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'} onPress={onResend} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 6, textAlign: 'center', color: Colors.light.text },
  subtitle: { textAlign: 'center', color: '#374151' },
  error: { color: 'red' }
})
