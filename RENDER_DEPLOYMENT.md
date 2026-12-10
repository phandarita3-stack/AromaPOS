# Deploy Spring Boot Application to Render

This guide will help you deploy your Coffee POS Spring Boot application to Render.

## Prerequisites

1. A [Render account](https://render.com/) (free tier available)
2. Git repository hosted on GitHub, GitLab, or Bitbucket
3. All sensitive credentials ready (tokens, passwords, API keys)

## Deployment Steps

### Option 1: Deploy using render.yaml (Recommended)

This project includes a `render.yaml` blueprint configuration file for easy deployment.

1. **Push your code to Git repository**
   ```bash
   git add .
   git commit -m "Prepare for Render deployment"
   git push origin main
   ```

2. **Connect to Render**
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Click **New** → **Blueprint**
   - Connect your Git repository
   - Render will automatically detect the `render.yaml` file

3. **Configure Environment Variables**

   After blueprint creation, you need to set the sensitive environment variables marked with `sync: false`:

   - Go to your service in Render Dashboard
   - Navigate to **Environment** tab
   - Add the following secret values:

   ```
   BAKONG_TOKEN=<your-bakong-api-token>
   TELEGRAM_BOT_TOKEN=<your-telegram-bot-token>
   TELEGRAM_CHAT_ID=<your-telegram-chat-id>
   GOOGLE_CLIENT_ID=<your-google-oauth-client-id>
   GOOGLE_CLIENT_SECRET=<your-google-oauth-client-secret>
   SPRING_MAIL_PASSWORD=<your-gmail-app-password>
   ```

4. **Deploy**
   - Click **Apply** to deploy your service
   - Render will build the Docker image and deploy automatically
   - Initial deployment takes 5-10 minutes


### Option 2: Manual Deployment via Dashboard

1. **Create New Web Service**
   - Go to [Render Dashboard](https://dashboard.render.com/)
   - Click **New** → **Web Service**
   - Connect your Git repository

2. **Configure Service**
   - **Name**: `coffee-pos-backend` (or your preferred name)
   - **Region**: Singapore (or closest to your users)
   - **Branch**: `main` (or your default branch)
   - **Runtime**: Docker
   - **Dockerfile Path**: `./demo/Dockerfile`
   - **Docker Context**: `./demo`
   - **Plan**: Free (or your preferred plan)

3. **Add Environment Variables**

   Add all the following environment variables in the Render dashboard:

   ```
   PORT=8080
   BAKONG_API_URL=https://api-bakong.nbc.gov.kh
   BAKONG_TOKEN=<your-bakong-api-token>
   BAKONG_EMAIL=Lensophara@gmail.com
   BAKONG_MERCHANT_ID=sophara_len1@bkrt
   BAKONG_MERCHANT_NAME=COFFEE POS
   BAKONG_MERCHANT_CITY=Phnom Penh
   BAKONG_ACQUIRING_BANK=Bakong
   TELEGRAM_ENABLED=true
   TELEGRAM_BOT_TOKEN=<your-telegram-bot-token>
   TELEGRAM_CHAT_ID=<your-telegram-chat-id>
   GOOGLE_CLIENT_ID=<your-google-oauth-client-id>
   GOOGLE_CLIENT_SECRET=<your-google-oauth-client-secret>
   SPRING_MAIL_HOST=smtp.gmail.com
   SPRING_MAIL_PORT=587
   SPRING_MAIL_USERNAME=lensophara@gmail.com
   SPRING_MAIL_PASSWORD=<your-gmail-app-password>
   APP_MAIL_FROM_NAME=Aroma Specialty Coffee
   ```

4. **Configure Advanced Settings**
   - **Health Check Path**: `/`
   - **Auto-Deploy**: Yes (deploys automatically on git push)

5. **Create Web Service**
   - Click **Create Web Service**
   - Wait for the build and deployment to complete


## Post-Deployment

### Access Your Application

Once deployed, Render will provide you with a URL like:
```
https://coffee-pos-backend.onrender.com
```

### Monitor Your Application

- **Logs**: View real-time logs in the Render dashboard under **Logs** tab
- **Metrics**: Monitor CPU, memory usage under **Metrics** tab
- **Events**: Track deployments and service events under **Events** tab

### Important Notes for Free Tier

⚠️ **Free tier limitations:**
- Service spins down after 15 minutes of inactivity
- First request after spin-down takes ~30 seconds to wake up
- 750 hours/month of runtime (enough for one service 24/7)
- No persistent disk storage (uploads will be lost on restart)

**Solutions for file uploads:**
- Use cloud storage (AWS S3, Cloudinary, etc.) instead of local file system
- Upgrade to paid plan for persistent disk

## Troubleshooting

### Build Failures

If the build fails:
1. Check build logs in Render dashboard
2. Verify Dockerfile path is correct: `./demo/Dockerfile`
3. Ensure all Maven dependencies are accessible

### Application Won't Start

1. Check application logs for errors
2. Verify all required environment variables are set
3. Check if PORT environment variable is properly configured
4. Ensure Java 21 is compatible with Render's Docker environment

### Database Connection Issues

If using a database:
1. Create a PostgreSQL database on Render (New → PostgreSQL)
2. Add database URL to environment variables
3. Update `application.properties` with database configuration

### CORS Issues

If frontend can't connect:
1. Update `CorsConfig.java` to allow your frontend domain
2. Add frontend URL to allowed origins
3. Redeploy the service


## Updating Your Application

To deploy updates:
```bash
git add .
git commit -m "Your update message"
git push origin main
```

Render will automatically detect the push and redeploy your service (if auto-deploy is enabled).

## Security Recommendations

1. **Never commit sensitive data** - Use environment variables for all secrets
2. **Use Gmail App Passwords** - Don't use your actual Gmail password
3. **Rotate tokens regularly** - Update Bakong and Telegram tokens periodically
4. **Enable HTTPS only** - Render provides free SSL certificates
5. **Review CORS settings** - Only allow trusted domains

## Cost Optimization

### Free Tier
- Perfect for development and testing
- Service sleeps after inactivity
- 750 hours/month free

### Starter Plan ($7/month)
- Always running (no sleep)
- Persistent disk storage
- Better performance
- Custom domains

## Support Resources

- [Render Documentation](https://render.com/docs)
- [Render Community](https://community.render.com/)
- [Spring Boot on Render Guide](https://render.com/docs/deploy-spring-boot)

## Quick Start Checklist

- [ ] Push code to Git repository
- [ ] Create Render account
- [ ] Connect Git repository to Render
- [ ] Deploy using Blueprint (render.yaml) or Manual method
- [ ] Add all secret environment variables
- [ ] Wait for initial deployment to complete
- [ ] Test application URL
- [ ] Configure CORS for frontend domain
- [ ] Monitor logs for any errors
- [ ] Set up custom domain (optional)

## Next Steps

After successful deployment:
1. Test all API endpoints
2. Verify Bakong payment integration
3. Test Telegram notifications
4. Configure email sending
5. Set up monitoring and alerts
6. Add custom domain (if needed)
