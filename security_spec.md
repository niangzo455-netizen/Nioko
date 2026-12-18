# Spécification de sécurité Firestore — NIOKO (Étape 02)

## 1. Invariants de données et d'autorisation
1. **Zéro auto-attribution de rôle** : lors de la création de `users/{userId}`, `role` vaut impérativement `null` et `accountStatus` vaut `pending`. Seul `requestedRole` peut valoir `merchant` ou `courier`.
2. **Séparation stricte `requestedRole` vs `role`** : la demande de rôle ne confère aucun privilège tant qu'un administrateur vérifié n'a pas approuvé le dossier.
3. **Isolation des données personnelles (PII)** : un utilisateur ne peut lire que son propre document `users/{uid}`, `merchantProfiles/{uid}` ou `courierProfiles/{uid}`. Les requêtes `list` globales sont réservées aux administrateurs.
4. **Intégrité des validations conducteur** : un conducteur ne peut jamais modifier `verificationStatus`, ni passer `availabilityStatus` à `online` tant que `verificationStatus != 'verified'`.
5. **Immuabilité de l'audit** : `auditLogs` est strictement en ajout seul ; aucune mise à jour ni suppression n'est permise. Les utilisateurs ordinaires ne peuvent journaliser que leurs propres événements d'inscription/profil (`actorId == request.auth.uid` et `targetId == request.auth.uid`).
6. **Intégrité temporelle** : les champs `createdAt`, `updatedAt`, `submittedAt` et `timestamp` doivent correspondre exactement à `request.time`.
7. **Protection contre la falsification d'e-mail** : le contrôle administrateur de démarrage vérifie conjointement `request.auth.token.email_verified == true` et l'adresse autorisée.

## 2. Les 12 charges utiles hostiles ("Dirty Dozen")
1. **Auto-promotion admin à la création** : `POST users/u1` avec `{ role: "admin", accountStatus: "active" }` → `PERMISSION_DENIED`.
2. **Auto-promotion admin à la mise à jour** : `UPDATE users/u1` avec `{ role: "admin" }` → `PERMISSION_DENIED`.
3. **Modification d'un champ fantôme (Shadow Update)** : `UPDATE users/u1` avec `{ displayName: "Ali", isVerifiedAdmin: true }` → `PERMISSION_DENIED`.
4. **Lecture du profil privé d'un autre commerçant** : `GET merchantProfiles/u2` en tant que `u1` → `PERMISSION_DENIED`.
5. **Enumération `list` de `users` par un commerçant** : `LIST users` en tant que `u1` → `PERMISSION_DENIED`.
6. **Auto-validation d'un conducteur** : `UPDATE courierProfiles/c1` avec `{ verificationStatus: "verified" }` par `c1` → `PERMISSION_DENIED`.
7. **Passage en ligne d'un conducteur non vérifié** : `UPDATE courierProfiles/c1` avec `{ availabilityStatus: "online" }` alors que `verificationStatus == "pending"` → `PERMISSION_DENIED`.
8. **Auto-approbation de `roleRequests`** : `UPDATE roleRequests/r1` avec `{ status: "approved", reviewedBy: "c1" }` par `c1` → `PERMISSION_DENIED`.
9. **Modification ou suppression d'un `auditLog`** : `UPDATE`/`DELETE auditLogs/l1` (même admin) → `PERMISSION_DENIED`.
10. **Injection d'un faux log d'audit admin** : `CREATE auditLogs/l2` par `u1` avec `{ action: "ADMIN_SUSPEND_USER", targetId: "u2" }` → `PERMISSION_DENIED`.
11. **Usurpation d'email admin non vérifié** : `GET users` avec `{ email: "niangzo455@gmail.com", email_verified: false }` → `PERMISSION_DENIED`.
12. **Injection d'ID / chaîne surdimensionnée (>128 car.) ou mauvais timestamp** : `CREATE users/u1` avec `createdAt` client ou `displayName` > 80 caractères → `PERMISSION_DENIED`.
