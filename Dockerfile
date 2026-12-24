# Multi-stage build for Spring Boot + React on Railway
FROM node:20-alpine AS frontend

WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci --legacy-peer-deps

COPY frontend/ ./
ENV NEXT_PUBLIC_API_URL=/api
RUN npm run build:static

# Java build stage
FROM eclipse-temurin:21-jdk-alpine AS builder

WORKDIR /build

# Copy maven wrapper
COPY demo/.mvn/ .mvn/
COPY demo/mvnw demo/pom.xml ./
RUN chmod +x mvnw

# Download dependencies
RUN ./mvnw dependency:go-offline -B || true

# Copy source
COPY demo/src/ ./src/

# Copy frontend build output
COPY --from=frontend /build/out ./src/main/resources/static/

# Build JAR
RUN ./mvnw clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

COPY --from=builder /build/target/*.jar app.jar

EXPOSE 8080

ENV PORT=8080
CMD java -Dserver.port=${PORT} -jar app.jar
