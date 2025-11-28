param()

# Abre duas janelas do PowerShell: backend e frontend
Start-Process powershell -ArgumentList "-NoExit","-Command","cd 'c:\Users\francisco.jakes\Desktop\n2_fnr_25_2\backend'; npm start"
Start-Process powershell -ArgumentList "-NoExit","-Command","cd 'c:\Users\francisco.jakes\Desktop\n2_fnr_25_2\frontend'; npm start"

Write-Host "Iniciando Backend e Frontend em janelas separadas..."
