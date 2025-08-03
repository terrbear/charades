#!/bin/bash

# Next.js HTTPS Development Setup
# This script helps you set up HTTPS for local development

echo "🔧 Setting up HTTPS for Next.js development..."
echo ""

# Check if mkcert is installed
if ! command -v mkcert &> /dev/null; then
    echo "⚠️  mkcert is not installed. Installing it now..."
    echo ""
    
    # Detect OS and install mkcert
    if [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        if command -v brew &> /dev/null; then
            echo "📦 Installing mkcert via Homebrew..."
            brew install mkcert
        else
            echo "❌ Homebrew not found. Please install mkcert manually:"
            echo "   https://github.com/FiloSottile/mkcert#installation"
            exit 1
        fi
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        echo "📦 Please install mkcert manually for Linux:"
        echo "   https://github.com/FiloSottile/mkcert#linux"
        echo ""
        echo "After installation, run this script again."
        exit 1
    else
        echo "❌ Unsupported OS. Please install mkcert manually:"
        echo "   https://github.com/FiloSottile/mkcert#installation"
        exit 1
    fi
fi

echo "🔑 Installing local CA..."
mkcert -install

echo ""
echo "📜 Generating certificates for local development..."

# Generate certificate for localhost and deathtrap.local
mkcert localhost deathtrap.local 127.0.0.1 ::1

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Certificates generated successfully!"
    echo "📁 Files created:"
    echo "   - localhost+3.pem (certificate)"
    echo "   - localhost+3-key.pem (private key)"
    echo ""
    echo "🚀 To start your app with HTTPS:"
    echo "   npm run dev:https"
    echo ""
    echo "📱 This will make your app available at:"
    echo "   https://localhost:3000 ✅ (will work with audio and WebSockets)"
    echo "   https://deathtrap.local:3000 ✅ (will work with audio and WebSockets)"
    echo ""
    echo "🎵 With HTTPS, you'll have:"
    echo "   - Background music on the display page"
    echo "   - Secure WebSocket connections (WSS)"
    echo "   - Full functionality on all devices"
    echo ""
    echo "🔄 To go back to HTTP (limited functionality):"
    echo "   npm run dev"
    echo ""
    echo "Ready to start? Run: npm run dev:https"
else
    echo ""
    echo "❌ Certificate generation failed!"
    echo "You can still use Next.js built-in HTTPS:"
    echo "   npm run dev:https"
    echo ""
    echo "This will auto-generate certificates but may require manual browser approval."
fi
