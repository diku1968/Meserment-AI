# UPI Payment Setup & Configuration — SiteMeasure AI

## Overview
SiteMeasure AI implements a secure, manual UPI payment and subscription activation workflow designed for civil engineering contractors and quantity surveying firms. No automated online payment gateways are required; payments are settled directly via merchant UPI QR codes and verified manually by system administrators.

---

## 1. Merchant UPI Configuration (Admin Managed)
The merchant UPI details are securely maintained on the server-side and managed exclusively through ADMIN authorization:
- **Merchant VPA / UPI ID:** `aivantatechnologies@okhdfcbank`
- **Merchant Business Name:** Aivanta Technologies Pvt. Ltd.
- **Accepted Payment Apps:** Google Pay, PhonePe, Paytm, BHIM, NetBanking UPI.

---

## 2. Subscription Plans
1. **Monthly Professional Plan**
   - **Duration:** 30 Days
   - **Price:** ₹2,499
   - **Features:** Unlimited AI floor plan measurements, drawing comparisons, Difference & Full Revised Bills.
2. **Annual Enterprise Plan**
   - **Duration:** 365 Days
   - **Price:** ₹24,999 (2 Months Free)
   - **Features:** Multi-user workspace, priority Gemini 3.5 Flash Lite processing, custom rate cards.

---

## 3. Payment Submission Workflow
1. Client registers and verifies their email via Firebase Auth.
2. Account status defaults to `PENDING_PAYMENT`.
3. Client accesses the Subscription & Payment portal, selects a plan, scans the UPI QR code, and completes payment in their UPI app.
4. Client submits the **UTR / UPI Transaction Reference**, payment date, amount, and optional screenshot.
5. System logs the payment request with status `PAYMENT_SUBMITTED` and prevents duplicate UTR submissions.
