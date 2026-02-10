/*
Script to reset Firestore order counter to 0.
Run with a Firebase service account JSON file set in GOOGLE_APPLICATION_CREDENTIALS.

Usage:
  export GOOGLE_APPLICATION_CREDENTIALS="/path/to/service-account.json"
  node scripts/resetOrderCounter.js --project <your-project-id>

This will set document `counters/orderCounter` to { count: 0, lastUpdated: <now> }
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

async function resetCounter() {
  const ref = db.collection('counters').doc('orderCounter');
  try {
    await ref.set({ count: 0, lastUpdated: admin.firestore.FieldValue.serverTimestamp() });
    console.log('✅ counters/orderCounter set to 0');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to reset counter:', err);
    process.exit(2);
  }
}

resetCounter();
