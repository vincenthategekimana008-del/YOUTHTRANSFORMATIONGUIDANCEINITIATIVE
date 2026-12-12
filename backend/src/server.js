import express from 'express';
import contactRoutes from './routes/public/contact.routes.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.get('/api/v1/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'ytgp-backend',
    time: new Date().toISOString(),
  });
});
app.use('/api/v1', contactRoutes);
app.listen(PORT, () => {
  console.log(`YTGP backend listening on http://localhost:${PORT}/api/v1`);
});