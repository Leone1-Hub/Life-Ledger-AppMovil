##  Criterios de aceptación

1. Firebase eliminado por completo (config, services, hooks, banner, imports, env vars).
2. No aparece ningún banner de Firebase ("Running in local mode" eliminado).
3. Backend inicia con `npm run dev`.
4. `GET /api/health` responde el envelope estándar.
5. Registro usa la API REST (`POST /auth/register`).
6. Login usa la API REST (`POST /auth/login`).
7. JWT (access + refresh) se guardan en SecureStore.
8. Refresh token funciona y rota la sesión (`POST /auth/refresh`).
9.  Logout invalida la sesión del refresh token y borra tokens del dispositivo.
10.  Forgot/Reset Password con código temporal de 6 dígitos (hash + expiración).
11.  Expense se guarda mediante API (con `clientId` idempotente).
12.  Income se guarda mediante API.
13.  Event se guarda mediante API.
14.  Cada usuario solo ve sus datos (scope por `userId`, test incluido).
15.  Conversión USD/PEN pasa por el backend (`/exchange-rates/usd-pen`).
16.  Monthly Analytics usa datos del usuario (vía API + caché).
17.  Category Breakdown usa datos del usuario.
18.  Tercera página **Financial Overview** añadida (swipe + 3 puntos).
19.  Gráfico de tendencias dinámico (`TrendBarChart`, filtro 7d/30d/mes).
20.  Recent Transactions dinámico (desde `/reports/overview`).
21.  Financial Health Score funciona (`/insights`).
22.  Smart Insights funcionan (reglas explícitas).
23.  Notificaciones aparecen en el dispositivo.
24.  Notificaciones reproducen sonido (`sound: 'default'`).
25.  Notificaciones vibran (vibrationPattern del canal).
26.  Botón de prueba de notificación local en Profile (3 segundos).
27.  GPS solicita permiso (`expo-location`).
28.  GPS obtiene ubicación + dirección (reverse geocoding).
29.  Cámara solicita permiso (`expo-camera`).
30.  Cámara fotografía el comprobante (preview / retake / use / remove).
31.  El comprobante se sube al backend (`multipart/form-data`).
32.  El comprobante se puede visualizar (`ReceiptViewerModal`, ícono en transacciones).
33.  Foto de perfil desde cámara o galería (`expo-image-picker`).
34.  La foto de perfil se persiste localmente por usuario.
35.  Recordatorios no se programan en fechas pasadas.
36.  Al eliminar un evento se cancela su notificación local asociada.
37.  El teclado no tapa el registro (`KeyboardAwareScreen`).
38.  El teclado no tapa Add New (KeyboardAvoiding + scroll + `Keyboard.dismiss()` antes de modales).
39.  Número del calendario centrado (`CalendarDayCell`).
40.  Modal de fecha/hora alineado y compacto (`DateTimePickerModal`).
41.  Sin archivos nuevos gigantes (lógica repartida).
42.  Paleta del prototipo sin cambios.
43.  AsyncStorage solo como caché + cola/foto local (tokens en SecureStore).
44.  Tests del backend pasan.
45.  README completo + docs.
46.  La app corre sin pantalla blanca (gate de carga + bundle exportado OK).
47.  Errores con mensajes entendibles (envelope + `getAuthErrorMessage`).
48.  Permisos denegados no rompen la app (retornos controlados).
49.  La navegación funciona tras logout (stacks condicionales por sesión).
50.  Datos antiguos se migran sin duplicarse (`migrationService` + `clientId`).
