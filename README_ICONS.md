# 🎨 App Icon & Splash Screen Setup

## Quick Start

1. **Place your skeleton cowboy image** in the project root:
   - Name it: `app-icon-source.png` (or any name you prefer)
   - Size: 1024x1024 pixels or larger (square)
   - Format: PNG

2. **Generate all iOS icons**:
   ```bash
   npm run ios:icons app-icon-source.png
   ```
   Or directly:
   ```bash
   ./scripts/generate-ios-icons.sh app-icon-source.png
   ```

3. **Open Xcode and verify**:
   ```bash
   npm run ios:open
   ```
   Check `App` → `Assets.xcassets` → `AppIcon.appiconset`

4. **Build and run** to see your icon on the home screen! 🎉

## What You Need

- Your skeleton cowboy image (PNG, square, 1024x1024+ recommended)
- macOS with `sips` (built-in) or ImageMagick (`brew install imagemagick`)

## What Gets Created

✅ All iOS app icon sizes (iPhone & iPad)  
✅ Splash screen images  
✅ Proper Xcode asset catalog configuration  

## Splash Screen

The splash screen will automatically use your logo with:
- Background: `#1a0f0a` (your app's theme color)
- Logo centered
- Smooth fade-in animation
- Shows for 2 seconds minimum

## Troubleshooting

**Script won't run?**
```bash
chmod +x scripts/generate-ios-icons.sh
```

**Icons look blurry?**
- Use a higher resolution source (2048x2048+)
- Make sure source is square and high quality

**Icons don't appear?**
- Clean Xcode build: `Product` → `Clean Build Folder` (Shift+Cmd+K)
- Rebuild the project

For detailed instructions, see [ICON_SETUP.md](./ICON_SETUP.md)


