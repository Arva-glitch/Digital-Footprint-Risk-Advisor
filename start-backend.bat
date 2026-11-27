@echo off
REM Starts the Flask backend on http://127.0.0.1:5000
cd /d "%~dp0backend"
if not exist venv (
  echo Creating virtual environment...
  python -m venv venv
  call venv\Scripts\activate
  pip install -r requirements.txt
) else (
  call venv\Scripts\activate
)
if not exist "..\.env" copy "..\.env.example" "..\.env" >nul
python app.py
