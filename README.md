# Life Ledger

Life Ledger es una app movil de finanzas personales y calendario construida con React Native y Expo. El proyecto usa un backend propio en Node.js + Express con API REST, autenticacion JWT y persistencia en archivos JSON.

## Problema

Muchas personas registran gastos, ingresos y recordatorios en herramientas separadas. Life Ledger une esas tareas en una sola app para consultar finanzas, calendario y recordatorios desde el celular.

## Objetivo

Crear una aplicacion movil funcional, estable y demostrable desde Expo Go, con conexion real a backend, autenticacion segura, funcionalidades nativas y una interfaz clara para la gestion diaria.

## Funcionalidades

- Registro, login, cierre de sesion y restauracion de sesion.
- JWT con access token y refresh token guardados en Expo SecureStore.
- Gastos e ingresos en PEN/USD con conversion USD a PEN desde el backend.
- Calendario mensual y semanal con eventos por usuario.
- Recordatorios locales con `expo-notifications`.
- Foto de perfil desde camara o galeria con `expo-image-picker`.
- Foto de comprobante para gastos con `expo-camera` y subida multipart al backend.
- Cache local con AsyncStorage y cola de sincronizacion si la API no esta disponible.
- Dashboard financiero con resumen mensual, categorias, balance, tendencias e insights.
- Estados de carga, errores entendibles, formularios con soporte de teclado y boton de reintentar.

## Tecnologias

| Capa | Tecnologias |
|---|---|
| Mobile | Expo SDK 54, React Native 0.81, React 19, React Navigation |
| Nativo Expo Go | expo-image-picker, expo-camera, expo-notifications, expo-secure-store, expo-location |
| Estado/cache | Context API, AsyncStorage, NetInfo |
| Backend | Node.js, Express, JWT, bcryptjs, Zod, Helmet, CORS, Multer |
| Persistencia | Archivos JSON en `backend/data` |
| Pruebas | node:test + supertest |

## Arquitectura

```text
App.js
screens/                 Pantallas principales de la app
components/              Componentes visuales existentes por modulo
src/api/                 Cliente HTTP, endpoints y errores
src/components/          Componentes reutilizables nuevos o compartidos
src/config/              Variables de entorno centralizadas
src/contexts/            AuthContext
src/hooks/               Hooks reutilizables
src/services/            API, cache, tokens, notificaciones, fotos y sync
src/utils/               Fechas, dinero, validaciones y categorias
backend/src/routes/      Rutas REST
backend/src/controllers/ Controladores HTTP
backend/src/services/    Logica de negocio
backend/src/repositories/Persistencia JSON
backend/src/validators/  Esquemas Zod
```

## Configuracion de la API

La URL del backend se centraliza en `src/config/env.js` y se lee desde `.env`:

```env
EXPO_PUBLIC_API_URL=http://192.168.18.27:4000/api
EXPO_PUBLIC_API_TIMEOUT_MS=15000
```

Para Expo Go en un celular fisico, no uses `localhost` ni `127.0.0.1`. La computadora y el celular deben estar en la misma red Wi-Fi. Si cambia la red, actualiza la IP con la IPv4 local de la computadora.

En Windows puedes ver la IP con:

```bash
ipconfig
```

## Instalacion y ejecucion

### Backend

```bash
cd backend
npm install
npm run dev
```

Al iniciar, el backend imprime una URL `Network`, por ejemplo:

```text
http://192.168.18.27:4000/api
```

Verificacion rapida:

```bash
curl http://192.168.18.27:4000/api/health
```

### Frontend

```bash
npm install
npx expo install --fix
npx expo-doctor
npx expo start --clear
```

Escanea el QR con Expo Go desde el celular. Si la API no responde desde el celular, revisa que ambos dispositivos esten en la misma red y que `.env` tenga la IP correcta.

## Permisos usados

- Camara: foto de perfil y comprobantes.
- Galeria/fotos: seleccion de foto de perfil.
- Notificaciones: recordatorios locales y prueba de notificacion.
- Ubicacion: ubicacion opcional en eventos.
- Vibracion: canal Android de recordatorios.

## Funciones nativas para la demo

### Camara y galeria

En `Profile`, el usuario puede tomar una foto o elegir una imagen de la galeria para su foto de perfil. La URI se guarda localmente por usuario con AsyncStorage. En `Add New > Expense`, tambien se puede capturar un comprobante con camara y subirlo al backend.

### Notificaciones locales

En `Add New > Event`, al activar el recordatorio, la app programa una notificacion local 15 minutos antes del evento. No permite programar recordatorios en fechas pasadas. En `Profile` hay una notificacion de prueba local que llega en 3 segundos.

## Endpoints principales

| Area | Endpoint |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me` |
| Password | `POST /auth/forgot-password`, `POST /auth/reset-password` |
| Expenses | `GET/POST /expenses`, `GET/PUT/DELETE /expenses/:id`, `POST/DELETE /expenses/:id/receipt` |
| Incomes | `GET/POST /incomes`, `GET/PUT/DELETE /incomes/:id` |
| Events | `GET/POST /events`, `GET/PUT/DELETE /events/:id` |
| Reports | `GET /reports/monthly`, `GET /reports/categories`, `GET /reports/overview`, `GET /reports/recent-transactions` |
| Insights | `GET /insights` |
| Exchange | `GET /exchange-rates/usd-pen` |
| Health | `GET /health` |

## Credenciales de demostracion

No hay una contrasena fija documentada para el usuario existente en `backend/data/users.json`. Para la exposicion, crea una cuenta desde la pantalla de registro, por ejemplo:

```text
Nombre: Demo
Apellido: Life Ledger
Email: demo@lifeledger.test
Password: Demo123!
```

## Guion de demostracion de 3 a 5 minutos

1. Iniciar backend con `npm run dev` y mostrar la URL `Network`.
2. Iniciar frontend con `npx expo start --clear` y abrir con Expo Go.
3. Registrar o iniciar sesion y mostrar el saludo personalizado con nombre.
4. Ir a `Profile`, tomar o elegir foto de perfil, y enviar notificacion de prueba.
5. Crear un gasto en USD, adjuntar comprobante con camara y guardar.
6. Crear un ingreso y revisar el resumen financiero.
7. Crear un evento futuro, activar recordatorio local y guardar.
8. Ver el evento en calendario y eliminarlo para cancelar su recordatorio.
9. Mostrar manejo de errores: API apagada o IP incorrecta muestra mensajes claros/cache.
10. Cerrar con explicacion tecnica: JWT en SecureStore, API REST, Expo SDK 54 y modulos compatibles con Expo Go.

## Capturas

Las capturas finales deben tomarse desde el celular con Expo Go durante la demo y guardarse en `docs/screenshots/` si se desea incluirlas en la entrega.

## Problemas comunes

| Problema | Solucion |
|---|---|
| Expo Go no conecta con API | Cambiar `EXPO_PUBLIC_API_URL` a la IP LAN real de la computadora. |
| El QR abre pero login falla | Verificar que el backend este corriendo y que el firewall permita el puerto 4000. |
| Notificaciones no aparecen | Conceder permiso de notificaciones en el celular y probar desde `Profile`. |
| Camara/galeria no abre | Conceder permisos desde ajustes del telefono o reinstalar permisos de Expo Go. |
| Teclado tapa campos | Usar las pantallas con `KeyboardAwareScreen` o ScrollView con `keyboardShouldPersistTaps`. |

## Integrantes y repositorio

- Integrantes: completar con los nombres del equipo.
- GitHub: completar con el enlace final del repositorio.

## Checklist de rubrica

- Arquitectura y estructura: modularidad con `screens`, `components`, `src/api`, `src/services`, `src/hooks`, `src/config`, `src/utils` y backend por capas.
- Integracion backend: API REST real, JWT, hash de contrasenas, refresh token, endpoints de auth, finanzas, eventos, reportes e insights.
- Funcionalidades nativas: camara/galeria para perfil y comprobantes, notificaciones locales para eventos.
- UI/UX: formularios con soporte de teclado, estados de carga/error, perfil, calendario, dashboard financiero y confirmaciones.
- Innovacion: resumen financiero, USD/PEN, salud financiera, cache offline, recordatorios y foto de perfil.
- Documentacion: este README, docs de API, arquitectura, guia de demo y checklist.
