# iOS App Icon & Splash Screen Setup

This guide will help you set up your custom app icon and splash screen using your skeleton cowboy logo.

## Prerequisites

1. **Your source image**: Save your skeleton cowboy image as a PNG file
   - Recommended: 1024x1024 pixels or larger
   - Square aspect ratio (1:1)
   - PNG format with transparency if needed
   - High quality (the script will resize it)

2. **ImageMagick** (optional but recommended):
   ```bash
   brew install imagemagick
   ```
   Or use `sips` (built into macOS, no installation needed)

## Quick Setup

### Step 1: Prepare Your Image

1. Save your skeleton cowboy image to the project root
   - Name it something like `app-icon-source.png` or `skeleton-cowboy-icon.png`
   - Make sure it's square (1024x1024 or larger is ideal)

### Step 2: Generate Icons

Run the generation script:

```bash
./scripts/generate-ios-icons.sh app-icon-source.png
```

Replace `app-icon-source.png` with your actual image filename.

### Step 3: Verify in Xcode

1. Open Xcode: `npm run ios:open`
2. In the Project Navigator, expand:
   - `App` → `Assets.xcassets` → `AppIcon.appiconset`
3. You should see all the generated icon sizes
4. Build and run to see your icon on the home screen!

## What Gets Generated

### App Icons
The script generates all required iOS icon sizes:
- **iPhone**: 20x20, 29x29, 40x40, 60x60 (all @2x and @3x variants)
- **iPad**: 20x20, 29x29, 40x40, 76x76, 83.5x83.5 (all @1x and @2x variants)
- **App Store**: 1024x1024

### Splash Screen
Generates splash screen images at:
- 2732x2732 (3x)
- 2048x2048 (2x)
- 1536x1536 (1x)

## Custom Splash Screen

The splash screen will show your logo centered on the app's background color (#1a0f0a).

The splash screen configuration is in `capacitor.config.ts`:
- Background color: `#1a0f0a` (matches your app theme)
- Shows for 2 seconds minimum
- Auto-hides when the app is ready

## Troubleshooting

### Script fails with "command not found"
- Make sure the script is executable: `chmod +x scripts/generate-ios-icons.sh`
- Check that ImageMagick or sips is installed

### Icons look blurry
- Use a higher resolution source image (2048x2048 or larger)
- Make sure your source image is square
- Check that the source image is high quality

### Icons don't appear in Xcode
- Clean build folder in Xcode: `Product` → `Clean Build Folder` (Shift+Cmd+K)
- Delete derived data: `~/Library/Developer/Xcode/DerivedData`
- Rebuild the project

### Splash screen doesn't show
- Make sure you've synced Capacitor: `npm run cap:sync`
- Check that the splash images are in `ios/App/App/Assets.xcassets/Splash.imageset/`
- Rebuild the app in Xcode

## Manual Setup (Alternative)

If the script doesn't work, you can manually add icons:

1. Open Xcode: `npm run ios:open`
2. Navigate to `App` → `Assets.xcassets` → `AppIcon.appiconset`
3. Drag and drop your icon images into the appropriate slots
4. Xcode will automatically detect the sizes

## Icon Design Tips

- **Keep it simple**: Icons are small, so details should be clear at small sizes
- **Use high contrast**: Make sure your skeleton cowboy stands out
- **Test at small sizes**: Check how it looks at 60x60 (smallest home screen icon)
- **Square format**: iOS automatically rounds corners, so design for square
- **No text**: Avoid text in icons as it becomes unreadable at small sizes

## Next Steps

After setting up your icons:

1. **Test on device**: Build and run on a real iPhone/iPad to see the icon
2. **App Store**: When submitting, you'll need the 1024x1024 icon
3. **Update Android**: Use the same process for Android icons (separate script if needed)

Your skeleton cowboy icon will now appear on the iPhone home screen! 🤠


