import React, { useEffect, useRef, useState } from 'react'
import { View, Text, StyleSheet, TouchableOpacity, Image, Animated, Easing } from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '../../context/AuthContext'
import { Input, PrimaryButton } from '../../components/ui/Form'
import Colors from '@/constants/Colors'

export default function LoginScreen() {
  const { login, loading } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function onSubmit() {
    setError(null)
    try {
  await login(email.trim(), password)
  router.replace('/(tabs)')
    } catch (e: any) {
      setError(e.message || 'Login failed')
    }
  }

  // Simple floating blood drop animation (3D-like shadow and subtle bobbing)
  const bob = useRef(new Animated.Value(0)).current
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.quad), useNativeDriver: true })
      ])
    ).start()
  }, [bob])
  const translateY = bob.interpolate({ inputRange: [0,1], outputRange: [0, -8] })
  const shadowScale = bob.interpolate({ inputRange: [0,1], outputRange: [1, 0.92] })

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <Animated.View style={[styles.dropWrap, { transform: [{ translateY }] }] }>
          {/* Using a simple vector-like drop via SVG path substitute: use an image if logo exists */}
          <View style={styles.drop} />
        </Animated.View>
        <Animated.View style={[styles.shadow, { transform: [{ scaleX: shadowScale }] }]} />
        <Text style={styles.brand}>BloodConnect</Text>
        <Text style={styles.subtitle}>Donate. Save lives. Connect communities.</Text>
      </View>
      <Text style={styles.title}>Sign in</Text>
      {!!error && <Text style={styles.error}>{error}</Text>}
      <Input placeholder="Email" autoCapitalize='none' keyboardType='email-address' value={email} onChangeText={setEmail} />
      <Input placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <PrimaryButton title={loading ? 'Signing in…' : 'Sign in'} onPress={onSubmit} loading={loading} />
      <TouchableOpacity onPress={() => router.replace('/(auth)/signup')}>
        <Text style={styles.link}>New here? Create an account</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16, justifyContent: 'center', backgroundColor: '#fafafa' },
  hero: { alignItems: 'center', marginBottom: 8 },
  brand: { fontSize: 24, fontWeight: '800', color: '#ef4444', letterSpacing: 0.5, marginTop: 8 },
  subtitle: { color: '#6b7280', marginTop: 4, marginBottom: 8, textAlign: 'center' },
  title: { fontSize: 22, fontWeight: '700', marginBottom: 4, textAlign: 'center', color: Colors.light.text },
  error: { color: 'red' }
  ,link: { textAlign: 'center', marginTop: 10, color: Colors.light.tint, fontWeight: '500' }
  ,dropWrap: { width: 80, height: 80, alignItems: 'center', justifyContent: 'center' }
  ,drop: { width: 40, height: 56, backgroundColor: '#ef4444', borderTopLeftRadius: 20, borderTopRightRadius: 20, borderBottomLeftRadius: 40, borderBottomRightRadius: 40, transform: [{ rotate: '45deg' }], shadowColor: '#ef4444', shadowOpacity: 0.4, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } }
  ,shadow: { width: 64, height: 8, backgroundColor: '#00000011', borderRadius: 9999, marginTop: -6 }
})
