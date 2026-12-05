# Admin Payment Verification & Activation — SiteMeasure AI

## Overview
Only trusted ADMIN accounts have permission to review, verify, approve, or reject client UPI subscription payments.

---

## Admin Workflow
1. **Pending Queue:** Admin views all submitted UPI payment requests with UTR numbers, amounts, and client emails.
2. **Bank Reconciliation:** Admin cross-references UTR numbers with the merchant bank statement (`aivantatechnologies@okhdfcbank`).
3. **Approval Action:**
   - When approved, the backend securely:
     - Updates subscription status to `ACTIVE`.
     - Sets subscription start and expiry dates (30 or 365 days).
     - Sets Firebase Custom Claim `subscriptionActive = true` via Firebase Admin SDK.
     - Logs admin approval audit details.
4. **Rejection Action:**
   - If invalid or duplicate, admin rejects the payment with notes. Client can resubmit with correct UTR.
