import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

// 1. Create the Auth Context. This is the container that will store the user state.
const AuthContext = createContext();

// 2. Custom hook to make importing and consuming the Auth Context easier for components.
export function useAuth() {
  return useContext(AuthContext);
}

/**
 * AuthProvider Component
 * 
 * This component wraps our entire application. It listens for Firebase auth state changes 
 * and fetches the matching user profile (including the role: "user" or "admin") from Firestore.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);       // Holds user credentials and Firestore profile
  const [loading, setLoading] = useState(true); // Tracks if Firebase is still checking auth state

  /**
   * Register (Sign Up) Function
   * 
   * 1. Creates an account in Firebase Auth with email & password.
   * 2. Creates a matching document in the Firestore "users" collection with role "user".
   */
  const signUp = async (email, password, name) => {
    try {
      // Create user inside Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const firebaseUser = userCredential.user;

      // Prepare user document data
      const userData = {
        uid: firebaseUser.uid,
        name: name,
        email: email,
        role: 'user', // Default role for new signups
        createdAt: new Date().toISOString()
      };

      // Store user document in Firestore "users" collection, using the auth UID as the document ID
      await setDoc(doc(db, 'users', firebaseUser.uid), userData);

      // Return the completed user data
      return userData;
    } catch (error) {
      console.error("Error during signUp:", error);
      throw error;
    }
  };

  /**
   * Login Function
   * 
   * Authenticates user using Firebase Auth.
   */
  const login = async (email, password) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error("Error during login:", error);
      throw error;
    }
  };

  /**
   * Logout Function
   * 
   * Signs the user out of Firebase.
   */
  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error during logout:", error);
      throw error;
    }
  };

  // Listen to Firebase authentication state changes
  useEffect(() => {
    // onAuthStateChanged returns an unsubscribe function to clean up the listener when unmounted
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // 1. Immediately set basic user state so the UI registers the login status and loads without hanging
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          role: 'user', // Default fallback role
          name: firebaseUser.displayName || 'User'
        });
        setLoading(false); // Auth verified; unlock screen rendering!

        // 2. Fetch the Firestore profile document in the background to resolve the name and role
        try {
          const docRef = doc(db, 'users', firebaseUser.uid);
          const docSnap = await getDoc(docRef);

          if (docSnap.exists()) {
            // Merge the Firestore profile fields (like role and name) into the user state
            setUser((currentUser) => {
              if (!currentUser) return null;
              return {
                ...currentUser,
                ...docSnap.data()
              };
            });
          }
        } catch (error) {
          console.error("Error fetching user document in background:", error);
          // If Firestore is offline, keep the basic profile states
        }
      } else {
        // If no user is logged in, clear state and stop loading
        setUser(null);
        setLoading(false);
      }
    });

    return unsubscribe; // Clean up listener on component unmount
  }, []);

  // Values exposed to any components using useAuth()
  const value = {
    user,
    signUp,
    login,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
