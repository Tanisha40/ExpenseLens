@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js, then reopen VS Code.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reopen VS Code after installing Node.js.
  pause
  exit /b 1
)
if not exist "server\src\index.js" (
  echo Put this file inside the expense-tracker folder, beside server and client.
  pause
  exit /b 1
)
if not exist "client\package.json" (
  echo The client folder is missing. Put this file beside server and client.
  pause
  exit /b 1
)
echo If the old server and client are running, press Ctrl+C in each old terminal first.
echo This launcher opens two windows. Keep both windows open while using the app.
pause
start "Expense Tracker - Backend" /D "%~dp0server" cmd /k "node src/index.js"
start "Expense Tracker - Frontend" /D "%~dp0client" cmd /k "npm run dev -- --port 5173 --strictPort"
echo Open http://localhost:5173 once Vite says it is ready.
echo To stop the app, press Ctrl+C in both new windows, then close them.
endlocal
