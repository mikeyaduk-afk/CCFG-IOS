#!/bin/bash

# iOS Setup Script for Capacitor
# This script helps set up the iOS platform after adding it

echo "🚀 Setting up iOS platform for Cardy Cardy Flip Game..."

# Check if iOS directory exists
if [ ! -d "ios" ]; then
    echo "❌ iOS directory not found. Please run 'npx cap add ios' first."
    exit 1
fi

echo "✅ iOS directory found"

# Build the web app
echo "📦 Building web app..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed. Please fix build errors first."
    exit 1
fi

# Sync Capacitor
echo "🔄 Syncing Capacitor..."
npx cap sync ios

if [ $? -ne 0 ]; then
    echo "❌ Sync failed."
    exit 1
fi

echo "✅ iOS platform setup complete!"
echo ""
echo "Next steps:"
echo "1. Open Xcode: npm run ios:open"
echo "2. Select your development team in Xcode"
echo "3. Build and run on simulator or device"
echo ""
echo "For more details, see IOS_SETUP.md"


