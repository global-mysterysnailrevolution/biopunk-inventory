FROM node:22-slim AS base
WORKDIR /app

# Install deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm install tsx

# Copy source
COPY . .

# Build frontend
RUN npx vite build

# Init DB
RUN mkdir -p data && npx tsx scripts/init-db.ts && npx tsx scripts/seed-db.ts

# Serve: Fastify serves both API + static dist/
ENV NODE_ENV=production
ENV PORT=3210
EXPOSE 3210

CMD ["npx", "tsx", "src/api/server.ts"]
