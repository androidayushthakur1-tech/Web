# Quick Start Guide: Managing Homepage Categories

## 🎯 Goal
Control which service categories appear on your homepage's "Popular Services" section.

---

## 📋 Step-by-Step Instructions

### Step 1: Access Categories Management
1. Go to **Admin Panel** (http://localhost:3001/admin)
2. Click on **"Categories"** in the left sidebar
3. You'll see your categories in table view by default

### Step 2: Enable Categories for Homepage
Look at the **"Show on Homepage"** column in the table. Each category has a toggle switch:

- 🟢 **Green Toggle** = Category IS shown on homepage
- ⚪ **Gray Toggle** = Category is NOT shown on homepage

**To Show a Category on Homepage:**
- Click the gray toggle → It turns green ✅
- Services from this category will now appear in the homepage popular services section

**To Hide a Category from Homepage:**
- Click the green toggle → It turns gray ❌
- Services from this category will be hidden from homepage

### Step 3: Add New Category (Optional)
1. Click **"+ Add Category"** button (top right)
2. Fill in the form:
   - **Name**: Category name (e.g., "Beauty", "Home Care")
   - **Description**: Brief description
   - **Icon URL**: URL to icon image
   - **Image URL**: URL to category image
   - ✅ Check **"Show this category on homepage popular services"** if you want it on homepage
3. Click **"Create"**

### Step 4: Edit Existing Category
1. Click the **blue Edit button** (pencil icon) next to any category
2. Modify the details
3. Check/uncheck the **"Show this category on homepage popular services"** checkbox
4. Click **"Update"**

---

## 🔍 How It Works

### Homepage Display Logic:
```
Homepage "Popular Services" shows:
- Services with "Popular" tag ✓
- AND belonging to categories with "Show on Homepage" enabled ✓
```

### Example Scenario:

**Your Categories:**
- Beauty (Homepage: ON 🟢)
- Home Care (Homepage: ON 🟢)
- Repair (Homepage: OFF ⚪)
- Cleaning (Homepage: OFF ⚪)

**Result:**
- Homepage will show: Popular services from Beauty & Home Care only
- Homepage will hide: All Repair & Cleaning services (even if marked as popular)

---

## 💡 Tips

### ✅ Best Practices:
1. **Enable 3-5 categories** for homepage (not too many, not too few)
2. **Choose your most popular categories** that generate most bookings
3. **Update seasonally** (e.g., enable "AC Repair" in summer)
4. **Keep descriptions short** and customer-friendly

### ⚠️ Important Notes:
- Services must have **"Popular" tag** to appear on homepage
- Services must belong to **enabled categories**
- Changes are **instant** - no page refresh needed
- Use **Table View** for bulk management, **Grid View** for visual overview

---

## 🎨 View Modes

### Table View (Recommended for Management)
- See all categories at once
- Quick toggle switches
- Easy to scan and manage
- Shows: Category | Description | Homepage Toggle | Actions

### Grid View (Better for Visual Preview)
- Card-based layout
- Shows category images
- Better for viewing, less efficient for editing
- Use for checking how categories look

**Switch Views:** Click the List/Grid icons in the top right

---

## 🚨 Troubleshooting

### Problem: "Category not showing on homepage"
**Solution:**
1. ✓ Check if toggle is green (enabled)
2. ✓ Verify services in that category have "Popular" tag
3. ✓ Refresh homepage to see changes

### Problem: "No categories showing at all"
**Solution:**
1. Enable at least 1 category
2. Make sure that category has popular services
3. Check if services have proper category name match

### Problem: "Can't find toggle switch"
**Solution:**
1. Make sure you're in **Table View** (not Grid View)
2. Look in the **"Show on Homepage"** column (center of table)

---

## 📊 Quick Reference

| Action | Button/Location | Result |
|--------|----------------|--------|
| Enable for Homepage | Green toggle in table | Category services appear on homepage |
| Disable from Homepage | Gray toggle in table | Category services hidden from homepage |
| Add New Category | "+ Add Category" (top right) | Create new category |
| Edit Category | Blue pencil icon | Modify category details |
| Delete Category | Red trash icon | Remove category |
| Switch View | List/Grid icons (top right) | Change between table and grid |

---

## 🎥 Visual Guide

```
Admin Panel → Categories Tab
┌─────────────────────────────────────────────────────────┐
│  Categories Management          [List] [Grid]  [+ Add]  │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  Category     Description       Homepage    Actions      │
│  ───────────  ─────────────     ────────    ───────      │
│  [img] Beauty  Beauty services  [🟢 ON]    [✏️] [🗑️]   │
│  [img] Repair  Repair services  [⚪ OFF]   [✏️] [🗑️]   │
│  [img] Cleaning Clean services  [🟢 ON]    [✏️] [🗑️]   │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

---

## 📞 Need Help?

If you need assistance:
1. Check this guide first
2. Review the IMPLEMENTATION_SUMMARY.md for technical details
3. Check browser console for any errors (F12)

---

**Last Updated**: October 27, 2025
**Version**: 1.0
**Compatibility**: RAPSAPP Admin Panel v1.0+
