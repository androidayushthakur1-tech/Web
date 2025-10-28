/*
  Firestore cleanup script
  - Usage:
    GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json ts-node scripts/cleanupFirestore.ts --reset
    GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json ts-node scripts/cleanupFirestore.ts --recompute
    Options:
      --reset     : Remove `rating` and `reviewCount` fields from all `services` documents (sets them to deleted)
      --recompute : Aggregate ratings from `reviews` collection and update services with computed rating and reviewCount
      --dry-run   : Do not write changes, just print what would change

  Notes:
  - Expects a top-level `reviews` collection where each review doc has fields: serviceId (string), rating (number)
  - If your reviews are in subcollections (e.g., services/{id}/reviews) modify the script to use collectionGroup
*/

import admin from 'firebase-admin';
import { getFirestore } from 'firebase-admin/firestore';

const args = process.argv.slice(2);
const reset = args.includes('--reset');
const recompute = args.includes('--recompute');
const dryRun = args.includes('--dry-run');

if (!reset && !recompute) {
  console.error('Please provide --reset or --recompute (optionally --dry-run)');
  process.exit(1);
}

// Initialize admin SDK
try {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
  });
} catch (e) {
  console.warn('Firebase admin already initialized or failed to init:', e);
}

const db = getFirestore();

async function resetRatings() {
  console.log('Resetting rating and reviewCount fields on services...');
  const servicesSnap = await db.collection('services').get();
  console.log(`Found ${servicesSnap.size} services`);
  const batch = db.batch();
  let ops = 0;

  servicesSnap.forEach(docSnap => {
    const ref = docSnap.ref;
    if (dryRun) {
      console.log('[DRY] Would clear:', ref.path);
    } else {
      batch.update(ref, {
        rating: admin.firestore.FieldValue.delete(),
        reviewCount: admin.firestore.FieldValue.delete(),
      });
    }
    ops++;
    if (ops % 500 === 0 && !dryRun) {
      batch.commit();
    }
  });
  if (!dryRun) await batch.commit();
  console.log('Reset complete');
}

async function recomputeFromReviews() {
  console.log('Recomputing ratings from reviews collection...');

  // Assumes a top-level collection 'reviews' with fields { serviceId, rating }
  const reviewsSnap = await db.collection('reviews').get();
  console.log(`Found ${reviewsSnap.size} review docs`);

  const agg: Record<string, { sum: number; count: number }> = {};

  reviewsSnap.forEach(r => {
    const data = r.data();
    const sid = data.serviceId;
    const rating = Number(data.rating) || 0;
    if (!sid) return;
    if (!agg[sid]) agg[sid] = { sum: 0, count: 0 };
    agg[sid].sum += rating;
    agg[sid].count += 1;
  });

  const batch = db.batch();
  let ops = 0;
  for (const [serviceId, { sum, count }] of Object.entries(agg)) {
    const avg = count > 0 ? sum / count : 0;
    const ref = db.collection('services').doc(serviceId);
    if (dryRun) {
      console.log(`[DRY] Would update ${serviceId}: rating=${avg.toFixed(2)}, reviewCount=${count}`);
    } else {
      batch.update(ref, {
        rating: parseFloat(avg.toFixed(2)),
        reviewCount: count
      });
      ops++;
      if (ops % 500 === 0) await batch.commit();
    }
  }
  if (!dryRun) await batch.commit();
  console.log('Recompute complete');
}

(async function main() {
  try {
    if (reset) await resetRatings();
    if (recompute) await recomputeFromReviews();
  } catch (err) {
    console.error('Error:', err);
  } finally {
    process.exit(0);
  }
})();
