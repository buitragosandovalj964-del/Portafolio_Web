# PULSO · Imagen única de producción (frontend + backend en un solo contenedor)
# Contexto de construcción: la raíz del repositorio.

# ---- Etapa 1: compilar el frontend (React) ----
FROM node:22-alpine AS frontend
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

# ---- Etapa 2: compilar el backend (Spring Boot) incluyendo el frontend ya compilado ----
FROM eclipse-temurin:21-jdk AS backend
WORKDIR /app
COPY backend/.mvn .mvn
COPY backend/mvnw backend/pom.xml ./
RUN chmod +x mvnw && ./mvnw -q dependency:go-offline
COPY backend/src src
# El frontend compilado se sirve desde el propio backend (classpath:/static).
COPY --from=frontend /web/dist src/main/resources/static
RUN ./mvnw -q -DskipTests package

# ---- Etapa 3: imagen final, liviana y sin compiladores ----
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --create-home pulso
COPY --from=backend /app/target/pulso-backend-*.jar app.jar
USER pulso
EXPOSE 8080
# Opciones pensadas para planes gratuitos de 512 MB de RAM.
ENTRYPOINT ["java", "-XX:MaxRAMPercentage=70", "-XX:+UseSerialGC", "-Xss512k", "-jar", "app.jar"]
