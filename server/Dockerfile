FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund
COPY src/ ./src/
USER node
EXPOSE 5001
CMD ["sh", "-c", "npm run migrate && exec node src/server.js"]
