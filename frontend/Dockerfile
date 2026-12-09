FROM node:24-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
COPY frontend/package.json frontend/package.json
COPY backend/package.json backend/package.json
COPY shared/package.json shared/package.json

RUN npm ci

COPY tsconfig.base.json ./
COPY frontend frontend
COPY shared shared

RUN npm run build --workspace @science-innovation-tracker/shared \
  && npm run build --workspace @science-innovation-tracker/frontend

FROM nginxinc/nginx-unprivileged:alpine AS runtime

COPY frontend/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/frontend/dist /usr/share/nginx/html

EXPOSE 8080

CMD ["nginx", "-g", "daemon off;"]