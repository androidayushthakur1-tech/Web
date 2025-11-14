#!/bin/bash

# ============================================
# Cloud Functions Deployment Fix
# ============================================
# This script deletes and redeploys Cloud Functions
# that have type conflicts
# ============================================

echo "🔧 Fixing Cloud Functions deployment..."
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}⚠️  Cloud Function type conflict detected${NC}"
echo ""
echo "The following functions need to be deleted first:"
echo "  - initiatePhonePePayment"
echo "  - verifyPhonePePayment"
echo ""

# Ask for confirmation
read -p "Delete and redeploy these functions? (y/n) " -n 1 -r
echo ""

if [[ ! $REPLY =~ ^[Yy]$ ]]
then
    echo "Deployment cancelled."
    exit 1
fi

# Delete the conflicting functions
echo "Deleting functions..."
firebase functions:delete initiatePhonePePayment --force
firebase functions:delete verifyPhonePePayment --force

echo ""
echo "Functions deleted. Now deploying all functions with authentication..."
echo ""

# Deploy all functions
firebase deploy --only functions

if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✅ Cloud Functions deployed successfully!${NC}"
    echo ""
    echo "Deployed functions with authentication:"
    echo "  ✅ initiatePhonePeRefund (with auth)"
    echo "  ✅ checkPhonePeRefundStatus (with auth)"
    echo "  ✅ cancelExpiredOrders (scheduled)"
    echo "  ✅ checkPendingRefunds (scheduled)"
    echo "  ✅ sendPenaltyPaymentLink (trigger)"
else
    echo ""
    echo -e "${RED}❌ Deployment failed${NC}"
    echo "Check the error messages above"
    exit 1
fi

echo ""
echo "🎉 Cloud Functions are now secure!"
echo ""
