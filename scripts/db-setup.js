const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const envPath = path.join(__dirname, '..', '.env');
const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');

function getEnvVar(name) {
  if (!fs.existsSync(envPath)) return null;
  const envContent = fs.readFileSync(envPath, 'utf8');
  const match = envContent.match(new RegExp(`^${name}=(.*)$`, 'm'));
  return match ? match[1].replace(/["']/g, '').trim() : null;
}

function updateEnv(name, value) {
  let envContent = '';
  if (fs.existsSync(envPath)) {
    envContent = fs.readFileSync(envPath, 'utf8');
  }

  const reg = new RegExp(`^${name}=.*$`, 'm');
  if (reg.test(envContent)) {
    envContent = envContent.replace(reg, `${name}="${value}"`);
  } else {
    envContent += `\n${name}="${value}"`;
  }
  fs.writeFileSync(envPath, envContent.trim() + '\n');
  console.log(`Updated .env: ${name} = ${value}`);
}

function main() {
  console.log('--- Initializing Database Provider ---');
  let dbUrl = getEnvVar('DATABASE_URL');
  let useSqlite = false;

  // If no DB URL is set, or it is the default template prisma+postgres URL, fall back to SQLite
  if (!dbUrl || dbUrl.startsWith('prisma+postgres') || dbUrl.includes('localhost:51213')) {
    console.log('No external PostgreSQL database configured. Setting up SQLite local database...');
    useSqlite = true;
    dbUrl = 'file:./dev.db';
    updateEnv('DATABASE_URL', dbUrl);
  } else if (dbUrl.startsWith('file:') || dbUrl.startsWith('sqlite:')) {
    console.log('Using local SQLite database...');
    useSqlite = true;
  } else {
    console.log('Using PostgreSQL database configuration.');
  }

  // Update schema.prisma
  if (fs.existsSync(schemaPath)) {
    let schema = fs.readFileSync(schemaPath, 'utf8');
    const providerRegex = /provider\s*=\s*"[^"]+"/;
    const dbBlockRegex = /datasource db \{[\s\S]*?\}/;

    const currentBlock = schema.match(dbBlockRegex);
    if (currentBlock) {
      let newBlock = currentBlock[0];
      if (useSqlite) {
        newBlock = newBlock.replace(providerRegex, 'provider = "sqlite"');
      } else {
        newBlock = newBlock.replace(providerRegex, 'provider = "postgresql"');
      }
      schema = schema.replace(dbBlockRegex, newBlock);
      fs.writeFileSync(schemaPath, schema);
      console.log(`Prisma schema provider updated to: ${useSqlite ? 'sqlite' : 'postgresql'}`);
    }
  }

  // Generate prisma client and push database schema
  try {
    console.log('Syncing database schema (prisma db push)...');
    execSync('npx.cmd prisma db push --accept-data-loss', { stdio: 'inherit' });
    console.log('Database synced successfully!');
  } catch (error) {
    console.error('Failed to sync database:', error.message);
    process.exit(1);
  }
}

main();
