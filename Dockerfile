# syntax=docker/dockerfile:1

# ---------- deps: install node_modules ----------
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
# The @prisma/engines postinstall download can be flaky behind proxies;
# retry the install a few times instead of failing the build outright.
RUN for i in 1 2 3; do npm ci && break || sleep 5; done

# ---------- builder: generate Prisma client and build Next.js ----------
FROM node:20-alpine AS builder
WORKDIR /app

# better-sqlite3 ships prebuilds, but building from source must work too.
RUN apk add --no-cache python3 make g++

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Prisma downloads its schema-engine binary on demand. The npm postinstall
# download is flaky behind some proxies, so fetch the engine with curl
# (with retries) into Prisma's cache before running any prisma command.
# Pinned to the Prisma version in package.json (7.10.1) and to the musl
# target used by node:20-alpine. If you upgrade Prisma, update the commit
# hash below to the one printed by `npx prisma --version` (engine commit).
ARG PRISMA_ENGINE_COMMIT=d1b3f377ca835d73fd50954a5e22128b9ebdd6b8
ARG PRISMA_ENGINE_TARGET=linux-musl-openssl-3.0.x
RUN mkdir -p /root/.cache/prisma/master/${PRISMA_ENGINE_COMMIT}/${PRISMA_ENGINE_TARGET} \
  && cd /root/.cache/prisma/master/${PRISMA_ENGINE_COMMIT}/${PRISMA_ENGINE_TARGET} \
  && curl -fSL --retry 10 --retry-all-errors --retry-delay 3 -o schema-engine.gz \
       https://binaries.prisma.sh/all_commits/${PRISMA_ENGINE_COMMIT}/${PRISMA_ENGINE_TARGET}/schema-engine.gz \
  && gunzip -f schema-engine.gz \
  && chmod +x schema-engine \
  && printf %s "$(sha256sum schema-engine | awk '{print $1}')" > schema-engine.sha256 \
  && cp schema-engine /app/node_modules/@prisma/engines/schema-engine-${PRISMA_ENGINE_TARGET}

ENV PRISMA_SCHEMA_ENGINE_BINARY=/app/node_modules/@prisma/engines/schema-engine-linux-musl-openssl-3.0.x
RUN npx prisma generate
RUN npm run build

# ---------- runner: production image ----------
FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production

# Prisma engines need OpenSSL at runtime on Alpine.
RUN apk add --no-cache openssl libc6-compat

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

# SQLite lives on a volume so data survives container restarts.
ENV DATABASE_URL="file:/data/taskflow.db"
ENV PORT=3000
EXPOSE 3000

ENTRYPOINT ["sh", "./docker-entrypoint.sh"]
