import { app } from './app.js';
import { env } from './config/env.js';

app.listen(env.WORKFLOW_SERVICE_PORT, () => {
  console.log(`[workflow] listening on port ${env.WORKFLOW_SERVICE_PORT}`);
});
