# 🐱 CuentoMágico con Copito

Aplicación de cuentos infantiles con IA real (Copito el gato mágico), 
sin errores de CORS — funciona en cualquier computador.

---

## ⚡ Inicio rápido (3 pasos)

### 1. Instala Node.js (si no lo tienes)
Descárgalo gratis en: https://nodejs.org  
(elige la versión LTS)

### 2. Configura tu API key de Anthropic
Copia el archivo de ejemplo y edítalo:

```bash
cp .env.example .env
```

Abre el archivo `.env` y reemplaza `sk-ant-PEGA_TU_API_KEY_AQUI` con tu 
API key real de https://console.anthropic.com/settings/keys

El archivo `.env` debe verse así:
```
ANTHROPIC_API_KEY=sk-ant-api03-...tu-key-aqui...
```

### 3. Inicia el servidor
```bash
node server.js
```

Luego abre tu navegador en: **http://localhost:3000**

---

## 🔧 ¿Por qué necesito el servidor?

Los navegadores bloquean las llamadas directas a APIs externas por seguridad 
(política CORS). El servidor `server.js` actúa como intermediario:

```
Navegador  →  /api/chat (localhost)  →  server.js  →  Anthropic API
```

Así la API key nunca queda expuesta en el código del navegador.

---

## 📁 Archivos

| Archivo       | Descripción                              |
|---------------|------------------------------------------|
| `index.html`  | La app completa (frontend)               |
| `server.js`   | Servidor proxy Node.js (sin dependencias)|
| `.env`        | Tu API key (¡no compartas este archivo!) |
| `.env.example`| Plantilla de ejemplo                     |

---

## 🌐 ¿Quieres publicarlo online?

Puedes desplegarlo gratis en:
- **Railway**: https://railway.app (arrastra la carpeta)
- **Render**: https://render.com
- **Fly.io**: https://fly.io

En cualquiera de esos, configura la variable de entorno `ANTHROPIC_API_KEY`.

---

*CuentoMágico — Powered by Claude AI 🐾*
