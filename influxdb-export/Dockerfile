FROM golang:1.23.8 as builder
WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -o app-service-influx main.go

FROM alpine:latest
WORKDIR /app
RUN mkdir res  # Create the 'res' directory
COPY --from=builder /app/res/configuration.yaml ./res/configuration.yaml
COPY --from=builder /app/app-service-influx .
EXPOSE 59780
ENTRYPOINT ["./app-service-influx"]