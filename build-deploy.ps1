$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$frontend = Join-Path $root "ProjetoIBBAF-angular"
$server = Join-Path $root "Server"
$deploy = Join-Path $root "LetrasIBBAF"
$deployFrontend = Join-Path $deploy "frontend"
$deployMusicas = Join-Path $deploy "data\musicas"
$srcMusicas = Join-Path $frontend "src\assets\musicas"
$nodeExeSource = Join-Path $server "node-12.22.12.exe"

Write-Host "1. Verificando o Node 12 de 32 bits..."
if (-not (Test-Path $nodeExeSource)) {
    Write-Host "ERRO: nao encontrei $nodeExeSource"
    Write-Host "Baixe https://nodejs.org/dist/v12.22.12/win-x86/node.exe e salve com esse nome."
    exit 1
}
$nodeArch = & $nodeExeSource -p "process.arch"
if ($nodeArch -ne "ia32") {
    Write-Host "ERRO: o Node em Server e $nodeArch. O netbook precisa do de 32 bits (ia32)."
    exit 1
}

# Fecha o app desta pasta, se estiver aberto, para os arquivos nao ficarem presos
Get-Process node, nodew -ErrorAction SilentlyContinue |
    Where-Object { $_.Path -like "$deploy\*" } |
    Stop-Process -Force
Start-Sleep -Seconds 1

Write-Host "2. Compilando o frontend..."
Push-Location $frontend
npm install
npm run build
$buildOk = ($LASTEXITCODE -eq 0)
Pop-Location
if (-not $buildOk) {
    Write-Host "ERRO: o build do Angular falhou. Nada foi copiado."
    exit 1
}

Write-Host "3. Copiando o frontend..."
if (Test-Path $deployFrontend) { Remove-Item $deployFrontend -Recurse -Force }
New-Item -ItemType Directory -Path $deployFrontend -Force | Out-Null
Copy-Item (Join-Path $frontend "dist\browser\*") $deployFrontend -Recurse -Force

$index = Join-Path $deployFrontend "index.html"
$csr = Join-Path $deployFrontend "index.csr.html"
if (-not (Test-Path $index) -and (Test-Path $csr)) { Copy-Item $csr $index -Force }

$assetsMusicas = Join-Path $deployFrontend "assets\musicas"
if (Test-Path $assetsMusicas) { Remove-Item $assetsMusicas -Recurse -Force }

Write-Host "4. Preparando as musicas..."
if (-not (Test-Path $deployMusicas)) {
    New-Item -ItemType Directory -Path $deployMusicas -Force | Out-Null
}
if (@(Get-ChildItem $deployMusicas -File).Count -eq 0) {
    Copy-Item (Join-Path $srcMusicas "*") $deployMusicas -Recurse -Force
    Write-Host "   Dados iniciais copiados."
} else {
    Write-Host "   Dados existentes preservados."
}

Write-Host "5. Copiando o Node..."
$nodeExe = Join-Path $deploy "node.exe"
Copy-Item $nodeExeSource $nodeExe -Force

# nodew.exe: copia do Node marcada como programa sem janela
$b = [IO.File]::ReadAllBytes($nodeExe)
$i = [BitConverter]::ToInt32($b, 0x3C) + 92
if ($b[$i] -eq 3) { $b[$i] = 2 }
[IO.File]::WriteAllBytes((Join-Path $deploy "nodew.exe"), $b)

Write-Host "6. Preparando o backend..."
Push-Location $server
npm install --production
Pop-Location

Copy-Item (Join-Path $server "server.js") (Join-Path $deploy "server.js") -Force
$deployModules = Join-Path $deploy "node_modules"
if (Test-Path $deployModules) { Remove-Item $deployModules -Recurse -Force }
Copy-Item (Join-Path $server "node_modules") $deployModules -Recurse -Force

foreach ($antigo in "IBBAF-Server.exe", "Letras Betel.lnk") {
    $caminho = Join-Path $deploy $antigo
    if (Test-Path $caminho) { Remove-Item $caminho -Force }
}

$chave = Join-Path $server "serviceAccountKey.json"
if (Test-Path $chave) {
    Copy-Item $chave (Join-Path $deploy "serviceAccountKey.json") -Force
} else {
    Write-Host "AVISO: sem serviceAccountKey.json, o app vai rodar sem Firebase."
}

Write-Host "7. Criando o launcher..."
$vbsPath = Join-Path $deploy "Iniciar-IBBAF.vbs"
@'
Set shell = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")

scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
shell.CurrentDirectory = scriptDir

REM Cria ou atualiza o atalho na Area de Trabalho, chamando o wscript direto
Set atalho = shell.CreateShortcut(shell.SpecialFolders("Desktop") & "\Letras Betel.lnk")
atalho.TargetPath = shell.ExpandEnvironmentStrings("%SystemRoot%\System32\wscript.exe")
atalho.Arguments = Chr(34) & WScript.ScriptFullName & Chr(34)
atalho.WorkingDirectory = scriptDir
atalho.IconLocation = scriptDir & "\frontend\favicon.ico"
atalho.Save

REM Encerra somente o servidor que estiver ouvindo na porta 3000
shell.Run "cmd /c for /f ""tokens=5"" %a in ('netstat -ano ^| findstr "":3000 "" ^| findstr /C:""0.0.0.0:0"" /C:""[::]:0""') do taskkill /PID %a /F", 0, True
WScript.Sleep 500

REM Inicia o servidor sem janela
shell.Run Chr(34) & scriptDir & "\nodew.exe" & Chr(34) & " " & Chr(34) & scriptDir & "\server.js" & Chr(34), 0, False
WScript.Sleep 2000

shell.Run "http://localhost:3000", 1, False
'@ | Set-Content -Path $vbsPath -Encoding ASCII

Write-Host ""
Write-Host "Pronto. Pasta gerada em: $deploy"
