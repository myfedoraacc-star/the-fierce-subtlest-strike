#!/bin/sh
# Builds an unsigned APK without Gradle. Needs aapt2, zipalign and javac on PATH.
# Usage: ANDROID_JAR=.../android.jar D8_JAR=.../d8.jar android/build.sh VERSION out.apk [--debug-mode]
set -eu
cd "$(dirname "$0")/.."
version=$1 out=$2 debug=${3:-}
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/assets/vendor" "$tmp/classes"
cp index.html style.css app.js logic.js content.js search.js library.js embeddings.bin icon.svg manifest.webmanifest "$tmp/assets/"
cp vendor/* "$tmp/assets/vendor/"
# The AI library goes inside the APK so meaning search works offline. The checksum pins the exact file.
curl -sSfo "$tmp/assets/vendor/transformers.min.js" https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.4.0/dist/transformers.min.js
echo "18d9d80795bc14f6ff6e31809c83213a3b851d61b59a259ffa4e1de835729f56  $tmp/assets/vendor/transformers.min.js" | sha256sum -c - > /dev/null
sed -i "s#^const TRANSFORMERS = .*#const TRANSFORMERS = './vendor/transformers.min.js';#" "$tmp/assets/library.js"
aapt2 compile --dir android/res -o "$tmp/res.zip"
aapt2 link -o "$tmp/app.apk" -I "$ANDROID_JAR" --manifest android/AndroidManifest.xml -A "$tmp/assets" --version-code "$version" --version-name "1.$version" $debug "$tmp/res.zip"
javac -nowarn --release 11 -classpath "$ANDROID_JAR" -d "$tmp/classes" android/MainActivity.java
java -cp "$D8_JAR" com.android.tools.r8.D8 --release --min-api 29 --lib "$ANDROID_JAR" --output "$tmp" $(find "$tmp/classes" -name '*.class')
(cd "$tmp" && zip -q app.apk classes.dex)
zipalign -f 4 "$tmp/app.apk" "$out"
