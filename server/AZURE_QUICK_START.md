# Azure Quick Start Guide

Quick reference for deploying to Azure App Service.

## Quick Deploy Commands

```bash
# 1. Login
az login

# 2. Create Resource Group
az group create --name rg-registration-app --location eastus

# 3. Create App Service Plan
az appservice plan create \
  --name plan-registration-app \
  --resource-group rg-registration-app \
  --sku B1 \
  --is-linux

# 4. Create Web App
az webapp create \
  --resource-group rg-registration-app \
  --plan plan-registration-app \
  --name registration-api-app \
  --runtime "PYTHON|3.11"

# 5. Configure Startup Script
az webapp config set \
  --resource-group rg-registration-app \
  --name registration-api-app \
  --startup-file "startup.sh"

# 6. Set Environment Variables
az webapp config appsettings set \
  --resource-group rg-registration-app \
  --name registration-api-app \
  --settings \
    MONGODB_URI="your-mongodb-connection-string" \
    DB_NAME="registration_db" \
    OPENAI_SERVER_URL="your-openai-server-url" \
    FLASK_DEBUG="False"

# 7. Deploy
cd server
az webapp up \
  --resource-group rg-registration-app \
  --name registration-api-app \
  --runtime "PYTHON|3.11"
```

## Verify Deployment

```bash
# Test health endpoint
curl https://registration-api-app.azurewebsites.net/api/health

# View logs
az webapp log tail \
  --resource-group rg-registration-app \
  --name registration-api-app
```

## Important Notes

- **Port**: Azure automatically sets `PORT` - don't set it manually
- **Startup Command**: Use `startup.sh` (already configured)
- **Python Version**: Requires Python 3.11
- **Debug Mode**: Always set `FLASK_DEBUG=False` in production

For detailed instructions, see [azure-deploy.md](./azure-deploy.md)

