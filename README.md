# Canchas API

Backend REST API desarrollada con Node.js y PostgreSQL para la gestión de canchas, consulta de disponibilidad horaria y administración de reservas con autenticación mediante JWT.

## Stack tecnológico

- **Runtime:** Node.js
- **Base de datos:** PostgreSQL
- **Autenticación:** JSON Web Tokens (JWT)
- **Variables de entorno:** `dotenv`

## Estructura del proyecto

```text
├── src/
│   ├── config/        # Configuración de conexión y entorno
│   ├── controllers/   # Controladores HTTP
│   ├── middlewares/   # Validaciones y autenticación JWT
│   ├── repositories/  # Consultas a base de datos
│   ├── routes/        # Definición de rutas de la API
│   └── services/      # Lógica de negocio
├── .env.example       # Plantilla de variables de entorno
├── .gitignore         # Archivos ignorados por Git
├── app.js             # Configuración de la aplicación Express
├── package.json       # Dependencias y scripts
├── requests.http      # Pruebas HTTP locales
└── server.js          # Punto de entrada del servidor

https://tp-integrador-final.onrender.com
