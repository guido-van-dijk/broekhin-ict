FROM node:20-alpine

WORKDIR /app

# Client build
COPY client/package*.json ./client/
RUN cd client && npm install

COPY client/ ./client/
RUN cd client && npm run build

# Server setup
COPY server/package*.json ./server/
RUN cd server && npm install

COPY server/ ./server/

EXPOSE 3001

ENV PORT=3001
WORKDIR /app/server
CMD ["node", "index.js"]
