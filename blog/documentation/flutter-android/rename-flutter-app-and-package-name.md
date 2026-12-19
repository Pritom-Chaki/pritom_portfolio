---
title: "Rename a Flutter App and Change Its Package Name"
slug: "rename-flutter-app-and-package-name"
description: "Change a Flutter app's display name and application ID with the rename or package_rename tools, and update what depends on them."
category: "Flutter & Android"
tags:
  - flutter
  - android
  - ios
  - dart
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

A Flutter app has two names: the one under its icon, and the application ID, such as `com.example.app`, which identifies it to the stores. They appear in many platform files, so a tool is more reliable than editing by hand. This guide shows two.

## What You Will Learn

- The difference between the display name and the application ID
- How to change both with the `rename` tool
- How to manage them in a file with `package_rename`
- What to update afterwards

## Prerequisites

- A Flutter project under version control, with all changes committed
- Your chosen names

**Warning:** you cannot change the application ID after publishing to Google Play. A different ID is a different app, with no existing users, reviews or purchases. Settle it before the first release.

## Required Software and Environment

- Flutter SDK on Windows, macOS or Linux
- `rename` 3.1 or `package_rename` 1.10, the current versions in December 2026

## Step-by-Step Instructions

### Step 1: Choose an application ID

Use a domain you control, reversed: `com.yourcompany.appname`. For Android, use lowercase letters, digits and underscores, with at least two parts, each starting with a letter. iOS does not accept underscores, so avoiding them keeps both platforms the same. Google Play does not accept `com.example`.

### Step 2: Commit your work

```bash
git status
git commit -am "Before renaming the app"
```

The tools change many files. With a clean starting point, `git diff` shows exactly what happened.

### Option A: The rename tool

Best for a one-time change.

```bash
flutter pub global activate rename
rename setAppName --targets ios,android --value "My App"
rename setBundleId --targets ios,android --value "com.yourcompany.appname"
```

- `--targets` lists the platforms. It is required. You can add `web`, `windows`, `macos` and `linux`.
- `--value` is the new name.

If `rename` is not recognised, use `flutter pub global run rename` followed by the same options.

### Option B: The package_rename tool

Best when the settings should be stored in the project, or when you have several flavours.

```bash
flutter pub add --dev package_rename
```

Add to `pubspec.yaml`:

```yaml
package_rename_config:
  android:
    app_name: My App
    package_name: com.yourcompany.appname
  ios:
    app_name: My App
    bundle_name: myapp
    package_name: com.yourcompany.appname
```

```bash
dart run package_rename
```

### Step 3: Review and rebuild

```bash
git diff --stat
flutter clean
flutter pub get
flutter run
```

`flutter clean` matters here, because old build files may still contain the previous names.

## Configuration Options Explained

Where the values are stored:

- **Android display name:** `android:label` in `android/app/src/main/AndroidManifest.xml`
- **Android application ID:** `applicationId` in `android/app/build.gradle.kts` or `build.gradle`
- **Android namespace:** `namespace` in the same file. It must match the `package` line and directory of `MainActivity.kt`
- **iOS display name:** `CFBundleDisplayName` in `ios/Runner/Info.plist`
- **iOS bundle ID:** `PRODUCT_BUNDLE_IDENTIFIER` in the Xcode project

The `name:` in `pubspec.yaml` is something else: the Dart package name, used in `import 'package:...'`. Users never see it, and there is no need to change it.

## How to Verify the Change

```bash
rename getAppName --targets ios,android
rename getBundleId --targets ios,android
git grep -n "com.example"
```

The last command finds remaining mentions of the default ID. Replace `com.example` with your own old ID if it was different. Finally, check the name under the icon on a device.

## Common Errors and Troubleshooting

**The app crashes on start with ClassNotFoundException for MainActivity**
The `package` line in `MainActivity.kt`, its directory and `namespace` do not match. Correct them so that all three agree.

**"No matching client found for package name" from Google Services**
`google-services.json` belongs to the old ID. Add the new Android app in Firebase and download the file again.

**Two icons on the phone**
The old ID is still installed as a separate app. Uninstall it.

**The old name still shows**
Run `flutter clean`, uninstall the app and install it again.

**The project uses flavours**
The `rename` documentation warns that it may not work with flavours. Use `package_rename` with one configuration per flavour.

## Security Best Practices

- After changing the ID, update every service that depends on it: Firebase, Google Sign-In, Maps key restrictions, push notifications, deep links and payment providers.
- Use a domain you own, to avoid a conflict with someone else's app.
- Register the fingerprints again for the new ID: [Get SHA-1 and SHA-256 Fingerprints for Android Apps](./get-sha1-sha256-fingerprint-android.md).

## Useful Related Commands

```bash
git restore .                              # undo everything, if not committed yet
flutter pub global deactivate rename       # remove the tool
dart run package_rename --flavour=dev      # with a flavour configuration
```

## Conclusion

Commit, run one tool, review the differences and rebuild. The change takes a minute. Choosing an application ID you can keep for good deserves more thought.

## Related Articles

- [Sign a Flutter Android App for the Play Store](./sign-flutter-android-app-for-play-store.md)
- [Get SHA-1 and SHA-256 Fingerprints for Android Apps](./get-sha1-sha256-fingerprint-android.md)
- [Create and Publish a Flutter Package on pub.dev](./create-and-publish-flutter-package.md)
