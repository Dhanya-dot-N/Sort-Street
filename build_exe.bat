@echo off
cd /d "%~dp0"
python -m pip install openvino openvino-tokenizers openvino-genai huggingface_hub pywebview pyinstaller || goto :fail
python -m PyInstaller --noconfirm --onedir --name SortStreet --add-data "web;web" --collect-all openvino --collect-all openvino_genai --collect-all openvino_tokenizers server.py || goto :fail
if exist model xcopy /e /i /y model dist\SortStreet\model >nul
echo.
echo Done. Test dist\SortStreet\SortStreet.exe, then zip the dist\SortStreet folder.
pause
exit /b 0
:fail
echo Build failed. Copy the error above.
pause
exit /b 1
