FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json
RUN corepack enable && pnpm install --frozen-lockfile
COPY apps/web/index.html apps/web/index.html
COPY apps/web/postcss.config.js apps/web/postcss.config.js
COPY apps/web/tailwind.config.ts apps/web/tailwind.config.ts
COPY apps/web/tsconfig.build.json apps/web/tsconfig.build.json
COPY apps/web/tsconfig.json apps/web/tsconfig.json
COPY apps/web/vite.config.ts apps/web/vite.config.ts
COPY apps/web/src apps/web/src
RUN pnpm --filter @night-owl/web exec tsc -p tsconfig.build.json --noEmit && pnpm --filter @night-owl/web exec vite build

FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY infra/docker/web.nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 8080
