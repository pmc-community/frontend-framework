@echo off
setlocal EnableDelayedExpansion
cls

set fileName=package.json
set keyName="version"

echo ------------------------------------------------------
echo What kind of version do you want?
echo   1) MAJOR
echo   2) MINOR
echo   3) PATCH
echo   4) RESET (1.0.0)
echo ------------------------------------------------------
set /p n=Select one option: 

if "%n%"=="1" (set "type=major") else if "%n%"=="2" (set "type=minor") else if "%n%"=="3" (set "type=patch") else if "%n%"=="4" (goto reset) else (goto end)

:: Execute NPM versioning
call npm version %type% --no-git-tag-version
goto check

:reset
call npm version 1.0.0 --no-git-tag-version
goto check

:check
:: Extract version from package.json
for /f "tokens=2 delims=:" %%a in ('findstr /i %keyName% %fileName%') do (
    set "newValue=%%a"
)

:: Clean value (remove quotes, commas, spaces)
set "newValue=!newValue:,=!"
set "newValue=!newValue:"=!"
set "newValue=!newValue: =!"

echo ------------------------------------------------------
echo New version detected: !newValue!
echo Publishing package...
echo ------------------------------------------------------

:: Use 'call' to ensure the script continues after npm finishes
call npm run build

echo.
echo Done!
:: pause
goto end

:end
exit /b 0