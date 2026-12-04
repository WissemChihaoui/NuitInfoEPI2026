# MUSÉE 2046: runtime image (one Node process: built site + Chrono Casino API + Sport Lab advisor).
# The front-end is built beforehand (`npm run build` → dist/), so the image only installs the server's
# two packages (express, @anthropic-ai/sdk) and needs no build tools.
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=3046 TRUST_PROXY=1
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts && npm cache clean --force
COPY server ./server
COPY src/data ./src/data
COPY dist ./dist
USER node
EXPOSE 3046
HEALTHCHECK --interval=30s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:3046/healthz || exit 1
CMD ["node", "server/index.js"]
