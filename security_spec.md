# Security Specification — STAR DE AÑO NUEVO

## 1. Data Invariants
1. **Strict PII Isolation**: `/users/{userId}` stores email and full name and is readable/writable ONLY by `request.auth.uid == userId`. Guests can never list or read user profiles.
2. **Private Creations Ownership**: Every document in `/creations/{creationId}` requires `ownerId == request.auth.uid` for `get`, `list`, `create`, `update`, and `delete`. `ownerId` and `createdAt` are immutable after creation.
3. **Public Share Links Without PII**: `/sharedLinks/{shareId}` allows public single-document `get` (only when `isActive == true`, or if requester is the owner) so unauthenticated guests with the exact link can view the Three Kings and their gifts. Public `list` is forbidden; only the owner can `list` their own share links (`resource.data.ownerId == request.auth.uid`). No email or last name is ever stored in `sharedLinks`.
4. **Immutable Guest Dedications With Parent Validation**: Guests may `create` documents in `/sharedLinks/{shareId}/dedications/{dedicationId}` only if:
   - The parent `/sharedLinks/{shareId}` exists and `isActive == true`.
   - `incoming().ownerId` matches the parent `sharedLinks/{shareId}.data.ownerId`.
   - `incoming().shareId == shareId`.
   - `incoming().message` is a non-empty string between 2 and 500 chars.
   - `incoming().senderName` is a string between 0 and 60 chars (optional).
   - `incoming().createdAt == request.time`.
   - No shadow fields (`hasAll` + `hasOnly`).
   - Guests CANNOT `update` or `delete` dedications. Only the authenticated owner matching the parent `sharedLinks/{shareId}.data.ownerId` can `delete` dedications.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing on Creation**: User B sends `{ ownerId: "userA", ... }` to `/creations/c1` -> **DENIED** (`ownerId == request.auth.uid`).
2. **Shadow Field Injection on User Profile**: User sends `{ isAdmin: true, ... }` to `/users/userA` -> **DENIED** (`keys().hasOnly(...)`).
3. **PII Cross-Read**: User B calls `get('/users/userA')` -> **DENIED**.
4. **Creation Ownership Hijack on Update**: Owner sends `{ ownerId: "userB" }` in `update('/creations/c1')` -> **DENIED** (`affectedKeys` + immutability).
5. **Blanket List on Shared Links**: Unauthenticated guest runs `getDocs(collection(db, 'sharedLinks'))` -> **DENIED** (`resource.data.ownerId == request.auth.uid`).
6. **Guest Modifying Shared Kings**: Unauthenticated guest calls `update('/sharedLinks/s1', { title: 'Hacked' })` -> **DENIED**.
7. **Guest Deleting Dedication**: Unauthenticated guest calls `delete('/sharedLinks/s1/dedications/d1')` -> **DENIED**.
8. **Dedication on Disabled Share Link**: Guest creates dedication when `sharedLinks/s1.isActive == false` -> **DENIED**.
9. **Dedication Owner Spoofing**: Guest sets `ownerId: "attacker"` instead of parent link's owner -> **DENIED**.
10. **Oversized Message / Denial of Wallet**: Guest submits `message` of 10,000 chars -> **DENIED** (`size() <= 500`).
11. **Backdated Timestamp Poisoning**: Guest sends `createdAt: "2020-01-01"` -> **DENIED** (`createdAt == request.time`).
12. **ID Poisoning**: Attacker writes document with ID containing invalid chars or >128 chars -> **DENIED** (`isValidId()`).
