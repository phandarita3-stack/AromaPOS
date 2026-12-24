@echo off
echo ========================================
echo   AromaPOS - Starting Local Server
echo ========================================
echo.
echo Starting Spring Boot on port 8080...
echo.
cd demo
start "AromaPOS Backend" cmd /k mvnw.cmd spring-boot:run
echo.
echo Backend started! Opening in browser...
timeout /t 5
start http://localhost:8080
echo.
echo ========================================
echo   Server is running!
echo   URL: http://localhost:8080
echo ========================================
echo.
echo Press Ctrl+C in the backend window to stop
pause
