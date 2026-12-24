# 🚀 Deploy AromaPOS to Railway in 5 Minutes

## ✅ STEP-BY-STEP GUIDE:

### **STEP 1: Go to Railway** (1 minute)
1. Open: https://railway.app
2. Click **"Login"** → Sign in with **GitHub**
3. Authorize Railway to access your GitHub

### **STEP 2: Create New Project** (1 minute)
1. Click **"New Project"**
2. Select **"Deploy from GitHub repo"**
3. Find and click: **phandarita3-stack/AromaPOS**
4. Click **"Deploy Now"**

### **STEP 3: Wait for Build** (5-8 minutes)
Railway will automatically:
- ✅ Install Node.js and Maven
- ✅ Build React frontend (npm run build:static)
- ✅ Build Spring Boot backend (mvn package)
- ✅ Start your app on port $PORT

You'll see build logs in real-time.

### **STEP 4: Get Your Live URL** (1 minute)
1. Click **"Settings"** tab
2. Click **"Generate Domain"**
3. Your URL: `https://aromapos-production-xxxx.up.railway.app`
4. ✅ **DONE! Your POS is LIVE!** 🎉

---

## 🔧 Optional: Add Environment Variables

If you need Bakong API or Telegram notifications:

1. Go to **"Variables"** tab
2. Click **"+ New Variable"**
3. Add:
```
BAKONG_API_KEY=your_bakong_key
TELEGRAM_BOT_TOKEN=your_telegram_token
TELEGRAM_CHAT_ID=your_chat_id
```
4. Click **"Deploy"** to restart with new variables

---

## 💰 Pricing:
- **FREE**: $5 credit/month (perfect for 1 shop)
- **Paid**: ~$10-20/month if you exceed free tier

## 🆘 Need Help?
- Railway Discord: https://discord.gg/railway
- Docs: https://docs.railway.app

---

**That's it! Your coffee shop is now online!** ☕🎉
