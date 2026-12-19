@echo off
cd /d "%~dp0backend"
if not exist .env (
  copy .env.example .env
  echo Created backend\.env. Add your MongoDB URI and JWT secret, then run this file again.
  pause
  exit /b 1
)
if not exist node_modules call npm install
call npm run dev
pause
