@echo off
rem Starts VoiceLine on this PC at http://localhost:8765 (the microphone works on localhost)
cd /d "%~dp0"
start "" http://localhost:8765/
"tools\.venv\Scripts\python.exe" -m http.server 8765 --bind 127.0.0.1
