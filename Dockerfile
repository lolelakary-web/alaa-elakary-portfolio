FROM node:22-slim

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
ENV DATA_DIR=/app/data
ENV UPLOAD_DIR=/app/uploads

COPY package*.json ./
RUN npm ci --omit=dev --no-audit --no-fund

COPY db.js server.js ./
COPY public ./public
COPY seed-assets ./seed-assets

RUN mkdir -p /app/data /app/uploads

EXPOSE 3000

CMD ["node", "--no-warnings", "server.js"]
