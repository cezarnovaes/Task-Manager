# ===========================
# Stage 1: Build
# ===========================
FROM maven:3.9-eclipse-temurin-21-alpine AS build

WORKDIR /app

# Copy dependency descriptors first for Docker layer caching
COPY pom.xml .
COPY .mvn .mvn
COPY mvnw .

RUN mvn dependency:go-offline -B

# Copy source code and package JAR
COPY src ./src
RUN mvn clean package -DskipTests -B

# ===========================
# Stage 2: Runtime
# ===========================
FROM eclipse-temurin:21-jre-alpine

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "-Dspring.profiles.active=prod", "app.jar"]
