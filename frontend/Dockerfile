FROM oven/bun:1.4-alpine AS builder
WORKDIR /deadlines

COPY package.json bun.lock ./
RUN bun i --frozen-lockfile

COPY tsconfig.json tsconfig.app.json tsconfig.api.json tsconfig.node.json typed-router.d.ts vite.config.ts tailwind.config.ts index.html ./
COPY src src

RUN bun run build

FROM nginx
COPY --from=builder /deadlines/dist /usr/share/nginx/html
COPY frontend.conf /etc/nginx/conf.d/default.conf
