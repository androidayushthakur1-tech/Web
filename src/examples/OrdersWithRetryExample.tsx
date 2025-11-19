/**
 * Example implementation showing how to use retry logic and offline handling
 * in a real component
 */

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase/config';
import { query, where, orderBy, limit } from 'firebase/firestore';
import {
  getDocumentsWithRetry,
  updateDocumentWithRetry,
  getCollectionRef,
  getDocRef
} from '../utils/firestoreOperations';
import { getFirebaseErrorMessage, isOfflineError } from '../utils/offlineHandler';

interface Order {
  id: string;
  userId: string;
  status: string;
  createdAt: Date;
  // ... other fields
}

export default function OrdersExample() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch orders with automatic retry
  useEffect(() => {
    if (!user) return;

    const fetchOrders = async () => {
      try {
        setLoading(true);
        setError(null);

        // Create query with retry support
        const ordersRef = getCollectionRef(db, 'orders');
        const q = query(
          ordersRef,
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc'),
          limit(10)
        );

        // Get documents with automatic retry
        const snapshot = await getDocumentsWithRetry(q);

        const ordersData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Order[];

        setOrders(ordersData);
      } catch (err) {
        // Get user-friendly error message
        const message = getFirebaseErrorMessage(err);
        setError(message);

        // Check if it's an offline error
        if (isOfflineError(err)) {
          console.log('User is offline - data may be stale');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user]);

  // Update order status with automatic retry
  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const orderRef = getDocRef(db, 'orders', orderId);
      
      // Update with automatic retry
      await updateDocumentWithRetry(orderRef, {
        status: newStatus,
        updatedAt: new Date()
      });

      // Update local state
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );

      alert('Order updated successfully!');
    } catch (err) {
      const message = getFirebaseErrorMessage(err);
      alert(`Failed to update order: ${message}`);
    }
  };

  if (loading) {
    return <div>Loading orders...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-600 font-medium">Error loading orders</p>
        <p className="text-red-500 text-sm mt-1">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-3 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Your Orders</h2>
      
      {orders.length === 0 ? (
        <p className="text-gray-600">No orders found</p>
      ) : (
        <div className="space-y-4">
          {orders.map(order => (
            <div
              key={order.id}
              className="bg-white border rounded-lg p-4 shadow-sm"
            >
              <p className="font-medium">Order #{order.id}</p>
              <p className="text-sm text-gray-600">Status: {order.status}</p>
              
              {order.status === 'pending' && (
                <button
                  onClick={() => updateOrderStatus(order.id, 'confirmed')}
                  className="mt-2 bg-primary-600 text-white px-3 py-1 rounded text-sm hover:bg-primary-700"
                >
                  Confirm Order
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
