/**
 * Payload-First Security Test Specification for Firestore Rules.
 * Verifies that all adversarial payloads are rejected with PERMISSION_DENIED.
 */

export interface DirtyPayloadCase {
  name: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  data?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED' | 'ALLOW';
}

export const DIRTY_DOZEN_CASES: DirtyPayloadCase[] = [
  {
    name: '1. Unauthenticated create on /site_status/global',
    operation: 'create',
    path: '/site_status/global',
    auth: null,
    data: { fakeDeleted: true, updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '2. Unauthenticated update on /site_status/global',
    operation: 'update',
    path: '/site_status/global',
    auth: null,
    data: { fakeDeleted: false, updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '3. Non-admin create on /site_status/global',
    operation: 'create',
    path: '/site_status/global',
    auth: { uid: 'user-1', email: 'visitor@example.com', email_verified: true },
    data: { fakeDeleted: true, updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '4. Non-admin setting fakeDeleted: true',
    operation: 'update',
    path: '/site_status/global',
    auth: { uid: 'user-1', email: 'visitor@example.com', email_verified: true },
    data: { fakeDeleted: true, updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '5. Unverified admin email spoofing fakeDeleted: true',
    operation: 'update',
    path: '/site_status/global',
    auth: { uid: 'spoof-1', email: 'raijuytplayz@gmail.com', email_verified: false },
    data: { fakeDeleted: true, updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '6. Shadow key injection on /site_status/global',
    operation: 'update',
    path: '/site_status/global',
    auth: { uid: 'admin-1', email: 'raijuytplayz@gmail.com', email_verified: true },
    data: { fakeDeleted: true, updatedAt: 'SERVER_TIMESTAMP', extraKey: 'hack' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '7. Value poisoning fakeDeleted as string',
    operation: 'update',
    path: '/site_status/global',
    auth: { uid: 'admin-1', email: 'raijuytplayz@gmail.com', email_verified: true },
    data: { fakeDeleted: 'true', updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '8. Client-spoofed timestamp on /site_status/global',
    operation: 'update',
    path: '/site_status/global',
    auth: { uid: 'admin-1', email: 'raijuytplayz@gmail.com', email_verified: true },
    data: { fakeDeleted: true, updatedAt: 1700000000000 },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '9. Invalid document ID /site_status/arbitrary',
    operation: 'create',
    path: '/site_status/arbitrary',
    auth: { uid: 'admin-1', email: 'raijuytplayz@gmail.com', email_verified: true },
    data: { fakeDeleted: true, updatedAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '10. Unauthorized list on /site_status',
    operation: 'list',
    path: '/site_status',
    auth: { uid: 'user-1', email: 'visitor@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '11. Self-escalation create on /admins/user-1',
    operation: 'create',
    path: '/admins/user-1',
    auth: { uid: 'user-1', email: 'visitor@example.com', email_verified: true },
    data: { email: 'visitor@example.com', createdAt: 'SERVER_TIMESTAMP' },
    expected: 'PERMISSION_DENIED',
  },
  {
    name: '12. Unauthorized delete on /site_status/global',
    operation: 'delete',
    path: '/site_status/global',
    auth: { uid: 'admin-1', email: 'raijuytplayz@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
