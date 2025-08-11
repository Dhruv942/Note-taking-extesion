const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🚀 Building Text Highlighter Pro...\n');

try {
  // Install dependencies if node_modules doesn't exist
  if (!fs.existsSync(path.join(__dirname, '../node_modules'))) {
    console.log('📦 Installing dependencies...');
    execSync('npm install', { stdio: 'inherit' });
  }

  // Clean dist directory
  if (fs.existsSync(path.join(__dirname, '../dist'))) {
    console.log('🧹 Cleaning dist directory...');
    fs.rmSync(path.join(__dirname, '../dist'), { recursive: true, force: true });
  }

  // Build the extension
  console.log('🔨 Building extension...');
  execSync('npm run build', { stdio: 'inherit' });

  // Copy manifest and icons to dist
  console.log('📋 Copying manifest and icons...');
  const manifestPath = path.join(__dirname, '../manifest.json');
  const distPath = path.join(__dirname, '../dist');
  
  if (fs.existsSync(manifestPath)) {
    fs.copyFileSync(manifestPath, path.join(distPath, 'manifest.json'));
  }

  // Copy icons if they exist
  const iconsDir = path.join(__dirname, '../icons');
  const distIconsDir = path.join(distPath, 'icons');
  
  if (fs.existsSync(iconsDir)) {
    if (!fs.existsSync(distIconsDir)) {
      fs.mkdirSync(distIconsDir, { recursive: true });
    }
    
    const iconFiles = fs.readdirSync(iconsDir);
    iconFiles.forEach(file => {
      if (file.endsWith('.png')) {
        fs.copyFileSync(
          path.join(iconsDir, file),
          path.join(distIconsDir, file)
        );
      }
    });
  }

  console.log('\n✅ Build completed successfully!');
  console.log('\n📋 Next steps:');
  console.log('1. Open Chrome and go to chrome://extensions/');
  console.log('2. Enable "Developer mode" (toggle in top right)');
  console.log('3. Click "Load unpacked"');
  console.log('4. Select the "dist" folder from this project');
  console.log('\n🎉 Your extension is now ready to use!');

} catch (error) {
  console.error('\n❌ Build failed:', error.message);
  process.exit(1);
}
