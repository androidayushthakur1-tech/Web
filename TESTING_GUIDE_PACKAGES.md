# Testing Guide - Packages Feature

## 🧪 Test Checklist

### Step 1: Verify Services are Added
Before adding packages, make sure you have services in the database:

1. Go to http://localhost:3001/admin
2. Navigate to **Services** section
3. Click **"Add 35+ Services"** button
4. Wait for green success toast
5. Verify services appear in the table

### Step 2: Add Packages

1. Navigate to **Packages** section
2. Click **"Add 5 Packages"** button (green button)
3. Confirm the action in browser dialog
4. Observe the notifications:
   - Blue info toast: "Adding packages... Please wait"
   - Green success toast: "Successfully added X packages! (Skipped: Y, Errors: Z)"
5. Packages should appear in the list

### Step 3: Verify Package Data

Check each package has:
- ✅ Package name
- ✅ Description
- ✅ 5 service IDs linked
- ✅ Price with discount
- ✅ Savings amount
- ✅ Images
- ✅ Tags (Popular, Featured, etc.)

### Step 4: Test Toast Notifications

Try these actions and verify toasts:

| Action | Expected Toast | Auto-Close |
|--------|---------------|------------|
| Add package | Green success | 5 seconds |
| Edit package | Green success | 5 seconds |
| Delete package | Green success | 5 seconds |
| Validation error | Yellow warning | 5 seconds |
| Server error | Red error | 5 seconds |
| Bulk import start | Blue info | 5 seconds |

### Step 5: Test Package Detail Page

1. Go to home page: http://localhost:3001/
2. Find package in packages section
3. Click on package card
4. On detail page:
   - Select date and time
   - Click "Add to Cart"
   - Verify green success toast appears
   - Toast should **auto-close after 3 seconds**
   - Try without date/time → red error toast (3 seconds)

### Step 6: Verify Auto-Close Timing

**Admin Panel (Packages View):**
- All toasts close after **5 seconds**
- Can be manually closed with X button

**Package Detail Page:**
- All toasts close after **3 seconds**
- Manual close button available

## 🐛 Troubleshooting

### Problem: "No matching services found"
**Solution:** Make sure you've added services first using "Add 35+ Services" button

### Problem: Packages already exist
**Solution:** Check console logs - it will skip existing packages and show count in toast

### Problem: Toast not appearing
**Solution:** 
1. Check browser console for errors
2. Verify ToastContainer is rendered
3. Check if toast hook is imported correctly

### Problem: Auto-close not working
**Solution:**
- Toasts have built-in 5-second (admin) or 3-second (detail page) auto-dismiss
- Check framer-motion animations are working
- Verify setTimeout is not being cleared prematurely

## ✅ Expected Results

After successful testing, you should have:

1. **5 Packages in Database:**
   - Complete Home Makeover
   - Bride-to-Be Beauty Package
   - Tech Repair Combo
   - Fresh Start Cleaning Bundle
   - Homeowner Essential Care

2. **Toast Notifications Working:**
   - Success (green)
   - Error (red)
   - Warning (yellow)
   - Info (blue)
   - All auto-dismiss correctly

3. **No Console Errors**

4. **Admin Panel Features:**
   - Bulk import button
   - Individual add/edit/delete
   - Search functionality
   - All with toast feedback

## 📊 Package Statistics

After import, you should see:
- Total Packages: 5
- Total Services Linked: 25 (5 per package)
- Total Savings Offered: ₹11,280
- Average Package Price: ₹4,299
- Price Range: ₹2,999 - ₹5,999

---

**Ready to Test!** 🚀

Open http://localhost:3001/admin and start testing the packages feature.
