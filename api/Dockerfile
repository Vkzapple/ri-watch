FROM golang:1.27-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY *.go ./
RUN CGO_ENABLED=0 go test ./... && CGO_ENABLED=0 go build -o /riwatch .
FROM scratch
COPY --from=build /riwatch /riwatch
USER 65532:65532
ENTRYPOINT ["/riwatch"]
