#!/bin/bash

# Firestore Rules Deploy Script for Mobile App
# ⚠️  WARNING: Always sync from website first!

set -e

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║         Firebase Firestore Rules Deploy (Mobile App)          ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if firestore.rules exists
if [ ! -f "firestore.rules" ]; then
    echo -e "${RED}❌ Error: firestore.rules not found!${NC}"
    exit 1
fi

echo -e "${GREEN}✓${NC} Found firestore.rules"
echo ""

# CRITICAL WARNING
echo -e "${RED}⚠️  WARNING: This will overwrite website rules!${NC}"
echo ""
echo "Did you sync from website first?"
echo "Run this command from website project:"
echo "  cd /home/ayush-thakur/Pictures/RAPSAPP && ./sync-rules.sh"
echo ""

read -p "Have you synced from website? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Please sync from website first!${NC}"
    echo ""
    echo "Steps:"
    echo "1. cd /home/ayush-thakur/Pictures/RAPSAPP"
    echo "2. ./sync-rules.sh"
    echo "3. Come back and run this script again"
    exit 0
fi

echo ""

# Show rules summary
echo "📋 Rules Summary:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
grep "match /" firestore.rules | sed 's/^[ \t]*//' | head -20
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Count rules
RULE_COUNT=$(grep -c "match /" firestore.rules || echo "0")
echo -e "${GREEN}✓${NC} Total collection rules: $RULE_COUNT"
echo ""

# Check for both admin types
HAS_WEBSITE_ADMIN=$(grep -c "adminUsers" firestore.rules || echo "0")
HAS_APP_ADMIN=$(grep -c "admins" firestore.rules || echo "0")

if [ "$HAS_WEBSITE_ADMIN" -gt 0 ] && [ "$HAS_APP_ADMIN" -gt 0 ]; then
    echo -e "${GREEN}✓${NC} Rules support BOTH website and mobile app admins"
else
    echo -e "${RED}❌ ERROR: Rules don't support both platforms!${NC}"
    echo ""
    echo "Your rules are missing either:"
    if [ "$HAS_WEBSITE_ADMIN" -eq 0 ]; then
        echo "  - Website admin support (adminUsers collection)"
    fi
    if [ "$HAS_APP_ADMIN" -eq 0 ]; then
        echo "  - Mobile app admin support (admins collection)"
    fi
    echo ""
    echo "You MUST sync from website project first!"
    echo "  cd /home/ayush-thakur/Pictures/RAPSAPP && ./sync-rules.sh"
    exit 1
fi

echo ""

# Final confirmation
echo -e "${YELLOW}⚠️  FINAL CHECK${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "This will deploy rules to Firebase and affect:"
echo "  • Website (RAPSAPP)"
echo "  • Mobile App (newraps)"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

read -p "Deploy these rules to Firebase? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo -e "${YELLOW}Deployment cancelled${NC}"
    exit 0
fi

echo ""
echo "🚀 Deploying Firestore rules..."
echo ""

# Deploy
if firebase deploy --only firestore:rules; then
    echo ""
    echo -e "${GREEN}✅ SUCCESS!${NC} Firestore rules deployed successfully"
    echo ""
    echo "📝 Next steps:"
    echo "1. Verify rules in Firebase Console"
    echo "2. Copy this firestore.rules to mobile app project"
    echo "3. Test from both website and mobile app"
    echo ""
else
    echo ""
    echo -e "${RED}❌ FAILED!${NC} Deployment failed"
    echo ""
    echo "Troubleshooting:"
    echo "1. Check Firebase CLI is installed: firebase --version"
    echo "2. Check you're logged in: firebase login"
    echo "3. Check project is selected: firebase use --add"
    exit 1
fi

# Show deployment info
echo "🔍 Deployment Info:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
firebase projects:list | head -5
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "✅ Done!"
