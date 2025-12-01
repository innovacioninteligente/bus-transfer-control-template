import { auth } from '../src/lib/firebase';
import * as dotenv from 'dotenv';
import path from 'path';

// Load environment variables from .env.local
dotenv.config({ path: path.resolve(__dirname, '../.env.local') });

async function setCustomUserClaims(email: string, role: string) {
  try {
    const user = await auth.getUserByEmail(email);
    await auth.setCustomUserClaims(user.uid, { role });
    console.log(`Successfully set role '${role}' for user ${email} (${user.uid})`);
  } catch (error) {
    console.error('Error setting custom claims:', error);
    process.exit(1);
  }
}

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error('Usage: npx tsx scripts/set-admin-role.ts <email> <role>');
  console.error('Roles: super-admin, admin, driver');
  process.exit(1);
}

const [email, role] = args;
setCustomUserClaims(email, role);
