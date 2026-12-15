set -eu
. src/env.sh
python3 src/apple/link.py
python3 src/apple/package.py
mac=built/apple/Isolines.app
ios=built/apple/Payload/Isolines.app
chmod +x "$mac/Contents/MacOS/Isolines" "$ios/Isolines"
"$RCODESIGN" sign "$mac"
llvm-lipo-19 -info "$mac/Contents/MacOS/Isolines"
(cd built/apple && zip -rq ../../out/Isolines-macOS-Universal.zip Isolines.app && zip -rq ../../out/Isolines-iOS-unsigned.ipa Payload)
