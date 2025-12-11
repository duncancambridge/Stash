#!/bin/bash
echo "Building..."
npm run build

echo "Starting Production Server on Port 8080..."
# Preload dotenv/config just in case, though dist should be fine.
# We set NODE_ENV=production.
# We explicitly set the DATABASE_URL to the local proxy one.
export NODE_ENV=production
export DATABASE_URL="postgresql://stash_user:spwd11!@127.0.0.1:5433/stash2_db"

node src/server/dist/index.js
