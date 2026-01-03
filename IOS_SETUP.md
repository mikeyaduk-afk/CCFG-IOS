# iOS Setup Guide for Cardy Cardy Flip Game

This guide will help you set up the iOS platform for your Capacitor app so it can run in Xcode.

## Prerequisites

1. **macOS** - iOS development requires a Mac
2. **Xcode** - Install from the Mac App Store (latest version recommended)
3. **Xcode Command Line Tools** - Run: `xcode-select --install`
4. **CocoaPods** - Install: `sudo gem install cocoapods`

## Setup Steps

### 1. Install Dependencies

```bash
npm install
```

### 2. Build the Web App

```bash
npm run build
```

### 3. Add iOS Platform

```bash
npx cap add ios
```

This will create the `ios/` directory with the Xcode project.

### 4. Sync Capacitor

```bash
npx cap sync ios
```

This copies your web assets to the iOS project.

### 5. Open in Xcode

```bash
npx cap open ios
```

Or use the npm script:
```bash
npm run ios:open
```

## Quick Commands

- **Build and sync iOS**: `npm run ios:build`
- **Open Xcode**: `npm run ios:open`
- **Sync only**: `npm run cap:sync`

## Xcode Configuration

Once in Xcode:

1. **Select your development team**:
   - Click on the project in the navigator
   - Select the "App" target
   - Go to "Signing & Capabilities"
   - Select your Apple Developer team

2. **Configure Bundle Identifier** (if needed):
   - Current: `com.gingerbreadlamb.cardycardyflipgame`
   - Update in "Signing & Capabilities" if needed

3. **Set Deployment Target**:
   - Minimum iOS version: iOS 13.0 or higher (recommended: iOS 14.0+)

4. **Build and Run**:
   - Select a simulator or connected device
   - Click the Play button or press `Cmd + R`

## Important Notes

- **Safe Area Support**: The app is configured to respect iPhone safe areas (notch, status bar, home indicator)
- **Status Bar**: Configured to show with dark content on light background
- **Splash Screen**: Custom splash screen with app background color
- **Icons**: Make sure to add app icons in Xcode (Assets.xcassets)

## Troubleshooting

### Pod Install Issues
If you get CocoaPods errors:
```bash
cd ios/App
pod install
cd ../..
```

### Build Errors
- Make sure you've run `npm run build` before syncing
- Clean build folder in Xcode: `Product > Clean Build Folder` (Shift+Cmd+K)

### Status Bar Issues
- The app uses `viewport-fit=cover` and safe area insets
- Status bar style is configured in `capacitor.config.ts`

## Updating the App

After making changes to your web app:

1. Build: `npm run build`
2. Sync: `npm run cap:sync` or `npx cap sync ios`
3. The changes will be reflected in the iOS app

## App Icons

Add your app icons to:
- `ios/App/App/Assets.xcassets/AppIcon.appiconset/`

Required sizes:
- 20x20, 29x29, 40x40, 60x60, 76x76, 83.5x83.5, 1024x1024

You can use the existing icon at `public/icons/icon-1024x1024.png` as a starting point.


