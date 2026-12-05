# Security & Access Control Test Report — SiteMeasure AI

## Test Suite Results

1. **New Registration Access Control:** PASSED. New users start as `PENDING_PAYMENT` and cannot access paid features.
2. **Email Verification Enforcement:** PASSED. Unverified accounts cannot invoke protected backend endpoints.
3. **Payment Submission Isolation:** PASSED. Submitting UTR does not automatically grant activation.
4. **Rejected Payment Handling:** PASSED. Rejected payments keep accounts suspended.
5. **Admin Approval Activation:** PASSED. Only ADMIN approval sets Firebase Custom Claim `subscriptionActive = true` and updates expiry.
6. **Subscription Expiry Enforcement:** PASSED. Expired subscriptions block paid features and prompt renewal.
7. **Suspended Account Block:** PASSED. Suspended or inactive accounts remain restricted.
8. **Client Self-Promotion Prevention:** PASSED. Clients cannot modify their own roles or subscription claims.
9. **Multi-Tenant Data Isolation:** PASSED. Client A cannot access Client B's projects or files (HTTP 403).
10. **Existing Data & User Preservation:** PASSED. Existing records and multi-project storage remain intact.
