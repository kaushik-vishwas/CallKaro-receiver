/**
 * Local release APK builder.
 * Prefers a locally cached Gradle (skips wrapper download — fixes proxy timeouts).
 * Output: android/app/build/outputs/apk/release/app-release.apk
 */
const {spawnSync} = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const root = path.join(__dirname, '..');
const androidDir = path.join(root, 'android');
const envProd = path.join(root, '.env.production');

function findLocalGradle() {
  const distsRoot = path.join(os.homedir(), '.gradle', 'wrapper', 'dists');
  if (!fs.existsSync(distsRoot)) {
    return null;
  }
  const preferred = [
    'gradle-8.14.3-bin',
    'gradle-8.14.3-all',
    'gradle-8.13-bin',
    'gradle-8.13-all',
    'gradle-8.10.2-all',
  ];
  for (const distName of preferred) {
    const distPath = path.join(distsRoot, distName);
    if (!fs.existsSync(distPath)) {
      continue;
    }
    for (const hash of fs.readdirSync(distPath)) {
      const base = path.join(distPath, hash);
      const entries = fs.existsSync(base) ? fs.readdirSync(base) : [];
      for (const entry of entries) {
        if (!entry.startsWith('gradle-')) {
          continue;
        }
        const bat = path.join(base, entry, 'bin', 'gradle.bat');
        const sh = path.join(base, entry, 'bin', 'gradle');
        if (process.platform === 'win32' && fs.existsSync(bat)) {
          return bat;
        }
        if (fs.existsSync(sh)) {
          return sh;
        }
      }
    }
  }
  return null;
}

if (!fs.existsSync(androidDir)) {
  console.error('Missing android/ folder. Run: npx expo prebuild --platform android');
  process.exit(1);
}

if (!fs.existsSync(path.join(androidDir, 'keystore.properties'))) {
  console.warn(
    'WARNING: android/keystore.properties not found — release may fall back to debug signing.',
  );
}

if (fs.existsSync(envProd)) {
  const text = fs.readFileSync(envProd, 'utf8');
  if (
    text.includes('YOUR_BACKEND_HOST') ||
    /EXPO_PUBLIC_API_BASE_URL=\s*$/m.test(text)
  ) {
    console.warn(
      'WARNING: Set EXPO_PUBLIC_API_BASE_URL in .env.production before installing on devices.',
    );
  }
}

const isWin = process.platform === 'win32';
const localGradle = findLocalGradle();
const cmd = localGradle || (isWin ? 'gradlew.bat' : './gradlew');
const args = ['assembleRelease', '--no-daemon', '-PreactNativeArchitectures=arm64-v8a'];

console.log(`Building release APK with:\n  ${cmd} ${args.join(' ')}\n`);
if (!localGradle) {
  console.warn(
    'No local Gradle cache found — wrapper may try to download and can timeout on proxy networks.',
  );
}

const realGradleHome = path.join(os.homedir(), '.gradle');

const result = spawnSync(cmd, args, {
  cwd: androidDir,
  stdio: 'inherit',
  shell: isWin,
  env: {
    ...process.env,
    GRADLE_USER_HOME: realGradleHome,
    ANDROID_HOME:
      process.env.ANDROID_HOME ||
      process.env.ANDROID_SDK_ROOT ||
      path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk'),
    ANDROID_SDK_ROOT:
      process.env.ANDROID_SDK_ROOT ||
      process.env.ANDROID_HOME ||
      path.join(os.homedir(), 'AppData', 'Local', 'Android', 'Sdk'),
    ANDROID_NDK_HOME:
      process.env.ANDROID_NDK_HOME ||
      path.join(
        os.homedir(),
        'AppData',
        'Local',
        'Android',
        'Sdk',
        'ndk',
        '27.1.12297006',
      ),
    NODE_ENV: 'production',
    APP_ENV: 'production',
    JAVA_TOOL_OPTIONS: [process.env.JAVA_TOOL_OPTIONS || '', '-Djava.net.useSystemProxies=false']
      .filter(Boolean)
      .join(' ')
      .trim(),
  },
});

if (result.status !== 0) {
  console.error('\nBuild failed.');
  process.exit(result.status || 1);
}

const apk = path.join(
  androidDir,
  'app',
  'build',
  'outputs',
  'apk',
  'release',
  'app-release.apk',
);
console.log('\nRelease APK ready:');
console.log(apk);
