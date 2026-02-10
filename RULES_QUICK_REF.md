# 🔥 Firebase Rules - Quick Reference

## ⚠️ CRITICAL: App Project Overwrites Website Rules!

Every time you deploy from this project, it **replaces** the website's security rules.

## Emergency Commands

```bash
# 1. ALWAYS sync rules from website FIRST
cd /home/ayush-thakur/Pictures/RAPSAPP && ./sync-rules.sh

# 2. Then deploy safely
cd /home/ayush-thakur/Pictures/newraps && ./deploy-rules.sh

# 3. Emergency restore from git
git checkout HEAD~1 firestore.rules && firebase deploy --only firestore:rules
```

## ⚠️ Before Every Deployment

✅ **MANDATORY STEPS:**

1. **Sync First**: Run `sync-rules.sh` from website project
2. **Review**: Check differences shown by the script
3. **Test**: `firebase emulators:start --only firestore`
4. **Deploy**: Run `./deploy-rules.sh` (asks for confirmation)
5. **Verify**: Test both website admin panel AND mobile app

## Current Admin System

Your rules support BOTH platforms:

- **Website Admins**: `adminUsers` collection (`isAdmin()` function)
- **App Admins**: `admins` collection (`isSuperAdmin()` function)
- **Unified Access**: `isAnyAdmin()` returns true for either type

## Files Location

- **Source of Truth**: `/home/ayush-thakur/Pictures/RAPSAPP/firestore.rules` ← Website rules
- **This Project**: `/home/ayush-thakur/Pictures/newraps/firestore.rules` ← Must sync from website!

## ❌ Don't Do This

```bash
# NEVER deploy without syncing first:
firebase deploy                              # ❌ Will overwrite website rules!
firebase deploy --only firestore:rules       # ❌ Same problem!
firebase deploy --except functions           # ❌ Still includes rules!
```

## ✅ Always Do This

```bash
# Step 1: Sync from website (in RAPSAPP directory)
cd /home/ayush-thakur/Pictures/RAPSAPP
./sync-rules.sh

# Step 2: Deploy from app (in newraps directory)
cd /home/ayush-thakur/Pictures/newraps
./deploy-rules.sh
```

## Helper Scripts

This project has a deployment script that:
- ✓ Shows rules summary
- ✓ Confirms both admin types exist
- ✓ Asks for confirmation before deploying
- ✓ Displays deployment status

```bash
./deploy-rules.sh
```

## Quick Check

Verify rules support both platforms:

```bash
# Check for both admin types
grep -n "adminUsers\|admins" firestore.rules

# Should show:
# - isAdmin() checking adminUsers collection
# - isSuperAdmin() checking admins collection
# - isAnyAdmin() using both
```

## 🆘 If You Forgot to Sync

1. **Don't panic!** Website rules are in git history
2. Go to RAPSAPP project: `cd /home/ayush-thakur/Pictures/RAPSAPP`
3. Restore: `git checkout HEAD firestore.rules`
4. Deploy: `./deploy-rules.sh`
5. Then sync back to app: `./sync-rules.sh`

---

**See Also:**
- Website project has full documentation: `/home/ayush-thakur/Pictures/RAPSAPP/FIREBASE_RULES_MANAGEMENT.md`
- This file is a quick reference for app developers
