# Multi-stage build: compile React app, serve with nginx
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Production stage: nginx only
FROM nginx:alpine

# Copy built app
COPY --from=builder /app/dist /usr/share/nginx/html

# Copy config.json
COPY src/config.json /usr/share/nginx/html/config.json

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 8051

CMD ["nginx", "-g", "daemon off;"]
