# ============================================================
#  Dockerfile de la aplicación Next.js
#  Usa dos etapas para que la imagen final sea liviana:
#    Etapa 1 (build): instala dependencias y compila el proyecto
#    Etapa 2 (run):   copia solo lo necesario y lo ejecuta
# ============================================================

# ---------- Etapa 1: construir ----------
FROM node:20-alpine AS build
WORKDIR /app

# Primero solo los package*.json: Docker guarda en caché la instalación
# y no la repite si no cambiaste las dependencias.
COPY package*.json ./
RUN npm ci

# Ahora el resto del código y la compilación
COPY . .
RUN npm run build

# ---------- Etapa 2: ejecutar ----------
FROM node:20-alpine
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000
# 0.0.0.0 = aceptar conexiones desde fuera del contenedor
ENV HOSTNAME=0.0.0.0

# Next.js (modo "standalone") genera una carpeta con lo mínimo para correr
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public

EXPOSE 3000
CMD ["node", "server.js"]
