// Starts the authoritative WebSocket game server AND opens a free Cloudflare Quick Tunnel
// so friends on ANY network/device can immediately join via a real public HTTPS + WSS link!

import { spawn } from 'node:child_process';
import { bin as cloudflaredBin, install as installCloudflared } from 'cloudflared';
import fs from 'node:fs';
import { createGameServer, setPublicTunnelUrl } from '../server.mjs';

const PORT = Number(process.env.PORT || 4173);

async function main() {
  if (!fs.existsSync(cloudflaredBin)) {
    console.log('Downloading cloudflared binary...');
    await installCloudflared(cloudflaredBin);
  }

  const { server } = createGameServer({ port: PORT, host: '0.0.0.0' });
  await new Promise((resolve) => server.listen(PORT, '0.0.0.0', resolve));
  console.log(`\n[Server] Listening on http://127.0.0.1:${PORT}/`);
  console.log('[Tunnel] Opening Cloudflare public HTTPS tunnel...');

  const child = spawn(cloudflaredBin, ['tunnel', '--url', `http://127.0.0.1:${PORT}`], {
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let printedUrl = false;
  const handleOutput = (chunk) => {
    const text = chunk.toString('utf8');
    const match = text.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i);
    if (match && !printedUrl) {
      printedUrl = true;
      const url = match[0];
      setPublicTunnelUrl(url);
      console.log('\n===============================================================');
      console.log('  遠端多人對戰公開網址（傳給朋友即可直接連線對戰）：');
      console.log(`  ${url}`);
      console.log(`  本機網址：http://127.0.0.1:${PORT}/`);
      console.log('===============================================================\n');
    }
  };

  child.stdout.on('data', handleOutput);
  child.stderr.on('data', handleOutput);
  child.on('exit', (code) => {
    console.log(`[Tunnel] cloudflared exited with code ${code}`);
    process.exit(code || 0);
  });

  process.on('SIGINT', () => {
    child.kill();
    server.close(() => process.exit(0));
  });
}

main().catch((err) => {
  console.error('Failed to start public multiplayer host:', err);
  process.exit(1);
});
