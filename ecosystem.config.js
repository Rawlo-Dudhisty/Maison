// PM2 Ecosystem — Production / Windows Service
// Install:  npm install -g pm2
//           npm install -g pm2-windows-startup
// Start:    pm2 start ecosystem.config.js
// Monitor:  pm2 monit
// Auto-boot:pm2 save && pm2-startup install

module.exports = {
  apps: [
    {
      name: "maison-backend",
      cwd: "./backend",
      script: "src/index.js",
      interpreter: "node",
      watch: false,
      env: { NODE_ENV: "production", PORT: 5000 },
      error_file: "./logs/backend-error.log",
      out_file:   "./logs/backend-out.log",
      restart_delay: 3000,
      max_restarts: 10,
    },
    {
      name: "maison-ai",
      cwd: "./ai-service",
      script: "uvicorn",
      args: "main:app --host 0.0.0.0 --port 8000",
      interpreter: "python",
      watch: false,
      env: { PYTHONUNBUFFERED: "1" },
      error_file: "./logs/ai-error.log",
      out_file:   "./logs/ai-out.log",
      restart_delay: 3000,
      max_restarts: 10,
    },
    {
      name: "maison-frontend",
      cwd: "./frontend",
      script: "node_modules/.bin/next",
      args: "start",
      interpreter: "node",
      watch: false,
      env: { NODE_ENV: "production", PORT: 3000 },
      error_file: "./logs/frontend-error.log",
      out_file:   "./logs/frontend-out.log",
      restart_delay: 3000,
      max_restarts: 10,
    },
  ],
};
