#!/bin/bash
# Build and deploy to Linux server
# Usage: ./scripts/build-and-deploy.sh username@server.com /var/www/hyperliquid

set -e

if [ $# -lt 2 ]; then
    echo "Usage: $0 <user@server> <server-path>"
    echo "Example: $0 trader@example.com /var/www/hyperliquid"
    exit 1
fi

SERVER="$1"
SERVER_PATH="$2"

echo "🔨 Building app..."
npm run build

echo "📦 Creating deploy package..."
mkdir -p deploy-temp
cp -r dist/* deploy-temp/
cp src/config.json deploy-temp/

echo "🚀 Uploading to $SERVER:$SERVER_PATH..."
scp -r deploy-temp/ "$SERVER:$SERVER_PATH/"

echo "✅ Deploy complete!"
echo "Config is at: $SERVER_PATH/config.json"
echo "Edit with: ssh $SERVER nano $SERVER_PATH/config.json"

rm -rf deploy-temp
