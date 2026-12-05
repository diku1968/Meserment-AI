# Subscription Access Control & Security — SiteMeasure AI

## Overview
SiteMeasure AI enforces strict server-side subscription and role validation on every protected API endpoint and frontend route.

---

## Access Control Rules
1. **Unauthenticated / Unverified Users:** Blocked from all protected dashboards, project storage, drawing uploads, and AI analysis.
2. **Pending Payment / Expired Subscription:** Allowed to view the UPI payment submission page and profile, but strictly blocked from:
   - Project creation and management
   - Blueprint and site photo uploads
   - AI measurement and BOQ analysis
   - Drawing comparison (Old vs New)
   - Difference Bill & Full Revised Bill generation
   - PDF report printing and downloads
3. **Active Subscription (`subscriptionActive: true`):** Full access to all authorized civil quantity surveying and billing SaaS features.

---

## Server-Side Enforcement (`server.ts`)
The `verifySubscriptionAndTenant` Express middleware:
- Verifies the Firebase ID Token using Firebase Admin SDK.
- Checks `subscriptionActive` Custom Claim or active subscription database record.
- Rejects expired or inactive requests with HTTP 402 / 403.
