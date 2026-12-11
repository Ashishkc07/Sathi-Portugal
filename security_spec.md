# Security Specification — Saathi Portugal

## 1. Data Invariants
1. **Owner-Only PII Isolation**: `users/{userId}` holds `email` and `phone` (WhatsApp). Only the owner (`request.auth.uid == userId`) or an admin (`isAdmin()`) may `get` it; only `isAdmin()` may `list` `users`.
2. **No Self-Verification**: A user can only create their profile with `verificationStatus == 'unverified'`. Transitioning `verificationStatus` to `'pending'` requires an atomic write creating/updating `verificationRequests/{userId}` with `status == 'pending'`. Only `isAdmin()` can set `verificationStatus` to `'verified'`.
3. **Strict Email Verification**: All write operations require `request.auth.token.email_verified == true`.
4. **Immutable Ownership & Timestamps**: `uid`, `userId`, `createdAt`, and `authorId` are immutable after creation. All `createdAt`, `updatedAt`, and `publishedAt` fields must equal `request.time`.
5. **Admin-Only Announcements**: `announcements/{announcementId}` is publicly readable (`get`, `list`) since it contains non-PII civic notices, and writable only by `isAdmin()`.

## 2. Dirty Dozen Adversarial Payloads
1. **Self-Verify on Create**: `users/u1` create with `verificationStatus: "verified"` -> `PERMISSION_DENIED`.
2. **Self-Verify on Update**: `users/u1` update changing `verificationStatus: "verified"` -> `PERMISSION_DENIED`.
3. **Ghost Field Injection (Shadow Update)**: `users/u1` update adding `isAdmin: true` -> `PERMISSION_DENIED`.
4. **Cross-User PII Read**: Signed-in `u2` calling `get` on `users/u1` -> `PERMISSION_DENIED`.
5. **User Collection Scraping**: Signed-in non-admin calling `list` on `users` -> `PERMISSION_DENIED`.
6. **Unverified Email Write**: User with `email_verified: false` creating `users/u1` -> `PERMISSION_DENIED`.
7. **Orphan Verification Pending State**: Updating `users/u1.verificationStatus` to `"pending"` without creating `verificationRequests/u1` in same batch -> `PERMISSION_DENIED`.
8. **Spoofed Verification Request UserId**: `u2` creating `verificationRequests/u1` with `userId: "u1"` -> `PERMISSION_DENIED`.
9. **Verification Request Self-Approval**: `u1` updating `verificationRequests/u1.status` to `"approved"` -> `PERMISSION_DENIED`.
10. **Non-Admin Announcement Creation**: Regular user creating `announcements/a1` -> `PERMISSION_DENIED`.
11. **Oversized ID Poisoning**: Creating `users/` with 200-char document ID or invalid characters -> `PERMISSION_DENIED`.
12. **Client-Forged Timestamp**: Creating `users/u1` with `createdAt` not equal to `request.time` -> `PERMISSION_DENIED`.
