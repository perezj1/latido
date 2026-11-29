import { supabase } from './supabase'
import { normalizeAdCat } from './constants'

export const PUSH_SETTINGS_KEY = 'latido_alerts'
export const PUSH_STATUS_EVENT = 'latido_push_status_changed'

let VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY
let publicKeyRequest
async function ensurePublicKey(){
  if(VAPID_PUBLIC_KEY)return
  if(!publicKeyRequest)publicKeyRequest=fetch(import.meta.env.VITE_SUPABASE_URL+'/functions/v1/suizamente-push',{signal:AbortSignal.timeout(15000)}).then(async response=>{
    if(!response.ok)throw new Error('No se pudo conectar con los avisos.')
    const data=await response.json()
    if(!data.enabled||!(/^[A-Za-z0-9_-]{80,100}$/).test(data.publicKey||''))throw new Error('Los avisos todavía no están disponibles.')
    VAPID_PUBLIC_KEY=data.publicKey
  }).catch(error=>{publicKeyRequest=null;throw error})
  await publicKeyRequest
}
const VAPID_KEY_STORAGE_KEY = 'latido_vapid_public_key'
const PUSH_MANUAL_DISABLED_KEY = 'latido_push_manual_disabled'
const PUSH_USER_STORAGE_KEY = 'latido_push_user_id'
const LOCAL_PUSH_ENABLED = import.meta.env.DEV
  && typeof window !== 'undefined'
  && window.location.hostname === 'localhost'
const SERVICE_WORKER_ENABLED = import.meta.env.PROD || LOCAL_PUSH_ENABLED

export function notifyPushStatusChanged() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(PUSH_STATUS_EVENT))
  }
}

function isManuallyDisabled() {
  return localStorage.getItem(PUSH_MANUAL_DISABLED_KEY) === '1'
}

export function normalizePushCategories(categories = []) {
  return Array.from(new Set((categories || []).map(normalizeAdCat).filter(Boolean)))
}

export function loadPushSettings() {
  try {
    const settings = JSON.parse(localStorage.getItem(PUSH_SETTINGS_KEY) || '{}')
    return {
      messagesEnabled: settings.messagesEnabled !== false,
      ...settings,
      categories: normalizePushCategories(settings.categories),
    }
  } catch {
    return { messagesEnabled: true, categories: [] }
  }
}

export function isPushSupported() {
  return Boolean(
    SERVICE_WORKER_ENABLED &&
    typeof window !== 'undefined' &&
    window.isSecureContext &&
    'serviceWorker' in navigator &&
    'PushManager' in window &&
    'Notification' in window,
  )
}

function urlBase64ToUint8Array(value) {
  const padding = '='.repeat((4 - value.length % 4) % 4)
  const base64 = (value + padding).replace(/-/g, '+').replace(/_/g, '/')
  const raw = window.atob(base64)
  return Uint8Array.from([...raw].map(char => char.charCodeAt(0)))
}

async function ensureServiceWorkerRegistration() {
  if (!isPushSupported()) throw new Error('Este navegador no soporta push web en este contexto.')

  const current = await navigator.serviceWorker.getRegistration('/')
  if (current) {
    return current.active ? current : navigator.serviceWorker.ready
  }

  await navigator.serviceWorker.register('/sw.js')
  return navigator.serviceWorker.ready
}

async function disableStoredSubscription(subscription, user) {
  if (!subscription) return

  if (user?.id) {
    await supabase
      .from('suizamente_push_subscriptions')
      .update({ enabled: false, updated_at: new Date().toISOString() })
      .eq('endpoint', subscription.endpoint)
      .eq('user_id', user.id)
  }

  await subscription.unsubscribe().catch(() => {})
}

async function getCurrentVapidSubscription(registration, user) {
  let subscription = await registration.pushManager.getSubscription()
  const storedVapidKey = localStorage.getItem(VAPID_KEY_STORAGE_KEY)
  const storedUserId = localStorage.getItem(PUSH_USER_STORAGE_KEY)

  if (subscription && storedUserId && user?.id && storedUserId !== user.id) {
    await subscription.unsubscribe().catch(() => {})
    localStorage.removeItem(VAPID_KEY_STORAGE_KEY)
    subscription = null
  }

  if (subscription && storedVapidKey !== VAPID_PUBLIC_KEY) {
    await disableStoredSubscription(subscription, user)
    subscription = null
  }

  return subscription
}

function getExpirationIso(subscription) {
  if (!subscription.expirationTime) return null
  const date = new Date(subscription.expirationTime)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function buildSubscriptionRecord(subscription, user) {
  const json = subscription.toJSON()
  const keys = json.keys || {}

  return {
    user_id: user.id,
    endpoint: json.endpoint,
    p256dh: keys.p256dh,
    auth: keys.auth,
    expiration_time: getExpirationIso(subscription),
    origin: window.location.origin,
    user_agent: navigator.userAgent,
    enabled: true,
    last_seen_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
}

function isRecoverableSubscriptionSaveError(error) {
  const detail = [
    error?.code,
    error?.message,
    error?.details,
    error?.hint,
  ].filter(Boolean).join(' ').toLowerCase()

  return (
    detail.includes('row-level security') ||
    detail.includes('duplicate key') ||
    detail.includes('suizamente_push_subscriptions_endpoint')
  )
}

async function createBrowserSubscription(registration) {
  return registration.pushManager.subscribe({
    userVisibleOnly: true,
    applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY),
  })
}

function assertCompleteSubscriptionRecord(record) {
  if (!record.endpoint || !record.p256dh || !record.auth) {
    throw new Error('El navegador no entrego una suscripcion push completa.')
  }
}

async function savePushSubscription({ registration, subscription, user, allowRenew = true }) {
  const record = buildSubscriptionRecord(subscription, user)
  assertCompleteSubscriptionRecord(record)

  const { error } = await supabase
    .from('suizamente_push_subscriptions')
    .upsert(record, { onConflict: 'endpoint' })

  if (!error) {
    localStorage.setItem(PUSH_USER_STORAGE_KEY, user.id)
    return subscription
  }

  if (!allowRenew || !registration || !isRecoverableSubscriptionSaveError(error)) {
    throw error
  }

  await subscription.unsubscribe().catch(() => {})
  const renewed = await createBrowserSubscription(registration)
  const renewedRecord = buildSubscriptionRecord(renewed, user)
  assertCompleteSubscriptionRecord(renewedRecord)

  const { error: retryError } = await supabase
    .from('suizamente_push_subscriptions')
    .upsert(renewedRecord, { onConflict: 'endpoint' })

  if (retryError) throw retryError

  localStorage.setItem(PUSH_USER_STORAGE_KEY, user.id)
  return renewed
}

function buildPreferenceRecord({ user, settings = {}, userCanton = '', messagesEnabled = true }) {
  const canton = settings.canton || userCanton || null
  const categories = normalizePushCategories(settings.categories)

  return {
    user_id: user.id,
    messages_enabled: messagesEnabled,
    zone_enabled: Boolean(settings.enabled),
    canton,
    categories,
    updated_at: new Date().toISOString(),
  }
}

export async function syncPushPreferences({ user, settings, userCanton, messagesEnabled = true }) {
  if (!user?.id) return

  const { error } = await supabase
    .from('suizamente_push_preferences')
    .upsert(buildPreferenceRecord({ user, settings, userCanton, messagesEnabled }), { onConflict: 'user_id' })

  if (error) throw error
}

export async function getPushStatus(userId) {
  if (!isPushSupported()) {
    return { supported: false, permission: 'unsupported', subscribed: false }
  }

  const registration = await ensureServiceWorkerRegistration()
  const subscription = await registration.pushManager.getSubscription()

  return {
    supported: true,
    permission: Notification.permission,
    subscribed: Notification.permission==='granted' && Boolean(subscription) && !isManuallyDisabled() && (!userId||!localStorage.getItem(PUSH_USER_STORAGE_KEY)||localStorage.getItem(PUSH_USER_STORAGE_KEY)===userId),
  }
}

export async function subscribeToPushNotifications({ user, settings, userCanton, announce = true }) {
  if (!user?.id) throw new Error('Inicia sesión para activar las notificaciones.')
  if (!isPushSupported()) throw new Error('Este navegador no soporta push web en este contexto.')

  const consent=Notification.requestPermission()
  await ensurePublicKey()
  const permission = await consent
  if (permission !== 'granted') throw new Error('Activa las notificaciones desde los ajustes del navegador para recibir alertas.')

  const registration = await ensureServiceWorkerRegistration()
  let subscription = await getCurrentVapidSubscription(registration, user)

  if (!subscription) {
    subscription = await createBrowserSubscription(registration)
  }

  await savePushSubscription({ registration, subscription, user })

  localStorage.removeItem(PUSH_MANUAL_DISABLED_KEY)
  localStorage.setItem(VAPID_KEY_STORAGE_KEY, VAPID_PUBLIC_KEY)
  await syncPushPreferences({ user, settings, userCanton, messagesEnabled: true })
  if(announce)notifyPushStatusChanged()

  return { supported: true, permission, subscribed: true }
}

export async function syncExistingPushRegistration({ user, settings, userCanton }) {
  if (!user?.id || !isPushSupported() || Notification.permission !== 'granted') return
  await ensurePublicKey()
  if (isManuallyDisabled()) return

  const registration = await ensureServiceWorkerRegistration()
  const subscription = await getCurrentVapidSubscription(registration, user)

  if (!subscription) return

  await savePushSubscription({ registration, subscription, user })

  localStorage.setItem(VAPID_KEY_STORAGE_KEY, VAPID_PUBLIC_KEY)
  await syncPushPreferences({ user, settings, userCanton, messagesEnabled: true })
  notifyPushStatusChanged()
}

export async function unsubscribeFromPushNotifications({ user }) {
  if (!isPushSupported()) return { supported: false, permission: 'unsupported', subscribed: false }

  const registration = await ensureServiceWorkerRegistration()
  const subscription = await registration.pushManager.getSubscription()

  if (subscription && user?.id) {
    await supabase
      .from('suizamente_push_subscriptions')
      .update({ enabled: false, updated_at: new Date().toISOString() })
      .eq('endpoint', subscription.endpoint)
      .eq('user_id', user.id)

    await subscription.unsubscribe().catch(() => {})
  } else if (subscription) {
    await subscription.unsubscribe().catch(() => {})
  }

  localStorage.removeItem(VAPID_KEY_STORAGE_KEY)
  localStorage.removeItem(PUSH_USER_STORAGE_KEY)
  localStorage.setItem(PUSH_MANUAL_DISABLED_KEY, '1')

  if (user?.id) {
    await supabase
      .from('suizamente_push_preferences')
      .upsert({
        user_id: user.id,
        messages_enabled: false,
        updated_at: new Date().toISOString(),
      }, { onConflict: 'user_id' })
  }

  notifyPushStatusChanged()
  return { supported: true, permission: Notification.permission, subscribed: false }
}
