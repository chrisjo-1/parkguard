FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.25.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build

# This container serves only the exported frontend, not a backend API.
FROM caddy:2-alpine
COPY --from=build /app/out /srv
ENV PORT=3000
EXPOSE 3000
CMD ["sh", "-c", "caddy file-server --root /srv --listen :${PORT:-3000}"]
