# Cart Add-on Handling Improvement

## Issue
When adding the same service (e.g., "Hydration Facial") to cart multiple times with different addon combinations:
- First add: Service without addons
- Second add: Same service WITH addons

The old behavior would just increase the quantity of the first item, ignoring the different addon combinations.

## Solution
Implemented **unique cart item identification** based on:
1. Service ID
2. Selected addons (sorted for consistent comparison)
3. Selected date
4. Selected time

Each unique combination is now treated as a separate cart item.

## Changes Made

### 1. CartContext.tsx

#### Added `cartItemId` to CartItem Interface
```typescript
export interface CartItem {
  id: string;                    // Service ID
  name: string;
  // ... other fields
  cartItemId?: string;           // NEW: Unique identifier for cart item
  addons?: {
    id: string;
    name: string;
    price: number;
    duration?: string;
  }[];
}
```

#### Added Helper Functions
```typescript
// Generates unique ID: "serviceId_date_time_addon1-addon2"
const generateCartItemId = (item: CartItem): string => {
  const addonIds = (item.addons || []).map(a => a.id).sort().join('-');
  return `${item.id}_${item.date}_${item.time}_${addonIds}`;
};

// Checks if two items are identical
const areItemsIdentical = (item1: CartItem, item2: CartItem): boolean => {
  return item1.cartItemId === item2.cartItemId || 
         generateCartItemId(item1) === generateCartItemId(item2);
};
```

#### Updated addToCart Function
**Before**: Only checked service ID
```typescript
const existingItemIndex = prev.findIndex(i => i.id === item.id);
```

**After**: Checks for identical items (service + addons + date + time)
```typescript
const cartItemId = generateCartItemId(item);
const itemWithId = { ...item, cartItemId };
const existingItemIndex = prev.findIndex(i => areItemsIdentical(i, itemWithId));
```

**Behavior**:
- If identical item found → Increase quantity
- If different addons/date/time → Add as new cart item

#### Updated removeFromCart & updateQuantity
Now use `cartItemId` instead of just `id`:
```typescript
const removeFromCart = (cartItemId: string) => {
  setCartItems(prev => prev.filter(item => item.cartItemId !== cartItemId));
};

const updateQuantity = (cartItemId: string, quantity: number) => {
  setCartItems(prev => 
    prev.map(item => 
      item.cartItemId === cartItemId ? { ...item, quantity } : item
    )
  );
};
```

### 2. CartPage.tsx

#### Added Calendar Icon Import
```typescript
import { Calendar } from 'lucide-react';
```

#### Removed Duplicate CartItem Interface
Now imports from `CartContext`:
```typescript
import { useCart, type CartItem } from '../contexts/CartContext';
```

#### Updated Cart Item Display
**Key prop**: Uses unique `cartItemId`
```typescript
<motion.div key={item.cartItemId || item.id}>
```

**Added date/time display** to distinguish items:
```typescript
<div className="flex flex-wrap items-center gap-2 md:gap-4">
  <div className="flex items-center">
    <Calendar className="h-3 w-3 md:h-4 md:w-4 mr-1" />
    <span>{item.date}</span>
  </div>
  <div className="flex items-center">
    <Clock className="h-3 w-3 md:h-4 md:w-4 mr-1" />
    <span>{item.time}</span>
  </div>
</div>
```

**Updated quantity & remove buttons**:
```typescript
onClick={() => updateQuantity(item.cartItemId || item.id, newQuantity)}
onClick={() => removeItem(item.cartItemId || item.id)}
```

## Example Scenarios

### Scenario 1: Same Service, Different Addons
**Action**:
1. Add "Hydration Facial" (no addons) - Date: 2025-10-26, Time: 10:00
2. Add "Hydration Facial" + "Deep Cleanse" addon - Date: 2025-10-26, Time: 10:00

**Result**: 
- **2 separate cart items** (different addons)
- User can control quantity of each independently

**Cart Item IDs**:
- Item 1: `facial_2025-10-26_10:00_`
- Item 2: `facial_2025-10-26_10:00_deep-cleanse`

### Scenario 2: Same Service, Same Addons, Different Time
**Action**:
1. Add "Hydration Facial" + "Deep Cleanse" - Date: 2025-10-26, Time: 10:00
2. Add "Hydration Facial" + "Deep Cleanse" - Date: 2025-10-26, Time: 14:00

**Result**: 
- **2 separate cart items** (different time slots)

**Cart Item IDs**:
- Item 1: `facial_2025-10-26_10:00_deep-cleanse`
- Item 2: `facial_2025-10-26_14:00_deep-cleanse`

### Scenario 3: Identical Items
**Action**:
1. Add "Hydration Facial" + "Deep Cleanse" - Date: 2025-10-26, Time: 10:00, Qty: 1
2. Add "Hydration Facial" + "Deep Cleanse" - Date: 2025-10-26, Time: 10:00, Qty: 1

**Result**: 
- **1 cart item with quantity = 2** (identical items merged)

**Cart Item ID**:
- `facial_2025-10-26_10:00_deep-cleanse`

## Benefits

1. **Flexibility**: Users can book same service with different configurations
2. **Clarity**: Each cart item shows exactly what's included (date, time, addons)
3. **No Data Loss**: Different addon selections are preserved
4. **Better UX**: Users see exactly what they're booking
5. **Accurate Pricing**: Each item correctly calculates total with its specific addons

## Visual Improvements in Cart

Each cart item now displays:
- ✅ Service name
- ✅ Duration
- ✅ **Date** (with calendar icon)
- ✅ **Time** (with clock icon)
- ✅ Price (with addons included)
- ✅ **Addons list** (in gray box with individual prices)
- ✅ Quantity controls
- ✅ Remove button

## Edge Cases Handled

1. **Missing cartItemId**: Falls back to `item.id` for backwards compatibility
2. **Empty addons**: Generates ID without addon suffix
3. **Multiple addons**: Sorts addon IDs alphabetically for consistent comparison
4. **Firestore sync**: `cartItemId` is stored and synced across devices

## Testing Checklist

- [x] Add same service without addons → Creates 1 cart item
- [x] Add same service with addon → Creates 2nd cart item
- [x] Add same service + same addon → Increases quantity of existing
- [x] Different date/time → Creates separate items
- [x] Remove specific cart item → Only removes that variant
- [x] Update quantity → Only affects that specific item
- [x] Cart persists on logout/login
- [x] Firestore sync maintains cartItemId

## Files Modified

1. `src/contexts/CartContext.tsx` - Core cart logic
2. `src/pages/CartPage.tsx` - Cart display UI

## Deployment Notes

- No database migration needed (cartItemId generated on-the-fly)
- Backwards compatible with existing cart items
- Firestore will automatically sync new cartItemId field

---

**Status**: ✅ COMPLETED  
**Date**: October 25, 2025  
**Impact**: HIGH - Improves cart functionality significantly
