import { app } from './app.js';
import { env } from './config/env.js';

app.listen(env.HR_SERVICE_PORT, () => {
  console.log(`[hr] listening on port ${env.HR_SERVICE_PORT}`);
});
