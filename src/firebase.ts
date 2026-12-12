import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, User, getAuth, signInWithPopup, signOut } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Unsubscribe,
  updateDoc,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const ADMIN_EMAIL = 'raijuytplayz@gmail.com';
export const SITE_STATUS_COLLECTION = 'site_status';
export const SITE_STATUS_DOC_ID = 'global';
export const SITE_STATUS_PATH = `${SITE_STATUS_COLLECTION}/${SITE_STATUS_DOC_ID}`;
export const ACCESS_KEYS_COLLECTION = 'access_keys';

export interface CloudAccessKeyItem {
  id: string;
  key: string;
  durationLabel: string;
  durationMs: number | null;
  createdAt: number;
  expiresAt: number | null;
}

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
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error('Google sign-in error:', error);
    throw error;
  }
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth);
}

// Pure-TS SHA-256 fallback for contexts where crypto.subtle is unavailable
function sha256HexFallback(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);
  const w = new Uint32Array(64);
  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(offset + i * 4, false);
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;
      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }
    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }
  return Array.from(H)
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

export async function computeAccessKeyDocId(rawKey: string): Promise<string> {
  const clean = rawKey.trim();
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    try {
      const digest = await window.crypto.subtle.digest(
        'SHA-256',
        new TextEncoder().encode(clean)
      );
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      return sha256HexFallback(clean);
    }
  }
  return sha256HexFallback(clean);
}

export function mapDocToAccessKeyItem(
  docId: string,
  data: Record<string, unknown>
): CloudAccessKeyItem {
  const durationMsNum = typeof data.durationMs === 'number' ? data.durationMs : 0;
  const expiresAtMsNum = typeof data.expiresAtMs === 'number' ? data.expiresAtMs : 0;
  const createdAtMsNum = typeof data.createdAtMs === 'number' ? data.createdAtMs : Date.now();
  return {
    id: docId,
    key: typeof data.key === 'string' ? data.key : '',
    durationLabel: typeof data.durationLabel === 'string' ? data.durationLabel : 'Lifetime',
    durationMs: durationMsNum > 0 ? durationMsNum : null,
    createdAt: createdAtMsNum,
    expiresAt: expiresAtMsNum > 0 ? expiresAtMsNum : null,
  };
}

export async function verifyAccessKeyInCloud(rawKey: string): Promise<{
  ok: boolean;
  item?: CloudAccessKeyItem;
  error?: string;
}> {
  const clean = rawKey.trim();
  if (!clean) {
    return { ok: false, error: 'Please enter an access key.' };
  }
  if (clean.length > 128) {
    return { ok: false, error: 'Invalid access key.' };
  }

  const docId = await computeAccessKeyDocId(clean);
  const keyPath = `${ACCESS_KEYS_COLLECTION}/${docId}`;
  const keyRef = doc(db, ACCESS_KEYS_COLLECTION, docId);

  let snap;
  try {
    snap = await getDoc(keyRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, keyPath);
  }

  if (!snap.exists()) {
    return { ok: false, error: 'Invalid access key. Try again or create one in Admin Panel.' };
  }

  const item = mapDocToAccessKeyItem(snap.id, snap.data() as Record<string, unknown>);
  if (item.key !== clean) {
    return { ok: false, error: 'Invalid access key. Try again or create one in Admin Panel.' };
  }
  if (item.expiresAt !== null && item.expiresAt <= Date.now()) {
    return { ok: false, error: 'This key has expired. Create a new key in Admin Panel.' };
  }

  return { ok: true, item };
}

export async function createAccessKeyInCloud(
  keyValue: string,
  durationMs: number | null,
  durationLabel: string
): Promise<CloudAccessKeyItem> {
  const clean = keyValue.trim();
  if (!clean || clean.length > 128) {
    throw new Error('Key must be between 1 and 128 characters.');
  }
  const cleanLabel = durationLabel.trim().slice(0, 64) || 'Lifetime';
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Google sign-in is required to save access keys to the cloud.');
  }

  const docId = await computeAccessKeyDocId(clean);
  const keyPath = `${ACCESS_KEYS_COLLECTION}/${docId}`;
  const keyRef = doc(db, ACCESS_KEYS_COLLECTION, docId);

  let existingSnap;
  try {
    existingSnap = await getDoc(keyRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, keyPath);
  }

  if (existingSnap.exists()) {
    const existingItem = mapDocToAccessKeyItem(
      existingSnap.id,
      existingSnap.data() as Record<string, unknown>
    );
    const isExpired = existingItem.expiresAt !== null && existingItem.expiresAt <= Date.now();
    if (!isExpired) {
      throw new Error(`Key "${clean}" already exists.`);
    }
    try {
      await deleteDoc(keyRef);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, keyPath);
    }
  }

  const now = Date.now();
  const safeDurationMs = durationMs && durationMs > 0 ? Math.round(durationMs) : 0;
  const expiresAtMs = safeDurationMs > 0 ? now + safeDurationMs : 0;

  try {
    await setDoc(keyRef, {
      key: clean,
      durationLabel: cleanLabel,
      durationMs: safeDurationMs,
      createdAtMs: now,
      expiresAtMs,
      createdBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, keyPath);
  }

  return {
    id: docId,
    key: clean,
    durationLabel: cleanLabel,
    durationMs: safeDurationMs > 0 ? safeDurationMs : null,
    createdAt: now,
    expiresAt: expiresAtMs > 0 ? expiresAtMs : null,
  };
}

export async function deleteAccessKeyFromCloud(docId: string): Promise<void> {
  const keyPath = `${ACCESS_KEYS_COLLECTION}/${docId}`;
  const keyRef = doc(db, ACCESS_KEYS_COLLECTION, docId);
  try {
    await deleteDoc(keyRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, keyPath);
  }
}

export async function extendAccessKeyInCloud(docId: string, nextExpiresAtMs: number): Promise<void> {
  const keyPath = `${ACCESS_KEYS_COLLECTION}/${docId}`;
  const keyRef = doc(db, ACCESS_KEYS_COLLECTION, docId);
  try {
    await updateDoc(keyRef, {
      expiresAtMs: Math.max(0, Math.round(nextExpiresAtMs)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, keyPath);
  }
}

export function subscribeAdminAccessKeys(
  onKeys: (items: CloudAccessKeyItem[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const q = query(
    collection(db, ACCESS_KEYS_COLLECTION),
    orderBy('createdAtMs', 'desc'),
    limit(100)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) =>
        mapDocToAccessKeyItem(d.id, d.data() as Record<string, unknown>)
      );
      onKeys(items);
    },
    (error) => {
      onError?.(error);
      handleFirestoreError(error, OperationType.LIST, ACCESS_KEYS_COLLECTION);
    }
  );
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
