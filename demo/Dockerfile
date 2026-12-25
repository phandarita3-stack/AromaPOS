# Build stage: compile Spring Boot backend with Maven and Java 21
FROM maven:3.9.9-eclipse-temurin-21-alpine AS builder
WORKDIR /app

COPY pom.xml ./
RUN mvn dependency:go-offline -B || true

COPY src/ src/
RUN mvn clean package -DskipTests -B

# Runtime stage: minimal JRE 21 Alpine image
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

RUN mkdir -p uploads && chmod 777 uploads
COPY --from=builder /app/target/*.jar app.jar

ENV PORT=8080
EXPOSE 8080

ENTRYPOINT ["sh", "-c", "java -Dserver.port=${PORT:-8080} -jar app.jar"]
