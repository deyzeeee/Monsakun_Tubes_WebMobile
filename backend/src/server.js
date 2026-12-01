const app = require('./app');
const config = require('./config/env');

const server = app.listen(config.port, () => {
  console.log(`[Monsakun API] Server berjalan di http://localhost:${config.port}`);
  console.log(`[Monsakun API] Mode penyimpanan: ${config.storageMode}`);
  console.log(`[Monsakun API] Health check: http://localhost:${config.port}/api/v1/health`);
});

module.exports = server;
