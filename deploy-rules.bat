@echo off
REM Firestore Rules Sync and Deploy Script for Windows
REM This ensures both website and mobile app use the same security rules

setlocal enabledelayedexpansion

echo ============================================================
echo          Firebase Firestore Rules Sync ^& Deploy                
echo ============================================================
echo.

REM Check if firestore.rules exists
if not exist "firestore.rules" (
    echo [ERROR] firestore.rules not found!
    exit /b 1
)

echo [OK] Found firestore.rules
echo.

REM Show rules summary
echo Rules Summary:
echo ------------------------------------------------------------
findstr /B "match" firestore.rules | findstr "/"
echo ------------------------------------------------------------
echo.

REM Count rules
set COUNT=0
for /f %%i in ('findstr /C:"match /" firestore.rules ^| find /c /v ""') do set COUNT=%%i
echo [OK] Total collection rules: !COUNT!
echo.

REM Check for both admin types
findstr /C:"adminUsers" firestore.rules >nul 2>&1
set WEBSITE=!ERRORLEVEL!
findstr /C:"admins" firestore.rules >nul 2>&1
set MOBILE=!ERRORLEVEL!

if !WEBSITE!==0 if !MOBILE!==0 (
    echo [OK] Rules support BOTH website and mobile app admins
) else (
    echo [WARNING] Rules might not support both platforms
)
echo.

REM Ask for confirmation
set /p CONFIRM="Deploy these rules to Firebase? (y/n): "
if /i not "!CONFIRM!"=="y" (
    echo Deployment cancelled
    exit /b 0
)

echo.
echo Deploying Firestore rules...
echo.

REM Deploy
call firebase deploy --only firestore:rules
if !ERRORLEVEL! equ 0 (
    echo.
    echo [SUCCESS] Firestore rules deployed successfully
    echo.
    echo Next steps:
    echo 1. Verify rules in Firebase Console
    echo 2. Copy this firestore.rules to mobile app project
    echo 3. Test from both website and mobile app
    echo.
) else (
    echo.
    echo [FAILED] Deployment failed
    echo.
    echo Troubleshooting:
    echo 1. Check Firebase CLI is installed: firebase --version
    echo 2. Check you're logged in: firebase login
    echo 3. Check project is selected: firebase use --add
    exit /b 1
)

REM Show deployment info
echo Deployment Info:
echo ------------------------------------------------------------
call firebase projects:list
echo ------------------------------------------------------------
echo.

echo Done!
