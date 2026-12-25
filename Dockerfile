FROM node:20-alpine

WORKDIR /app

COPY package.json server.mjs LICENSE ./

ENV NODE_ENV=production

USER node

ENTRYPOINT ["node", "/app/server.mjs"]
