# Firebase Services Setup - RAPSAPP

## Current Status

✅ **Total Services in Firebase**: 33 active services
✅ **Services are fetched from Firebase Firestore**, not from local JSON files
✅ **All pages use Firebase hooks** for real-time data

## How It Works

### 1. Firebase Hook (`useServices`)
Location: `src/hooks/useFirestoreServices.ts`

```typescript
export const useServices = () => {
  // Fetches all services from Firebase Firestore
  // Returns: { services, loading, error }
}
```

This hook is used across all pages:
- HomePage.tsx
- ServicesPage.tsx
- ServiceDetailPage.tsx
- AllServicesPage.tsx
- Header.tsx (for search functionality)

### 2. Service Count Display

**ServicesPage.tsx** now shows:
- **Without filters**: "Showing X of 33 total services"
- **With filters**: "X services found in [Category] (Y shown)"

The page uses **infinite scroll**:
- Initially loads 30 services
- Loads 10 more when you scroll down
- This improves performance for large service lists

### 3. Current Services in Firebase

All 33 services are active:
1. Light Fixture Installation (Electrical)
2. Deep Home Cleaning (Home Care)
3. Carpet Cleaning (Home Care)
4. Window Cleaning (Cleaning)
5. AC Gas Refilling (AC Repair)
6. Party Makeup (Beauty)
7. Bathroom Deep Cleaning (Home Care)
8. Tap Repair & Installation (Plumbing)
9. Furniture Assembly & Carpentry (Carpentry)
10. Carpet & Upholstery Cleaning (Home Care)
11. TV Repair (Repair)
12. Deep Cleaning Services (Home Care)
13. Hair Spa Treatment (Beauty)
14. Electrical Wiring & Repair (Repair)
15. Hydrating Facial Treatment (Appliance Repair)
16. Drain Cleaning (Plumbing)
17. Hair Cut & Styling (Beauty)
18. Kitchen Deep Cleaning (Home Care)
19. Manicure & Pedicure (Beauty)
20. Relaxing Massage Therapy (Wellness)
21. Bridal Makeup (Beauty)
22. Kitchen Cleaning (Home Care)
23. Wall Painting & Decoration (Repair)
24. Plumbing Repair & Maintenance (Repair)
25. AC Servicing (AC Repair)
26. Refrigerator Repair (Repair)
27. Water Tank Cleaning (Plumbing)
28. AC Repair (AC Repair)
29. Mobile Phone Repair (Repair)
30. Facial Treatment (Beauty)
31. Post-Construction Cleaning (Cleaning)
32. Washing Machine Repair (Repair)
33. Full House Cleaning (Cleaning)

## Verifying Service Count

Run this script to check Firebase services anytime:

```bash
npx tsx scripts/checkFirebaseServices.ts
```

This will show:
- Total services count
- Active vs inactive services
- List of all services with categories

## Data Flow

```
Firebase Firestore (services collection)
    ↓
useServices() hook
    ↓
React Components (HomePage, ServicesPage, etc.)
    ↓
Filtered & Displayed to Users
```

## Local JSON File

The `src/data/services.json` file contains:
- 10 services (outdated)
- This file is **NOT used** by the application
- Can be deleted or used for reference only

## Important Notes

1. **All data is from Firebase** - The application doesn't use local JSON for services
2. **Real-time updates** - Changes in Firebase reflect immediately on the website
3. **Active/Inactive filtering** - Services with `isActive: false` are automatically hidden
4. **Category counts** - Automatically calculated from active services in each category

## Adding New Services

To add services to Firebase:
1. Use Firebase Console: https://console.firebase.google.com
2. Go to Firestore Database
3. Navigate to `services` collection
4. Add new document with required fields:
   - name (string)
   - description (string)
   - category or categoryId (string)
   - price (number)
   - duration (string)
   - rating (number)
   - image (string - URL)
   - isActive (boolean - default: true)

## Troubleshooting

**Q: Why do I see fewer services than expected?**
A: Check if:
- Filters are applied (category, price range, search term)
- Services have `isActive: false` in Firebase
- Initial page only shows 30, scroll down for more

**Q: How to update service count display?**
A: The count updates automatically from Firebase. If it seems wrong:
1. Run `npx tsx scripts/checkFirebaseServices.ts` to verify actual count
2. Clear browser cache and reload
3. Check browser console for Firebase errors

## Search Functionality

The search bar in Header.tsx:
- Searches through all Firebase services
- Shows up to 8 suggestions
- Displays service image, name, category, and price
- Clicking a suggestion navigates directly to service detail page
