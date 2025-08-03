# WebSocket Connection Debugging Guide 🔍

Your WebSocket connection is failing. Here's how to diagnose and fix the issue:

## 🧪 Quick Test

First, run this test script to check WebSocket connectivity:

```bash
node test-wss-connection.js
```

This will test both WS and WSS connections to identify which protocol is working.

## 🔍 Common Issues & Solutions

### 1. **Mixed Content Error (Most Likely)**
**Symptoms**: HTTPS page can't connect to WS (non-secure WebSocket)
**Solution**: Use WSS for HTTPS pages

```bash
# Start with HTTPS (this uses WSS)
npm run dev:https

# Then access via HTTPS
https://localhost:3000
https://deathtrap.local:3000
```

### 2. **Certificate Issues with WSS**
**Symptoms**: WSS connection fails with certificate errors
**Solution**: Accept certificates in browser

1. First visit `https://localhost:8080` in your browser
2. Accept the certificate warning
3. Then try your app again

### 3. **Server Not Binding to External Interface**
**Symptoms**: Works on localhost but not from other devices
**Solution**: Already fixed - server now binds to `0.0.0.0`

### 4. **Firewall Blocking Port 8080**
**Symptoms**: Connection timeouts
**Solution**: Check firewall settings

```bash
# Check if port is listening
netstat -tlnp | grep 8080

# Test external connectivity
telnet deathtrap.local 8080
```

## 🚨 Debug Steps

### Step 1: Check Server Status
```bash
npm run dev:https
```

Look for these messages:
- ✅ `🔒 Starting WSS server with HTTPS...`
- ✅ `🚀 WSS server running on https://0.0.0.0:8080`

### Step 2: Test WebSocket Directly
```bash
node test-wss-connection.js
```

### Step 3: Check Browser Console
1. Open `https://localhost:3000/controller`
2. Open browser Developer Tools → Console
3. Look for WebSocket connection messages

Expected successful connection:
```
🔗 Attempting WebSocket connection...
   URL: wss://localhost:8080
   Protocol: https:
   Hostname: localhost
   Secure context: true
✅ WebSocket connected successfully
```

### Step 4: Test External Access Certificate
1. Visit `https://deathtrap.local:8080` in browser
2. Accept certificate warning
3. You should see "WebSocket server only" message
4. Try your app again at `https://deathtrap.local:3000`

## 📊 What Each Error Means

| Error Message | Cause | Solution |
|---------------|-------|----------|
| `Mixed content` | HTTPS page → WS connection | Use WSS (run with `npm run dev:https`) |
| `Certificate error` | Self-signed cert rejected | Accept cert at `https://hostname:8080` |
| `Connection refused` | Server not running | Start server with `npm run dev:https` |
| `Timeout` | Firewall/network issue | Check firewall, test with `telnet` |
| `404` | Wrong URL | Verify WebSocket server is on port 8080 |

## 🔧 Quick Fixes

### If HTTP works but HTTPS doesn't:
```bash
# Accept WSS certificate first
open https://localhost:8080
# Then try your app
open https://localhost:3000
```

### If external access fails:
```bash
# Accept external certificate
open https://deathtrap.local:8080  
# Then try external app access
open https://deathtrap.local:3000
```

### If nothing works:
```bash
# Fall back to HTTP (limited features)
npm run dev
# Access via HTTP
open http://localhost:3000
```

## 📱 Testing from External Device

1. **Ensure same network**: Both devices on same WiFi
2. **Accept certificates**: Visit `https://deathtrap.local:8080` on external device
3. **Accept app certificate**: Visit `https://deathtrap.local:3000` on external device
4. **Test connection**: Check WebSocket status in app

## 🎯 Next Steps

1. Run `node test-wss-connection.js` to identify the issue
2. Check browser console for specific error messages
3. Follow the appropriate solution from the table above
4. Test both local and external access

The enhanced logging will show exactly what's happening with your WebSocket connection!
