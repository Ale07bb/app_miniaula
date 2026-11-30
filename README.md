# MiniAula

Plataforma de cursos cortos (LMS). Proyecto final de Ingeniería Web 2. El repositorio tiene dos aplicaciones:

- `api/`: API REST con **Node.js 22**, **Express 5**, **JavaScript (ES Modules)**, **Sequelize 6**, **MySQL 8.4** y **Zod**.
- `web/`: SPA con **React 19**, **Vite**, **Tailwind CSS**, **react-router-dom 7**, **React Hook Form** y **Axios**; en Docker la sirve **Nginx**.

> Video de la defensa (5–8 min): _pendiente de enlazar_.

---

## 🚀 Cómo levantarlo

### Con Docker (forma oficial)

Requiere solo Docker Desktop abierto:

```bash
docker compose up --build
```

Levanta tres servicios: MySQL 8.4 (con volumen `mysql_data`), la API en `http://localhost:3000` y la aplicación web en
`http://localhost:5173`. Al arrancar, la API aplica las
**migraciones** y el **seed** (ambos idempotentes) y luego inicia el servidor. No hace falta crear ningún archivo `.env`:
`docker-compose.yml` usa valores **de desarrollo** por defecto (`${VAR:-valor}`).

Para empezar desde cero: `docker compose down -v && docker compose up --build`.

| Comprobación | URL |
|---|---|
| Aplicación web | `http://localhost:5173` |
| Salud | `GET http://localhost:3000/api/health` |
| Swagger UI | `http://localhost:3000/api/docs` |
| Postman | importar `postman/miniaula.postman_collection.json` y ejecutarla completa (Runner) |

La colección es un flujo de punta a punta con 51 peticiones y verificaciones automáticas: crea su propio instructor,
estudiante, curso, lecciones y preguntas, y al final abandona y elimina su curso, así que puede correrse las veces que haga falta. Desde la terminal, con la API levantada
y sin instalar nada en el proyecto:

```bash
npx newman run postman/miniaula.postman_collection.json
```

### Variables de entorno

Opcionales: copiar `.env.example` a `.env` (junto a `docker-compose.yml`) para cambiar los valores. `.env` nunca se versiona.

| Variable | Por defecto (solo desarrollo) | Para qué |
|---|---|---|
| `DB_NAME`, `DB_PASSWORD` | `miniaula`, `dev_root_password` | Base de datos y contraseña de root |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | `dev_only_jwt_secret_change_me`, `24h` | Firma y expiración del token |
| `CORS_ORIGIN` | `http://localhost:5173` | Único origen del frontend que recibe cabeceras CORS |
| `VITE_API_URL` | `http://localhost:3000/api` | URL de la API que usa la web. Vite la fija **al compilar**: si cambia, hay que reconstruir con `--build` |
| `LOGIN_RATE_LIMIT_MAX` | `10` | Intentos **fallidos** de login por 15 min (los exitosos no cuentan) |
| `DB_HOST_PORT` | `3306` | Puerto del host para MySQL (cámbialo si el 3306 está ocupado) |
| `NODE_ENV` | `production` | Entorno |
| `LOG_LEVEL`, `LOG_FORMAT` | `info`, `pretty` | Nivel de los logs (`debug` muestra el SQL) y formato (`pretty` o `json`) |

### Ejecución local (sin Docker)

```bash
cd api
cp .env.example .env     # ajustar DB_PASSWORD y JWT_SECRET
npm install
npm run migrate          # aplica las migraciones pendientes (Umzug)
npm run seed             # carga datos de prueba si la BD está vacía
npm run dev              # servidor con recarga
```

La web, en otra terminal (usa **pnpm**):

```bash
cd web
cp .env.example .env     # VITE_API_URL=http://localhost:3000/api
pnpm install
pnpm dev                 # http://localhost:5173
```

### Prueba de humo

Con la API levantada: `cd api && npm run smoke` recorre el flujo de la defensa (registro, curso, lecciones, cuestionario,
bloqueo 403, intentos, panel) y las reglas RN-01 a RN-08. `SMOKE_URL` cambia la URL base.

---

## 👥 Cuentas de prueba (seed)

Todas con contraseña `password123` (datos de prueba, no secretos):

| Rol | Email | Cursos publicados |
|---|---|---|
| Instructor | `garcia@miniaula.com` | *JavaScript Fundamentos*, *React con Hooks*, *SQL desde Cero* |
| Instructor | `martinez@miniaula.com` | *Diseño UX/UI*, *Marketing Digital*, *Fundamentos de IA* |
| Estudiante | `ana@estudiante.com`, `carlos@estudiante.com`, `maria@estudiante.com` | Ninguno: **no tienen inscripciones**, empiezan desde cero |

Cada curso tiene **4 lecciones con un video corto** (YouTube, en español, ≤ 5 min) y una **evaluación final** de 4 preguntas
con nota mínima 70, así que se puede reprobar (≤ 2 aciertos) y luego aprobar. Las lecciones se desbloquean en orden (RN-01).
La prueba de humo y la colección de Postman crean sus **propias cuentas**: no tocan las del seed.

## 🎭 Roles y permisos

| Acción | Estudiante | Instructor |
|---|---|---|
| Registrarse, iniciar sesión, ver y editar su perfil | ✅ | ✅ |
| Ver el catálogo y el detalle (temario sin contenido) | ✅ | ✅ |
| Inscribirse, ver su progreso, completar lecciones, rendir cuestionarios | ✅ | ❌ (403) |
| **Abandonar** un curso (borra su inscripción y su progreso) | ✅ | ❌ (403) |
| Ver "Mis cursos" con avance | ✅ | ❌ |
| Crear y editar cursos, lecciones y preguntas **propios** | ❌ (403) | ✅ (RN-07) |
| Publicar, archivar y **eliminar** cursos propios | ❌ | ✅ (eliminar solo sin inscritos, RN-06) |
| Panel del curso (inscritos, avance, nota, mayor caída) | ❌ | ✅ |

**Ciclo de vida de un curso:** borrador → publicado → archivado. Con inscritos no se elimina (409), se archiva y sus
alumnos conservan el acceso y su progreso. Cuando todos los alumnos lo abandonan, el docente ya puede eliminarlo.

**Ampliación al PDF:** `DELETE /api/cursos/:id/inscripcion` (estudiante inscrito → 204). El PDF no la pide; se agregó
porque sin ella un curso con un solo inscrito no podría eliminarse nunca. El progreso se borra en cascada (FK
`ON DELETE CASCADE`), así que volver a inscribirse empieza de cero. Está en Swagger, Postman y la prueba de humo.

---

## 🔌 Endpoints

Prefijo `/api`. Con 🔒 hace falta `Authorization: Bearer <token>`. El detalle de cada uno (cuerpo, respuestas y errores) está en Swagger.

| Método | Ruta | Quién |
|---|---|---|
| GET | `/health` | Público |
| POST | `/auth/register` | Público |
| POST | `/auth/login` | Público (con límite de intentos fallidos) |
| GET | `/users/me` | 🔒 Cualquier usuario |
| PUT | `/users/me` | 🔒 Cualquier usuario |
| GET | `/cursos?q=&categoria=&nivel=&page=&limit=` | Público (solo publicados) |
| GET | `/cursos/:id` | Público; si no está publicado, solo su dueño y sus inscritos |
| POST | `/cursos` | 🔒 Instructor |
| PUT | `/cursos/:id` | 🔒 Instructor dueño |
| DELETE | `/cursos/:id` | 🔒 Instructor dueño |
| PATCH | `/cursos/:id/estado` | 🔒 Instructor dueño |
| POST | `/cursos/:id/lecciones` | 🔒 Instructor dueño |
| PATCH | `/cursos/:id/lecciones/orden` | 🔒 Instructor dueño |
| POST | `/cursos/:id/inscripcion` | 🔒 Estudiante |
| DELETE | `/cursos/:id/inscripcion` | 🔒 Estudiante inscrito |
| GET | `/cursos/:id/progreso` | 🔒 Estudiante inscrito |
| GET | `/lecciones/:id` | 🔒 Estudiante inscrito o instructor dueño |
| PUT | `/lecciones/:id` | 🔒 Instructor dueño |
| DELETE | `/lecciones/:id` | 🔒 Instructor dueño |
| POST | `/lecciones/:id/preguntas` | 🔒 Instructor dueño |
| POST | `/lecciones/:id/completar` | 🔒 Estudiante inscrito |
| POST | `/lecciones/:id/intentos` | 🔒 Estudiante inscrito |
| PUT | `/preguntas/:id` | 🔒 Instructor dueño |
| DELETE | `/preguntas/:id` | 🔒 Instructor dueño |
| GET | `/inscripciones/mias` | 🔒 Estudiante |
| GET | `/instructor/cursos` | 🔒 Instructor |
| GET | `/instructor/cursos/:id/resumen` | 🔒 Instructor dueño |

---

## 🏛️ Arquitectura

```text
routes → middlewares (auth / rol / Zod / existencia / dueño / inscripción) → controllers (HTTP) → services (negocio + Sequelize) → models
```

| Carpeta (`api/src/`) | Responsabilidad |
|---|---|
| `routes/` | Endpoints; solo componen middlewares y un controlador |
| `middlewares/` | `requestContext` (log de cada petición), `userLoggedIn`, `optionalUser`, `requireRole`, `schemaValidate`, `getObjectOr404`, `ownsCourse`, `isEnrolled`, `lessonAccess`, rate limit, `notFound`, `errorHandler` |
| `schemas/` | Zod para `body`, `params` y `query` (mensajes en español) |
| `controllers/` | `req` → un servicio → `res`; sin consultas ni `try/catch` |
| `services/` | Reglas de negocio (RN) y consultas; lanzan `AppError` |
| `models/`, `database/` | 6 modelos; migraciones (`migrations/`) y seed |
| `constants/`, `utils/` | Roles, estados, `MAX_INTENTOS`, paginación y cálculo de nota |
| `docs/` | OpenAPI dividido por recurso (`docs/paths/`) servido en `/api/docs` |

Errores siempre como `{ "error": { "code", "message", "details" } }`.

---

## 📋 Reglas de negocio

| Regla | Dónde |
|---|---|
| **RN-01** Lección accesible solo si la anterior está completada (aprobada si es cuestionario) | `progreso.service.js` (`checkLessonUnlocked`) |
| **RN-02** `indiceCorrecto` nunca llega al estudiante; la nota se calcula en el servidor | `leccion.service.js`, `utils/score.js` |
| **RN-03** Máx. 3 intentos; se guarda la mejor nota (transacción con bloqueo de fila) | `progreso.service.js` (`submitQuizAttempt`) |
| **RN-04** Sin inscripción duplicada (índice único + 409) | `inscripcion.service.js` |
| **RN-05** El catálogo solo muestra publicados (el detalle de uno no publicado lo ven su dueño y sus inscritos); publicar exige ≥ 1 lección | `curso.service.js` |
| **RN-06** Curso con inscritos no se elimina (409), se archiva | `curso.service.js` |
| **RN-07** El instructor solo modifica lo suyo | `ownsCourse.middleware.js` |
| **RN-08** El estudiante solo ve su progreso | rutas `/inscripciones/mias` y `/cursos/:id/progreso` |

## 🧭 Decisiones técnicas (para la defensa)

- **Migraciones con Umzug** (funciona con ES Modules; sequelize-cli exige CommonJS). Nunca se usa `sync()`.
- **`GET /cursos/:id` nunca devuelve contenido ni preguntas.** El contenido solo sale de `GET /lecciones/:id`, para el
  estudiante inscrito (sin respuestas) o el instructor dueño (con respuestas, para su editor).
- **Lecciones bloqueadas:** `GET /cursos/:id/progreso` las lista con `desbloqueada: false` y sin contenido; abrirlas responde 403 `LESSON_LOCKED`.
- **Reordenar** exige la lista completa; el desbloqueo siempre se calcula con el orden actual.
- **Borrar o añadir lecciones** recalcula `completado` de los inscritos, dentro de una transacción.
- **Rate limit de login** solo cuenta intentos fallidos y su máximo es configurable.
- **Tres intentos agotados:** esa inscripción ya no admite más envíos del cuestionario (RN-03). Abandonar el curso borra el progreso, intentos incluidos.
- **Reglas añadidas** (no están en el enunciado; se justifican por coherencia con RN-05): no se publica un curso con cuestionarios
  sin preguntas (nadie podría aprobarlos), y no se borra la última lección ni la última pregunta de un curso publicado (422).
- **Logout:** el JWT no guarda estado en el servidor; cerrar sesión consiste en descartar el token en el cliente.
- **CORS:** `cors` responde solo con el origen configurado en `CORS_ORIGIN`.

## 📊 Panel del instructor (RF-16)

`GET /api/instructor/cursos/:id/resumen` devuelve `inscritos`, `completaron`, `progresoPromedio`, `notaPromedio`,
`avancePorLeccion` (cuántos alumnos llegaron a cada lección) y `leccionMayorCaida` (la lección con la mayor caída de
llegadas respecto de la anterior; `null` si no hay caída entre lecciones seguidas).
