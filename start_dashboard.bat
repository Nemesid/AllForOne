@echo off
echo ==============================================
echo        All For One - Job Assistant
echo ==============================================
echo.

:: Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in your PATH.
    echo Please install Python to run the Job Assistant backend.
    pause
    exit /b
)

echo [1/3] Checking dependencies (this might take a minute on first run)...
cd backend
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [ERROR] Failed to install dependencies. Please read the error message above.
    pause
    exit /b
)

echo [2/3] Starting Python Backend Server...
:: Start the server in a new minimized command prompt window
start /min cmd /c "uvicorn main:app --port 8000 --reload"

echo [3/3] Opening Dashboard...
:: Go back to main folder and open index.html
cd ..
start index.html

echo.
echo All For One dashboard is opening!
echo The Job Assistant backend is running in the background.
echo You can close this window now.
echo ==============================================
timeout /t 5 >nul
