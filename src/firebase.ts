import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, User, getAuth, signInWithPopup, signOut } from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export const SITE_STATUS_COLLECTION = 'site_status';
export const SITE_STATUS_DOC_ID = 'global';
export const SITE_STATUS_PATH = `${SITE_STATUS_COLLECTION}/${SITE_STATUS_DOC_ID}`;

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export async function signInWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

export async function setGlobalFakeDeleted(next: boolean): Promise<void> {
  const statusRef = doc(db, SITE_STATUS_COLLECTION, SITE_STATUS_DOC_ID);
  const existingSnap = await getDoc(statusRef).catch((error) =>
    handleFirestoreError(error, OperationType.GET, SITE_STATUS_PATH)
  );

  const payload = {
    fakeDeleted: Boolean(next),
    updatedAt: serverTimestamp(),
  };

  if (existingSnap.exists()) {
    try {
      await updateDoc(statusRef, payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, SITE_STATUS_PATH);
    }
  } else {
    try {
      await setDoc(statusRef, payload);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, SITE_STATUS_PATH);
    }
  }
}

export async function restoreGlobalFakeDeleted(): Promise<void> {
  const statusRef = doc(db, SITE_STATUS_COLLECTION, SITE_STATUS_DOC_ID);
  try {
    await updateDoc(statusRef, {
      fakeDeleted: false,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, SITE_STATUS_PATH);
  }
}
