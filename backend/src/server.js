//Servidor Con API
const os = require('os');
const app = require('./app');
const env = require('./config/env');

function getLanAddress() {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name] || []) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
}

const server = app.listen(env.port, () => {
  const lan = getLanAddress();
  console.log('========================================');
  console.log(' Life Ledger API');
  console.log(`  Mode:    ${env.nodeEnv}`);
  console.log(`  Local:   http://localhost:${env.port}/api`);
  console.log(`  Network: http://${lan}:${env.port}/api   <- use this on a physical phone`);
  console.log(`  Health:  http://localhost:${env.port}/api/health`);
  console.log('========================================');
});

process.on('SIGINT', () => server.close(() => process.exit(0)));
process.on('SIGTERM', () => server.close(() => process.exit(0)));

module.exports = server;
