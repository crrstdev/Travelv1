module.exports = {
  apps: [
    {
      name: 'sahabat-holiday',
      script: 'npx',
      args: 'tsx server.ts',
      cwd: '/var/www/sahabatholiday',
      instances: 1,
      exec_mode: 'fork',
      autorestart: true,
      watch: false,
      max_memory_restart: '512M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
