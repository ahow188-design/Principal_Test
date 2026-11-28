@echo off
setlocal
cd /d "%~dp0"
echo Principal Quest - install, typecheck, unit tests and build
node -e "if(Number(process.versions.node.split('.')[0])<24){console.error('Node.js 24 or later is required.');process.exit(1)}"
if errorlevel 1 goto failure
call npm install --no-audit --no-fund
if errorlevel 1 goto failure
call npm run typecheck
if errorlevel 1 goto failure
call npm test
if errorlevel 1 goto failure
call npm run build
if errorlevel 1 goto failure
echo Build passed. Output directory: dist
echo Next: npm run preview
pause
exit /b 0
:failure
echo Verification stopped. The error above must be fixed before deployment.
pause
exit /b 1
