const app = require('./app');

const configuredPort = process.env.PORT || '3001';
const numericPort = Number(configuredPort);
const port = Number.isNaN(numericPort) ? configuredPort : numericPort;

app.listen(port, () => {
  console.log(`Backend server running on port ${port}`);
});
