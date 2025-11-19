import { db } from '../firebase/config';
import { doc, onSnapshot } from 'firebase/firestore';
import { offlineManager } from './offlineHandler';

/**
 * Monitors Firestore connection status
 * Creates a listener on a dummy document to detect connection state
 */
export function monitorFirestoreConnection() {
  let isConnected = true;
  let reconnectAttempts = 0;
  const MAX_RECONNECT_ATTEMPTS = 3;

  // Create a dummy document listener to monitor connection
  const dummyRef = doc(db, '_connection_monitor_', 'status');
  
  const unsubscribe = onSnapshot(
    dummyRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      const metadata = snapshot.metadata;
      
      if (metadata.hasPendingWrites) {
        // Local writes pending - we might be offline
        if (isConnected) {
          console.log('ℹ Firestore: Pending writes detected');
        }
      }
      
      if (!metadata.fromCache) {
        // Data from server - we're online
        if (!isConnected) {
          console.log('✓ Firestore: Connection restored');
          offlineManager.setOffline(false);
          isConnected = true;
          reconnectAttempts = 0;
        }
      } else {
        // Data from cache - might be offline
        if (isConnected) {
          console.log('⚠ Firestore: Using cached data (may be offline)');
          isConnected = false;
          
          // Set offline after a delay to avoid false positives
          setTimeout(() => {
            if (!isConnected) {
              offlineManager.setOffline(true);
            }
          }, 3000);
        }
      }
    },
    (error) => {
      console.warn('⚠ Firestore connection monitor error:', error.message);
      
      // Mark as offline on connection errors
      if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        reconnectAttempts++;
        console.log(`🔄 Reconnection attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS}`);
      } else {
        offlineManager.setOffline(true);
        isConnected = false;
      }
    }
  );

  // Return cleanup function
  return unsubscribe;
}

/**
 * Initialize connection monitoring
 * Call this once when the app starts
 */
export function initializeConnectionMonitor() {
  console.log('🔌 Initializing Firestore connection monitor...');
  
  // Start monitoring after a short delay
  setTimeout(() => {
    try {
      const unsubscribe = monitorFirestoreConnection();
      
      // Clean up on window unload
      window.addEventListener('beforeunload', unsubscribe);
      
      console.log('✓ Connection monitor active');
    } catch (error) {
      console.warn('⚠ Could not start connection monitor:', error);
    }
  }, 1000);
}
