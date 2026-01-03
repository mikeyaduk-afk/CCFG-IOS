#!/bin/bash

# Generate iOS Splash Screen with centered logo
# Usage: ./scripts/generate-splash.sh [source-image.png]

SOURCE_IMAGE="${1:-app-icon-source.png}"
ASSETS_DIR="ios/App/App/Assets.xcassets/Splash.imageset"

# Colors extracted from the game theme (dark brown/tan)
# These match the game's background colors
BG_COLOR="#1a0f0a"  # Dark brown from game
ACCENT_COLOR="#2d1b0c"  # Slightly lighter brown

echo "🎨 Generating Custom Splash Screen..."
echo "   Source: $SOURCE_IMAGE"
echo "   Output: $ASSETS_DIR"

# Create directory if it doesn't exist
mkdir -p "$ASSETS_DIR"

# Check if source image exists
if [ ! -f "$SOURCE_IMAGE" ]; then
    echo "❌ Error: Source image not found: $SOURCE_IMAGE"
    exit 1
fi

# Function to create splash screen image
create_splash() {
    local output_file="$1"
    local size="$2"
    local logo_size="$3"
    
    echo "   Creating $output_file (${size}x${size}, logo: ${logo_size}x${logo_size})..."
    
    # Create a temporary logo resized
    TEMP_LOGO=$(mktemp /tmp/splash-logo-XXXXXX.png)
    
    # Resize logo to be smaller (about 30% of screen size)
    sips -z "$logo_size" "$logo_size" "$SOURCE_IMAGE" --out "$TEMP_LOGO" > /dev/null 2>&1
    
    # Create splash screen with background color and centered logo
    # Using sips and a workaround since sips doesn't support compositing directly
    # We'll use Python with PIL if available, otherwise create a simple version
    
    if command -v python3 &> /dev/null; then
        python3 << EOF
from PIL import Image, ImageDraw
import sys

# Create background
bg = Image.new('RGB', ($size, $size), '$BG_COLOR')
draw = ImageDraw.Draw(bg)

# Add gradient effect (darker at edges, slightly lighter in center)
center_x, center_y = $size // 2, $size // 2
max_radius = ($size // 2) * 1.2

for y in range($size):
    for x in range($size):
        # Calculate distance from center
        dx = x - center_x
        dy = y - center_y
        dist = (dx*dx + dy*dy) ** 0.5
        
        # Create subtle radial gradient
        if dist < max_radius:
            ratio = dist / max_radius
            # Interpolate between BG_COLOR and slightly lighter
            r = int(26 * (1 - ratio * 0.3))
            g = int(15 * (1 - ratio * 0.3))
            b = int(10 * (1 - ratio * 0.3))
            bg.putpixel((x, y), (r, g, b))

# Load and paste logo
try:
    logo = Image.open('$TEMP_LOGO')
    logo = logo.convert('RGBA')
    
    # Calculate position to center logo
    logo_x = ($size - logo.width) // 2
    logo_y = ($size - logo.height) // 2
    
    # Paste logo with alpha channel
    bg.paste(logo, (logo_x, logo_y), logo)
    
    # Save
    bg.save('$output_file', 'PNG', optimize=True)
    print(f"✓ Created $output_file")
except Exception as e:
    print(f"Error: {e}")
    sys.exit(1)
EOF
    else
        # Fallback: Create solid background and use sips to composite
        # This is a simpler version without gradient
        echo "   Note: Python/PIL not available, creating simple version..."
        sips -z "$size" "$size" --setProperty format png --out "$output_file" "$SOURCE_IMAGE" > /dev/null 2>&1
        # This won't work perfectly, so we'll recommend PIL
        echo "   ⚠️  For best results, install PIL: pip3 install Pillow"
    fi
    
    # Cleanup
    rm -f "$TEMP_LOGO"
}

# Generate splash screens at different scales
# iPhone 14 Pro Max and larger: 2796x1290 (portrait)
# We'll create square versions that work for all devices
create_splash "$ASSETS_DIR/splash-2732x2732.png" 2732 820  # 3x scale
create_splash "$ASSETS_DIR/splash-2732x2732-1.png" 2048 614  # 2x scale  
create_splash "$ASSETS_DIR/splash-2732x2732-2.png" 1536 461  # 1x scale

echo "✅ Splash screen generation complete!"
echo ""
echo "📱 Next steps:"
echo "   1. Open Xcode: npm run ios:open"
echo "   2. The splash screen will show your logo centered on a dark brown background"
echo "   3. Build and run to see it in action!"


