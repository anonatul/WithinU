FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
COPY . .

ENV NODE_ENV=production
EXPOSE 8080
CMD ["node", "src/index.js"]