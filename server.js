const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 3000;
const HTML_FILE = path.join(__dirname, 'index.html');

// ─── Leer API key ─────────────────────────────────────────────────────────────
let GROQ_API_KEY = process.env.GROQ_API_KEY || '';

if (!GROQ_API_KEY) {
  try {
    const envFile = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
    const match = envFile.match(/GROQ_API_KEY\s*=\s*(.+)/);
    if (match) GROQ_API_KEY = match[1].trim().replace(/^["']|["']$/g, '');
  } catch (e) {}
}

if (!GROQ_API_KEY) {
  console.error('\n❌  ERROR: No se encontró la API key de Groq.');
  console.error('   Crea un archivo .env con:  GROQ_API_KEY=gsk_...\n');
  process.exit(1);
}

// ─── Llamar a Groq (compatible con formato OpenAI) ───────────────────────────
function callGroq(body, res) {
  // Construir mensajes en formato OpenAI que Groq entiende
  const messages = [];

  // System prompt
  if (body.system) {
    messages.push({ role: 'system', content: body.system });
  }

  // Historial de conversación
  for (const msg of (body.messages || [])) {
    messages.push({ role: msg.role, content: msg.content });
  }

  const groqBody = JSON.stringify({
    model: 'llama-3.3-70b-versatile', // modelo gratuito de Groq, muy bueno
    max_tokens: 1000,
    messages,
  });

  const options = {
    hostname: 'api.groq.com',
    path: '/openai/v1/chat/completions',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(groqBody),
      'Authorization': `Bearer ${GROQ_API_KEY}`,
    },
  };

  const req = https.request(options, (apiRes) => {
    let rawData = '';
    apiRes.on('data', chunk => rawData += chunk);
    apiRes.on('end', () => {
      try {
        const groqResponse = JSON.parse(rawData);

        if (groqResponse.error) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ error: { message: groqResponse.error.message } }));
          return;
        }

        const text = groqResponse?.choices?.[0]?.message?.content
          || '¡Miau! No pude generar una respuesta. Inténtalo de nuevo.';

        // Respuesta en formato que el HTML ya entiende
        res.writeHead(200, {
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        });
        res.end(JSON.stringify({ content: [{ type: 'text', text }] }));

      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: { message: 'Error procesando respuesta de Groq' } }));
      }
    });
  });

  req.on('error', (err) => {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: { message: err.message } }));
  });

  req.write(groqBody);
  req.end();
}

// ─── Servidor HTTP ────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    return res.end();
  }

  if (parsed.pathname === '/api/chat' && req.method === 'POST') {
    let rawBody = '';
    req.on('data', chunk => rawBody += chunk);
    req.on('end', () => {
      try {
        callGroq(JSON.parse(rawBody), res);
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: { message: 'JSON inválido' } }));
      }
    });
    return;
  }

  if (req.method === 'GET') {
    fs.readFile(HTML_FILE, 'utf8', (err, content) => {
      if (err) { res.writeHead(404); return res.end('index.html no encontrado'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  res.writeHead(404);
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log('\n🐱 ¡CuentoMágico con Copito está listo!\n');
  console.log(`   🌐  Abre tu navegador en:  http://localhost:${PORT}`);
  console.log('\n   Presiona Ctrl+C para detener el servidor.\n');
});
