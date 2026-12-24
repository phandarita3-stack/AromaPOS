# Multi-stage Dockerfile for AromaPOS Spring Boot + React
FROM node:20-alpine AS frontend-build

WORKDIR /app/frontend
COPY frontend/package*.json ./
RUN npm ci

COPY frontend/ ./
RUN npm run build:static

# Java build stage
FROM eclipse-temurin:21-jdk-alpine AS backend-build

WORKDIR /app

# Copy Maven wrapper and pom.xml
COPY demo/mvnw demo/mvnw.cmd ./
COPY demo/.mvn ./.mvn
COPY demo/pom.xml ./

# Download dependencies
RUN chmod +x mvnw && ./mvnw dependency:go-offline -B

# Copy source code
COPY demo/src ./src

# Copy built frontend from previous stage
COPY --from=frontend-build /app/frontend/out ./src/main/resources/static

# Build Spring Boot JAR
RUN ./mvnw clean package -DskipTests

# Runtime stage
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

# Copy JAR from build stage
COPY --from=backend-build /app/target/demo-0.0.1-SNAPSHOT.jar app.jar

# Expose port
EXPOSE 8080

# Run the application
ENV PORT=8080
ENTRYPOINT ["java", "-Dserver.port=${PORT}", "-jar", "app.jar"]
