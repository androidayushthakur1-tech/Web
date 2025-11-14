import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

export default function AdminDebugInfo() {
  const { user } = useAuth();
  const [adminDoc, setAdminDoc] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkAdmin = async () => {
      if (!user) return;
      
      setLoading(true);
      try {
        const adminDocRef = doc(db, 'adminUsers', user.uid);
        const docSnap = await getDoc(adminDocRef);
        
        if (docSnap.exists()) {
          setAdminDoc(docSnap.data());
        } else {
          setError('No admin document found');
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    checkAdmin();
  }, [user]);

  if (!user) {
    return (
      <div className="fixed bottom-4 left-4 bg-red-100 border border-red-400 p-4 rounded-lg shadow-lg max-w-md">
        <h3 className="font-bold text-red-800 mb-2">❌ Not Logged In</h3>
        <p className="text-sm">Please log in to check admin status</p>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 left-4 bg-white border-2 border-blue-500 p-4 rounded-lg shadow-lg max-w-md z-50">
      <h3 className="font-bold text-blue-800 mb-2">🔍 Admin Debug Info</h3>
      
      <div className="text-xs space-y-2">
        <div>
          <strong>Current User:</strong>
          <div className="bg-gray-100 p-2 rounded mt-1">
            <div>UID: <code className="text-xs">{user.uid}</code></div>
            <div>Email: {user.email}</div>
            <div>Verified: {user.emailVerified ? '✅' : '❌'}</div>
          </div>
        </div>

        <div>
          <strong>Expected Admin UID:</strong>
          <div className="bg-gray-100 p-2 rounded mt-1">
            <code className="text-xs">JWgzUAOnndRXJaHunE6DcGi7Yxt2</code>
          </div>
        </div>

        <div>
          <strong>UID Match:</strong>
          <div className={`p-2 rounded mt-1 ${
            user.uid === 'JWgzUAOnndRXJaHunE6DcGi7Yxt2' 
              ? 'bg-green-100 text-green-800' 
              : 'bg-red-100 text-red-800'
          }`}>
            {user.uid === 'JWgzUAOnndRXJaHunE6DcGi7Yxt2' ? '✅ Match' : '❌ No Match'}
          </div>
        </div>

        {loading && <div>Loading admin doc...</div>}
        
        {error && (
          <div>
            <strong>Error:</strong>
            <div className="bg-red-100 text-red-800 p-2 rounded mt-1">
              {error}
            </div>
          </div>
        )}

        {adminDoc && (
          <div>
            <strong>Admin Document:</strong>
            <div className="bg-green-100 p-2 rounded mt-1">
              <div>✅ Found</div>
              <div>Role: {adminDoc.role}</div>
              <div>Active: {adminDoc.isActive ? '✅' : '❌'}</div>
            </div>
          </div>
        )}

        {!loading && !adminDoc && !error && user && (
          <div className="bg-yellow-100 text-yellow-800 p-2 rounded">
            ⚠️ No admin document found for this user
          </div>
        )}
      </div>

      <div className="mt-3 pt-3 border-t text-xs text-gray-500">
        Open browser console (F12) for detailed logs
      </div>
    </div>
  );
}
