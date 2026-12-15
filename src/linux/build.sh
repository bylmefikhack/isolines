set -eu
python3 - <<'PY'
from pathlib import Path
with open('built/linux/data.h','w') as f:
 for name,file in [('icon','built/icons/desktop-128.png'),('html','built/index.html')]:
    contents=Path(file).read_bytes()+(b'\0' if name=='html' else b'')
    f.write('static const '+('unsigned ' if name=='icon' else '')+'char '+name+'[]={' + ','.join(map(str,contents))+'};\n')
PY
gcc -Os -s -I built/linux src/linux/main.c -o built/linux/isolines -Wl,-z,relro,-z,now -l:libgtk-3.so.0 -l:libgdk_pixbuf-2.0.so.0 -l:libwebkit2gtk-4.1.so.0 -l:libjavascriptcoregtk-4.1.so.0 -l:libglib-2.0.so.0 -l:libgobject-2.0.so.0
P=built/deb
mkdir -p "$P"/{DEBIAN,usr/bin,usr/share/applications,usr/share/icons/hicolor/256x256/apps}
cp built/linux/isolines "$P/usr/bin/isolines"
cp built/icons/desktop-256.png "$P/usr/share/icons/hicolor/256x256/apps/isolines.png"
cat >"$P/usr/share/applications/studio.isoline.patterns.desktop" <<'ENTRY'
[Desktop Entry]
Type=Application
Name=Isolines
Name[ru]=Изолинии
Comment=Topographic pattern editor
Comment[ru]=Генератор топографических узоров
Exec=/usr/bin/isolines
Icon=isolines
Categories=Graphics;2DGraphics;
Terminal=false
StartupWMClass=Isolines
ENTRY
cat >"$P/DEBIAN/control" <<'CTRL'
Package: isoline-studio
Version: 1.0.2-1
Architecture: amd64
Maintainer: Isolines <local@isolines.invalid>
Section: graphics
Priority: optional
Depends: libc6 (>= 2.34), libgtk-3-0t64 | libgtk-3-0, libwebkit2gtk-4.1-0 (>= 2.42), libjavascriptcoregtk-4.1-0, libgdk-pixbuf-2.0-0, libglib2.0-0t64 | libglib2.0-0
Recommends: gstreamer1.0-plugins-good, gstreamer1.0-plugins-bad, gstreamer1.0-plugins-ugly
Description: Isolines offline topographic pattern studio
 Create and animate topographic patterns with local projects.
CTRL
dpkg-deb --root-owner-group -Zxz -b "$P" out/Isolines-Linux-amd64.deb
echo 'Запустите ./isolines в графической среде. Нужны GTK 3 и WebKitGTK 4.1 версии 2.42 или новее. Возможности экспорта видео зависят от мультимедийных модулей GStreamer.' >built/linux/README.txt
tar -C built/linux -czf out/Isolines-Linux-x64.tar.gz isolines README.txt
