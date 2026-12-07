# Multi-stage production Dockerfile for @readup/api
FROM node:22-alpine AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

# BUILD STAGE
FROM base AS builder

WORKDIR /app

COPY pnpm-lock.yaml pnpm-workspace.yaml package.json .npmrc ./
COPY packages ./packages
COPY apps/api ./apps/api

# Install dependencies
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm install --frozen-lockfile

# Build API and workspace dependencies in order
RUN pnpm --filter @readup/api... build

# Prepare production dependencies
RUN --mount=type=cache,id=pnpm,target=/pnpm/store \
    pnpm --filter @readup/api --prod deploy pruned

# PRODUCTION STAGE
FROM node:22-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=8080

# Create non-root user
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nestjs

# Copy production files
COPY --from=builder /app/pruned/node_modules ./node_modules
COPY --from=builder /app/pruned/package.json ./package.json
COPY --from=builder /app/apps/api/dist ./dist

USER nestjs

EXPOSE 8080

CMD ["node", "dist/main.js"]