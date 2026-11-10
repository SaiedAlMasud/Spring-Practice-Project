FROM eclipse-temurin:26-jdk-alpine AS build

WORKDIR /workspace

COPY gradlew ./
COPY gradle ./gradle
COPY build.gradle settings.gradle ./
RUN chmod +x gradlew

COPY src ./src

# The context-load test requires PostgreSQL; run tests separately with DB_URL configured.
RUN ./gradlew --no-daemon bootJar \
    && jar_file="$(find build/libs -maxdepth 1 -type f -name '*.jar' ! -name '*-plain.jar' -print -quit)" \
    && test -n "$jar_file" \
    && cp "$jar_file" /application.jar

FROM eclipse-temurin:26-jre-alpine AS runtime

WORKDIR /app

RUN addgroup -S spring && adduser -S spring -G spring

COPY --from=build --chown=spring:spring /application.jar ./application.jar

USER spring

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/application.jar"]