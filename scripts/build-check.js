const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT_DIR = path.resolve(__dirname, '..');

const REQUIRED_FILES = [
  'app.js',
  'package.json',
  'package-lock.json',
  'config/database.js',
  'models/Task.js',
  'routes/taskRoutes.js',
  'controllers/taskController.js',
  'public/index.html',
  'public/styles.css',
  'public/script.js'
];

const JS_DIRS = ['config', 'models', 'routes', 'controllers', 'public', 'scripts', 'tests'];

function collectJavaScriptFiles() {
  const files = [path.join(ROOT_DIR, 'app.js')];

  for (const dir of JS_DIRS) {
    const dirPath = path.join(ROOT_DIR, dir);
    if (!fs.existsSync(dirPath)) {
      continue;
    }
    const entries = fs.readdirSync(dirPath, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isFile() && entry.name.endsWith('.js')) {
        files.push(path.join(dirPath, entry.name));
      }
    }
  }

  return files;
}

function validateRequiredFiles() {
  for (const relativePath of REQUIRED_FILES) {
    const fullPath = path.join(ROOT_DIR, relativePath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Missing required file: ${relativePath}`);
    }
    const stats = fs.statSync(fullPath);
    if (stats.size === 0) {
      throw new Error(`Required file is empty: ${relativePath}`);
    }
  }
}

function validateFrontendAssets() {
  const htmlPath = path.join(ROOT_DIR, 'public', 'index.html');
  const html = fs.readFileSync(htmlPath, 'utf8');

  if (!html.includes('/styles.css') || !html.includes('/script.js')) {
    throw new Error('public/index.html must reference /styles.css and /script.js');
  }
}

function validateJsonConfigs() {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package.json'), 'utf8'));
  const lock = JSON.parse(fs.readFileSync(path.join(ROOT_DIR, 'package-lock.json'), 'utf8'));

  if (!pkg.name || !pkg.version) {
    throw new Error('package.json is missing required name or version fields');
  }
  if (lock.version !== pkg.version) {
    throw new Error(
      `Version mismatch between package.json (${pkg.version}) and package-lock.json (${lock.version})`
    );
  }
  return pkg;
}

function validateJavaScriptSyntax(files) {
  for (const filePath of files) {
    execFileSync(process.execPath, ['--check', filePath], { stdio: 'pipe' });
  }
}

function writeBuildManifest(pkg, checkedFiles) {
  const distDir = path.join(ROOT_DIR, 'dist');
  fs.mkdirSync(distDir, { recursive: true });

  const manifest = {
    name: pkg.name,
    version: pkg.version,
    builtAt: new Date().toISOString(),
    nodeVersion: process.version,
    validatedFiles: checkedFiles.map((filePath) => path.relative(ROOT_DIR, filePath))
  };

  fs.writeFileSync(
    path.join(distDir, 'build-manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8'
  );
}

function main() {
  console.log('[Build] Validating required application files...');
  validateRequiredFiles();

  console.log('[Build] Validating frontend asset references...');
  validateFrontendAssets();

  console.log('[Build] Validating package manifests...');
  const pkg = validateJsonConfigs();

  const jsFiles = collectJavaScriptFiles();
  console.log(`[Build] Checking syntax of ${jsFiles.length} JavaScript files...`);
  validateJavaScriptSyntax(jsFiles);

  writeBuildManifest(pkg, jsFiles);
  console.log(`[Build] Validation succeeded for ${pkg.name}@${pkg.version}.`);
}

try {
  main();
} catch (error) {
  console.error(`[Build] Failed: ${error.message}`);
  process.exit(1);
}
