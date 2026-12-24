const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const frontend = path.join(__dirname, 'frontend');
const output = path.join(frontend, 'out');
const demo = path.join(__dirname, 'demo');

// Spring Boot hosts the UI and API together, including outside localhost.
execFileSync(process.execPath, [require.resolve('next/dist/bin/next', { paths: [frontend] }), 'build', '--webpack'], {
  cwd: frontend,
  env: { ...process.env, NEXT_EXPORT: 'true', NEXT_PUBLIC_API_URL: '' },
  stdio: 'inherit',
});

for (const route of ['admin', 'dashboard', 'login', 'pos']) {
  fs.accessSync(path.join(output, route, 'index.html'));
}

const targets = [path.join(demo, 'src/main/resources/static')];
const classes = path.join(demo, 'target/classes');
if (fs.existsSync(classes)) targets.push(path.join(classes, 'static'));

for (const target of targets) {
  // Install new hashed assets before switching pages. Keep assets used by open tabs.
  fs.cpSync(path.join(output, '_next'), path.join(target, '_next'), { recursive: true });
  for (const entry of fs.readdirSync(output)) {
    if (entry !== '_next') fs.cpSync(path.join(output, entry), path.join(target, entry), { recursive: true });
  }
  console.log('Updated', target);
}
