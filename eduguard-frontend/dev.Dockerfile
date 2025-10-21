FROM node:20-alpine
RUN apk add --no-cache tzdata
ENV TZ=Asia/Colombo
WORKDIR /app
RUN npm i -g pnpm
COPY package.json pnpm-lock.yaml ./
RUN pnpm i
COPY . .
EXPOSE 4500
CMD [ "pnpm", "run", "dev" ]
