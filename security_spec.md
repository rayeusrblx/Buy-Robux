# Firestore Security Specification

## 1. Data Invariants
- `/site_status/global` is the sole valid status document (`statusId == 'global'`) and contains strictly `{ fakeDeleted: bool, updatedAt: timestamp }` with zero PII.
- Only verified admins (`raijuytplayz@gmail.com` with `email_verified == true` or an existing `/admins/{uid}` record) may create `/site_status/global` or set `fakeDeleted: true`.
- Verified signed-in users may update `/site_status/global` ONLY to transition `fakeDeleted` from `true` back to `false` (supporting the 5-second corner restore action), and only with `updatedAt == request.time`.
- `/admins/{adminId}` cannot be created, updated, deleted, or listed from client SDKs (preventing self-assigned admin escalation).

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated `create` on `/site_status/global` with `fakeDeleted: true`.
2. Unauthenticated `update` on `/site_status/global` setting `fakeDeleted: false`.
3. Non-admin authenticated user attempting `create` on `/site_status/global`.
4. Non-admin authenticated user attempting `update` setting `fakeDeleted: true`.
5. Non-admin authenticated user attempting `update` when `existing().fakeDeleted == false`.
6. Unverified email admin token (`email_verified: false`) attempting `update` with `fakeDeleted: true`.
7. Shadow update injecting extra key (`isVerified: true`) into `/site_status/global`.
8. Value poisoning sending `fakeDeleted: "true"` (string instead of bool).
9. Spoofed timestamp sending client `updatedAt` instead of `request.time`.
10. ID poisoning writing to `/site_status/other_doc` or oversized ID (`>128` chars).
11. Listing `/site_status` collection (`allow list`).
12. Self-registering as admin by creating `/admins/{uid}` from client SDK.
