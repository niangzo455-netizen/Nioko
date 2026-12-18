import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const RULES_PATH = path.resolve(process.cwd(), 'firestore.rules');

test('firestore.rules exists and enforces default-deny safety net', () => {
  assert.ok(fs.existsSync(RULES_PATH), 'firestore.rules doit exister');
  const rules = fs.readFileSync(RULES_PATH, 'utf8');
  assert.match(rules, /rules_version\s*=\s*'2';/);
  assert.match(rules, /match \/\{document=\*\*\}\s*\{\s*allow read, write: if false;\s*\}/);
});

test('all collections from firebase-blueprint.json are explicitly matched in rules', () => {
  const blueprint = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'firebase-blueprint.json'), 'utf8')) as {
    firestore: Record<string, unknown>;
  };
  const rules = fs.readFileSync(RULES_PATH, 'utf8');

  for (const collectionPath of Object.keys(blueprint.firestore)) {
    const escaped = collectionPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    assert.match(rules, new RegExp(`match\\s+${escaped}\\s*\\{`), `Règle manquante pour ${collectionPath}`);
  }
});

test('rules block privilege escalation, self-approval, email spoofing, and log tampering', () => {
  const rules = fs.readFileSync(RULES_PATH, 'utf8');

  // Role cannot be self-assigned on create
  assert.match(rules, /incoming\(\)\.role\s*==\s*null/);
  assert.match(rules, /incoming\(\)\.accountStatus\s*==\s*'pending'/);

  // Admin check must NOT rely on hardcoded email addresses
  assert.doesNotMatch(rules, /niangzo455@gmail\.com/);
  assert.match(rules, /request\.auth\.token\.get\('admin',\s*false\)\s*==\s*true/);
  assert.match(rules, /data\.enabled\s*==\s*true/);
  assert.match(rules, /match \/admins\/\{userId\}[\s\S]*allow create, update, delete: if false;/);

  // Admin role cannot be assigned from client users/{uid} updates
  assert.match(rules, /incoming\(\)\.role == null \|\| incoming\(\)\.role in \['merchant', 'courier'\]/);

  // Suspended accounts cannot mutate profiles or submit role requests
  assert.match(rules, /function isNotSuspended\(\)/);

  // Profiles cannot self-approve and couriers cannot go online unless approved + active
  assert.match(rules, /incoming\(\)\.verificationStatus\s+in\s+\['incomplete',\s*'pending'\]/);
  assert.match(rules, /existing\(\)\.verificationStatus\s*==\s*'approved'/);
  assert.match(rules, /isActiveAccount\(\)/);

  // Audit logs immutable
  assert.match(rules, /match \/auditLogs\/\{logId\}[\s\S]*allow update, delete: if false;/);

  // No blanket read on users or merchantProfiles
  assert.doesNotMatch(rules, /allow\s+(read|get|list)\s*:\s*if\s+isSignedIn\(\)\s*;/);

  // Strict server timestamps
  assert.match(rules, /incoming\(\)\.createdAt\s*==\s*request\.time/);
  assert.match(rules, /incoming\(\)\.updatedAt\s*==\s*request\.time/);

  // Step 03B: Deliveries & published pricing rules
  assert.match(rules, /function isApprovedMerchant\(\)/);
  assert.match(rules, /function matchesPublishedPricingRule\(data\)/);
  assert.match(rules, /match \/pricingRules\/\{ruleId\}[\s\S]*allow delete: if false;/);
  assert.match(rules, /match \/deliveries\/\{deliveryId\}[\s\S]*allow delete: if false;/);
  assert.match(rules, /incoming\(\)\.pricing\.priceStatus\s*==\s*'estimated'/);
  assert.match(rules, /incoming\(\)\.assignedCourierId\s*==\s*null/);
});
