FROM node:24-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:24-alpine AS runtime

WORKDIR /app

ENV NODE_ENV=production

# Runtime server (static site + SMTP mail): two small dependencies only
COPY server/package.json server/package-lock.json ./server/
RUN npm ci --omit=dev --prefix server --no-audit --no-fund \
  && npm cache clean --force
COPY server/server.mjs server/contact.mjs ./server/

COPY --from=build /app/dist ./dist

EXPOSE 3000

CMD ["node", "server/server.mjs"]
