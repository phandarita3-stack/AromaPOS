# Multi-stage build for Spring Boot + Next.js static export on Railway
FROM node:20-alpine AS frontend

WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci --legacy-peer-deps

COPY frontend/ ./
ENV NEXT_PUBLIC_API_URL=/api
ENV NEXT_EXPORT=true
RUN npm run build:static

# Java build stage (pre-installed Maven 3.9.9 — avoids wrapper download failures)
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder

WORKDIR /build
COPY demo/pom.xml ./
RUN mvn dependency:go-offline -B || true

COPY demo/src/ ./src/
RUN rm -rf ./src/main/resources/static/*
COPY --from=frontend /build/out ./src/main/resources/static/

RUN mvn clean package -DskipTests -B

# Runtime stage
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app
RUN mkdir -p uploads && chmod 777 uploads

COPY --from=builder /build/target/*.jar app.jar

EXPOSE 8080
ENV PORT=8080
ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
