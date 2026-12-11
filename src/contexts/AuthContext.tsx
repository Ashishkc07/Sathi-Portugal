import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signOut as firebaseSignOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ADMIN_EMAILS,
  type AccountRole,
  type LanguageCode,
  type PortugalCity,
  type ProviderRole,
  type UserProfile,
  type VerificationRequest,
} from '../types';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  profile: UserProfile | null;
  profileLoading: boolean;
  verificationRequest: VerificationRequest | null;
  isAdmin: boolean;
  saveProfile: (updates: {
    fullName: string;
    phone: string;
    city: PortugalCity;
    role: AccountRole;
    preferredLanguage?: LanguageCode;
  }) => Promise<void>;
  submitVerificationRequest: (payload: {
    applicantName: string;
    requestedRole: ProviderRole;
    city: PortugalCity;
    nifOrRegistration: string;
    notes: string;
  }) => Promise<void>;
  adminReviewVerification: (
    targetUserId: string,
    decision: 'approved' | 'rejected'
  ) => Promise<void>;
  refreshAuthUser: () => Promise<boolean>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [verificationRequest, setVerificationRequest] =
    useState<VerificationRequest | null>(null);
  const [isAdminDoc, setIsAdminDoc] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(null);
        setVerificationRequest(null);
        setIsAdminDoc(false);
      }
    });
    return unsubscribe;
  }, []);

  const ensureUserProfile = useCallback(async (firebaseUser: User) => {
    if (!firebaseUser.emailVerified) {
      return;
    }
    const path = `users/${firebaseUser.uid}`;
    const userRef = doc(db, 'users', firebaseUser.uid);
    try {
      const snap = await getDoc(userRef);
      if (!snap.exists()) {
        const fallbackName =
          firebaseUser.displayName?.trim() ||
          firebaseUser.email?.split('@')[0] ||
          'Saathi Member';
        const initialProfile = {
          uid: firebaseUser.uid,
          fullName: fallbackName.slice(0, 100),
          email: (firebaseUser.email ?? '').slice(0, 160),
          phone: (firebaseUser.phoneNumber ?? '').slice(0, 30),
          city: 'Lisbon' as PortugalCity,
          role: 'Regular Member' as AccountRole,
          verificationStatus: 'unverified' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, initialProfile);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }, []);

  useEffect(() => {
    if (!authReady || !user) return;

    let cancelled = false;
    setProfileLoading(true);

    void ensureUserProfile(user);

    const userDocPath = `users/${user.uid}`;
    const unsubProfile = onSnapshot(
      doc(db, 'users', user.uid),
      (snapshot) => {
        if (cancelled) return;
        if (snapshot.exists()) {
          setProfile(snapshot.data() as UserProfile);
        } else {
          setProfile(null);
        }
        setProfileLoading(false);
      },
      (error) => {
        setProfileLoading(false);
        handleFirestoreError(error, OperationType.GET, userDocPath);
      }
    );

    const reqDocPath = `verificationRequests/${user.uid}`;
    const unsubRequest = onSnapshot(
      doc(db, 'verificationRequests', user.uid),
      (snapshot) => {
        if (cancelled) return;
        if (snapshot.exists()) {
          setVerificationRequest(snapshot.data() as VerificationRequest);
        } else {
          setVerificationRequest(null);
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, reqDocPath);
      }
    );

    // Check optional /admins/{uid} document cleanly
    void getDoc(doc(db, 'admins', user.uid))
      .then((snap) => {
        if (!cancelled) setIsAdminDoc(snap.exists());
      })
      .catch(() => {
        if (!cancelled) setIsAdminDoc(false);
      });

    return () => {
      cancelled = true;
      unsubProfile();
      unsubRequest();
    };
  }, [authReady, user, user?.emailVerified, ensureUserProfile]);

  const normalizedEmail = user?.email?.trim().toLowerCase() ?? '';
  const hasAdminEmail = Boolean(
    normalizedEmail &&
      ADMIN_EMAILS.some((allowed) => allowed.toLowerCase() === normalizedEmail)
  );

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (isAdminDoc || Boolean(profile?.isAdmin) || hasAdminEmail)
  );

  const saveProfile = useCallback(
    async (updates: {
      fullName: string;
      phone: string;
      city: PortugalCity;
      role: AccountRole;
      preferredLanguage?: LanguageCode;
    }) => {
      if (!user) throw new Error('Not signed in');
      if (!user.emailVerified) throw new Error('Email verification required');

      const sanitizedName = updates.fullName.trim().slice(0, 100);
      if (!sanitizedName) throw new Error('Full name is required');
      const sanitizedPhone = updates.phone.trim().slice(0, 30);

      const userRef = doc(db, 'users', user.uid);
      const path = `users/${user.uid}`;

      try {
        const snap = await getDoc(userRef);
        if (!snap.exists()) {
          await setDoc(userRef, {
            uid: user.uid,
            fullName: sanitizedName,
            email: (user.email ?? '').slice(0, 160),
            phone: sanitizedPhone,
            city: updates.city,
            role: updates.role,
            verificationStatus: 'unverified',
            ...(updates.preferredLanguage
              ? { preferredLanguage: updates.preferredLanguage }
              : {}),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          const payload: Record<string, unknown> = {
            fullName: sanitizedName,
            phone: sanitizedPhone,
            city: updates.city,
            role: updates.role,
            updatedAt: serverTimestamp(),
          };
          if (updates.preferredLanguage) {
            payload.preferredLanguage = updates.preferredLanguage;
          }
          await updateDoc(userRef, payload);
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
    },
    [user]
  );

  const submitVerificationRequest = useCallback(
    async (payload: {
      applicantName: string;
      requestedRole: ProviderRole;
      city: PortugalCity;
      nifOrRegistration: string;
      notes: string;
    }) => {
      if (!user) throw new Error('Not signed in');
      if (!user.emailVerified) throw new Error('Email verification required');

      const cleanName = payload.applicantName.trim().slice(0, 100);
      const cleanNif = payload.nifOrRegistration.trim().slice(0, 40);
      const cleanNotes = payload.notes.trim().slice(0, 400);

      if (!cleanName) throw new Error('Applicant name is required');
      if (!/^[a-zA-Z0-9\-\s/]{4,40}$/.test(cleanNif)) {
        throw new Error('Invalid NIF or registration format');
      }

      const batch = writeBatch(db);
      const userRef = doc(db, 'users', user.uid);
      const reqRef = doc(db, 'verificationRequests', user.uid);

      const existingReqSnap = await getDoc(reqRef);
      const existingUserSnap = await getDoc(userRef);

      if (!existingUserSnap.exists()) {
        batch.set(userRef, {
          uid: user.uid,
          fullName: cleanName,
          email: (user.email ?? '').slice(0, 160),
          phone: '',
          city: payload.city,
          role: payload.requestedRole,
          verificationStatus: 'unverified',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(userRef, {
          fullName: cleanName,
          city: payload.city,
          role: payload.requestedRole,
          updatedAt: serverTimestamp(),
        });
      }

      if (!existingReqSnap.exists()) {
        batch.set(reqRef, {
          userId: user.uid,
          applicantName: cleanName,
          requestedRole: payload.requestedRole,
          city: payload.city,
          nifOrRegistration: cleanNif,
          notes: cleanNotes,
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.update(reqRef, {
          applicantName: cleanName,
          requestedRole: payload.requestedRole,
          city: payload.city,
          nifOrRegistration: cleanNif,
          notes: cleanNotes,
          status: 'pending',
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `verificationRequests/${user.uid}`
        );
      }
    },
    [user]
  );

  const adminReviewVerification = useCallback(
    async (targetUserId: string, decision: 'approved' | 'rejected') => {
      if (!isAdmin) throw new Error('Admin privileges required');

      const batch = writeBatch(db);
      const reqRef = doc(db, 'verificationRequests', targetUserId);
      const userRef = doc(db, 'users', targetUserId);
      const tradeRef = doc(db, 'tradespeople', targetUserId);

      const tradeSnap = await getDoc(tradeRef);

      batch.update(reqRef, {
        status: decision,
        updatedAt: serverTimestamp(),
      });
      batch.update(userRef, {
        verificationStatus: decision === 'approved' ? 'verified' : 'rejected',
        updatedAt: serverTimestamp(),
      });
      if (tradeSnap.exists()) {
        batch.update(tradeRef, {
          verificationStatus: decision === 'approved' ? 'verified' : 'rejected',
          updatedAt: serverTimestamp(),
        });
      }

      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreError(
          error,
          OperationType.WRITE,
          `verificationRequests/${targetUserId}`
        );
      }
    },
    [isAdmin]
  );

  const refreshAuthUser = useCallback(async () => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    const refreshed = auth.currentUser;
    setUser(Object.assign(Object.create(Object.getPrototypeOf(refreshed)), refreshed));
    if (refreshed.emailVerified) {
      await ensureUserProfile(refreshed);
    }
    return refreshed.emailVerified;
  }, [ensureUserProfile]);

  const signOut = useCallback(async () => {
    await firebaseSignOut(auth);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        authReady,
        profile,
        profileLoading,
        verificationRequest,
        isAdmin,
        saveProfile,
        submitVerificationRequest,
        adminReviewVerification,
        refreshAuthUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
