# Step 1: Build the app
FROM node:26-alpine AS builder

WORKDIR /app

# Copy package files first for better caching
COPY package*.json ./
RUN npm ci --legacy-peer-deps

# Copy the rest of the code and build
COPY . .
RUN npm run build

# Step 2: Run the app
FROM node:26-alpine

WORKDIR /app
COPY package*.json ./

#  Install *only production dependencies* for smaller image
RUN npm ci --only=production --legacy-peer-deps

#  OCR language data baked into the image, so the first image upload of a fresh container
#  doesn't download eng.traineddata from a CDN (needs outbound access, ~10 s).
RUN npm install --no-save --legacy-peer-deps @tesseract.js-data/eng@1.0.0
ENV OCR_LANG_PATH=/app/node_modules/@tesseract.js-data/eng/4.0.0_best_int

#  Copy built files and any required runtime assets
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

# Optional but good: copy env or assets if needed
# COPY --from=builder /app/public ./public
# COPY --from=builder /app/.env .env

# Expose backend port
EXPOSE 3200

# Start NestJS app
CMD ["node", "dist/main"]