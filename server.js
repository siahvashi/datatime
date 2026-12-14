import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');

app.use(express.static(dist, { index: false }));
app.get('*', (_request, response) => {
  response.sendFile(path.join(dist, 'index.html'));
});

const port = Number(process.env.PORT || 8080);
app.listen(port, '0.0.0.0', () => {
  console.log(`ShelfGuard Pro listening on port ${port}`);
});
