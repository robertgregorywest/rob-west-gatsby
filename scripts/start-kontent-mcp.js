const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');

const projectRoot = path.resolve(__dirname, '..');

// Variables already in the environment take precedence over .env.
const envFile = path.join(projectRoot, '.env');
if (fs.existsSync(envFile)) process.loadEnvFile(envFile);

for (const name of ['KONTENT_API_KEY', 'KONTENT_ENVIRONMENT_ID']) {
  if (!process.env[name]) {
    console.error(`Missing ${name}: set it in the environment or project .env`);
    process.exit(1);
  }
}

const server = spawn('npx', ['-y', '@kontent-ai/mcp-server@latest', 'stdio'], {
  cwd: projectRoot,
  env: process.env,
  stdio: 'inherit',
});

server.on('error', (error) => {
  console.error(`Could not start Kontent MCP: ${error.message}`);
  process.exit(1);
});

server.on('exit', (code) => {
  process.exit(code ?? 1);
});
