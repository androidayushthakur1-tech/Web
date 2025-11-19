# Firebase Retry Logic and Offline Handling

This document explains the retry logic and offline handling system implemented in the RAPSAPP platform.

## Overview

The system provides:
- **Automatic retry** for failed Firebase operations with exponential backoff
- **Offline detection** and user-friendly notifications
- **Offline persistence** for Firestore data
- **Network status monitoring**
- **User-friendly error messages**

## Components

### 1. Retry Logic (`utils/firestoreRetry.ts`)

Handles automatic retries for failed Firebase operations.

#### Key Features:
- Exponential backoff with jitter
- Configurable retry attempts
- Automatic detection of retryable errors
- Max delay cap to prevent long waits

#### Usage:

```typescript
import { withRetry } from '@/utils/firestoreRetry';
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/firebase/config';

// Basic usage
const userRef = doc(db, 'users', userId);
const userDoc = await withRetry(() => getDoc(userRef));

// With custom configuration
const userDoc = await withRetry(
  () => getDoc(userRef),
  {
    maxRetries: 5,
    initialDelay: 2000,
    maxDelay: 15000,
    backoffMultiplier: 2
  }
);
```

#### Configuration Options:

| Option | Default | Description |
|--------|---------|-------------|
| `maxRetries` | 3 | Maximum number of retry attempts |
| `initialDelay` | 1000ms | Initial delay before first retry |
| `maxDelay` | 10000ms | Maximum delay between retries |
| `backoffMultiplier` | 2 | Multiplier for exponential backoff |

#### Retryable Error Codes:
- `unavailable` - Service temporarily unavailable
- `deadline-exceeded` - Request timeout
- `resource-exhausted` - Rate limit exceeded
- `internal` - Internal server error
- `unknown` - Unknown error
- `failed-precondition` - Operation precondition failed

### 2. Offline Handler (`utils/offlineHandler.ts`)

Monitors network and Firebase connection status.

#### Hooks:

##### `useNetworkStatus()`
Monitors browser online/offline status.

```typescript
import { useNetworkStatus } from '@/utils/offlineHandler';

function MyComponent() {
  const isOnline = useNetworkStatus();
  
  return (
    <div>
      {isOnline ? 'Online' : 'Offline'}
    </div>
  );
}
```

##### `useFirebaseOfflineStatus()`
Monitors Firebase connection status.

```typescript
import { useFirebaseOfflineStatus } from '@/utils/offlineHandler';

function MyComponent() {
  const isFirebaseOffline = useFirebaseOfflineStatus();
  
  if (isFirebaseOffline) {
    return <div>Cannot connect to Firebase</div>;
  }
  
  return <div>Connected</div>;
}
```

#### Helper Functions:

##### `getFirebaseErrorMessage(error)`
Converts Firebase errors to user-friendly messages.

```typescript
import { getFirebaseErrorMessage } from '@/utils/offlineHandler';

try {
  await someFirebaseOperation();
} catch (error) {
  const message = getFirebaseErrorMessage(error);
  alert(message); // User-friendly message
}
```

##### `isOfflineError(error)`
Checks if an error is caused by offline status.

```typescript
import { isOfflineError } from '@/utils/offlineHandler';

try {
  await someFirebaseOperation();
} catch (error) {
  if (isOfflineError(error)) {
    console.log('Device is offline');
  }
}
```

### 3. Firestore Operations (`utils/firestoreOperations.ts`)

Wrapper functions for common Firestore operations with built-in retry and offline detection.

#### Available Functions:

##### `getDocumentWithRetry()`
Get a document with automatic retry.

```typescript
import { getDocumentWithRetry, getDocRef } from '@/utils/firestoreOperations';
import { db } from '@/firebase/config';

const userRef = getDocRef(db, 'users', userId);
const userDoc = await getDocumentWithRetry(userRef);

if (userDoc.exists()) {
  const userData = userDoc.data();
}
```

##### `getDocumentsWithRetry()`
Get multiple documents with automatic retry.

```typescript
import { getDocumentsWithRetry, getCollectionRef } from '@/utils/firestoreOperations';
import { query, where } from 'firebase/firestore';
import { db } from '@/firebase/config';

const ordersRef = getCollectionRef(db, 'orders');
const q = query(ordersRef, where('userId', '==', userId));
const snapshot = await getDocumentsWithRetry(q);

const orders = snapshot.docs.map(doc => ({
  id: doc.id,
  ...doc.data()
}));
```

##### `setDocumentWithRetry()`
Set a document with automatic retry.

```typescript
import { setDocumentWithRetry, getDocRef } from '@/utils/firestoreOperations';
import { db } from '@/firebase/config';

const orderRef = getDocRef(db, 'orders', orderId);
await setDocumentWithRetry(orderRef, orderData);
```

##### `updateDocumentWithRetry()`
Update a document with automatic retry.

```typescript
import { updateDocumentWithRetry, getDocRef } from '@/utils/firestoreOperations';
import { db } from '@/firebase/config';

const orderRef = getDocRef(db, 'orders', orderId);
await updateDocumentWithRetry(orderRef, {
  status: 'completed',
  completedAt: new Date()
});
```

##### `deleteDocumentWithRetry()`
Delete a document with automatic retry.

```typescript
import { deleteDocumentWithRetry, getDocRef } from '@/utils/firestoreOperations';
import { db } from '@/firebase/config';

const orderRef = getDocRef(db, 'orders', orderId);
await deleteDocumentWithRetry(orderRef);
```

##### `addDocumentWithRetry()`
Add a document to a collection with automatic retry.

```typescript
import { addDocumentWithRetry, getCollectionRef } from '@/utils/firestoreOperations';
import { db } from '@/firebase/config';

const ordersRef = getCollectionRef(db, 'orders');
const newOrderRef = await addDocumentWithRetry(ordersRef, orderData);

console.log('New order ID:', newOrderRef.id);
```

### 4. Offline Notification Component (`components/OfflineNotification.tsx`)

Displays user-friendly notifications for offline/online status.

#### Features:
- **Red notification** - Network offline
- **Orange notification** - Firebase connection issue with retry button
- **Green notification** - Back online (shows briefly)
- Animated slide-in from top
- Auto-dismisses "back online" message after 3 seconds

#### Usage:

Already included in `App.tsx`. No additional setup needed.

```typescript
// In App.tsx
import OfflineNotification from './components/OfflineNotification';

function App() {
  return (
    <>
      <OfflineNotification />
      {/* Rest of your app */}
    </>
  );
}
```

### 5. Firebase Configuration (`firebase/config.ts`)

Enhanced with offline persistence.

#### Features:
- **Multi-tab persistence** - Data syncs across tabs
- **Fallback to single-tab** - If multi-tab fails
- **IndexedDB storage** - Local caching of Firestore data
- **Auto-reconnection** - Automatically reconnects when back online

## Migration Guide

### Before (Without Retry):

```typescript
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/firebase/config';

async function getUser(userId: string) {
  try {
    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);
    return userDoc.data();
  } catch (error) {
    console.error('Error getting user:', error);
    throw error;
  }
}
```

### After (With Retry):

```typescript
import { getDocumentWithRetry, getDocRef } from '@/utils/firestoreOperations';
import { getFirebaseErrorMessage } from '@/utils/offlineHandler';
import { db } from '@/firebase/config';

async function getUser(userId: string) {
  try {
    const userRef = getDocRef(db, 'users', userId);
    const userDoc = await getDocumentWithRetry(userRef);
    return userDoc.data();
  } catch (error) {
    const message = getFirebaseErrorMessage(error);
    console.error('Error getting user:', message);
    throw error;
  }
}
```

## Error Handling Best Practices

### 1. Always Use Try-Catch

```typescript
try {
  await getDocumentWithRetry(docRef);
} catch (error) {
  // Handle error
  const userMessage = getFirebaseErrorMessage(error);
  showToast(userMessage);
}
```

### 2. Show User-Friendly Messages

```typescript
import { getFirebaseErrorMessage } from '@/utils/offlineHandler';

try {
  await updateDocumentWithRetry(docRef, data);
  showToast('Updated successfully!', 'success');
} catch (error) {
  const message = getFirebaseErrorMessage(error);
  showToast(message, 'error');
}
```

### 3. Handle Offline Scenarios

```typescript
import { isOfflineError } from '@/utils/offlineHandler';

try {
  await getDocumentWithRetry(docRef);
} catch (error) {
  if (isOfflineError(error)) {
    // Show offline message
    showToast('You are offline. Changes will sync when reconnected.', 'warning');
  } else {
    // Show generic error
    showToast(getFirebaseErrorMessage(error), 'error');
  }
}
```

## Testing

### Test Offline Behavior:

1. Open Chrome DevTools
2. Go to Network tab
3. Select "Offline" from throttling dropdown
4. Observe offline notification
5. Turn network back online
6. Observe "Back Online" notification

### Test Retry Logic:

1. Use Network tab to throttle connection (Slow 3G)
2. Perform Firebase operations
3. Check console for retry attempts
4. Operations should succeed after retries

### Test Multi-Tab Persistence:

1. Open app in multiple tabs
2. Make changes in one tab
3. Changes should appear in other tabs
4. Works even offline

## Performance Considerations

### Retry Impact:
- First retry: ~1 second delay
- Second retry: ~2 seconds delay
- Third retry: ~4 seconds delay
- Total max wait: ~17 seconds for 3 retries

### Offline Persistence:
- Uses IndexedDB (no size limit issues)
- Data cached locally for offline access
- Syncs automatically when reconnected
- No performance impact on normal operations

## Troubleshooting

### Issue: "Multi-tab persistence failed"
**Solution:** This is normal if multiple tabs are open. App falls back to single-tab mode automatically.

### Issue: "Offline persistence not available in this browser"
**Solution:** Browser doesn't support IndexedDB. App still works, just without offline caching.

### Issue: Operations still failing after retries
**Solution:** Check if it's a non-retryable error (e.g., permission-denied). These don't retry automatically.

### Issue: Offline notification not showing
**Solution:** Ensure `<OfflineNotification />` is included in App.tsx.

## Console Logs Reference

### Normal Operation:
```
✓ Firebase app initialized
✓ Firebase analytics initialized
✓ Firebase auth initialized
✓ Firestore initialized
✓ Storage initialized
✓ Firestore offline persistence enabled (multi-tab)
✓ Firebase persistence set successfully
✓ Firebase initialization complete
```

### Retry Operation:
```
⚠ Operation failed (attempt 1/4). Retrying in 1s...
⚠ Operation failed (attempt 2/4). Retrying in 2s...
✓ Operation succeeded on attempt 3
```

### Offline Detection:
```
⚠ Device is offline - showing notification
✓ Back online - reconnecting to Firebase
```

## Additional Resources

- [Firebase Offline Persistence Docs](https://firebase.google.com/docs/firestore/manage-data/enable-offline)
- [Exponential Backoff](https://en.wikipedia.org/wiki/Exponential_backoff)
- [Firebase Error Codes](https://firebase.google.com/docs/reference/js/auth#autherrorcodes)
