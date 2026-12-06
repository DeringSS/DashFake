# Kahoot Deepfake & Ingeniería Social (UTN)

Aplicación web multijugador en tiempo real (estilo Kahoot) basada en la presentación **"Nuevas amenazas, deepfakes e ingeniería social en la era de la inteligencia artificial"** (`PhishingDeepFake.pdf`), con enfoque principal en **Deepfakes**, **5 preguntas conceptuales** y **5 retos interactivos de "Identifica"** (audios simulados, videollamadas falsas, vishing y mensajes/imágenes alteradas), además de un **Podio Final Top 3** para premiar a los ganadores.

## Requisitos
- Node.js 18 o superior (`node -v`)

## Cómo ejecutarlo en tu computadora
1. Instala las dependencias:
   ```bash
   npm install
   ```
2. Inicia el servidor:
   ```bash
   npm start
   ```
3. Abre la vista del anfitrión (para proyectar en pantalla) en:
   `http://localhost:3000/host`

---

## Cómo jugarlo ONLINE con los participantes (3 opciones)

### Opción 1: Enlace público instantáneo desde tu PC (sin subir código)
Si vas a presentar desde tu computadora y quieres que cualquiera entre con sus datos móviles o Wi-Fi por un enlace HTTPS público:
1. En una terminal, inicia la app:
   ```bash
   npm start
   ```
2. En otra terminal, crea un túnel público rápido:
   ```bash
   npx localtunnel --port 3000
   ```
3. Abre la URL HTTPS que te muestra (`https://....loca.lt/host`) en tu navegador de anfitrión.
4. En el lobby verás el **código QR** y el botón **"Copiar enlace"**. Los participantes solo abren ese enlace, escriben su nombre y entran directo a la sala. *(Nota: `localtunnel` a veces muestra una pantalla de aviso la primera vez; la IP pública que pide como contraseña se ve visitando `https://loca.lt/mytunnelpassword` desde esa misma PC).*

### Opción 2: Misma red Wi-Fi (aula o laboratorio)
1. Inicia `npm start`.
2. Abre `http://localhost:3000/host`.
3. En el panel del lobby verás automáticamente el selector para cambiar el enlace/QR a tu **IP local de Wi-Fi** (por ejemplo `http://192.168.X.X:3000/sala/DEEP26`), listo para que todos escaneen el QR desde la misma red.

### Opción 3: Despliegue permanente gratis en la nube (Render.com)
1. Sube esta carpeta (`KahootDeepfake`) a un repositorio en GitHub.
2. En [Render.com](https://render.com) crea un **New Web Service** (o **Blueprint**, ya incluye `render.yaml`) apuntando al repositorio.
3. En ~2 minutos tendrás una URL permanente `https://tu-app.onrender.com`:
   - Proyector / Anfitrión: `https://tu-app.onrender.com/host`
   - Participantes (enlace directo): `https://tu-app.onrender.com/` o el enlace directo con código que aparece en el lobby.

## Pruebas automáticas
```bash
npm run test:flow
```
