# HTTPS Setup for Local Development - SOLVED! 🎉

## Why HTTPS is Required

The Web Audio API (used for background music) requires a "secure context" to function. This means:
- ✅ `localhost` works over HTTP (special exception)
- ✅ `https://` connections work 
- ❌ Local network addresses like `deathtrap.local:3000` or `192.168.1.xxx:3000` over HTTP will not work

## ✨ Easy Solution with Next.js Built-in HTTPS

Next.js 13.5+ has built-in HTTPS support that automatically generates self-signed certificates!

### Quick Start (Recommended)

1. **Start your app with HTTPS:**
```bash
npm run dev:https
```

2. **Access your app:**
- `https://localhost:3000` ✅ (audio will work)
- `https://deathtrap.local:3000` ✅ (audio will work)

3. **Accept the security warning:**
   - Click "Advanced" → "Proceed to localhost (unsafe)"
   - This is normal for self-signed certificates in development

### What This Enables

✅ **All game functionality works normally**  
✅ **Background music plays on display page**  
✅ **No "Audio disabled" warnings**  
✅ **Works on all devices connected to your local network**  

### Scripts Available

```bash
# HTTPS with audio support
npm run dev:https

# Regular HTTP (audio disabled on external addresses)
npm run dev
```

## How It Works

When you run `npm run dev:https`:

1. Next.js automatically generates a self-signed certificate
2. The certificate includes `localhost` and your local network addresses
3. Your app becomes available at `https://localhost:3000`
4. The Web Audio API recognizes this as a secure context
5. Background music works perfectly! 🎵

## Alternative Solutions (If Needed)

### Option 1: Use Localhost Only
If testing on the same machine:
```bash
# Access via localhost instead of network address
https://localhost:3000  # (after running npm run dev:https)
```

### Option 2: Manual Certificate with mkcert (Advanced)
For custom certificates:

1. Install mkcert:
```bash
# macOS
brew install mkcert
mkcert -install

# Linux - download from https://github.com/FiloSottile/mkcert
```

2. Generate certificate:
```bash
mkcert localhost deathtrap.local 127.0.0.1 ::1
```

3. Use with Next.js:
```bash
next dev --experimental-https --experimental-https-key ./localhost+3-key.pem --experimental-https-cert ./localhost+3.pem
```

### Option 3: Browser Bypass (Testing Only)
⚠️ **Not recommended for regular use**

```bash
# Chrome/Edge with security bypass
google-chrome --unsafely-treat-insecure-origin-as-secure=http://deathtrap.local:3000 --user-data-dir=/tmp/chrome-dev
```

## Current App Behavior

### With HTTP (`npm run dev`)
- ✅ All game functionality works normally
- ❌ Background music disabled on external addresses
- ℹ️ Yellow notice explains HTTPS requirement
- ✅ Graceful fallback, no crashes

### With HTTPS (`npm run dev:https`)
- ✅ All game functionality works normally  
- ✅ Background music works everywhere
- ✅ No warnings or notices
- ✅ Full Web Audio API support

## Troubleshooting

**Q: "Your connection is not private" warning?**  
A: This is normal for self-signed certificates. Click "Advanced" → "Proceed to localhost (unsafe)"

**Q: Audio still not working?**  
A: Make sure you're accessing via `https://` (not `http://`) and that you accepted the certificate warning

**Q: Can't access from other devices?**  
A: Try `https://deathtrap.local:3000` from other devices on your network. Make sure they also accept the certificate warning.

## Ready to Go! 🚀

Just run `npm run dev:https` and enjoy your emoji charades game with full audio support!
