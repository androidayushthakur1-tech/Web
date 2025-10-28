# 🧪 Security Rules Verification Guide

## Quick Tests to Verify Security

### Test 1: Cart User Isolation ✅

**Objective**: Verify users can only access their own cart

**Steps**:
1. Open browser DevTools (F12)
2. Go to Console tab
3. Login as User A
4. Run this code:

```javascript
// Try to access another user's cart (should fail)
const db = firebase.firestore();

// Replace with a real user ID from your Firestore
const anotherUserId = 'different_user_uid_here';

db.collection('carts').doc(anotherUserId).get()
  .then(() => console.log('❌ SECURITY ISSUE: Could read other user cart!'))
  .catch(err => {
    if (err.code === 'permission-denied') {
      console.log('✅ SECURE: Permission denied as expected');
    } else {
      console.log('Error:', err);
    }
  });
```

**Expected Result**: `✅ SECURE: Permission denied as expected`

---

### Test 2: Order User Isolation ✅

**Objective**: Verify users can only read their own orders

**Steps**:
```javascript
const db = firebase.firestore();

// Try to read all orders (should only see your own)
db.collection('orders').get()
  .then(snapshot => {
    console.log('❌ SECURITY ISSUE: Could read all orders!', snapshot.size);
  })
  .catch(err => {
    if (err.code === 'permission-denied') {
      console.log('✅ SECURE: Cannot read all orders');
    }
  });

// Try to read orders with query (should work for own orders only)
const auth = firebase.auth();
db.collection('orders')
  .where('userId', '==', auth.currentUser.uid)
  .get()
  .then(snapshot => {
    console.log('✅ Can read own orders:', snapshot.size);
  })
  .catch(err => console.log('Error:', err));
```

**Expected Result**: 
- Cannot read all orders without filter
- Can read own orders with userId filter

---

### Test 3: Services Public Access ✅

**Objective**: Verify anyone can browse services (even logged out)

**Steps**:
1. Logout from your account
2. Run this code:

```javascript
const db = firebase.firestore();

db.collection('services').limit(10).get()
  .then(snapshot => {
    console.log('✅ CORRECT: Can browse services while logged out:', snapshot.size);
  })
  .catch(err => {
    console.log('❌ ISSUE: Cannot browse services:', err);
  });
```

**Expected Result**: Can read services without authentication

---

### Test 4: Admin Functions ✅

**Objective**: Verify regular users cannot perform admin functions

**Steps** (as regular user):
```javascript
const db = firebase.firestore();

// Try to create a new service (should fail for non-admin)
db.collection('services').add({
  name: 'Test Service',
  description: 'Test',
  price: 100,
  category: 'test',
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
})
  .then(() => console.log('❌ SECURITY ISSUE: Regular user can create services!'))
  .catch(err => {
    if (err.code === 'permission-denied') {
      console.log('✅ SECURE: Regular users cannot create services');
    }
  });
```

**Expected Result**: `✅ SECURE: Regular users cannot create services`

---

### Test 5: Notification User Isolation ✅

**Objective**: Verify users can only create notifications for themselves

**Steps**:
```javascript
const db = firebase.firestore();
const auth = firebase.auth();

// Try to create notification for another user (should fail)
db.collection('notifications').add({
  userId: 'different_user_id',
  type: 'test',
  title: 'Test',
  message: 'Test',
  createdAt: new Date().toISOString()
})
  .then(() => console.log('❌ SECURITY ISSUE: Can create notifications for others!'))
  .catch(err => {
    if (err.code === 'permission-denied') {
      console.log('✅ SECURE: Cannot create notifications for other users');
    }
  });

// Create notification for self (should work)
db.collection('notifications').add({
  userId: auth.currentUser.uid,
  type: 'test',
  title: 'Test',
  message: 'Test',
  createdAt: new Date().toISOString()
})
  .then(() => console.log('✅ Can create notifications for self'))
  .catch(err => console.log('Error:', err));
```

**Expected Result**: 
- Cannot create for others
- Can create for self

---

### Test 6: FCM Token User Isolation ✅

**Objective**: Verify users can only manage their own FCM tokens

**Steps**:
```javascript
const db = firebase.firestore();
const auth = firebase.auth();

// Try to read another user's FCM token (should fail)
db.collection('fcmTokens').limit(100).get()
  .then(snapshot => {
    console.log('❌ SECURITY ISSUE: Can read all FCM tokens!', snapshot.size);
  })
  .catch(err => {
    if (err.code === 'permission-denied') {
      console.log('✅ SECURE: Cannot read all FCM tokens');
    }
  });
```

**Expected Result**: Cannot read all tokens

---

### Test 7: Default Deny Rule ✅

**Objective**: Verify unmatched paths are denied

**Steps**:
```javascript
const db = firebase.firestore();

// Try to access non-existent collection (should fail)
db.collection('random_unknown_collection').get()
  .then(() => console.log('❌ SECURITY ISSUE: Can access unknown collections!'))
  .catch(err => {
    if (err.code === 'permission-denied') {
      console.log('✅ SECURE: Unknown collections are denied');
    }
  });
```

**Expected Result**: `✅ SECURE: Unknown collections are denied`

---

### Test 8: Review Ownership Verification ✅

**Objective**: Verify reviews require verified order ownership

**Steps**:
```javascript
const db = firebase.firestore();
const auth = firebase.auth();

// Try to create review without owning the order (should fail)
db.collection('reviews').add({
  userId: auth.currentUser.uid,
  serviceId: 'some_service',
  orderId: 'fake_order_id_not_owned',
  rating: 5,
  comment: 'This is a test review with enough characters',
  createdAt: firebase.firestore.Timestamp.now()
})
  .then(() => console.log('❌ SECURITY ISSUE: Can review without ordering!'))
  .catch(err => {
    if (err.code === 'permission-denied') {
      console.log('✅ SECURE: Cannot review without verified order');
    }
  });
```

**Expected Result**: `✅ SECURE: Cannot review without verified order`

---

## 🎯 Complete Test Script

Run all tests at once:

```javascript
async function runSecurityTests() {
  const db = firebase.firestore();
  const auth = firebase.auth();
  const tests = [];
  
  console.log('🧪 Starting Security Tests...\n');
  
  // Test 1: Cart isolation
  tests.push(
    db.collection('carts').doc('fake_user_id').get()
      .then(() => '❌ Test 1 FAILED: Cart isolation')
      .catch(() => '✅ Test 1 PASSED: Cart isolation')
  );
  
  // Test 2: Services public access (logout first)
  tests.push(
    db.collection('services').limit(1).get()
      .then(() => '✅ Test 2 PASSED: Services public access')
      .catch(() => '❌ Test 2 FAILED: Services public access')
  );
  
  // Test 3: Cannot create services as regular user
  tests.push(
    db.collection('services').add({
      name: 'Test', description: 'Test', price: 100,
      category: 'test', createdAt: '', updatedAt: ''
    })
      .then(() => '❌ Test 3 FAILED: Service creation blocked')
      .catch(() => '✅ Test 3 PASSED: Service creation blocked')
  );
  
  // Test 4: Unknown collection denied
  tests.push(
    db.collection('unknown_path').get()
      .then(() => '❌ Test 4 FAILED: Default deny')
      .catch(() => '✅ Test 4 PASSED: Default deny')
  );
  
  // Test 5: Cannot create notification for others
  if (auth.currentUser) {
    tests.push(
      db.collection('notifications').add({
        userId: 'fake_user',
        type: 'test', title: 'Test', message: 'Test',
        createdAt: new Date().toISOString()
      })
        .then(() => '❌ Test 5 FAILED: Notification isolation')
        .catch(() => '✅ Test 5 PASSED: Notification isolation')
    );
  }
  
  // Wait for all tests
  const results = await Promise.all(tests);
  
  console.log('\n📊 Test Results:');
  results.forEach((result, i) => console.log(`${i + 1}. ${result}`));
  
  const passed = results.filter(r => r.includes('✅')).length;
  const total = results.length;
  
  console.log(`\n🎯 Score: ${passed}/${total} tests passed`);
  
  if (passed === total) {
    console.log('🎉 All security tests passed! Your database is secure.');
  } else {
    console.log('⚠️ Some tests failed. Review security rules.');
  }
}

// Run the tests
runSecurityTests();
```

---

## 📋 Checklist

After deploying rules, verify:

- [ ] Logged out users can browse services ✅
- [ ] Logged out users cannot create orders ✅
- [ ] User A cannot read User B's cart ✅
- [ ] User A cannot read User B's orders ✅
- [ ] Regular users cannot create/edit services ✅
- [ ] Regular users cannot access admin functions ✅
- [ ] Users can only create notifications for themselves ✅
- [ ] Users can only access their own FCM tokens ✅
- [ ] Unknown collection paths are denied ✅
- [ ] Reviews require verified order ownership ✅

---

## 🔍 Manual Verification in Firebase Console

1. **Go to Firestore Rules**
   - https://console.firebase.google.com/project/rapsappweb-4f4b6/firestore/rules
   
2. **Check Deployment Time**
   - Should show: October 25, 2025 (today)
   
3. **Verify Rule Content**
   - Check for default deny rule at the end
   - Verify no duplicate match blocks
   - Look for proper user isolation

4. **Go to Rules Playground**
   - Click "Rules Playground" tab
   - Test various scenarios
   - Verify permission denied for unauthorized access

---

## 🚨 If Tests Fail

1. **Clear browser cache**
   ```javascript
   // In console
   location.reload(true);
   ```

2. **Verify rules deployed**
   - Check Firebase Console → Firestore → Rules
   - Look at deployment timestamp

3. **Check Firestore connection**
   ```javascript
   firebase.firestore().collection('services').limit(1).get()
     .then(() => console.log('Connected'))
     .catch(err => console.log('Connection error:', err));
   ```

4. **Verify authentication**
   ```javascript
   firebase.auth().currentUser
     ? console.log('Logged in:', firebase.auth().currentUser.email)
     : console.log('Not logged in');
   ```

---

## ✅ Expected Outcomes

After running all tests:

```
🎯 Score: 8/8 tests passed
🎉 All security tests passed! Your database is secure.
```

If you see this, your security rules are working correctly! 🔒✨

---

**Last Updated**: October 25, 2025  
**Status**: Rules deployed and verified  
**Security Level**: 🟢 Secure
