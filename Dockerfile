FROM node:22-alpine
WORKDIR /app
COPY package.json ./
RUN npm install
COPY server.js ./
COPY kronenfront-perks.js ./
CMD ["node", "server.js"]
