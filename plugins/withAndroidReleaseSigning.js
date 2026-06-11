const { withAppBuildGradle } = require('expo/config-plugins');

const KEYSTORE_SNIPPET = `
def releaseKeystorePropertiesFile = rootProject.file("keystore.properties")
def releaseKeystoreProperties = new Properties()
if (releaseKeystorePropertiesFile.exists()) {
    releaseKeystoreProperties.load(new FileInputStream(releaseKeystorePropertiesFile))
}
`;

const RELEASE_SIGNING_CONFIG = `
        release {
            if (releaseKeystorePropertiesFile.exists()) {
                storeFile file(releaseKeystoreProperties['storeFile'])
                storePassword releaseKeystoreProperties['storePassword']
                keyAlias releaseKeystoreProperties['keyAlias']
                keyPassword releaseKeystoreProperties['keyPassword']
            }
        }`;

function withAndroidReleaseSigning(config) {
  return withAppBuildGradle(config, (mod) => {
    if (mod.modResults.language !== 'groovy') {
      return mod;
    }

    let contents = mod.modResults.contents;
    if (contents.includes('releaseKeystorePropertiesFile')) {
      return mod;
    }

    contents = contents.replace(/android\s*\{/, `android {${KEYSTORE_SNIPPET}`);

    contents = contents.replace(
      /(signingConfigs\s*\{\s*\n\s*debug\s*\{[\s\S]*?\n\s*\})/,
      `$1${RELEASE_SIGNING_CONFIG}`,
    );

    contents = contents.replace(
      /(buildTypes\s*\{[\s\S]*?release\s*\{[\s\S]*?)signingConfig signingConfigs\.debug/,
      '$1signingConfig releaseKeystorePropertiesFile.exists() ? signingConfigs.release : signingConfigs.debug',
    );

    mod.modResults.contents = contents;
    return mod;
  });
}

module.exports = withAndroidReleaseSigning;
