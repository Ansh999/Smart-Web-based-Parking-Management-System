const { spawn } = require('child_process');
const path = require('path');

console.log('====================================================');
console.log('   Starting Smart Parking Management System...     ');
console.log('====================================================\n');

// Start backend
const server = spawn('node', ['server/server.js'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

// Start frontend
const client = spawn('npm', ['--prefix', 'client', 'run', 'dev'], {
  cwd: __dirname,
  stdio: 'inherit',
  shell: true
});

server.on('error', (err) => console.error('Failed to start backend server:', err));
client.on('error', (err) => console.error('Failed to start client:', err));

process.on('SIGINT', () => {
  console.log('\nShutting down servers...');
  server.kill();
  client.kill();
  process.exit();
});
