# 🚀 Quick Start: Firebase Retry & Offline Handling

## ✅ What's Already Done

Your app now has automatic retry logic and offline detection. No configuration needed!

## 🎯 How to Use in Your Code

### 1. Replace Basic Firestore Operations

#### ❌ Before (Without Retry):
```typescript
import { getDoc, doc } from 'firebase/firestore';
import { db } from '@/firebase/config';

const userRef = doc(db, 'users', userId);
const userDoc = await getDoc(userRef);
```

#### ✅ After (With Retry):
```typescript
import { getDocumentWithRetry, getDocRef } from '@/utils/firestoreOperations';
import { db } from '@/firebase/config';

const userRef = getDocRef(db, 'users', userId);
const userDoc = await getDocumentWithRetry(userRef);
```

### 2. Add User-Friendly Error Messages

#### ❌ Before:
```typescript
try {
  await updateDoc(docRef, data);
} catch (error) {
  console.error(error); // Shows technical error
}
```

#### ✅ After:
```typescript
import { getFirebaseErrorMessage } from '@/utils/offlineHandler';

try {
  await updateDocumentWithRetry(docRef, data);
} catch (error) {
  const message = getFirebaseErrorMessage(error);
  alert(message); // Shows: "Service temporarily unavailable. Please check your internet connection."
}
```

### 3. Check if User is Offline

```typescript
import { useFirebaseOfflineStatus } from '@/utils/offlineHandler';

function MyComponent() {
  const isOffline = useFirebaseOfflineStatus();
  
  if (isOffline) {
    return <div>You're offline. Showing cached data.</div>;
  }
}
```

## 📚 Common Operations

### Get a Document
```typescript
import { getDocumentWithRetry, getDocRef } from '@/utils/firestoreOperations';
import { db } from '@/firebase/config';

const docRef = getDocRef(db, 'orders', orderId);
const doc = await getDocumentWithRetry(docRef);
```

### Get Multiple Documents
```typescript
import { getDocumentsWithRetry, getCollectionRef } from '@/utils/firestoreOperations';
import { query, where } from 'firebase/firestore';
import { db } from '@/firebase/config';

const ordersRef = getCollectionRef(db, 'orders');
const q = query(ordersRef, where('userId', '==', userId));
const snapshot = await getDocumentsWithRetry(q);
```

### Update a Document
```typescript
import { updateDocumentWithRetry, getDocRef } from '@/utils/firestoreOperations';
import { db } from '@/firebase/config';

const docRef = getDocRef(db, 'orders', orderId);
await updateDocumentWithRetry(docRef, { status: 'completed' });
```

### Add a Document
```typescript
import { addDocumentWithRetry, getCollectionRef } from '@/utils/firestoreOperations';
import { db } from '@/firebase/config';

const ordersRef = getCollectionRef(db, 'orders');
const newDocRef = await addDocumentWithRetry(ordersRef, orderData);
console.log('New ID:', newDocRef.id);
```

## 🎨 Offline Notification

Already added to your app! Users will see:
- 🔴 Red notification when network is offline
- 🟠 Orange notification when Firebase can't connect (with retry button)
- 🟢 Green notification when back online

## 🧪 Test It

1. Open Chrome DevTools
2. Go to Network tab
3. Select "Offline"
4. Try using the app
5. See offline notification appear
6. Turn network back on
7. See "Back Online" message

## 📖 Full Documentation

See `FIREBASE_RETRY_OFFLINE_GUIDE.md` for complete documentation.

## 🆘 Need Help?

Check the console for retry logs:
```
⚠ Operation failed (attempt 1/4). Retrying in 1s...
⚠ Operation failed (attempt 2/4). Retrying in 2s...
✓ Operation succeeded on attempt 3
```

If you see this, it means retry is working!

---

**That's it!** Start replacing your Firebase operations with the retry versions. 🚀
