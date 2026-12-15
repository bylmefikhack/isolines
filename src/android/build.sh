set -eu
. src/env.sh
A="$PWD/built/android"
mkdir -p "$A"/{assets,classes,dex,res}
cp built/index.html "$A/assets/"
for pair in mdpi:48 hdpi:72 xhdpi:96 xxhdpi:144 xxxhdpi:192; do
  dir="$A/res/mipmap-${pair%:*}";mkdir -p "$dir"
  cp "built/icons/android-${pair#*:}.png" "$dir/ic_launcher.png"
done
"$AND/aapt2" compile --dir "$A/res" -o "$A/resources.zip"
"$AND/aapt2" link -I "$SDK" --manifest src/android/AndroidManifest.xml -A "$A/assets" "$A/resources.zip" -o "$A/app.apk"
java -jar tools/ecj.jar -nowarn -1.8 -proc:none -bootclasspath "$SDK:$AND/core-lambda-stubs.jar" -encoding UTF-8 -d "$A/classes" src/android/MainActivity.java
"$AND/d8" --min-api 26 --release --lib "$SDK" --output "$A/dex" "$A"/classes/studio/isoline/patterns/*.class
(cd "$A/dex" && zip -q -0 ../app.apk classes.dex)
"$AND/zipalign" -f -p 4 "$A/app.apk" "$A/aligned.apk"
mkdir -p "${ISOLINES_KEYS:-$HOME/.local/share/isolines-build}"
KEYDIR="${ISOLINES_KEYS:-$HOME/.local/share/isolines-build}"
if ! test -f "$KEYDIR/local.p12"; then
    umask 077
    openssl rand -hex 24 >"$KEYDIR/pass"
    keytool -genkeypair -keystore "$KEYDIR/local.p12" -storetype PKCS12 -storepass:file "$KEYDIR/pass" -alias isoline -keyalg RSA -keysize 3072 -dname "CN=Isoline Studio local build" -validity 10000
    umask 022
fi
"$AND/apksigner" sign --ks "$KEYDIR/local.p12" --ks-pass file:"$KEYDIR/pass" --v4-signing-enabled false --out out/Isolines-Android.apk "$A/aligned.apk"
"$AND/apksigner" verify --verbose out/Isolines-Android.apk
"$AND/aapt" dump badging out/Isolines-Android.apk | head -15
