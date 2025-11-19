# Promo Codes System Guide

## Overview
RAPSAPP now features a secure, database-driven promo code system managed through the admin panel. Promo codes are no longer publicly visible and can only be created/edited by administrators.

## Features

### For Administrators
- **Create Promo Codes**: Generate new discount codes with customizable parameters
- **Edit Existing Codes**: Modify code details, discounts, expiry dates, etc.
- **Activate/Deactivate**: Toggle codes on/off without deleting them
- **Usage Tracking**: Monitor how many times each code has been used
- **Delete Codes**: Remove unwanted promo codes permanently

### For Customers
- **Apply Codes**: Enter promo codes during checkout for discounts
- **Validation**: Real-time validation with clear error messages
- **Auto-calculation**: Discount automatically applied to order total

## Admin Panel Access

### Navigate to Promo Codes
1. Log in to admin panel
2. Click **"Promo Codes"** in the sidebar navigation (Tag icon 🏷️)
3. View all existing promo codes

### Creating a New Promo Code

1. Click **"Create Promo Code"** button
2. Fill in the form:
   - **Promo Code*** (required): Uppercase code (e.g., SUMMER20)
   - **Description**: Brief explanation of the offer
   - **Discount Type*** (required): Percentage (%) or Flat Amount (₹)
   - **Discount Value*** (required): Amount/percentage off
   - **Minimum Order Value**: Order must be above this amount (0 = no minimum)
   - **Usage Limit**: Maximum number of times code can be used (0 = unlimited)
   - **Expiry Date**: When the code expires (optional)
   - **Active**: Whether code can currently be used
3. Click **"Create Promo Code"**

### Editing a Promo Code

1. Find the code in the list
2. Click **"Edit"** button
3. Modify any fields
4. Click **"Update Promo Code"**

### Quick Actions

- **Activate/Deactivate**: Click the checkmark/X icon in the code header
- **Delete**: Click the "Delete" button (requires confirmation)

## Promo Code Status Indicators

### Visual Indicators
- **Green Border**: Active and valid
- **Red Border**: Expired
- **Gray Border**: Inactive

### Status Badges
- **Inactive**: Code is deactivated
- **Expired**: Past expiry date
- **Limit Reached**: All uses consumed

## Database Structure

### Collection: `promoCodes`

```typescript
{
  code: string;              // Uppercase promo code
  discountType: 'percentage' | 'flat'; // Type of discount
  discountValue: number;     // Amount or percentage
  minOrderValue?: number;    // Minimum cart value (optional)
  usageLimit?: number;       // Max uses (optional)
  usedCount: number;         // Current usage count
  expiryDate?: string;       // ISO date string (optional)
  isActive: boolean;         // Can be used or not
  description?: string;      // Admin note (optional)
  createdAt: Timestamp;      // Creation date
  updatedAt: Timestamp;      // Last modification
}
```

## Customer Usage

### How Customers Apply Codes

1. **At Checkout**: Navigate to checkout page
2. **Enter Code**: Type promo code in the input field
3. **Apply**: Click "Apply" button
4. **Discount Applied**: See discount reflected in order total

### Validation Rules

Promo codes must pass these checks:
- ✅ Code exists in database
- ✅ Code is active (`isActive = true`)
- ✅ Not expired (if expiry date set)
- ✅ Usage limit not reached (if limit set)
- ✅ Cart meets minimum order value (if set)

### Error Messages

Customers see clear error messages:
- "Promo code not found"
- "This promo code has expired"
- "This promo code has reached its usage limit"
- "Minimum order value ₹XXX required"

## Usage Tracking

### Automatic Tracking
- When an order is placed with a promo code, `usedCount` increments automatically
- Applies to both COD and PhonePe payments
- Order stores promo code used and discount amount

### Order Data
Orders with promo codes include:
```typescript
payment: {
  method: string;
  status: string;
  subtotal: number;
  total: number;
  promoCode?: string;    // Code used
  discount?: number;     // Discount amount
}
```

## Best Practices

### Creating Effective Promo Codes

1. **Clear Names**: Use descriptive codes (WELCOME20, SUMMER50)
2. **Set Expiry Dates**: Prevent old codes from lingering
3. **Usage Limits**: Control budget impact with limits
4. **Minimum Orders**: Encourage larger purchases
5. **Test Codes**: Verify before announcing publicly

### Managing Codes

1. **Deactivate vs Delete**: Deactivate codes instead of deleting for history
2. **Monitor Usage**: Check usage counts regularly
3. **Seasonal Cleanup**: Remove expired codes periodically
4. **Documentation**: Use description field for internal notes

### Security Considerations

- ✅ Codes NOT visible in frontend code
- ✅ Validation happens server-side
- ✅ No hardcoded promo lists
- ✅ Admin-only management
- ✅ Firestore security rules should restrict write access

## Common Use Cases

### Welcome Discount
```
Code: WELCOME10
Type: Percentage
Value: 10
Description: "10% off first order"
Usage Limit: 1000
Min Order: 500
```

### Flash Sale
```
Code: FLASH50
Type: Flat
Value: 50
Description: "₹50 off - 24 hour flash sale"
Expiry: 2024-12-31
Usage Limit: 100
```

### VIP Codes
```
Code: VIP100
Type: Flat
Value: 100
Description: "Exclusive VIP customer discount"
No expiry, No limit
Min Order: 1000
```

### Seasonal Promotion
```
Code: SUMMER20
Type: Percentage
Value: 20
Description: "Summer special - 20% off all services"
Expiry: 2024-08-31
Min Order: 0
```

## Technical Implementation

### Frontend (CheckoutPage)
- Queries Firestore `promoCodes` collection
- Validates all conditions
- Calculates discount (percentage or flat)
- Applies to order total
- Stores in order document
- Increments `usedCount` on success

### Admin Panel (PromoCodesView)
- Full CRUD operations
- Real-time updates
- Toast notifications
- Form validation
- Status indicators
- Batch operations ready

### Database Operations
```typescript
// Create
await addDoc(collection(db, 'promoCodes'), promoData);

// Update
await updateDoc(doc(db, 'promoCodes', id), updatedData);

// Delete
await deleteDoc(doc(db, 'promoCodes', id));

// Query
const q = query(
  collection(db, 'promoCodes'),
  where('code', '==', code),
  where('isActive', '==', true)
);
```

## Firestore Security Rules

Recommended rules for `promoCodes` collection:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /promoCodes/{promoId} {
      // Anyone can read active promo codes (for validation)
      allow read: if true;
      
      // Only admins can create/update/delete
      allow write: if request.auth != null && 
                      exists(/databases/$(database)/documents/adminUsers/$(request.auth.uid));
    }
  }
}
```

## Troubleshooting

### Code Not Working
1. Check if code is active
2. Verify expiry date
3. Check usage limit
4. Confirm minimum order met
5. Ensure code is uppercase

### Usage Count Not Incrementing
1. Check order creation logs
2. Verify promo code exists in order
3. Check Firestore permissions
4. Review increment logic in code

### Admin Panel Issues
1. Clear browser cache
2. Check admin authentication
3. Verify Firestore connection
4. Check console for errors

## Future Enhancements

Potential improvements:
- [ ] User-specific codes (one code per user)
- [ ] Category-specific codes (only for certain services)
- [ ] Stacking multiple codes
- [ ] Referral codes
- [ ] Auto-generated codes
- [ ] Email promo campaigns
- [ ] A/B testing different codes
- [ ] Analytics dashboard for promo performance

## Support

For issues or questions:
- Check Firebase console for database errors
- Review browser console for frontend errors
- Verify admin permissions
- Test in incognito mode to rule out cache issues

---

**Last Updated**: December 2024  
**Version**: 1.0  
**Platform**: RAPSAPP
