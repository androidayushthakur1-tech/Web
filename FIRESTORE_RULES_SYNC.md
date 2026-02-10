# Firebase Security Rules Management Guide

## Problem
When deploying from the mobile app project, it overwrites the website's Firebase security rules, and vice versa.

## Solution
Both projects should use the SAME `firestore.rules` file with unified rules that support both platforms.

## Current Setup (CORRECT)
Your current rules already support both:
- Website admins: `adminUsers` collection
- Mobile app admins: `admins` collection
- Combined check: `isAnyAdmin()` function

## Best Practices

### 1. Single Source of Truth
Keep ONE master `firestore.rules` file in a shared location (like this website repo) and sync it to the mobile app project.

### 2. Git Setup
```bash
# In website repo (this one)
git add firestore.rules
git commit -m "Update shared Firestore rules"
git push

# In mobile app repo
git pull origin main  # If same repo
# OR manually copy the file if different repos
```

### 3. Deployment Checklist
Before deploying from ANY project:
1. ✅ Check `firestore.rules` is up to date
2. ✅ Test rules locally with emulator
3. ✅ Deploy with caution
4. ✅ Verify in Firebase Console after deployment

### 4. Firebase Console Check
After deployment, verify in Firebase Console:
1. Go to Firestore Database → Rules
2. Check that both `adminUsers` and `admins` collections have proper rules
3. Verify `isAnyAdmin()` function exists

## Sync Strategy

### Option 1: Symlink (Recommended for same machine)
```bash
# In mobile app project
ln -s /path/to/website/firestore.rules ./firestore.rules
```

### Option 2: Copy Script
Create `sync-rules.sh` in mobile app project:
```bash
#!/bin/bash
cp /path/to/website/firestore.rules ./firestore.rules
echo "Firestore rules synced from website project"
```

### Option 3: Git Submodule
If projects are in different repos, use Git submodules to share the rules file.

### Option 4: Pre-deploy Hook
In mobile app's `firebase.json`:
```json
{
  "firestore": {
    "rules": "firestore.rules",
    "predeploy": [
      "cp /path/to/website/firestore.rules ./firestore.rules"
    ]
  }
}
```

## Current Rules Support Both Platforms

Your current rules already work for both! They include:

✅ **Website Features:**
- Admin panel authentication (`adminUsers`)
- Contact form submissions
- Order management
- Service/package management
- Reviews and feedback
- Service providers
- Customer feedbacks

✅ **Mobile App Features:**
- App admin authentication (`admins`)
- User authentication
- FCM notifications
- Provider notifications
- Service provider assignments
- Platform feedbacks

✅ **Shared Features:**
- User profiles
- Orders (both platforms)
- Services catalog
- Categories
- Packages
- Reviews
- Carts
- Promo codes

## Emergency Recovery

If rules get overwritten:

1. **Restore from Git:**
```bash
git checkout HEAD -- firestore.rules
firebase deploy --only firestore:rules
```

2. **Restore from Firebase Console:**
- Go to Firestore Database → Rules
- Click "View History"
- Restore previous working version

3. **Restore from this file:**
- Copy the complete rules from `/home/ayush-thakur/Pictures/newraps/firestore.rules`
- Deploy to Firebase

## Testing Rules

Before deploying, test locally:

```bash
# Start Firebase emulator
firebase emulators:start

# Test from website
# Test from mobile app
# Verify both admin types work
```

## Deployment Commands

**From Website Project:**
```bash
firebase deploy --only firestore:rules
```

**From Mobile App Project:**
```bash
# First, sync rules from website
./sync-rules.sh  # or your chosen sync method

# Then deploy
firebase deploy --only firestore:rules
```

## Prevention

To prevent future overwrites:

1. **Always use the same Firebase project ID** in both `firebase.json` files
2. **Keep rules in sync** using one of the strategies above
3. **Test before deploy** using emulators
4. **Review changes** before deployment
5. **Enable version control** for rules in Firebase Console

## Monitoring

After deployment, verify:
```bash
# Check deployed rules
firebase firestore:rules:get

# Compare with local file
diff <(firebase firestore:rules:get) firestore.rules
```

---

**Important:** Your current `firestore.rules` file is already comprehensive and supports both platforms. The key is ensuring BOTH projects deploy the SAME rules file.
