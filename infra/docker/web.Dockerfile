FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json pnpm-workspace.yaml ./
COPY apps/web/package.json apps/web/package.json
RUN corepack enable && pnpm install --frozen-lockfile=false
COPY apps apps
CMD ["pnpm", "--filter", "@night-owl/web", "dev"]
