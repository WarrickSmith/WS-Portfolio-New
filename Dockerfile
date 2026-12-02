FROM node:24-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:24-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production

# Runtime server (static site + SMTP visitor emails): two small dependencies only
COPY server/package.json server/package-lock.json ./server/
RUN npm ci --omit=dev --prefix server --no-audit --no-fund \
  && npm cache clean --force
COPY server/server.mjs ./server/

COPY --from=build /app/dist ./dist
COPY docker-entrypoint.sh /usr/local/bin/docker-entrypoint.sh

RUN chmod +x /usr/local/bin/docker-entrypoint.sh

EXPOSE 3000

ENTRYPOINT ["/usr/local/bin/docker-entrypoint.sh"]
