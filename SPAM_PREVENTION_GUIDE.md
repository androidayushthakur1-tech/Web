# Spam Prevention & Security Guide

## Overview
RAPSAPP now includes comprehensive spam prevention and rate limiting to protect against abuse, bot attacks, and malicious users.

## Features Implemented

### 1. Rate Limiting

**What is it?**  
Rate limiting restricts how frequently users can perform actions, preventing spam and abuse.

**Applied To:**
- ✅ Order placement (3 attempts per minute)
- ✅ Promo code validation (10 attempts per 5 minutes)
- ✅ Contact form submissions (3 attempts per 5 minutes)
- ✅ Feedback submissions (5 attempts per 10 minutes)
- ✅ Login attempts (5 attempts per 15 minutes - future)
- ✅ Signup attempts (3 attempts per hour - future)

**How It Works:**
```typescript
// Check rate limit before action
const rateLimitCheck = checkRateLimit(userId, 'ORDER_PLACEMENT');
if (!rateLimitCheck.allowed) {
  showError(rateLimitCheck.message);
  return;
}
```

### 2. Spam Detection

**Content Analysis:**
- Detects excessive character repetition
- Identifies too many URLs
- Flags spam keywords (casino, viagra, lottery, etc.)
- Checks for excessive capitalization
- Detects too many special characters

**Form Validation:**
- Email format validation
- Indian phone number validation (10 digits, 6-9 prefix)
- Message length checks (min 10, max 5000 chars)
- Name validation
- Address validation

**How It Works:**
```typescript
const spamCheck = validateFormSubmission({
  name, email, phone, message, subject
});

if (!spamCheck.isValid) {
  showErrors(spamCheck.errors);
  return;
}
```

### 3. Device Fingerprinting

For anonymous users (not logged in), a device fingerprint is generated based on:
- User agent
- Language
- Screen resolution
- Color depth
- Timezone offset
- Hardware capabilities

This allows rate limiting even for non-authenticated users.

## Rate Limit Configurations

### Order Placement
```typescript
{
  maxAttempts: 3,
  windowMs: 60 * 1000, // 1 minute
  blockDurationMs: 5 * 60 * 1000 // 5 minutes
}
```
**Behavior:**  
- 3 orders per minute allowed
- After 3 attempts, blocked for 5 minutes
- Prevents bulk order spam

### Promo Code Validation
```typescript
{
  maxAttempts: 10,
  windowMs: 5 * 60 * 1000, // 5 minutes
}
```
**Behavior:**  
- 10 promo code checks per 5 minutes
- Prevents brute-force code guessing

### Contact Form
```typescript
{
  maxAttempts: 3,
  windowMs: 5 * 60 * 1000, // 5 minutes
  blockDurationMs: 15 * 60 * 1000 // 15 minutes
}
```
**Behavior:**  
- 3 submissions per 5 minutes
- After limit, blocked for 15 minutes

### Feedback Form
```typescript
{
  maxAttempts: 5,
  windowMs: 10 * 60 * 1000, // 10 minutes
  blockDurationMs: 30 * 60 * 1000 // 30 minutes
}
```
**Behavior:**  
- 5 feedbacks per 10 minutes
- After limit, blocked for 30 minutes

## User Experience

### Rate Limit Messages

Users see clear, friendly messages when rate limited:

**Examples:**
- "Too many order attempts. Please try again in 5 minutes."
- "Rate limit exceeded. Please try again in 3 minutes."
- "Too many promo code attempts. Please wait."

**Visual Indicators:**
- Error toast notifications
- Red error messages
- Clear time until retry

### Error Handling

**For Spam Detection:**
- "Message is too short"
- "Invalid email format"
- "Invalid phone number format"
- "Spam detected: Excessive character repetition"
- "Too many URLs detected"

**For Rate Limiting:**
- Shows remaining attempts
- Shows time until reset
- Shows block duration if blocked

## Technical Implementation

### Files Created

1. **`src/utils/rateLimiter.ts`**
   - RateLimiter class
   - Predefined configurations
   - Helper functions
   - Device fingerprinting

2. **`src/utils/spamDetection.ts`**
   - Spam detection algorithms
   - Form validation
   - Input sanitization
   - Email/phone validators

### Integration Points

**CheckoutPage.tsx:**
```typescript
// Rate limit order placement
const rateLimitCheck = checkRateLimit(auth.user.uid, 'ORDER_PLACEMENT');
if (!rateLimitCheck.allowed) {
  showToastMessage(rateLimitCheck.message, 'error');
  return;
}

// Rate limit promo code attempts
const userId = auth.user?.uid || getDeviceFingerprint();
const rateLimitCheck = checkRateLimit(userId, 'PROMO_CODE_CHECK');
```

**ContactPage.tsx:**
```typescript
// Rate limiting
const rateLimitCheck = checkRateLimit(userId, 'CONTACT_FORM');

// Spam detection
const spamCheck = validateFormSubmission({
  name, email, phone, message, subject
});
```

**PlatformFeedbackModal.tsx:**
```typescript
// Rate limit feedback submissions
const rateLimitCheck = checkRateLimit(userId, 'FEEDBACK_FORM');
```

## Storage and Cleanup

### In-Memory Storage
- Rate limit data stored in memory (Map)
- Automatic cleanup every 5 minutes
- Entries older than 1 hour removed
- No database overhead

### Reset Mechanism
```typescript
// Manual reset (if needed)
resetRateLimit(userId, 'ORDER_PLACEMENT');
```

## Security Best Practices

### Client-Side Protection
- ✅ Rate limiting
- ✅ Spam detection
- ✅ Input sanitization
- ✅ Device fingerprinting

### Server-Side (Recommended)
- ⚠️ Firestore security rules (next step)
- ⚠️ Cloud Functions for validation
- ⚠️ CAPTCHA for suspicious activity
- ⚠️ IP-based rate limiting

## Testing Rate Limits

### Manual Testing

1. **Test Order Rate Limit:**
   - Place 3 orders quickly
   - 4th attempt should be blocked
   - Wait 5 minutes, should work again

2. **Test Promo Code Limit:**
   - Try 10 invalid codes
   - 11th attempt should be blocked
   - Wait 5 minutes, should work again

3. **Test Contact Form:**
   - Submit form 3 times quickly
   - 4th submission blocked
   - Wait 15 minutes, should work again

### Automated Testing
```typescript
import { checkRateLimit } from './utils/rateLimiter';

// Test rate limiting
for (let i = 0; i < 5; i++) {
  const result = checkRateLimit('test-user', 'ORDER_PLACEMENT');
  console.log(`Attempt ${i + 1}:`, result.allowed);
}
```

## Monitoring and Analytics

### What to Monitor
- Rate limit hit frequency
- Blocked users
- Spam detection triggers
- Failed validation attempts

### Logging
```typescript
// Log rate limit violations
if (!rateLimitCheck.allowed) {
  console.warn('Rate limit exceeded:', {
    userId,
    action,
    remaining: rateLimitCheck.remaining,
    resetAt: new Date(rateLimitCheck.resetAt)
  });
}

// Log spam detection
if (!spamCheck.isValid) {
  console.warn('Spam detected:', {
    userId,
    errors: spamCheck.errors
  });
}
```

## Customization

### Adjust Rate Limits

Edit `src/utils/rateLimiter.ts`:
```typescript
export const RateLimitConfigs = {
  ORDER_PLACEMENT: {
    maxAttempts: 5, // Change from 3
    windowMs: 2 * 60 * 1000, // Change to 2 minutes
    blockDurationMs: 10 * 60 * 1000 // Change to 10 minutes
  }
};
```

### Add New Rate Limits

```typescript
// Add to RateLimitConfigs
NEW_ACTION: {
  maxAttempts: 10,
  windowMs: 60 * 1000,
  blockDurationMs: 5 * 60 * 1000
}

// Use in component
const check = checkRateLimit(userId, 'NEW_ACTION');
```

### Adjust Spam Detection

Edit `src/utils/spamDetection.ts`:
```typescript
// Add custom keywords
const spamKeywords = [
  ...existingKeywords,
  'your-custom-keyword',
  'another-keyword'
];

// Adjust thresholds
if (isTooShort(message, 20)) { // Change from 10
  errors.push('Message is too short');
}
```

## Future Enhancements

### Planned Features
- [ ] CAPTCHA integration (Google reCAPTCHA v3)
- [ ] IP-based rate limiting
- [ ] Machine learning spam detection
- [ ] Admin dashboard for monitoring
- [ ] Automatic ban system for repeat offenders
- [ ] Whitelist/blacklist management
- [ ] Real-time alerts for admins

### CAPTCHA Integration (Future)
```typescript
// Add to forms
const captchaToken = await grecaptcha.execute('site-key', {
  action: 'submit'
});

// Verify server-side
const isHuman = await verifyCaptcha(captchaToken);
```

### IP Rate Limiting (Future)
Would require server-side implementation:
```typescript
// Cloud Function
export const checkIPLimit = functions.https.onCall(async (data, context) => {
  const ip = context.rawRequest.ip;
  const limit = await checkIPRateLimit(ip);
  return { allowed: limit.allowed };
});
```

## Troubleshooting

### "Rate limit exceeded" but user didn't do anything
- Check device fingerprint conflicts
- Clear browser cache
- Verify rate limit window hasn't expired
- Check for multiple tabs/windows

### Spam detection false positives
- Adjust spam keyword list
- Tune detection thresholds
- Whitelist specific patterns
- Add manual override for admins

### Rate limits not working
- Check browser console for errors
- Verify imports are correct
- Ensure userId is being passed
- Check rate limiter initialization

## Performance Considerations

### Memory Usage
- Typical entry: ~100 bytes
- 1000 users: ~100 KB
- 10,000 users: ~1 MB
- Negligible impact

### Cleanup
- Automatic every 5 minutes
- Removes entries older than 1 hour
- No manual intervention needed

### Scalability
- Client-side rate limiting scales with users
- No server load
- Consider server-side for production scale

## Best Practices

### For Developers
1. Always add rate limiting to new forms
2. Use appropriate window and block durations
3. Provide clear error messages
4. Log rate limit violations
5. Test thoroughly

### For Users
1. Don't refresh pages repeatedly
2. Wait for form submissions to complete
3. Don't spam buttons
4. Contact support if legitimately blocked

### For Admins
1. Monitor rate limit hits
2. Adjust limits based on usage
3. Investigate suspicious patterns
4. Maintain whitelist for VIP users
5. Regular security audits

## Support

### For Rate Limit Issues
1. Check user ID in console
2. Verify rate limit configuration
3. Check browser storage
4. Test in incognito mode

### For Spam Detection Issues
1. Review spam detection logs
2. Test with sample data
3. Adjust detection sensitivity
4. Add exceptions if needed

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Platform**: RAPSAPP  
**Status**: ✅ Active
