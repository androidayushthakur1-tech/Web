/*
Script to set Firestore order counter to the maximum existing RAPS-xxxxx order number.
Run with a Firebase service account JSON file set in GOOGLE_APPLICATION_CREDENTIALS.

Usage:
  export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account.json"
  node scripts/setOrderCounterToMax.js --project <your-project-id>

This will scan `orders` collection, find highest numeric suffix from document IDs like RAPS-00012 or RAPS-176838...,
and set document `counters/orderCounter` to that numeric value.
If no RAPS-xxxxx IDs are found, it sets the counter to 0.
*/

const admin = require('firebase-admin');
const argv = require('minimist')(process.argv.slice(2));

const projectId = argv.project || process.env.FIREBASE_PROJECT || process.env.GCLOUD_PROJECT;
if (!projectId) {
  console.error('Project ID required. Provide with --project or set FIREBASE_PROJECT env var.');
  process.exit(1);
}

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  console.error('Set GOOGLE_APPLICATION_CREDENTIALS to your service account JSON path.');
  process.exit(1);
}

admin.initializeApp({
  credential: admin.credential.applicationDefault(),
  projectId
});

const db = admin.firestore();

async function setCounterToMax() {
  console.log('Scanning orders collection for RAPS- prefixed IDs...');
  const ordersRef = db.collection('orders');
  const batchSize = 500;
  let lastDoc = null;
  let maxNum = 0;
  let scanned = 0;

  while (true) {
    let q = ordersRef.orderBy('__name__').limit(batchSize);
    if (lastDoc) q = q.startAfter(lastDoc);
    const snap = await q.get();
    if (snap.empty) break;

    snap.docs.forEach(doc => {
      scanned++;
      const id = doc.id;
      if (id && id.startsWith('RAPS-')) {
        // extract digits
        const digits = id.replace(/^RAPS-/, '').replace(/[^0-9]/g, '');
        const num = parseInt(digits, 10);
        if (!isNaN(num) && num > maxNum) maxNum = num;
      }
    });

    lastDoc = snap.docs[snap.docs.length - 1];
    if (snap.size < batchSize) break;
  }

  console.log(`Scanned ${scanned} documents. Max RAPS number found: ${maxNum}`);

  try {
    const ref = db.collection('counters').doc('orderCounter');
    await ref.set({ count: maxNum, lastUpdated: admin.firestore.FieldValue.serverTimestamp() });
    console.log('✅ counters/orderCounter updated to', maxNum);
  } catch (err) {
    console.error('❌ Failed to update counter:', err);
    process.exit(2);
  }

  process.exit(0);
}

setCounterToMax().catch(err => {
  console.error('Unexpected error:', err);
  process.exit(3);
});
