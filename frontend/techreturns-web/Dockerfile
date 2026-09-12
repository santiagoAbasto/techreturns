FROM node:24.21.0-bookworm-slim

WORKDIR /app

ENV NG_CLI_ANALYTICS=false
ENV PORT=4200

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

RUN npm run build

ENV NODE_ENV=production

EXPOSE 4200

CMD ["node", "dist/techreturns-web/server/server.mjs"]
