FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json .
RUN npm ci --no-fund --no-audit
COPY . .
RUN npm run build

FROM nginxinc/nginx-unprivileged:stable-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/playground/browser /usr/share/nginx/html
