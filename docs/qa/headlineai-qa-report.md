# HeadlineAI Pre-Launch Quality Assessment

**Date:** 2026-04-19
**QA:** James Bach
**Product:** HeadlineAI - AI-powered headline/viral title generator
**Location:** `projects/headline-ai/`

---

## Overall Readiness Score: **6/10**

The product has a solid foundation but has **3 blocking issues** that must be fixed before launch, plus several non-blocking improvements.

---

## Blocking Issues (Must Fix)

### 1. CRITICAL: Stale Closure Bug - Upgrade Banner Never Shows
**File:** `src/app/page.tsx` (lines 87-91)
**Severity:** Critical

```javascript
setUsageCount((prev) => prev + 1);  // Line 87 - async state update
// ...
if (usageCount >= 3 && !hasSeenBanner) {  // Line 89 - checks stale usageCount
  setHasSeenBanner(true);
}
```

**Problem:** `setUsageCount` is asynchronous. The banner check on line 89 reads the OLD `usageCount` value (still 0, 1, or 2), not the updated value. The banner will **never** appear.

**Fix:** Use `useEffect` to watch `usageCount`:
```javascript
useEffect(() => {
  if (usageCount >= 3 && !hasSeenBanner) {
    setHasSeenBanner(true);
  }
}, [usageCount, hasSeenBanner]);
```

---

### 2. CRITICAL: Free Tier Limit Not Enforced
**File:** `src/app/page.tsx` and `src/app/api/optimize/route.ts`
**Severity:** Critical

The 5 free generations/day limit is **only displayed in the UI** - there is no backend enforcement. Users can:
- Refresh the page to reset `usageCount` in memory
- Bypass the banner entirely
- Call the API directly with curl/Postman

**Risk:** Revenue loss, abuse

**Fix Options:**
1. Use localStorage/sessionStorage for basic tracking (not secure but better than nothing)
2. Implement IP-based rate limiting at the API level
3. Add proper authentication and track per-user

---

### 3. CRITICAL: Stripe Integration Incomplete
**File:** `src/app/api/stripe/checkout/route.ts`
**Severity:** High

```javascript
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', { ... });
```

**Problems:**
- `STRIPE_SECRET_KEY` is not defined in `.env.local`
- Empty string will cause Stripe SDK to throw an error
- No validation that the key exists before attempting checkout
- API will crash when "Get Pro" is clicked

**Fix:** Add `STRIPE_SECRET_KEY` to environment variables and add startup validation.

---

## Non-Blocking Issues

### 1. No Rate Limiting on API
**File:** `src/app/api/optimize/route.ts`
**Severity:** Medium

The `/api/optimize` endpoint has no rate limiting. A single user could hammer the API and exhaust the MiniMax quota.

**Recommendation:** Add rate limiting middleware (e.g., Vercel Rate Limit, Upstash Rate Limit).

---

### 2. Hardcoded Year in Examples
**File:** `src/app/page.tsx` (line 196)
**Severity:** Low

```javascript
"The Best Places to Visit in 2026",
```

This will need manual update each year. Consider making it dynamic.

---

### 3. Hardcoded Copyright Year
**File:** `src/app/page.tsx` (line 285)
**Severity:** Low

```javascript
<p>© 2026 HeadlineAI. Built for content creators who mean business.</p>
```

Consider using `new Date().getFullYear()`.

---

### 4. API Key in .env.local Displayed
**File:** `.env.local` (line 3)
**Severity:** Informational

The actual API key is visible in the `.env.local` file. While this file is in `.gitignore`, anyone with repository access can see it. 

**Recommendation:** Rotate the key before production deployment. Use environment variables set via CI/CD or deployment platform, not checked-in files.

---

### 5. "Think Again" Variation Can Produce Awkward Headlines
**File:** `src/lib/minimax.ts` (line 169)
**Severity:** Low

```javascript
headline: `Think ${cleaned.split(' ').slice(0, 4).join(' ')}? Think Again.`,
```

For a headline like "Why You Should Learn to Code", this produces "Think Why You Should? Think Again." which is grammatically awkward.

---

### 6. Missing Loading State for "Get Pro" Button
**File:** `src/app/page.tsx` (line 216)
**Severity:** Low

The button shows "Loading..." when `isLoadingCheckout` is true, but the user gets no feedback if the checkout API fails silently (line 58-59 uses `alert()`).

---

## Security Assessment

| Check | Status | Notes |
|-------|--------|-------|
| API key exposure | **WARN** | Key in .env.local - rotate before prod |
| XSS vulnerability | PASS | React auto-escapes JSX output |
| SQL injection | N/A | No database |
| CSRF | PASS | No sensitive state mutations |
| Input validation | PASS | Headline length checked (max 200) |
| Rate limiting | FAIL | No protection against abuse |

---

## Test Scenarios to Verify

### Happy Path
1. Enter headline "10 Tips for Better Sleep" -> Submit -> Get 5 variations with scores
2. Click "Copy" on a variation -> Verify "Copied!" feedback
3. Click "Try Another Headline" -> Verify form resets
4. Enter "How to Save Money Fast" -> Verify "How to" variations have different angles
5. Click example button -> Verify headline populates input

### Edge Cases
1. Submit empty headline -> Should show validation error
2. Submit 201+ character headline -> Should show length error
3. Submit special characters: `<script>alert('xss')</script>` -> Should escape properly
4. Submit Chinese/Japanese/Arabic text -> Should handle gracefully (fallback may produce weird results)
5. Submit just "A" -> Should not crash (subject extraction handles this)

### Error Handling
1. Disconnect network -> Should show "Failed to generate variations" error
2. API returns 500 -> Should show user-friendly error message
3. MiniMax API key invalid -> Should fall back to local generation

### Pricing Flow (when Stripe is connected)
1. Click "Get Pro" -> Should redirect to Stripe checkout
2. Checkout success -> Should redirect to `/success?session_id=...`
3. Checkout cancel -> Should redirect back to homepage

### Banner Logic (after fix)
1. Generate 3 headlines -> Banner should appear
2. Click "Get Pro" -> Banner should remain visible
3. Generate another headline -> Banner should still be visible

---

## Summary

| Category | Count |
|----------|-------|
| Blocking Issues | 3 |
| Non-Blocking Issues | 6 |
| Security Warnings | 1 |

**Recommendation:** Fix the 3 blocking issues before launch. The stale closure bug guarantees the upgrade banner never shows, eliminating a key monetization path. The missing rate limiting could lead to unexpected API costs.
