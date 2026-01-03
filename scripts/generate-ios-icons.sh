#!/bin/bash

# Generate iOS App Icons and Splash Screen
# Usage: ./scripts/generate-ios-icons.sh <source-image.png>

set -e

SOURCE_IMAGE="$1"
ICON_OUTPUT_DIR="ios/App/App/Assets.xcassets/AppIcon.appiconset"
SPLASH_OUTPUT_DIR="ios/App/App/Assets.xcassets/Splash.imageset"

if [ -z "$SOURCE_IMAGE" ]; then
    echo "❌ Error: Please provide a source image file"
    echo "Usage: ./scripts/generate-ios-icons.sh <source-image.png>"
    echo ""
    echo "Example: ./scripts/generate-ios-icons.sh app-icon-source.png"
    exit 1
fi

if [ ! -f "$SOURCE_IMAGE" ]; then
    echo "❌ Error: Source image file not found: $SOURCE_IMAGE"
    exit 1
fi

# Check if ImageMagick or sips is available
if command -v convert &> /dev/null; then
    RESIZE_CMD="convert"
    RESIZE_TOOL="imagemagick"
elif command -v sips &> /dev/null; then
    RESIZE_CMD="sips"
    RESIZE_TOOL="sips"
else
    echo "❌ Error: Neither ImageMagick nor sips found."
    echo "   Install ImageMagick: brew install imagemagick"
    echo "   Or use sips (built into macOS)"
    exit 1
fi

echo "🚀 Generating iOS icons from: $SOURCE_IMAGE"
echo "   Using: $RESIZE_TOOL"
echo ""

# Create output directories
mkdir -p "$ICON_OUTPUT_DIR"
mkdir -p "$SPLASH_OUTPUT_DIR"

# Function to resize image
resize_image() {
    local input="$1"
    local output="$2"
    local size="$3"
    
    if [ "$RESIZE_TOOL" = "imagemagick" ]; then
        convert "$input" -resize "${size}x${size}" -background none -gravity center -extent "${size}x${size}" "$output"
    else
        sips -z "$size" "$size" "$input" --out "$output" > /dev/null 2>&1
    fi
}

# Generate App Icons
echo "📱 Generating App Icons..."

# iOS App Icons (all sizes) - using array instead of associative array for compatibility
ICON_FILES=(
    "AppIcon-20x20@2x.png:40"
    "AppIcon-20x20@3x.png:60"
    "AppIcon-29x29@2x.png:58"
    "AppIcon-29x29@3x.png:87"
    "AppIcon-40x40@2x.png:80"
    "AppIcon-40x40@3x.png:120"
    "AppIcon-60x60@2x.png:120"
    "AppIcon-60x60@3x.png:180"
    "AppIcon-76x76@1x.png:76"
    "AppIcon-76x76@2x.png:152"
    "AppIcon-83.5x83.5@2x.png:167"
    "AppIcon-1024x1024@1x.png:1024"
)

for icon_entry in "${ICON_FILES[@]}"; do
    filename="${icon_entry%%:*}"
    size="${icon_entry##*:}"
    output="$ICON_OUTPUT_DIR/$filename"
    echo "   Creating $filename ($size x $size)..."
    resize_image "$SOURCE_IMAGE" "$output" "$size"
done

# Generate Splash Screen images
echo ""
echo "🖼️  Generating Splash Screen images..."

# Splash screen sizes (square, will be used by Capacitor)
SPLASH_SIZES=(2732 2048 1536 1024)

for size in "${SPLASH_SIZES[@]}"; do
    if [ "$size" = "2732" ]; then
        filename="splash-2732x2732.png"
        scale="3x"
    elif [ "$size" = "2048" ]; then
        filename="splash-2732x2732-1.png"
        scale="2x"
    elif [ "$size" = "1536" ]; then
        filename="splash-2732x2732-2.png"
        scale="1x"
    else
        continue
    fi
    
    output="$SPLASH_OUTPUT_DIR/$filename"
    echo "   Creating $filename ($size x $size)..."
    resize_image "$SOURCE_IMAGE" "$output" "$size"
done

# Update Contents.json for AppIcon
echo ""
echo "📝 Updating AppIcon Contents.json..."
cat > "$ICON_OUTPUT_DIR/Contents.json" << 'EOF'
{
  "images" : [
    {
      "filename" : "AppIcon-20x20@2x.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "20x20"
    },
    {
      "filename" : "AppIcon-20x20@3x.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "20x20"
    },
    {
      "filename" : "AppIcon-29x29@2x.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "29x29"
    },
    {
      "filename" : "AppIcon-29x29@3x.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "29x29"
    },
    {
      "filename" : "AppIcon-40x40@2x.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "40x40"
    },
    {
      "filename" : "AppIcon-40x40@3x.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "40x40"
    },
    {
      "filename" : "AppIcon-60x60@2x.png",
      "idiom" : "iphone",
      "scale" : "2x",
      "size" : "60x60"
    },
    {
      "filename" : "AppIcon-60x60@3x.png",
      "idiom" : "iphone",
      "scale" : "3x",
      "size" : "60x60"
    },
    {
      "filename" : "AppIcon-20x20@2x.png",
      "idiom" : "ipad",
      "scale" : "1x",
      "size" : "20x20"
    },
    {
      "filename" : "AppIcon-20x20@2x.png",
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "20x20"
    },
    {
      "filename" : "AppIcon-29x29@2x.png",
      "idiom" : "ipad",
      "scale" : "1x",
      "size" : "29x29"
    },
    {
      "filename" : "AppIcon-29x29@2x.png",
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "29x29"
    },
    {
      "filename" : "AppIcon-40x40@2x.png",
      "idiom" : "ipad",
      "scale" : "1x",
      "size" : "40x40"
    },
    {
      "filename" : "AppIcon-40x40@2x.png",
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "40x40"
    },
    {
      "filename" : "AppIcon-76x76@1x.png",
      "idiom" : "ipad",
      "scale" : "1x",
      "size" : "76x76"
    },
    {
      "filename" : "AppIcon-76x76@2x.png",
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "76x76"
    },
    {
      "filename" : "AppIcon-83.5x83.5@2x.png",
      "idiom" : "ipad",
      "scale" : "2x",
      "size" : "83.5x83.5"
    },
    {
      "filename" : "AppIcon-1024x1024@1x.png",
      "idiom" : "universal",
      "platform" : "ios",
      "size" : "1024x1024"
    }
  ],
  "info" : {
    "author" : "xcode",
    "version" : 1
  }
}
EOF

echo ""
echo "✅ iOS icons and splash screen generated successfully!"
echo ""
echo "📋 Next steps:"
echo "   1. Open Xcode: npm run ios:open"
echo "   2. In Xcode, verify the icons appear in Assets.xcassets"
echo "   3. Build and run your app"
echo ""

