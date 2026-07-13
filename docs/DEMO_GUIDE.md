# Life Ledger - Guia de demostracion

Duracion sugerida: 3 a 5 minutos.

## Preparacion

1. Conecta la computadora y el celular a la misma red Wi-Fi.
2. Inicia el backend:

```bash
cd backend
npm install
npm run dev
```

3. Copia la URL `Network` que imprime el backend, por ejemplo `http://192.168.18.27:4000/api`.
4. Verifica que `.env` tenga esa URL en `EXPO_PUBLIC_API_URL`.
5. Inicia Expo:

```bash
npm install
npx expo install --fix
npx expo-doctor
npx expo start --clear
```

6. Abre el QR con Expo Go.

## Guion

1. **Inicio y arquitectura (30s)**
   - Mostrar que se usa Expo SDK 54 y Expo Go.
   - Explicar que la app consume una API REST propia, no Firebase.

2. **Registro/login (40s)**
   - Crear una cuenta nueva o iniciar sesion.
   - Mostrar que el nombre aparece en los encabezados principales.
   - Cerrar sesion y volver a entrar si se quiere demostrar persistencia.

3. **Perfil y nativo: camara/galeria (45s)**
   - Ir a `Profile`.
   - Tomar una foto de perfil o elegir una imagen de galeria.
   - Mostrar la vista previa guardada.
   - Probar la notificacion local de 3 segundos.

4. **Finanzas y comprobante (60s)**
   - Crear un gasto en USD.
   - Mostrar conversion USD a PEN desde el backend.
   - Adjuntar comprobante con camara.
   - Crear un ingreso y revisar el dashboard financiero.

5. **Calendario y recordatorio (60s)**
   - Crear un evento futuro.
   - Activar recordatorio local.
   - Guardar y mostrar el evento en calendario.
   - Eliminar el evento para explicar que se cancela la notificacion asociada.

6. **Cierre tecnico (30s)**
   - JWT en SecureStore.
   - AsyncStorage solo para cache, foto local y cola de sincronizacion.
   - Backend con Express, Zod, bcryptjs, CORS y endpoints por modulo.
   - Expo Go compatible: sin Development Build, sin APK y sin modulos nativos personalizados.

## Frases utiles

- "La URL de la API esta centralizada y usa la IP LAN de la computadora para funcionar desde un celular real."
- "Las notificaciones son locales, compatibles con Expo Go; no se usan push remotas."
- "La foto de perfil usa permisos reales de camara/galeria y se persiste por usuario."
- "El backend usa JWT y hash de contrasena; no se guardan contrasenas en texto plano."

## Checklist antes de presentar

- Backend responde en `/api/health`.
- `.env` apunta a la IP LAN correcta.
- Expo Go abre el QR sin mensaje de incompatibilidad.
- Login/registro funcionan.
- Foto de perfil funciona con camara o galeria.
- Notificacion de prueba llega al celular.
- Evento futuro programa recordatorio.
- Borrar evento cancela su recordatorio.
- El teclado no tapa los formularios principales.
