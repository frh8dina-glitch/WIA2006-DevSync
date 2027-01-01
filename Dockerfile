# DevSync on Render (free Docker web service)
# Stage 1: build the jar with Maven (tests skipped: pom.xml has no test dependency)
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B -q -Dmaven.test.skip=true package

# Stage 2: small Java 17 runtime
FROM eclipse-temurin:17-jre
WORKDIR /app
COPY --from=build /app/target/devsync-0.0.1-SNAPSHOT.jar app.jar

# Public site: turn off the H2 web console (it would let anyone open the database)
ENV SPRING_H2_CONSOLE_ENABLED=false

# Render gives the port in $PORT; keep memory small for the 512 MB free plan
CMD ["sh", "-c", "java -XX:MaxRAMPercentage=70 -XX:+UseSerialGC -Dserver.port=${PORT:-8080} -jar app.jar"]
