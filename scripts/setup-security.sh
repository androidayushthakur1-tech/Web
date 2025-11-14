#!/bin/bash

# ============================================
# RAPSAPP Security Setup Script
# ============================================
# This script helps secure your RAPSAPP installation
# by removing sensitive files from git and deploying security rules
# ============================================

echo "🔒 RAPSAPP Security Setup Starting..."
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# ============================================
# Step 1: Remove .env files from git
# ============================================
echo "📋 Step 1: Removing .env files from git history..."
echo ""

if git ls-files .env &> /dev/null || git ls-files .env.production &> /dev/null; then
    echo -e "${YELLOW}⚠️  .env files found in git repository${NC}"
    echo "Removing .env and .env.production from git..."
    
    git rm --cached .env 2>/dev/null || true
    git rm --cached .env.production 2>/dev/null || true
    
    echo -e "${GREEN}✅ .env files removed from git index${NC}"
    echo "Next steps:"
    echo "1. Commit the changes: git commit -m 'Remove environment files from repository'"
    echo "2. Push to remote: git push origin main"
    echo ""
    echo -e "${RED}⚠️  IMPORTANT: After pushing, you must rotate all API keys!${NC}"
    echo "   - Generate new Firebase API keys"
    echo "   - Generate new PhonePe SALT_KEY"
    echo ""
else
    echo -e "${GREEN}✅ .env files not in git repository${NC}"
    echo ""
fi

# ============================================
# Step 2: Check .gitignore
# ============================================
echo "📋 Step 2: Checking .gitignore configuration..."
echo ""

if grep -q "^.env$" .gitignore; then
    echo -e "${GREEN}✅ .gitignore is properly configured${NC}"
else
    echo -e "${YELLOW}⚠️  Adding .env to .gitignore${NC}"
    echo ".env" >> .gitignore
    echo -e "${GREEN}✅ .gitignore updated${NC}"
fi
echo ""

# ============================================
# Step 3: Verify .env.example exists
# ============================================
echo "📋 Step 3: Checking .env.example template..."
echo ""

if [ -f ".env.example" ]; then
    echo -e "${GREEN}✅ .env.example template exists${NC}"
else
    echo -e "${RED}❌ .env.example not found${NC}"
    echo "Create .env.example from .env with placeholder values"
fi
echo ""

# ============================================
# Step 4: Deploy Firestore Security Rules
# ============================================
echo "📋 Step 4: Deploying Firestore Security Rules..."
echo ""

if command -v firebase &> /dev/null; then
    echo "Deploying security rules to Firebase..."
    firebase deploy --only firestore:rules
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Firestore security rules deployed successfully${NC}"
    else
        echo -e "${RED}❌ Failed to deploy security rules${NC}"
        echo "Run manually: firebase deploy --only firestore:rules"
    fi
else
    echo -e "${YELLOW}⚠️  Firebase CLI not found${NC}"
    echo "Install Firebase CLI: npm install -g firebase-tools"
    echo "Then run: firebase deploy --only firestore:rules"
fi
echo ""

# ============================================
# Step 5: Deploy Cloud Functions
# ============================================
echo "📋 Step 5: Deploying Cloud Functions with authentication..."
echo ""

if command -v firebase &> /dev/null; then
    echo "Deploying Cloud Functions..."
    cd functions
    npm install
    cd ..
    firebase deploy --only functions
    
    if [ $? -eq 0 ]; then
        echo -e "${GREEN}✅ Cloud Functions deployed successfully${NC}"
    else
        echo -e "${RED}❌ Failed to deploy Cloud Functions${NC}"
        echo "Run manually: firebase deploy --only functions"
    fi
else
    echo -e "${YELLOW}⚠️  Firebase CLI not found${NC}"
    echo "Install Firebase CLI: npm install -g firebase-tools"
    echo "Then run: firebase deploy --only functions"
fi
echo ""

# ============================================
# Step 6: Security Checklist
# ============================================
echo "============================================"
echo "🔒 SECURITY CHECKLIST"
echo "============================================"
echo ""
echo "Please complete the following security tasks:"
echo ""
echo "[ ] 1. Remove .env from git (if shown above)"
echo "[ ] 2. Commit and push .gitignore changes"
echo "[ ] 3. Rotate all API credentials:"
echo "       - Firebase API keys (Firebase Console)"
echo "       - PhonePe SALT_KEY (PhonePe Dashboard)"
echo "[ ] 4. Verify Firestore security rules deployed"
echo "[ ] 5. Verify Cloud Functions deployed with auth"
echo "[ ] 6. Test refund flow with authentication"
echo "[ ] 7. Update production environment variables"
echo "[ ] 8. Enable Firebase App Check (optional)"
echo "[ ] 9. Set up security monitoring"
echo "[ ] 10. Review SECURITY_AUDIT_REPORT.md"
echo ""

# ============================================
# Step 7: Test Firestore Rules
# ============================================
echo "📋 Step 7: Testing Firestore Security Rules..."
echo ""
echo "Run the following command to test your rules:"
echo "firebase emulators:start --only firestore"
echo ""

# ============================================
# Summary
# ============================================
echo "============================================"
echo "✅ SECURITY SETUP COMPLETE"
echo "============================================"
echo ""
echo "Next Steps:"
echo "1. Review the checklist above"
echo "2. Test your application thoroughly"
echo "3. Monitor Firebase Console for security alerts"
echo "4. Read SECURITY_AUDIT_REPORT.md for details"
echo ""
echo -e "${GREEN}Your application is now more secure! 🎉${NC}"
echo ""
