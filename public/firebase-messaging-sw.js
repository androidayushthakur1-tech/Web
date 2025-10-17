// Firebase Cloud Messaging Service Worker

importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.1/firebase-messaging-compat.js');

// Initialize Firebase in the service worker
firebase.initializeApp({
  apiKey: "AIzaSyDzh3Hw0V9y_RTm1cVLFsL8Q8TUPBGw4VI",
  authDomain: "rapsappweb-4f4b6.firebaseapp.com",
  projectId: "rapsappweb-4f4b6",
  storageBucket: "rapsappweb-4f4b6.firebasestorage.app",
  messagingSenderId: "986933971064",
  appId: "1:986933971064:web:52b25e76d88746db74458d"
});

const messaging = firebase.messaging();

// Handle background messages
messaging.onBackgroundMessage((payload) => {
  console.log('[firebase-messaging-sw.js] Received background message:', payload);
  
  const notificationTitle = payload.notification?.title || 'RAPSAPP Notification';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: payload.notification?.icon || '/logo.png',
    badge: '/logo.png',
    tag: payload.data?.orderId || 'rapsapp-notification',
    data: payload.data,
    requireInteraction: true,
    actions: [
      {
        action: 'view',
        title: 'View Order'
      },
      {
        action: 'close',
        title: 'Close'
      }
    ]
  };

  return self.registration.showNotification(notificationTitle, notificationOptions);
});

// Handle notification click
self.addEventListener('notificationclick', (event) => {
  console.log('[firebase-messaging-sw.js] Notification click received:', event);
  
  event.notification.close();
  
  if (event.action === 'view') {
    const orderId = event.notification.data?.orderId;
    const url = orderId 
      ? `https://rapsappweb-4f4b6.web.app/order-confirmation/${orderId}`
      : 'https://rapsappweb-4f4b6.web.app/account?tab=orders';
    
    event.waitUntil(
      clients.openWindow(url)
    );
  }
});
