FROM node:22.4.1-bookworm-slim AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json
RUN npm install --global pnpm@10.0.0 \
    && pnpm install --frozen-lockfile
COPY apps/web/index.html apps/web/index.html
COPY apps/web/public apps/web/public
COPY apps/web/postcss.config.js apps/web/postcss.config.js
COPY apps/web/tailwind.config.ts apps/web/tailwind.config.ts
COPY apps/web/tsconfig.build.json apps/web/tsconfig.build.json
COPY apps/web/tsconfig.json apps/web/tsconfig.json
COPY apps/web/vite.config.ts apps/web/vite.config.ts
COPY apps/web/src apps/web/src
ARG VITE_OIDC_CLIENT_ID=night-owl-web
ARG VITE_OIDC_ISSUER_URL=http://localhost:8082/realms/night-owl
ENV VITE_OIDC_CLIENT_ID=${VITE_OIDC_CLIENT_ID}
ENV VITE_OIDC_ISSUER_URL=${VITE_OIDC_ISSUER_URL}
RUN pnpm --filter @night-owl/web exec tsc -p tsconfig.build.json --noEmit && pnpm --filter @night-owl/web exec vite build

FROM nginxinc/nginx-unprivileged:1.27.0-alpine
COPY infra/docker/web.nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
