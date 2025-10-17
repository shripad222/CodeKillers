import * as Device from 'expo-device'
import * as Notifications from 'expo-notifications'
import Constants from 'expo-constants'
import { Platform } from 'react-native'
import { apiFetch } from './api'

export function initializeNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
      // Newer fields for iOS notification presentation
      shouldShowBanner: true,
      shouldShowList: true,
    }) as any,
  })
}

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  if (!Device.isDevice) return null
  const settings = await Notifications.getPermissionsAsync()
  let status = settings.status
  if (status !== 'granted') {
    const req = await Notifications.requestPermissionsAsync()
    status = req.status
  }
  if (status !== 'granted') return null

  // For Android: ensure channel exists
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
    })
  }

  // SDK 53+ often requires the EAS projectId to be provided for reliable token generation in dev/build
  const projectId = (Constants?.expoConfig?.extra as any)?.eas?.projectId || (Constants as any)?.easConfig?.projectId
  try {
    const tokenResp = projectId
      ? await Notifications.getExpoPushTokenAsync({ projectId })
      : await Notifications.getExpoPushTokenAsync()
    const token = tokenResp.data
    try {
      await apiFetch('/api/auth/me', { method: 'POST', body: JSON.stringify({ expo_push_token: token }) })
    } catch {}
    return token
  } catch (e: any) {
    const msg = String(e?.message || e)
    // Friendly error when Firebase/FCM is not configured in Android dev/standalone builds
    if (msg.includes('FirebaseApp is not initialized') || msg.includes('FirebaseApp') || msg.includes('Make sure to complete the guide')) {
      throw new Error('Android push requires Firebase (FCM). Add google-services.json to mobapp/, set android.googleServicesFile in app.json, upload your FCM service account to Expo project settings, then rebuild the dev client.')
    }
    throw e
  }
}
