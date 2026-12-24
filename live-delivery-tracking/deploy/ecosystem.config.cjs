module.exports = {
  apps: [
    {
      name: 'live-delivery-backend',
      cwd: '/var/www/live-delivery-tracking/backend',
      script: 'src/server.js',
      instances: 1, // Keep 1 instance unless Socket.IO Redis adapter is enabled
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 5000
      }
    }
  ]
};
