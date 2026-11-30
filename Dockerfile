FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY astro.config.mjs tsconfig.json ./
COPY src ./src
COPY public ./public
ARG PUBLIC_CONTACT_EMAIL=""
ARG PUBLIC_CONTACT_PHONE=""
ARG PUBLIC_SITE_URL="https://example.com"
ENV PUBLIC_CONTACT_EMAIL=$PUBLIC_CONTACT_EMAIL \
    PUBLIC_CONTACT_PHONE=$PUBLIC_CONTACT_PHONE \
    PUBLIC_SITE_URL=$PUBLIC_SITE_URL
RUN npm run build

FROM caddy:2-alpine AS runtime
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/dist /srv
EXPOSE 80 443
