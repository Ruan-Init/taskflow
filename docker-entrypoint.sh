#!/bin/sh
# Runs database migrations, then starts the Next.js production server.
set -e

export PRISMA_SCHEMA_ENGINE_BINARY=/app/node_modules/@prisma/engines/schema-engine-linux-musl-openssl-3.0.x

echo "Applying database migrations..."
npx prisma migrate deploy

echo "Starting Taskflow..."
exec npm run start
