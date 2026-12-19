---
title: "Create and Publish a Flutter Package on pub.dev"
slug: "create-and-publish-flutter-package"
description: "Build a Flutter or Dart package from a template, document and test it, and publish it safely to pub.dev."
category: "Flutter & Android"
tags:
  - flutter
  - dart
  - pub-dev
  - open-source
  - package
difficulty: "Intermediate"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Code that you copy from project to project is a good candidate for a package. This guide takes one from an empty template to pub.dev, including the parts that decide whether others can use it: documentation, an example and tests.

## What You Will Learn

- How to create a package from the template
- Which files pub.dev uses, and what belongs in them
- How to test a release before publishing
- How to publish updates with sensible version numbers

## Prerequisites

- Basic knowledge of Dart and Flutter
- A Google account, which pub.dev uses for login
- A package name that is still free. Search for it on pub.dev first

## Required Software and Environment

- Flutter SDK on Windows, macOS or Linux
- A public Git repository, recommended for trust and for issue reports
- Replace `my_package` with your package's name

## Step-by-Step Instructions

### Step 1: Create the project

```bash
flutter create --template=package my_package
cd my_package
```

`--template=package` creates a Dart-only package. If you need native Android or iOS code, use `--template=plugin`. Names use lowercase letters, digits and underscores.

If your code does not need Flutter at all, such as a formatter or converter, use `dart create --template=package my_package`. It will then also work in command-line and server projects.

### Step 2: Organise the code

Put the implementation in `lib/src/`, and export only what users need from `lib/my_package.dart`:

```dart
library;

export 'src/formatter.dart';
```

Everything under `src` counts as private, so you can change it later without breaking other projects.

### Step 3: Complete pubspec.yaml

```yaml
name: my_package
description: Formats numbers using the South Asian digit grouping style, with currency symbols and custom separators.
version: 1.0.0
repository: https://github.com/your_account/my_package
issue_tracker: https://github.com/your_account/my_package/issues
topics:
  - formatting
  - currency

environment:
  sdk: ^3.6.0
```

Write a description of 60 to 180 characters that says what the package does, because it appears in search results. Set `sdk` to the lowest version you have really tested.

### Step 4: Write the supporting files

- `LICENSE`: required. Without one, others may not legally use your code. MIT and BSD-3-Clause are common.
- `README.md`: the package's main page. Show what it does, how to install it, and a short example that works.
- `CHANGELOG.md`: what changed in each version.
- `example/`: a small app that uses the package. Create it with `flutter create example`, then depend on your package with `path: ../`.

For images in the README, use full `https://` addresses to files in your repository.

### Step 5: Document and test

```dart
/// Formats [value] with South Asian digit grouping.
///
/// ```dart
/// formatAmount(1234567); // 12,34,567
/// ```
String formatAmount(num value) {
  // implementation
}
```

Comments with `///` become the API documentation on pub.dev.

```bash
dart format .
flutter analyze
flutter test
```

### Step 6: Do a dry run

```bash
dart pub publish --dry-run
```

This checks the package and lists every file that would be uploaded, without publishing. Fix the warnings, and read the file list: there should be no keys, `.env` files or large test data.

### Step 7: Publish

**Warning:** publishing is permanent. You cannot delete a version, because other projects may depend on it. Within seven days you can *retract* a faulty version, which hides it from new projects but does not remove it.

```bash
dart pub publish
```

The first time, it opens a browser for you to log in. `flutter pub publish` does the same.

## Configuration Options Explained

**Version numbers** follow semantic versioning:

- `1.0.0` to `1.0.1`: a bug fix
- `1.0.0` to `1.1.0`: a new feature that breaks nothing
- `1.0.0` to `2.0.0`: a change that may break existing code

Projects that depend on `^1.0.0` get the first two automatically. A breaking change in a minor version will therefore break other people's builds.

**Translations:** if your project uses the `intl_utils` package to generate localisation code, run `dart run intl_utils:generate` and include the result.

**Files to leave out** go in `.gitignore`, or in `.pubignore` when Git should keep them but pub.dev should not.

## How to Verify the Package

Wait a few minutes after publishing, then use it like any other user, in a new project:

```bash
flutter create try_package
cd try_package
flutter pub add my_package
```

On pub.dev, open the **Scores** tab. It lists exactly what is missing in documentation, platform support and analysis.

## Common Errors and Troubleshooting

**"Version 1.0.0 of package my_package already exists"**
Raise the version in `pubspec.yaml` and add a changelog entry.

**"You aren't an uploader for package"**
The name belongs to someone else, or you are logged in with another account. Run `dart pub logout` and try again.

**"modified files that are checked in Git"**
Commit your changes, so that the published version matches the repository.

**"Your package is too large"**
Exclude videos and large images with `.pubignore`, and link to them instead.

**Images are missing on pub.dev**
The address must lead to the raw image and must be public.

## Security Best Practices

- Read the dry run's file list every time. A published secret cannot be taken back.
- Turn on two-factor authentication for the Google account you use.
- For an organisation, publish under a verified publisher instead of a personal account.
- Keep the number of dependencies small. Your users inherit every one of them.

## Useful Related Commands

```bash
dart pub outdated        # check dependencies
dart doc .               # build the API documentation locally
dart fix --apply         # apply automatic fixes
```

## Conclusion

The template takes a minute. The README, example and tests take longer, and they are what makes people choose your package. Always do the dry run first.

## Related Articles

- [Rename a Flutter App and Change Its Package Name](./rename-flutter-app-and-package-name.md)
- [Sign a Flutter Android App for the Play Store](./sign-flutter-android-app-for-play-store.md)
