#!/bin/bash

# Clean previous builds
rm -rf dist
mkdir -p dist/chrome
mkdir -p dist/firefox

echo "🏗️  Iniciando build..."

# Common files to copy
FILES=(
  "_locales"
  "assets"
  "app-icon16.png"
  "app-icon48.png"
  "app-icon128.png"
  "background.js"
  "content.js"
  "index.html"
  "main.js"
  "ui-patch.js"
  "vite.svg"
  "reset_password.html"
  "SUPABASE_SETUP.md"
  "README.md"
)

# Function to copy files
copy_files() {
  DEST=$1
  for file in "${FILES[@]}"; do
    cp -r "$file" "$DEST/"
  done
}

# --- CHROME BUILD ---
echo "🌐 Construindo para Chrome/Edge..."
copy_files "dist/chrome"
cp manifest.json dist/chrome/manifest.json
# Create Zip for Chrome
cd dist/chrome
zip -r ../injetor-chrome.zip .
cd ../..
echo "✅ Chrome build concluído: dist/injetor-chrome.zip"

# --- FIREFOX BUILD ---
echo "🦊 Construindo para Firefox..."
copy_files "dist/firefox"
cp manifest.firefox.json dist/firefox/manifest.json
# Create Zip for Firefox
cd dist/firefox
zip -r ../injetor-firefox.zip .
cd ../..
echo "✅ Firefox build concluído: dist/injetor-firefox.zip"

echo "🎉 Tudo pronto! Verifique a pasta 'dist'."
