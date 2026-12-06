# ERP Frontend - Sistema de Gestión para Cevichería

Aplicación web (SPA) del sistema de gestión (ERP) de una cevichería. Ofrece
interfaces diferenciadas por rol: administrador, cajero, cocina y mozo.

## Tecnologías
- React 19
- Vite 7
- React Router (rutas y rutas protegidas)
- Axios (consumo de la API REST)
- Stripe (formulario de pago)
- SheetJS / xlsx (generación de reportes en Excel)
- ESLint

## Funcionalidades
- Inicio de sesión y rutas protegidas según el rol del usuario
- Panel del cajero con formulario de pago integrado con Stripe
- Vistas para administrador, cocina y mozo
- Consumo de la API REST del backend con Axios
- Generación de reportes en Excel

## Estructura del proyecto
- `src/api`: conexión con el backend
- `src/pages`: pantallas por rol (admin, cajero, cocina, mozo) y login
- `src/routes`: rutas protegidas
- `src/context`: estado global
- `src/utils`: utilidades (generación de Excel)

## Cómo ejecutarlo
1. Clona el repositorio:
   ```bash
   git clone https://github.com/Geremy-L/NOMBRE-DEL-REPO-FRONTEND.git
   cd NOMBRE-DEL-REPO-FRONTEND
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura la URL del backend y tu clave pública de Stripe (en modo de prueba)
   según lo que use tu proyecto.
4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Backend
El backend está hecho con Java y Spring Boot:
https://github.com/Geremy-L/Backend_ERP

## Autor
Geremy Lapa Bohorques - [LinkedIn](https://www.linkedin.com/in/geremy-lapa-8aa140417/)
