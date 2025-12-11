# Stage 1: Build Client
FROM node:20-alpine AS client-builder
WORKDIR /app/client
COPY src/client/package*.json ./
RUN npm install
COPY src/client ./
RUN npm run build

# Stage 2: Build Server
FROM node:20-alpine AS server-builder
WORKDIR /app/server
COPY src/server/package*.json ./
RUN npm install
COPY src/server ./
RUN npm run build

# Stage 3: Production Image
FROM node:20-alpine AS production
WORKDIR /app

# Install production dependencies for server
COPY src/server/package*.json ./
RUN npm install --only=production

# Copy Prisma schema and generate client
COPY prisma ./prisma
RUN npx prisma generate

# Copy built server code
COPY --from=server-builder /app/server/dist ./dist

# Copy built client code
COPY --from=client-builder /app/client/dist ./client/dist

# Expose port
EXPOSE 8080

# Environment variables (Defaults, can be overridden)
ENV NODE_ENV=production
ENV PORT=8080

# Start server
CMD ["node", "dist/index.js"]
