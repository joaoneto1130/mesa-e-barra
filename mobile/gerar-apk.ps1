# Gera o APK do Mesa e Barra com o assistente ligado no Gemini.
# Antes da primeira vez: crie mobile\chave-gemini.txt com a chave do Gemini (uma linha só).
# Uso (PowerShell, na pasta mobile):  .\gerar-apk.ps1
# O APK sai em ..\MesaEBarra.apk

# "Continue": o Gradle escreve avisos no stderr, e o PowerShell 5.1 os trataria como erro. O sucesso é medido pelo $LASTEXITCODE.
$ErrorActionPreference = "Continue"
$env:JAVA_HOME = "C:\Users\jn115\android-build\jdk-21"
$env:ANDROID_HOME = "C:\Users\jn115\android-build\sdk"
Set-Location $PSScriptRoot

node ..\build-mobile.js
if ($LASTEXITCODE -ne 0) { exit 1 }

npx cap sync android
if ($LASTEXITCODE -ne 0) { exit 1 }

Push-Location android
.\gradlew.bat assembleDebug --console=plain
$ok = $LASTEXITCODE
Pop-Location
if ($ok -ne 0) { Write-Host "A compilação falhou. Veja as mensagens acima."; exit 1 }

Copy-Item android\app\build\outputs\apk\debug\app-debug.apk ..\MesaEBarra.apk -Force
Write-Host "Pronto: $(Resolve-Path ..\MesaEBarra.apk)"
