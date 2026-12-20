# Security Specification — Account Hardening, Cloud World Saves, Mailbox & Feedback System

## 1. Data Invariants
1. **Verified Google Identity Only**: Every privileged or personal operation requires `request.auth != null`, `request.auth.token.email_verified == true`, AND `request.auth.token.firebase.sign_in_provider == 'google.com'`.
2. **Admin Authority**: Only an authenticated Google user with `request.auth.token.email.lower() == 'ruiqishi59@gmail.com'` AND `request.auth.token.email_verified == true` AND `google.com` provider has admin privileges.
3. **Owner-Isolated Security Profile & No Enumeration**: `/users/{userId}` can ONLY be read (`get`) or written by `request.auth.uid == userId`; `list` on `/users` is strictly forbidden (`false`) to prevent account enumeration.
4. **Append-Only Security Logs**: `/users/{userId}/security_logs/{logId}` requires parent `/users/{userId}` existence (`Master Gate`) on create, enforces `uid == request.auth.uid` and `createdAt == request.time`, and permanently forbids `update` and `delete` (`if false`) so attackers cannot erase audit history.
5. **Owner-Isolated Cloud World Saves**: `/users/{userId}/worlds/{worldId}` requires verified Google Auth (`request.auth.uid == userId`), parent `/users/{userId}` Master Gate check on create, `uid == request.auth.uid` & `id == worldId`, immutable `uid`/`id`/`createdAt`, bounded `player` map & `inventory` (`<= 36`), bounded `modifiedBlocks` (`<= 15000`), and server `request.time` timestamps.
6. **Feedback & Mailbox Integrity**: `/feedbacks` and `/mailbox` enforce strict `hasAll`/`hasOnly`, `isValidId()`, email format checks, server `request.time` timestamps, and exclusive admin send permissions for `ruiqishi59@gmail.com`.
7. **PII-Isolated Social Profiles & Exact Lookups**: `/player_profiles/{userId}` and `/account_lookup/{lookupKey}` contain zero PII (no raw emails), forbid `allow list` (`false`) to block account enumeration, and restrict writes strictly to `request.auth.uid == userId` (or `incoming().uid == request.auth.uid`).
8. **Friendship & World Invite Master Gate**: `/friendships/{friendshipId}` restricts reads/lists/deletes strictly to `userA` or `userB`, enforces `pending -> accepted` terminal transition only by `recipientUid`, and `/world_invites/{inviteId}` enforces `get(/friendships/$(friendshipId)).data.status == 'accepted'` on create so strangers cannot send invites.
9. **Chat Moderation Report Integrity**: `/chat_reports/{reportId}` requires verified Google Auth (`reporterUid == request.auth.uid`, `id == reportId`, `status == 'open'`, `adminNote == ''`, server `request.time` timestamps), blocks multiplayer self-framing (`reportedUid != request.auth.uid`), restricts `get`/`list` to the reporter or `isAdmin()`, and locks terminal states (`resolved`/`dismissed`) with admin-only moderation updates.

## 2. The Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read or write to `/users/{uid}`, `/users/{uid}/worlds/{worldId}`, `/feedbacks/{id}`, `/mailbox/{id}`, `/player_profiles/{uid}`, `/friendships/{id}`, `/world_invites/{id}`, or `/chat_reports/{id}`
2. Non-Google auth provider or unverified email (`email_verified == false`) attempting to write `/users/{uid}`, `/friendships/{id}`, `/world_invites/{id}`, or `/chat_reports/{id}`
3. Authenticated user attempting `list` on `/users`, `/player_profiles`, or `/account_lookup` to enumerate accounts/emails
4. Authenticated user reading, listing, modifying, or deleting another user's `/users/{otherUid}/worlds/{worldId}`, `/chat_reports/{otherReportId}`, or another pair's `/friendships/{id}`
5. Authenticated user attempting to `update` or `delete` a record in `/users/{uid}/security_logs/{logId}` to cover tracks
6. Creating `/friendships/{id}` with `requesterUid == recipientUid`, forged `requesterUid != auth.uid`, or `status == 'accepted'` directly
7. Requester attempting to self-accept a pending `/friendships/{id}` request (only `recipientUid` may transition `pending -> accepted`), or updating an already `accepted` friendship
8. Stranger attempting to create `/world_invites/{id}` without an existing `'accepted'` `/friendships/{friendshipId}` document
9. Spoofed admin token with `email == 'ruiqishi59@gmail.com'` and `email_verified == false` accessing `/feedbacks`, `/mailbox`, or `/chat_reports`
10. Non-admin user creating a broadcast or direct message in `/mailbox/{id}`, or creating a `/chat_reports/{id}` pre-marked `status: 'resolved'` or forged `reporterUid != auth.uid`
11. Sender attempting to forge `status: 'accepted'` on `/world_invites/{id}` update (only `toUid` may accept/decline; terminal states are locked)
12. Poisoned document ID (`../../etc/passwd`) or oversized payload (`> maxLength`) on any collection
