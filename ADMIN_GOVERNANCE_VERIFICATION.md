# Admin Governance & Super Admin Verification Report — SiteMeasure AI

## 1. Account & Role Verification
- **Account Verified**: `dhirenpathak1970@gmail.com`
- **Assigned Role**: `SUPER_ADMIN` (Initialized automatically via trusted server-side mapping in `payments_store.json`).
- **Permissions Verified**:
  - Full access to Admin & Tenant Governance Dashboard.
  - Ability to approve or reject UPI payment requests.
  - Ability to approve or reject mandatory Engineer Inspections.
  - Exclusive Super Admin rights to promote/demote administrators and suspend/activate user accounts.

## 2. UPI Payment Verification & Subscription Activation
- **Payment Submission**: Clients submit UTR transaction references, plan selections, and bank receipt details.
- **Verification Queue**: Payment requests appear immediately in the admin UPI Payment Verification Queue.
- **Approval Flow**: Admin verifies actual bank statements before approval. Approval instantly updates subscription status to `ACTIVE`, computes expiration dates (30 days for monthly, 365 days for annual), and grants access to protected AI measurement tools.
- **Duplicate Prevention**: Backend checks for duplicate UTR references to prevent double processing.

## 3. Engineer Approval Access Control
- **Mandatory Condition**: Clients require both an active subscription AND engineer approval (`APPROVED`).
- **Admin Review**: Admins review site inspection photos and blueprint compliance in the client workspace table.

## 4. Backend Enforcement & Security
- **Endpoints Protected**: `/api/admin/users`, `/api/admin/payments/*`, `/api/admin/engineer-approve/*`, `/api/admin/users/:uid/role`, `/api/admin/users/:uid/suspend`.
- **Role Verification**: Middleware `verifyAdmin` and `verifySuperAdmin` validate Firebase ID tokens and trusted server-side user roles on every request.
- **Audit Trail**: All administrative actions (payment approvals, engineer reviews, role changes, account suspensions) are logged immutably in the tenant audit trail.
