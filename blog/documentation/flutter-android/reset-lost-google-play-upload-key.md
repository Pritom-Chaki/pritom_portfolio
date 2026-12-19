---
title: "Lost Your Android Keystore? Reset the Play Upload Key"
slug: "reset-lost-google-play-upload-key"
description: "Recover from a lost upload keystore: create a new key, export the PEM certificate, and request a reset from Google Play."
category: "Flutter & Android"
tags:
  - android
  - play-store
  - keystore
  - flutter
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Losing the upload keystore, or forgetting its password, looks like the end of an app. With Play App Signing, it is not. Google holds the key that matters to your users, and you can ask for your upload key to be replaced.

## What You Will Learn

- Whether your app can be recovered this way
- How to create a replacement key
- How to export the certificate that Google needs
- How to request the reset and continue releasing

## Prerequisites

- An app that uses **Play App Signing**. All new apps since August 2021 do
- Play Console access. If you do not see the option, ask the account owner

## Required Software and Environment

- `keytool`, included with Android Studio and any Java JDK
- A Flutter or native Android project

## Step-by-Step Instructions

### Step 1: Search before you reset

Look for `*.jks` and `*.keystore` files on old computers and backups. The password is often in the project's `android/key.properties`, if that file still exists on a development machine:

```powershell
Get-ChildItem $env:USERPROFILE -Recurse -Include *.jks,*.keystore -ErrorAction SilentlyContinue
```

### Step 2: Create a new upload key

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -genkeypair -v -keystore "$env:USERPROFILE\upload-keystore-new.jks" -storetype JKS -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

It must be a new key. Use a new file name, so that nothing old is overwritten. [Sign a Flutter Android App for the Play Store](./sign-flutter-android-app-for-play-store.md) explains the options.

### Step 3: Export the certificate

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -exportcert -rfc -keystore "$env:USERPROFILE\upload-keystore-new.jks" -alias upload -file "$env:USERPROFILE\upload_certificate.pem"
```

- `-exportcert` writes the public certificate. `-export` is the older name.
- `-rfc` writes it as text in PEM format, which Google requires.
- `-alias` must match the one from Step 2.

The PEM file contains no private key, so it is safe to upload.

### Step 4: Request the reset

1. Open your app in the Play Console.
2. Go to the Play app signing page. Google moves it from time to time. In 2026 it is under **Protected with Play > Play Store protection > Manage Play app signing**. Searching the console for "app signing" also finds it.
3. In the **Upload key certificate** section, choose **Request upload key reset**.
4. Select the reason, upload `upload_certificate.pem` and send the request.

### Step 5: Wait for activation

Google confirms by email and says when the new key becomes valid. This can take a couple of days. Uploads signed with the new key are rejected until then.

### Step 6: Use the new key

Replace the keystore in `android/app/`, update `android/key.properties`, then build:

```bash
flutter clean
flutter build appbundle
```

## Configuration Options Explained

- **The app signing key** signs what users install. Google keeps it, and the reset does not touch it. Users get updates as usual.
- **The upload key** only identifies you to Google. This is the one being replaced.

Services that check your app's fingerprint, such as Google Sign-In and Maps, use the *app signing* certificate for Play installs. They continue to work. If you also registered the old upload key for testing release builds, add the new fingerprint: [Get SHA-1 and SHA-256 Fingerprints for Android Apps](./get-sha1-sha256-fingerprint-android.md).

**If the app does not use Play App Signing,** your keystore is the app signing key, and Google has no copy. Without it, you cannot update the app. The only way forward is a new listing with a new application ID.

## How to Verify the New Key

```powershell
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -printcert -file "$env:USERPROFILE\upload_certificate.pem"
& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -list -v -keystore "$env:USERPROFILE\upload-keystore-new.jks" -alias upload
```

Both must show the same SHA-1 fingerprint. After activation, the Play Console shows it too, as the upload key certificate.

## Common Errors and Troubleshooting

**"Your Android App Bundle is signed with the wrong key"**
The message shows the expected and the actual SHA-1. The new key is not active yet, or the build still uses another keystore.

**"Alias does not exist"**
List the aliases with `keytool -list -keystore your_file.jks`.

**Google rejects the certificate file**
It was exported without `-rfc`. Open it in a text editor: the first line should be `-----BEGIN CERTIFICATE-----`.

**The reset option is missing**
Your account lacks the permission, or the app does not use Play App Signing.

## Security Best Practices

- Keep the new keystore in two separate, encrypted places, and its password in a password manager.
- If the old key was **stolen** rather than lost, request the reset immediately and say so as the reason.
- Never commit keystores to Git.
- For a team, store the key as a CI secret, so that it does not depend on one person's computer.

## Useful Related Commands

```powershell
Get-FileHash "$env:USERPROFILE\upload-keystore-new.jks"   # compare your backup copies
```

```bash
git log --all --oneline -- "*.jks" "*.keystore"   # was a keystore ever committed?
```

## Conclusion

With Play App Signing, a lost upload key costs a few days, not the app. Create a new key, send Google its certificate, and this time store the backup properly.

## Related Articles

- [Sign a Flutter Android App for the Play Store](./sign-flutter-android-app-for-play-store.md)
- [Get SHA-1 and SHA-256 Fingerprints for Android Apps](./get-sha1-sha256-fingerprint-android.md)
