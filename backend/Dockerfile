FROM golang:1.23-alpine AS builder

WORKDIR /app

# 安装依赖
RUN apk add --no-cache gcc musl-dev sqlite-dev

# 复制依赖文件
COPY go.mod go.sum ./
RUN go mod download

# 复制源代码
COPY . .

# 构建
RUN CGO_ENABLED=1 GOOS=linux go build -o server .

# 运行阶段
FROM alpine:latest

WORKDIR /app

# 安装 SQLite 运行时依赖
RUN apk add --no-cache ca-certificates sqlite-libs

# 从构建阶段复制二进制文件
COPY --from=builder /app/server .

# 创建数据目录
RUN mkdir -p /app/data

# 暴露端口
EXPOSE 8080

# 运行
CMD ["./server"]
