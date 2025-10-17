import React, { useState } from 'react'
import { View, Text, StyleSheet } from 'react-native'
import { useRouter } from 'expo-router'
import { useAuth } from '../../context/AuthContext'
import { Input, PrimaryButton } from '../../components/ui/Form'
import Colors from '@/constants/Colors'
import { Picker } from '@react-native-picker/picker'
import type { Role } from '../../lib/types'
import type { BloodType } from '../../lib/types'
// Removed location capture during signup per feedback

export default function SignupScreen() {
  const { sendOtp } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('donor')
  const [bloodType, setBloodType] = useState<BloodType | ''>('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  // No location at signup; we will collect when needed (e.g., during request creation)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()

  async function onSubmit() {
    setError(null)
    try {
      if (!email || !password || !name) {
        setError('Please fill name, email and password')
        return
      }
      const payload: any = { name, email: email.trim(), password, role }
      if (bloodType) payload.blood_type = bloodType
      if (phone) payload.phone = phone
      if (address) payload.address = address
      // Do not send latitude/longitude at signup
      // Trigger OTP send
      await sendOtp(payload.email)
      // Navigate to OTP verify with pending payload
  const qs = encodeURIComponent(JSON.stringify(payload))
  // @ts-ignore typedRoutes may not include newly added route during typegen
  router.push(`/(auth)/verify-otp?pending=${qs}`)
    } catch (e: any) {
      setError(e.message || 'Failed to send OTP')
    }
  }

  // Location is captured later in context-specific flows (e.g., creating a hospital request)

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Create account</Text>
      {!!error && <Text style={styles.error}>{error}</Text>}
  <Input placeholder="Name" value={name} onChangeText={setName} />
  <Input placeholder="Email" autoCapitalize='none' keyboardType='email-address' value={email} onChangeText={setEmail} />
      <Input placeholder="Password" secureTextEntry value={password} onChangeText={setPassword} />
      <View style={styles.pickerWrapper}>
        <Text style={styles.label}>Role</Text>
        <Picker selectedValue={role} onValueChange={(v) => setRole(v as Role)}>
          <Picker.Item label="Donor" value="donor" />
          <Picker.Item label="Hospital" value="hospital" />
          <Picker.Item label="Blood Bank" value="blood-bank" />
          <Picker.Item label="NGO" value="ngo" />
        </Picker>
      </View>
      <View style={styles.pickerWrapper}>
        <Text style={styles.label}>Blood Type (optional)</Text>
        <Picker selectedValue={bloodType} onValueChange={(v) => setBloodType((v as any) || '')}>
          <Picker.Item label="Select blood type" value="" />
          <Picker.Item label="A+" value="A+" />
          <Picker.Item label="A-" value="A-" />
          <Picker.Item label="B+" value="B+" />
          <Picker.Item label="B-" value="B-" />
          <Picker.Item label="AB+" value="AB+" />
          <Picker.Item label="AB-" value="AB-" />
          <Picker.Item label="O+" value="O+" />
          <Picker.Item label="O-" value="O-" />
        </Picker>
      </View>
      <Input placeholder="Phone (optional)" keyboardType='phone-pad' value={phone} onChangeText={setPhone} />
  <Input placeholder="Address (optional)" multiline value={address} onChangeText={setAddress} />
  <PrimaryButton title={'Continue'} onPress={onSubmit} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 16, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', marginBottom: 12, textAlign: 'center', color: Colors.light.text },
  error: { color: 'red' },
  pickerWrapper: { backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: '#e5e7eb' },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#374151', paddingHorizontal: 4, paddingTop: 6 }
})
