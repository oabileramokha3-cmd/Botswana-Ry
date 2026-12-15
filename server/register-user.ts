import 'dotenv/config';
import path from 'node:path';
import { getDefaultStoragePaths } from './app.ts';
import { PortalStore } from './store.ts';
import type { PortalRole } from '../src/types/index.ts';

async function main() {
  const [, , username, password, displayNameArg, roleArg] = process.argv;
  if (!username || !password) {
    console.error(
      'Usage: npx tsx server/register-user.ts <username> <password> [displayName] [owner|staff]'
    );
    process.exit(1);
  }

  const { dataDir } = getDefaultStoragePaths();
  const dbFilePath = path.join(dataDir, 'ryagri-db.json');
  const store = new PortalStore(dbFilePath);

  const hasUsers = await store.hasAnyUsers();
  const role: PortalRole = roleArg === 'staff' ? 'staff' : 'owner';
  const displayName = (displayNameArg || (role === 'owner' ? 'Dealership Owner' : 'Dealership Staff')).trim();

  if (!hasUsers && role === 'owner') {
    const owner = await store.registerInitialOwner({
      username,
      displayName,
      password,
    });
    console.log(`Registered owner account "@${owner.username}" in ${dbFilePath}`);
    return;
  }

  const created = await store.createUser(
    {
      username,
      displayName,
      password,
      role,
      branch: 'Mmamashia HQ',
    },
    'cli-provisioning'
  );
  console.log(`Registered ${created.role} account "@${created.username}" in ${dbFilePath}`);
}

main().catch((error) => {
  console.error('Failed to register portal account:', error instanceof Error ? error.message : error);
  process.exit(1);
});
