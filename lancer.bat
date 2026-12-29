@echo off
chcp 65001 >nul
cd /d "%~dp0"
if not exist .env (
  copy .env.example .env >nul
  echo Le fichier .env vient d'etre cree : colle ta cle Gemini gratuite apres GEMINI_API_KEY=, enregistre, puis relance.
  echo Cle gratuite : https://aistudio.google.com/apikey
  notepad .env
  pause
  exit /b
)
node serveur/serveur.mjs || echo Installe Node.js 20.12 ou plus : https://nodejs.org
pause
