import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  User as FirebaseUser,
  signInWithPhoneNumber,
  RecaptchaVerifier,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  isAdmin: boolean;
  setupRecaptcha: (containerId: string) => void;
  sendOtp: (phoneNumber: string) => Promise<string>;
  verifyOtp: (verificationId: string, code: string) => Promise<void>;
  signOut: () => Promise<void>;
  devBypass: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmationResult, setConfirmationResult] =
    useState<ReturnType<typeof signInWithPhoneNumber> | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
        if (userDoc.exists()) {
          setUser(userDoc.data() as User);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const isAdmin = user?.role === 'admin';

  const setupRecaptcha = (containerId: string) => {
    if (!(window as any).recaptchaVerifier) {
      (window as any).recaptchaVerifier = new RecaptchaVerifier(
        auth,
        containerId,
        { size: 'invisible' }
      );
    }
  };

  const sendOtp = async (phoneNumber: string): Promise<string> => {
    const appVerifier = (window as any).recaptchaVerifier;
    if (!appVerifier) throw new Error('Recaptcha not initialized');

    const result = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
    setConfirmationResult(result as any);
    return result.verificationId;
  };

  const verifyOtp = async (verificationId: string, code: string) => {
    if (!confirmationResult) throw new Error('No OTP request found');

    const credential = await (confirmationResult as any).confirm(code);
    const fbUser = credential.user;

    const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
    if (!userDoc.exists()) {
      const newUser: User = {
        uid: fbUser.uid,
        phoneNumber: fbUser.phoneNumber || '',
        fullName: '',
        areaCode: '',
        preferredLanguage: 'en',
        role: 'admin',
      };
      await setDoc(doc(db, 'users', fbUser.uid), newUser);
      setUser(newUser);
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
    } catch (e) {} // ignore if not a real fb user
    setUser(null);
    setFirebaseUser(null);
  };

  const devBypass = () => {
    const mockUser: User = {
      uid: 'dev-admin-123',
      phoneNumber: '+27821234567',
      fullName: 'SADC Regional Admin',
      areaCode: 'SADC-HQ',
      preferredLanguage: 'en',
      role: 'admin',
    };
    setUser(mockUser);
    setFirebaseUser({ uid: 'dev-admin-123' } as FirebaseUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        isAdmin,
        setupRecaptcha,
        sendOtp,
        verifyOtp,
        signOut,
        devBypass,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
