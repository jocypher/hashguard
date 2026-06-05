// deploy/ecosystem.config.js
// PM2 process manager config — keeps your app alive and restarts on crash

module.exports = {
  apps: [
    {
      name: 'hashguard-api',
      script: './dist/main.js',
      cwd: '/var/www/hashguard/backend',
      instances: 1,            // scale to 'max' (one per CPU core) later
      exec_mode: 'fork',
      watch: false,
      max_memory_restart: '300M',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      error_file: '/var/log/hashguard/error.log',
      out_file: '/var/log/hashguard/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss',
    },
  ],
};
