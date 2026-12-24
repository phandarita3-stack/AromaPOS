# Frontend: static export, copied into Spring Boot's static folder
FROM node:20-alpine AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json frontend/
RUN cd frontend && npm ci
COPY frontend/ frontend/
COPY build-spring-frontend.cjs ./
COPY demo/src/main/resources/static/ demo/src/main/resources/static/
RUN node build-spring-frontend.cjs

# Backend: Java 21 + Maven wrapper
FROM eclipse-temurin:21-jdk-alpine AS backend
WORKDIR /app/demo
COPY demo/.mvn/ .mvn/
COPY demo/mvnw demo/pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY demo/src/ src/
COPY --from=frontend /app/demo/src/main/resources/static/ src/main/resources/static/
RUN ./mvnw -B -q clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=backend /app/demo/target/*.jar app.jar
COPY uploads/ uploads/
CMD ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
