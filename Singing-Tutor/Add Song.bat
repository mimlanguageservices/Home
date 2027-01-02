@echo off
rem Drag an MP3 onto this file to turn it into a VoiceLine song pack.
rem Tip: put the real lyrics in a .txt file with the SAME name next to the MP3
rem (e.g. "My Song.mp3" + "My Song.txt", one sung line per row) and they will be used.
cd /d "%~dp0"
if "%~1"=="" (
  echo Drag an MP3 file onto "Add Song.bat" to prepare it.
  pause
  exit /b
)
set /p TITLE=Song title:
set /p ARTIST=Artist:
"tools\.venv\Scripts\python.exe" "tools\prepare_song.py" "%~1" --title "%TITLE%" --artist "%ARTIST%"
pause
