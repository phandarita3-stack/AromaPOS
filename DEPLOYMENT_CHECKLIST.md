# Render Deployment Checklist

## Pre-Deployment

### 1. Prepare Git Repository
- [ ] Ensure your code is in a Git repository (GitHub, GitLab, or Bitbucket)
- [ ] Remove any hardcoded secrets or passwords from code
- [ ] Add `.env` files to `.gitignore`
- [ ] Commit all changes
- [ ] Push to remote repository

### 2. Gather Required Credentials
- [ ] Bakong API token
- [ ] Telegram bot token
- [ ] Telegram chat ID
- [ ] Google OAuth Client ID
- [ ] Google OAuth Client Secret
- [ ] Gmail App Password (not your regular Gmail password)

### 3. Test Locally with Docker
```bash
cd demo
docker build -t coffee-pos-test .
docker run -p 8080:8080 coffee-pos-test
```
- [ ] Application starts successfully
- [ ] Can access http://localhost:8080

## Deployment Process

### Step 1: Create Render Account
- [ ] Sign up at https://render.com/
- [ ] Verify your email address
- [ ] Connect your Git provider (GitHub/GitLab/Bitbucket)

### Step 2: Deploy via Blueprint (Easiest)
- [ ] Go to Render Dashboard
- [ ] Click "New" → "Blueprint"
- [ ] Select your repository
- [ ] Render detects `demo/render.yaml`
- [ ] Click "Apply"

### Step 3: Add Secret Environment Variables
Go to your service → Environment tab and add:

- [ ] `BAKONG_TOKEN` = your Bakong API token
- [ ] `TELEGRAM_BOT_TOKEN` = your Telegram bot token
- [ ] `TELEGRAM_CHAT_ID` = your Telegram chat ID
- [ ] `GOOGLE_CLIENT_ID` = your Google OAuth client ID
- [ ] `GOOGLE_CLIENT_SECRET` = your Google OAuth client secret
- [ ] `SPRING_MAIL_PASSWORD` = your Gmail app password

### Step 4: Initial Deployment
- [ ] Wait for build to complete (5-10 minutes)
- [ ] Check build logs for errors
- [ ] Verify deployment status shows "Live"

## Post-Deployment Testing

### Test Your Application
- [ ] Open your Render URL (e.g., https://your-app.onrender.com)
- [ ] Application loads successfully
- [ ] Test health endpoint: `GET /`
- [ ] Test API endpoints

### Test Integrations
- [ ] Test Bakong payment generation
- [ ] Test Telegram notifications
- [ ] Test email sending
- [ ] Test Google OAuth login (if applicable)

### Monitor Application
- [ ] Check application logs for errors
- [ ] Monitor memory usage
- [ ] Monitor response times

## Configuration Updates

### Update CORS Settings
If you have a frontend, update `CorsConfig.java`:
- [ ] Add your frontend domain to allowed origins
- [ ] Redeploy the service

### Update Frontend API URL
- [ ] Update frontend to use Render URL
- [ ] Test frontend → backend communication

## Troubleshooting

### If Build Fails:
1. Check build logs in Render dashboard
2. Verify Dockerfile path: `./demo/Dockerfile`
3. Ensure Maven can download dependencies

### If App Won't Start:
1. Check application logs
2. Verify all environment variables are set
3. Check PORT is configured correctly

### If Integrations Fail:
1. Verify credentials are correct
2. Check environment variable names match
3. Review application logs for specific errors

## Production Readiness

### Security
- [ ] All secrets in environment variables (not in code)
- [ ] Using Gmail App Password (not regular password)
- [ ] HTTPS enabled (automatic on Render)
- [ ] CORS configured for specific domains

### Monitoring
- [ ] Set up health check monitoring
- [ ] Configure notification alerts
- [ ] Review log retention settings

### Performance
- [ ] Consider upgrading from Free tier if needed
- [ ] Monitor response times
- [ ] Check memory usage patterns

### Backup & Recovery
- [ ] Document environment variables
- [ ] Keep copy of configuration
- [ ] Test rollback procedure

## Free Tier Limitations

⚠️ **Be aware of Free tier constraints:**
- Service sleeps after 15 minutes of inactivity
- Cold start takes ~30 seconds
- No persistent disk (use cloud storage for uploads)
- 750 hours/month runtime limit

**When to upgrade:**
- Need always-on service
- Require persistent file storage
- Need faster response times
- Exceed free tier limits

## Success! 🎉

Once all items are checked:
- [ ] Application is live and accessible
- [ ] All features working correctly
- [ ] Monitoring is in place
- [ ] Team members have access to Render dashboard

## Support

If you encounter issues:
1. Check Render status page: https://status.render.com/
2. Review Render docs: https://render.com/docs
3. Ask in Render Community: https://community.render.com/
