@echo off
cd /d "%~dp0frontend"
if not exist .env (
  copy .env.example .env
  echo Created frontend\.env. API URL is set for local development.
  echo Add Cloudinary values to enable image uploads.
)
if not exist node_modules call npm install
call npm run dev
pause
