import { app } from './app.js';
import { env } from './config/env.js';

app.listen(env.AUTH_SERVICE_PORT, () => {
  console.log(`[auth] listening on port ${env.AUTH_SERVICE_PORT}`);
});
