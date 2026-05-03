module.exports = {
  apps: [
    {
      name: 'HyperliquidMonitor',
      script: './server.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 8051,
      },
      // Auto-restart on crash
      max_memory_restart: '500M',
      error_file: './logs/error.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      // Restart app every 24 hours (optional)
      // cron_restart: '0 0 * * *',
    },
  ],
}
