---
title: "Sign a Flutter Android App for the Play Store"
slug: "sign-flutter-android-app-for-play-store"
description: "Create an upload keystore, configure signing in Kotlin or Groovy Gradle files, and build a signed Flutter app bundle."
category: "Flutter & Android"
tags:
  - flutter
  - android
  - play-store
  - gradle
  - keystore
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Google Play accepts only apps that are signed. For a Flutter project, this means creating a keystore, telling Gradle where it is, and building an app bundle. This guide covers the current Kotlin build file and the older Groovy one.

## What You Will Learn

- How to create an upload keystore with `keytool`
- How to keep the passwords out of your code
- How to configure signing in `build.gradle.kts` or `build.gradle`
- How to build the bundle and check its signature

## Prerequisites

- A Flutter app that runs in debug mode
- Its final application ID, which can never change after publishing: [Rename a Flutter App and Change Its Package Name](./rename-flutter-app-and-package-name.md)
- A Google Play Console account for uploading

## Required Software and Environment

- Flutter with Android Studio, which includes `keytool`
- Windows commands are shown. On macOS and Linux, only the paths differ

## Step-by-Step Instructions

### Step 1: Find keytool

`keytool` comes with Java. Android Studio includes a copy at:

```text
C:\Program Files\Android\Android Studio\jbr\bin
```

Older versions of Android Studio use `jre` instead of `jbr`. Running `flutter doctor -v` also prints the Java path.

### Step 2: Create the upload keystore

In PowerShell:

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -genkeypair -v -keystore "$env:USERPROFILE\upload-keystore.jks" -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

- `-genkeypair` creates a new key. `-genkey` is the older name for the same command.
- `-keystore` is the file to create.
- `-keyalg RSA -keysize 2048` sets the key type and size.
- `-validity 10000` is the lifetime in days, about 27 years.
- `-alias upload` names the key inside the file.

It asks for a password and some details about you. `keytool` may suggest the PKCS12 format. JKS still works, so you can ignore this.

**Back up the keystore and its password now,** in a password manager or encrypted storage.

### Step 3: Place the file

Copy `upload-keystore.jks` to `android/app/` in your project.

### Step 4: Create key.properties

Create `android/key.properties`:

```properties
storePassword=your_keystore_password
keyPassword=your_key_password
keyAlias=upload
storeFile=upload-keystore.jks
```

`storeFile` is relative to `android/app`, because that is where the build file using it is. Both passwords are the same, unless you chose different ones.

Check that Git ignores both files:

```bash
git check-ignore -v android/key.properties android/app/upload-keystore.jks
```

Projects created by Flutter ignore them by default. If the command prints nothing for one of them, add these lines to `android/.gitignore`:

```text
key.properties
**/*.keystore
**/*.jks
```

### Step 5: Configure Gradle

Look in `android/app/`. Newer projects have `build.gradle.kts`, and older ones have `build.gradle`.

**For `build.gradle.kts` (Kotlin):** add the imports at the very top, and the loading code between the `plugins` and `android` blocks:

```kotlin
import java.io.FileInputStream
import java.util.Properties

plugins {
    // keep the existing lines
}

val keystoreProperties = Properties()
val keystorePropertiesFile = rootProject.file("key.properties")
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(FileInputStream(keystorePropertiesFile))
}

android {
    // keep the existing settings

    signingConfigs {
        create("release") {
            keyAlias = keystoreProperties.getProperty("keyAlias")
            keyPassword = keystoreProperties.getProperty("keyPassword")
            storeFile = keystoreProperties.getProperty("storeFile")?.let { file(it) }
            storePassword = keystoreProperties.getProperty("storePassword")
        }
    }

    buildTypes {
        release {
            signingConfig = signingConfigs.getByName("release")
        }
    }
}
```

The generated file already has a `buildTypes` block that uses the **debug** key. Change that line instead of adding a second block.

**For `build.gradle` (Groovy):**

```groovy
def keystoreProperties = new Properties()
def keystorePropertiesFile = rootProject.file('key.properties')
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

android {
    signingConfigs {
        release {
            keyAlias keystoreProperties['keyAlias']
            keyPassword keystoreProperties['keyPassword']
            storeFile keystoreProperties['storeFile'] ? file(keystoreProperties['storeFile']) : null
            storePassword keystoreProperties['storePassword']
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
```

### Step 6: Set the version and build

In `pubspec.yaml`:

```yaml
version: 1.0.1+2
```

`1.0.1` is the version users see. `2` is the version code, which must be higher for every upload.

```bash
flutter clean
flutter build appbundle
```

The bundle is created at `build/app/outputs/bundle/release/app-release.aab`. Upload it in the Play Console.

## Configuration Options Explained

**Two keys are involved.** With Play App Signing, Google holds the *app signing key*, which signs what users download. You hold the *upload key*, which only proves that the upload comes from you. If you lose it, it can be replaced: [Lost Your Android Keystore? Reset the Play Upload Key](./reset-lost-google-play-upload-key.md).

**App bundle or APK:** Google Play requires bundles for new apps. For testing on a phone, build an APK with `flutter build apk`.

## How to Verify the Signature

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -printcert -jarfile build\app\outputs\bundle\release\app-release.aab
```

The owner should be the details from Step 2. If it says `CN=Android Debug`, the release build still uses the debug key. Compare the SHA-1 with your keystore using [Get SHA-1 and SHA-256 Fingerprints for Android Apps](./get-sha1-sha256-fingerprint-android.md).

## Common Errors and Troubleshooting

**"You uploaded an APK or Android App Bundle that was signed in debug mode"**
The `release` block still refers to the debug configuration.

**"Keystore file ... not found for signing config 'release'"**
`storeFile` is wrong. It is relative to `android/app`. On Windows, use forward slashes or double backslashes.

**"Keystore was tampered with, or password was incorrect"**
The password is wrong. Check `key.properties` for spaces at the end of lines.

**"Unresolved reference: Properties"**
The imports are missing from the top of `build.gradle.kts`.

**"Version code 2 has already been used"**
Increase the number after `+` in `pubspec.yaml`.

## Security Best Practices

- Never commit the keystore or `key.properties`, not even to a private repository.
- Do not reuse a password from another service.
- Keep two backups in different places.
- In CI, store the keystore as an encrypted secret.

## Useful Related Commands

```bash
flutter build apk --release         # an APK for direct testing
flutter build appbundle --obfuscate --split-debug-info=build/symbols
flutter install --release           # install on a connected phone
flutter doctor -v                   # check the environment
```

If you use `--obfuscate`, keep the symbols directory. You need it to read crash reports.

## Conclusion

The setup is done once per app. After that, each release needs a higher version number and one build command. The most important step is the backup of your keystore.

## Related Articles

- [Lost Your Android Keystore? Reset the Play Upload Key](./reset-lost-google-play-upload-key.md)
- [Get SHA-1 and SHA-256 Fingerprints for Android Apps](./get-sha1-sha256-fingerprint-android.md)
- [Rename a Flutter App and Change Its Package Name](./rename-flutter-app-and-package-name.md)
