# Dependencies
FROM node:20-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Builder
FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY tsconfig.json nest-cli.json ./
COPY src ./src
COPY prisma ./prisma
RUN npm run prisma:generate
RUN npm run build

# Runner
FROM node:20-alpine AS runner
WORKDIR /app
# Install curl for healthcheck
RUN apk add --no-cache curl
ENV NODE_ENV=production
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY prisma ./prisma
COPY package.json ./
# Least-privilege
RUN chown -R node:node /app
USER node
# Healthcheck handled by docker-compose
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/main.js"]
