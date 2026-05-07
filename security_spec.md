# Security Specification for CRPF TenderGuard AI

## 1. Data Invariants
- A `Criterion` cannot exist without a valid `Tender`.
- An `Evaluation` must reference an existing `Bidder` and `Criterion`.
- `Documents` are linked to either a `Tender` or a `Bidder`.
- Only authenticated procurement officers can create or modify Tenders and Criteria.
- Bidders can only view their own submissions and evaluations.

## 2. The "Dirty Dozen" Payloads (Targets for PERMISSION_DENIED)
1. **Unauthorized Tender Creation**: Attempting to create a tender without authentication.
2. **Criterion Spoofing**: Attempting to create a criterion for a tender ID that doesn't exist.
3. **Foreign Bidder Update**: Attempting to update another bidder's submission status.
4. **Illegal Field Injection**: Adding a `role: 'admin'` field to a User profile (if one exists).
5. **Ghost Evaluation**: Creating an evaluation as a bidder (should be read-only for them).
6. **Information Leakage**: Listing all bidders as a specific bidder.
7. **Document Hijacking**: Changing the `parentId` of a document after creation to link it to a different tender.
8. **Malicious ID**: Using a 2KB string as a `tenderId`.
9. **State Shortcut**: Moving a Bidder from `pending` to `eligible` directly as a bidder.
10. **Admin Escalation**: Trying to delete a Tender as a standard user.
11. **PII Exposure**: Reading email or sensitive info of other bidders.
12. **Batch Desync**: Deleting a Tender without its sub-collections (handled by rules blocking orphaned access).

## 3. Test Runner (Draft Plan)
A `firestore.rules.test.ts` will be created to verify these denials once the basic SDK setup is complete.
