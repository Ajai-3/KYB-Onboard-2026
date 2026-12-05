# Stage 1: Build
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json prisma.config.ts ./
COPY prisma ./prisma
COPY migrations ./migrations
COPY src ./src
RUN npx prisma contract emit && npm run build

# Use the build dependencies and checked-in migrations for a one-off deploy step.
FROM builder AS migration-runner
ENV NODE_ENV=production
CMD ["npm", "run", "db:migrate"]

# Stage 2: Production
FROM node:22-alpine AS production
WORKDIR /app
ENV NODE_ENV=production
RUN apk add --no-cache poppler-utils

COPY package*.json ./
RUN npm ci --omit=dev

COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/dist ./dist

EXPOSE 5000
CMD ["node", "dist/src/server.js"]
