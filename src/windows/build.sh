set -eu
. src/env.sh
W="built/Isolines-Windows"
K=tools/wv/build/native
mkdir -p "$W"
python3 - <<'PY'
from PIL import Image
Image.open("built/icons/desktop-256.png").save('src/windows/icon.ico',sizes=[(n,n) for n in [16,24,32,48,64,128,256]])
PY
cp tools/wv/{LICENSE,NOTICE}.txt "$K/x64/WebView2Loader.dll" built/index.html "$W/"
(cd src/windows; "$ZIG" rc /fo app.res app.rc)
"$ZIG" cc -target x86_64-windows-gnu -Os -s -Isrc/windows -I"$K/include" src/windows/main.c src/windows/app.res "$K/x64/WebView2Loader.dll.lib" -municode -Wl,--subsystem,windows -luser32 -lole32 -lshlwapi -lshell32 -luuid -o "$W/Isolines.exe"
file "$W/Isolines.exe"
objdump -p "$W/Isolines.exe" | grep -E "DLL Name:|CreateCoreWebView2|Subsystem[[:space:]]"
(cd built && zip -rq ../out/Isolines-Windows-x64.zip Isolines-Windows)
