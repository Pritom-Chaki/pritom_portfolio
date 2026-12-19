---
title: "Get SHA-1 and SHA-256 Fingerprints for Android Apps"
slug: "get-sha1-sha256-fingerprint-android"
description: "Find the debug, upload and Play signing fingerprints of your app, and fix Google Sign-In error ApiException 10."
category: "Flutter & Android"
tags:
  - android
  - firebase
  - google-sign-in
  - flutter
  - keystore
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Google Sign-In, Firebase, Maps and App Links all ask for your app's certificate fingerprint. An app usually has **several**, and registering the wrong one is the main reason sign-in works in testing but fails after publishing.

## What You Will Learn

- Which fingerprints your app has, and when each applies
- How to get them with Gradle or `keytool`
- Where to find the one Google Play uses
- How to fix `ApiException: 10`

## Prerequisites

- A Flutter or native Android project
- For release builds, your upload keystore: [Sign a Flutter Android App for the Play Store](./sign-flutter-android-app-for-play-store.md)

## Required Software and Environment

- Android Studio, which includes Java and `keytool`
- Windows commands are shown, with notes for macOS and Linux

## Step-by-Step Instructions

### Step 1: Know the three certificates

1. **Debug:** created automatically on each computer, and used by `flutter run`. Every developer has a different one.
2. **Upload:** your own release key, used for builds you install directly.
3. **App signing:** held by Google, and used for everything installed **from the Play Store**.

Register each one that you use.

### Step 2: Use Gradle

This shows all the certificates your project uses at once. From the project root, in PowerShell:

```powershell
cd android
.\gradlew signingReport
```

On macOS and Linux, use `./gradlew signingReport`. Look for `Variant: debug` and `Variant: release`, with the `SHA1` and `SHA-256` lines below each.

In a new Flutter project, the `gradlew` file may not exist yet. Run `flutter build apk --debug` once to create it.

### Step 3: Or use keytool

For the debug certificate, in PowerShell:

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -list -v -alias androiddebugkey -keystore "$env:USERPROFILE\.android\debug.keystore" -storepass android -keypass android
```

In Command Prompt, write `%USERPROFILE%` instead of `$env:USERPROFILE`, and leave out the `&`. On macOS and Linux:

```bash
keytool -list -v -alias androiddebugkey -keystore ~/.android/debug.keystore -storepass android -keypass android
```

The password `android` is the same for every debug keystore, so it is not a secret.

For your release key:

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -list -v -alias upload -keystore "android\app\upload-keystore.jks"
```

It asks for the keystore's password.

### Step 4: Get the Google Play fingerprint

In the Play Console, open your app and find the Play app signing page. Copy the SHA-1 and SHA-256 from the **App signing key certificate** section. The *Upload key certificate* below it is a different one.

### Step 5: Register them

In Firebase, open **Project settings**, choose your Android app, select **Add fingerprint**, and add each one. Then download the new `google-services.json`, replace the file in `android/app/`, and build again.

For Google Cloud, create an OAuth client of type Android for each combination of package name and SHA-1.

## Configuration Options Explained

- **SHA-1** is required for Google Sign-In and is used to restrict Maps API keys.
- **SHA-256** is required for Android App Links, in the `assetlinks.json` file on your website.

Both are calculated from the public certificate. They are identifiers, not secrets. The keystore and its password are the secrets.

## How to Verify the Fingerprint

Check what a finished build was really signed with:

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -printcert -jarfile build\app\outputs\bundle\release\app-release.aab
```

For an APK, `apksigner` is more reliable, because newer signature formats are invisible to `keytool`. It is in the Android SDK under `build-tools`:

```bash
apksigner verify --print-certs app-release.apk
```

## Common Errors and Troubleshooting

**"ApiException: 10" or "DEVELOPER_ERROR" in Google Sign-In**
The package name and SHA-1 of the running build are not registered. Work out which certificate signed *this* build, and add it.

**Sign-in works locally but not from the Play Store**
The app signing certificate from Step 4 is missing. This is the most common case.

**It works for one developer only**
Each computer has its own debug key. Register each one, or share a debug keystore in the project.

**"keytool is not recognized"**
Use the full path, as in the examples.

**"debug.keystore does not exist"**
Build a debug version once, and Android creates it.

**gradlew fails with a Java version error**
Run `flutter doctor -v` to see which Java version Flutter uses, and set `JAVA_HOME` to that path.

## Security Best Practices

- Restrict API keys by package name **and** SHA-1 in Google Cloud.
- Remove fingerprints of former team members and old keys.
- Never publish an app signed with the debug key. Everyone knows its password.

## Useful Related Commands

```bash
flutter clean                            # after replacing google-services.json
keytool -printcert -file certificate.pem # fingerprint of an exported certificate
```

## Conclusion

Register all three: debug for development, upload for direct release builds, and Google's app signing certificate for real users. Forgetting the last one is what breaks sign-in after launch.

## Related Articles

- [Sign a Flutter Android App for the Play Store](./sign-flutter-android-app-for-play-store.md)
- [Lost Your Android Keystore? Reset the Play Upload Key](./reset-lost-google-play-upload-key.md)
- [Rename a Flutter App and Change Its Package Name](./rename-flutter-app-and-package-name.md)
