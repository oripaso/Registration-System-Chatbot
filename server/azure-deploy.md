# Azure Deployment Guide

Complete guide for deploying the Flask server to Azure App Service.

## Prerequisites

- **Azure Account**: Sign up at https://azure.microsoft.com/
- **Azure CLI**: Install from https://docs.microsoft.com/cli/azure/install-azure-cli
- **MongoDB Atlas Account**: For cloud database (or use Azure Cosmos DB)
- **Git**: For deployment (optional, can use Azure CLI)

## Step 1: Install Azure CLI

```bash
# macOS
brew install azure-cli

# Linux
curl -sL https://aka.ms/InstallAzureCLIDeb | sudo bash

# Windows
# Download from https://aka.ms/installazurecliwindows
```

## Step 2: Login to Azure

```bash
az login
```

## Step 3: Create Resource Group

```bash
az group create --name <resource-group-name> --location <location>
# Example:
az group create --name rg-registration-app --location eastus
```

## Step 4: Create App Service Plan

```bash
az appservice plan create \
  --name <plan-name> \
  --resource-group <resource-group-name> \
  --sku B1 \
  --is-linux

# Example:
az appservice plan create \
  --name plan-registration-app \
  --resource-group rg-registration-app \
  --sku B1 \
  --is-linux
```

**Note**: `B1` is Basic tier. For production, consider `S1` (Standard) or higher.

## Step 5: Create Web App

```bash
az webapp create \
  --resource-group <resource-group-name> \
  --plan <plan-name> \
  --name <app-name> \
  --runtime "PYTHON|3.11"

# Example:
az webapp create \
  --resource-group rg-registration-app \
  --plan plan-registration-app \
  --name registration-api-app \
  --runtime "PYTHON|3.11"
```

## Step 6: Configure Startup Command

The `startup.sh` script is already included in the project. Configure it in Azure:

**Option A: Using Azure CLI**
```bash
az webapp config set \
  --resource-group <resource-group-name> \
  --name <app-name> \
  --startup-file "startup.sh"
```

**Option B: Using Azure Portal**
1. Go to Azure Portal → Your Web App
2. Navigate to **Configuration** → **General Settings**
3. Set **Startup Command**: `startup.sh`
4. Click **Save**

## Step 7: Configure Environment Variables

```bash
az webapp config appsettings set \
  --resource-group <resource-group-name> \
  --name <app-name> \
  --settings \
    MONGODB_URI="<your-mongodb-connection-string>" \
    DB_NAME="registration_db" \
    OPENAI_SERVER_URL="<your-openai-server-url>" \
    FLASK_DEBUG="False"

# Example:
az webapp config appsettings set \
  --resource-group rg-registration-app \
  --name registration-api-app \
  --settings \
    MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/?retryWrites=true&w=majority" \
    DB_NAME="registration_db" \
    OPENAI_SERVER_URL="https://your-openai-server.azurewebsites.net" \
    FLASK_DEBUG="False"
```

**Important Notes**:
- `PORT` is automatically set by Azure (don't set it manually)
- `MONGODB_URI`: Get from MongoDB Atlas or Azure Cosmos DB
- `OPENAI_SERVER_URL`: URL of your deployed OpenAI server
- `FLASK_DEBUG`: Always set to `False` in production

## Step 8: Deploy Application

### Method 1: Using Azure CLI (Recommended)

```bash
# Navigate to server directory
cd server

# Deploy the application
az webapp up \
  --resource-group <resource-group-name> \
  --name <app-name> \
  --runtime "PYTHON|3.11"
```

### Method 2: Using Git Deployment

```bash
# Add Azure remote
az webapp deployment source config-local-git \
  --resource-group <resource-group-name> \
  --name <app-name>

# Get deployment URL
DEPLOYMENT_URL=$(az webapp deployment source show \
  --resource-group <resource-group-name> \
  --name <app-name> \
  --query url -o tsv)

# Add remote and push
git remote add azure $DEPLOYMENT_URL
git push azure main
```

### Method 3: Using ZIP Deploy

```bash
# Create deployment package (exclude venv and __pycache__)
cd server
zip -r deploy.zip . -x "venv/*" "__pycache__/*" "*.pyc" ".env"

# Deploy
az webapp deployment source config-zip \
  --resource-group <resource-group-name> \
  --name <app-name> \
  --src deploy.zip
```

## Step 9: Configure MongoDB Atlas (if using)

1. **Create MongoDB Atlas Cluster**
   - Go to https://www.mongodb.com/cloud/atlas
   - Create a free cluster

2. **Whitelist Azure IPs**
   - In Atlas, go to **Network Access**
   - Click **Add IP Address**
   - Add `0.0.0.0/0` (allow all) or specific Azure IP ranges
   - For production, use specific IP ranges

3. **Create Database User**
   - Go to **Database Access**
   - Create a new user with read/write permissions

4. **Get Connection String**
   - Go to **Clusters** → **Connect**
   - Choose **Connect your application**
   - Copy the connection string
   - Replace `<password>` with your user password
   - Update `MONGODB_URI` in Azure App Settings

## Step 10: Verify Deployment

### Check Health Endpoint

```bash
curl https://<app-name>.azurewebsites.net/api/health
```

Expected response:
```json
{
  "status": "healthy",
  "message": "Server is running"
}
```

### View Logs

```bash
# Stream logs
az webapp log tail \
  --resource-group <resource-group-name> \
  --name <app-name>

# Download logs
az webapp log download \
  --resource-group <resource-group-name> \
  --name <app-name> \
  --log-file app-logs.zip
```

### Test Registration Endpoint

```bash
curl -X POST https://<app-name>.azurewebsites.net/api/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "testpassword123"
  }'
```

## Step 11: Configure Custom Domain (Optional)

```bash
az webapp config hostname add \
  --webapp-name <app-name> \
  --resource-group <resource-group-name> \
  --hostname <your-domain.com>
```

Then configure DNS records as instructed.

## Step 12: Enable HTTPS (Automatic)

Azure App Service automatically provides HTTPS with a wildcard certificate for `*.azurewebsites.net`. For custom domains, configure SSL certificates in the Azure Portal.

## Troubleshooting

### Application Not Starting

1. **Check Logs**:
   ```bash
   az webapp log tail --resource-group <rg-name> --name <app-name>
   ```

2. **Verify Startup Command**:
   - Ensure `startup.sh` is set correctly
   - Check file permissions (should be executable)

3. **Check Environment Variables**:
   ```bash
   az webapp config appsettings list \
     --resource-group <rg-name> \
     --name <app-name>
   ```

### MongoDB Connection Issues

1. Verify `MONGODB_URI` is correct
2. Check MongoDB Atlas network whitelist includes Azure IPs
3. Verify database user credentials
4. Check MongoDB Atlas cluster is running

### Port Issues

- Azure automatically sets `PORT` environment variable
- Don't hardcode port in code
- Use `os.getenv('PORT', 8000)` as fallback

### Gunicorn Workers

Adjust workers in `startup.sh` based on your needs:
- **2-4 workers**: For small apps (B1 tier)
- **4-8 workers**: For medium traffic (S1 tier)
- **8+ workers**: For high traffic (P tiers)

## Cost Optimization

- **Free Tier**: Use for development/testing
- **B1 (Basic)**: ~$13/month - Good for low traffic
- **S1 (Standard)**: ~$55/month - Better performance, auto-scaling
- **P1V2 (Premium)**: ~$146/month - High performance, better scaling

## Monitoring

### Application Insights (Recommended)

```bash
# Create Application Insights
az monitor app-insights component create \
  --app <insights-name> \
  --location <location> \
  --resource-group <resource-group-name>

# Link to Web App
az webapp config appsettings set \
  --resource-group <resource-group-name> \
  --name <app-name> \
  --settings APPINSIGHTS_INSTRUMENTATIONKEY="<instrumentation-key>"
```

## Continuous Deployment

### GitHub Actions

Create `.github/workflows/azure-deploy.yml`:

```yaml
name: Deploy to Azure

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: azure/webapps-deploy@v2
        with:
          app-name: <app-name>
          publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
```

## Security Best Practices

1. ✅ Never commit `.env` files
2. ✅ Use Azure Key Vault for sensitive secrets
3. ✅ Enable HTTPS only
4. ✅ Set `FLASK_DEBUG=False` in production
5. ✅ Use strong MongoDB passwords
6. ✅ Enable firewall rules in MongoDB Atlas
7. ✅ Regularly update dependencies
8. ✅ Monitor application logs

## Next Steps

- Set up Application Insights for monitoring
- Configure auto-scaling for traffic spikes
- Set up staging slots for zero-downtime deployments
- Configure backup and disaster recovery
- Set up CI/CD pipeline

## Support

For Azure-specific issues:
- Azure Documentation: https://docs.microsoft.com/azure/app-service/
- Azure Support: https://azure.microsoft.com/support/

For application issues, check the application logs first.

