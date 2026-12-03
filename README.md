# PC35 · Monitor IA

Aplicación web pública de demostración para visualizar métricas, conversaciones y mensajes de `plataforma_conversacional`, con actualización mediante API Gateway WebSocket.

## 1. Configuración obligatoria

Edita `js/config.js`:

- `HTTP_API_BASE_URL`: pega la **Invoke URL** de tu API Gateway HTTP. Debe ser la base, sin `/monitor` al final.
- `WS_URL`: ya contiene el endpoint WebSocket y stage `prod` que se compartió para esta práctica. Si cambiaste la API/stage, actualízalo.

Ejemplo de formato de HTTP API (solo ejemplo, no copiar literalmente):

`https://xxxxxxxx.execute-api.us-east-1.amazonaws.com`

El Monitor llama únicamente rutas públicas de lectura DEMO:
- `GET /monitor/stats`
- `GET /monitor/topics`
- `GET /monitor/conversations`
- `GET /monitor/conversations/{id}/messages`

No añade `X-Lab-Key`, contraseña MySQL ni credenciales privadas en el navegador.

## 2. Ejecutar localmente

1. Descomprime el ZIP.
2. Abre la carpeta `pc35-monitor` en Visual Studio Code.
3. Abre `index.html` con Live Server.
4. Configura CORS de la HTTP API para permitir el origen local (por ejemplo `http://127.0.0.1:5500`) y el origen final de GitHub Pages.
5. Revisa la consola del navegador si la API o WebSocket no conectan.

## 3. Publicar en GitHub Pages

Sube el contenido de esta carpeta a un repositorio público y activa GitHub Pages desde la rama/carpeta que uses. La URL de Pages debe añadirse a CORS de la HTTP API.

## 4. Comportamiento

- Consulta métricas y temas al iniciar.
- Lista conversaciones con filtros por tema y fechas, paginación.
- Permite abrir una conversación y leer sus mensajes.
- Abre WebSocket, muestra el estado y reintenta la conexión al desconectarse.
- Al recibir un evento, vuelve a consultar REST para sincronizar datos persistidos.

## 5. Importante

El Monitor es público y muestra exclusivamente datos ficticios compartidos. No usar información privada. La ausencia temporal de clientes WebSocket no debe impedir que el Chat guarde y reciba respuestas: el Monitor también recupera el estado mediante REST.
