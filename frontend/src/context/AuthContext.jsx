import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, isFirebaseConfigured } from '../services/firebase';
import {
  DEMO_BUSINESS,
  DEMO_CHECKLIST,
  DEMO_PRODUCTS,
  DEMO_SAVED_POSTS,
} from '../data/demoData';
import { deleteDataFromBackend, syncDataToBackend } from '../services/api';

const AuthContext = createContext(null);

function friendlyAuthError(err) {
  const code = err?.code || '';
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    return "That email or password didn't match. Please double-check and try again.";
  }
  if (code.includes('email-already-in-use')) {
    return 'An account with this email already exists. Try signing in instead!';
  }
  if (code.includes('weak-password')) {
    return 'Please choose a password with at least 6 characters.';
  }
  if (code.includes('invalid-email')) {
    return 'Please enter a valid email address (for example, name@shop.com).';
  }
  if (code.includes('popup-closed-by-user')) {
    return 'Google sign-in was closed before finishing. You can try again anytime.';
  }
  return err?.message || 'Could not complete sign in. Please try again.';
}

const STORAGE_KEY = 'mm_session_v1';

function buildLocalUser(email, displayName) {
  return {
    uid: `local_${email.replace(/[^a-zA-Z0-9]/g, '_').slice(0, 30)}`,
    email,
    displayName,
    isDemo: false,
  };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [business, setBusiness] = useState(DEMO_BUSINESS);
  const [products, setProducts] = useState([]);
  const [savedPosts, setSavedPosts] = useState([]);
  const [checklist, setChecklist] = useState(DEMO_CHECKLIST);

  // Hydrate local session or Firebase Auth listener
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.user) {
          setUser(parsed.user);
          setBusiness(parsed.business || DEMO_BUSINESS);
          setProducts(parsed.products || []);
          setSavedPosts(parsed.savedPosts || []);
          setChecklist(parsed.checklist || DEMO_CHECKLIST);
        }
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const u = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Business Owner',
          isDemo: false,
        };
        setUser(u);
        if (db) {
          try {
            const snap = await getDoc(doc(db, 'users', fbUser.uid));
            if (snap.exists()) {
              const d = snap.data();
              if (d.business) setBusiness(d.business);
              if (d.products) setProducts(d.products);
              if (d.savedPosts) setSavedPosts(d.savedPosts);
              if (d.checklist) setChecklist(d.checklist);
            }
          } catch {
            // Keep local state if Firestore is unreachable
          }
        }
      }
      setLoading(false);
    });

    return () => unsub();
  }, []);

  // Persist current session to localStorage
  useEffect(() => {
    if (!user) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user, business, products, savedPosts, checklist })
      );
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [user, business, products, savedPosts, checklist]);

  const persistRemote = async (patch) => {
    if (!user) return;
    if (db && !user.isDemo) {
      try {
        await setDoc(doc(db, 'users', user.uid), patch, { merge: true });
      } catch {
        // Fallback handled below
      }
    }
    if (patch.business) {
      syncDataToBackend(user.uid, 'profiles', 'main', patch.business);
    }
  };

  const loginWithDemo = () => {
    const demoUser = {
      uid: 'demo_chai_crumb',
      email: 'demo@chaicrumb.in',
      displayName: 'Aarav (Chai & Crumb Café)',
      isDemo: true,
    };
    setUser(demoUser);
    setBusiness(DEMO_BUSINESS);
    setProducts(DEMO_PRODUCTS);
    setSavedPosts(DEMO_SAVED_POSTS);
    setChecklist(DEMO_CHECKLIST);
  };

  const signInEmail = async (email, password) => {
    if (!email || !password) {
      throw new Error('Please enter both your email and password.');
    }
    if (isFirebaseConfigured && auth) {
      try {
        await signInWithEmailAndPassword(auth, email, password);
        return;
      } catch (err) {
        throw new Error(friendlyAuthError(err));
      }
    }
    // Local fallback account when Firebase keys are not configured
    const localUser = buildLocalUser(email, email.split('@')[0]);
    setUser(localUser);
    setBusiness({ ...DEMO_BUSINESS, business_name: `${localUser.displayName}'s Shop` });
    setProducts(DEMO_PRODUCTS.slice(0, 2));
    setSavedPosts([]);
    setChecklist(DEMO_CHECKLIST.map((c, idx) => ({ ...c, done: idx === 0 })));
  };

  const signUpEmail = async (name, email, password) => {
    if (!name.trim()) throw new Error('Please enter your name or business name.');
    if (!email.includes('@')) throw new Error('Please enter a valid email address.');
    if (password.length < 6) throw new Error('Password should be at least 6 characters long.');

    if (isFirebaseConfigured && auth) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name.trim() });
        const freshBusiness = { ...DEMO_BUSINESS, business_name: name.trim(), products: [] };
        setBusiness(freshBusiness);
        setProducts([]);
        setSavedPosts([]);
        setChecklist(DEMO_CHECKLIST.map((c) => ({ ...c, done: false })));
        return;
      } catch (err) {
        throw new Error(friendlyAuthError(err));
      }
    }

    const localUser = buildLocalUser(email, name.trim());
    setUser(localUser);
    setBusiness({ ...DEMO_BUSINESS, business_name: name.trim(), products: [] });
    setProducts([]);
    setSavedPosts([]);
    setChecklist(DEMO_CHECKLIST.map((c) => ({ ...c, done: false })));
  };

  const signInGoogle = async () => {
    if (isFirebaseConfigured && auth && googleProvider) {
      try {
        await signInWithPopup(auth, googleProvider);
        return;
      } catch (err) {
        throw new Error(friendlyAuthError(err));
      }
    }
    // Graceful instant fallback if Firebase Google Auth is not configured
    loginWithDemo();
  };

  const resetPassword = async (email) => {
    if (!email || !email.includes('@')) {
      throw new Error('Please enter your account email address first.');
    }
    if (isFirebaseConfigured && auth) {
      try {
        await sendPasswordResetEmail(auth, email);
        return;
      } catch (err) {
        throw new Error(friendlyAuthError(err));
      }
    }
  };

  const logout = async () => {
    if (isFirebaseConfigured && auth && !user?.isDemo) {
      try {
        await signOut(auth);
      } catch {
        // Ignore
      }
    }
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
  };

  const updateBusiness = (updated) => {
    const next = { ...business, ...updated };
    setBusiness(next);
    persistRemote({ business: next });
  };

  const addProduct = (product) => {
    const newProd = { ...product, id: `prod-${Date.now()}` };
    const next = [newProd, ...products];
    setProducts(next);
    const names = next.map((p) => p.name);
    updateBusiness({ products: names });
    if (user) syncDataToBackend(user.uid, 'products', newProd.id, newProd);
    persistRemote({ products: next });
  };

  const updateProduct = (id, patch) => {
    const next = products.map((p) => (p.id === id ? { ...p, ...patch } : p));
    setProducts(next);
    updateBusiness({ products: next.map((p) => p.name) });
    const updated = next.find((p) => p.id === id);
    if (user && updated) syncDataToBackend(user.uid, 'products', id, updated);
    persistRemote({ products: next });
  };

  const deleteProduct = (id) => {
    const next = products.filter((p) => p.id !== id);
    setProducts(next);
    updateBusiness({ products: next.map((p) => p.name) });
    if (user) deleteDataFromBackend(user.uid, 'products', id);
    persistRemote({ products: next });
  };

  const savePost = (post) => {
    const item = { ...post, id: post.id || `post-${Date.now()}` };
    const next = [item, ...savedPosts];
    setSavedPosts(next);
    if (user) syncDataToBackend(user.uid, 'saved_content', item.id, item);
    persistRemote({ savedPosts: next });
  };

  const removeSavedPost = (id) => {
    const next = savedPosts.filter((p) => p.id !== id);
    setSavedPosts(next);
    if (user) deleteDataFromBackend(user.uid, 'saved_content', id);
    persistRemote({ savedPosts: next });
  };

  const toggleChecklistItem = (id) => {
    const next = checklist.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    );
    setChecklist(next);
    persistRemote({ checklist: next });
  };

  const completeChecklistItem = (id) => {
    setChecklist((prev) => {
      if (prev.find((item) => item.id === id)?.done) return prev;
      const next = prev.map((item) => (item.id === id ? { ...item, done: true } : item));
      persistRemote({ checklist: next });
      return next;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        business,
        products,
        savedPosts,
        checklist,
        loginWithDemo,
        signInEmail,
        signUpEmail,
        signInGoogle,
        resetPassword,
        logout,
        updateBusiness,
        addProduct,
        updateProduct,
        deleteProduct,
        savePost,
        removeSavedPost,
        toggleChecklistItem,
        completeChecklistItem,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
