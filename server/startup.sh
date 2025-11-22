#!/bin/bash

# Azure App Service startup script
# This script is executed when the app starts on Azure

# Get the port from environment variable (Azure sets this automatically)
PORT="${PORT:-8000}"

# Start Gunicorn with the Flask app
# Using 4 workers for better performance (adjust based on your needs)
exec gunicorn --bind 0.0.0.0:$PORT --workers 4 --timeout 120 --access-logfile - --error-logfile - app:app

