@echo off
rem Turkce karakterlerin dogru gorunmesi icin UTF-8
chcp 65001 >nul
cd /d "%~dp0"
echo ====================================================
echo DevForge // Shadow Mode - Otomatik APK Oluşturucu
echo ====================================================
echo.
echo [1/3] Bağımlılıklar yükleniyor...
call npm ci --no-audit --no-fund
if %errorlevel% neq 0 (
    echo.
    echo HATA: 'npm ci' başarısız oldu. Lütfen internet bağlantınızı kontrol edin.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/3] Native Android dosyaları oluşturuluyor (Prebuild)...
set CI=1
call npx expo prebuild --platform android --no-install
if %errorlevel% neq 0 (
    echo.
    echo HATA: 'expo prebuild' başarısız oldu.
    pause
    exit /b %errorlevel%
)

echo.
echo [3/3] APK derleniyor (Bu işlem uzun sürebilir)...
cd android
call gradlew assembleRelease
if %errorlevel% neq 0 (
    echo.
    echo HATA: Gradle derlemesi başarısız oldu. Android SDK yollarınızı kontrol edin.
    pause
    exit /b %errorlevel%
)

echo.
echo ====================================================
echo BAŞARILI! APK dosyanız şurada:
echo android\app\build\outputs\apk\release\app-release.apk
echo ====================================================
pause
