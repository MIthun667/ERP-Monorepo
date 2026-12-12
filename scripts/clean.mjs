import { rmSync } from 'node:fs';
import { join } from 'node:path';

const pathsToRemove = [
  '.turbo',
  'coverage',
  'apps/web-admin/.next',
  'apps/web-admin/out',
  'packages/shared-types/dist',
  'packages/shared-utils/dist',
  'packages/ui/dist',
  'services/api-gateway/dist',
  'services/auth/dist',
  'services/org/dist',
  'services/hr/dist',
  'services/finance/dist',
  'services/accounting/dist',
  'services/support/dist',
  'services/workflow/dist',
  'services/notifications/dist',
  'services/files/dist',
  'services/ai-orchestrator/dist',
];

for (const relativePath of pathsToRemove) {
  rmSync(join(process.cwd(), relativePath), {
    recursive: true,
    force: true,
  });
}
