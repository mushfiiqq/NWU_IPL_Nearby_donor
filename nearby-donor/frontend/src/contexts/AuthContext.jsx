import { createContext, useContext, useState, useEffect } from 'react';
import { auth, onAuthStateChanged, doc, getDoc, db } from '../firebase';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Get user data from Firestore
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          
          if (userDoc.exists()) {
            const userData = userDoc.data();
            console.log('✅ User data loaded:', userData);
            setUser({ 
              ...firebaseUser, 
              ...userData,
              fullName: userData.fullName || firebaseUser.displayName || firebaseUser.email?.split('@')[0],
              phone: userData.phone || '',
              address: userData.address || ''
            });
          } else {
            console.log('⚠️ No user data found for:', firebaseUser.uid);
            // Set basic user info
            setUser({
              ...firebaseUser,
              fullName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'User',
              phone: '',
              address: '',
              isDonor: false
            });
          }
        } catch (error) {
          console.error('❌ Error fetching user data:', error);
          setUser(firebaseUser);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = { user, setUser, loading };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}