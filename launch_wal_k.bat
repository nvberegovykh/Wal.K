@echo off
setlocal
cd /d "%~dp0"
py -3 app\walk_creator.py
if errorlevel 1 (
  echo.
  echo Wal.K Creator could not launch. Check Python 3 installation.
  pause
)
