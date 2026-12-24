FROM node:20-alpine AS frontend
WORKDIR /build
COPY frontend/package*.json ./
RUN npm ci --legacy-peer-deps
COPY frontend/ ./
RUN npm run build:static

FROM eclipse-temurin:21-jdk-alpine AS builder
WORKDIR /build
COPY demo/ ./
RUN chmod +x mvnw
RUN ./mvnw dependency:go-offline -B || true
COPY --from=frontend /build/out ./src/main/resources/static/
RUN ./mvnw clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=builder /build/target/*.jar app.jar
EXPOSE 8080
ENV PORT=8080
CMD java -Dserver.port=${PORT} -jar app.jar
