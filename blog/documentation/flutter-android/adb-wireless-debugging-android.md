---
title: "Debug Android Apps over Wi-Fi with ADB"
slug: "adb-wireless-debugging-android"
description: "Run and debug Android or Flutter apps without a cable, using wireless pairing on Android 11+ or adb tcpip on older phones."
category: "Flutter & Android"
tags:
  - android
  - adb
  - flutter
  - debugging
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

A USB cable is inconvenient when you test on a real phone all day. Android can be debugged over Wi-Fi instead. This guide covers the modern method for Android 11 and newer, and the older one that needs a cable once.

## What You Will Learn

- How to pair a phone without any cable
- How to use the older `tcpip` method
- How to run a Flutter app over Wi-Fi
- How to switch it off again

## Prerequisites

- An Android phone with **Developer options** enabled. Open **Settings > About phone** and tap **Build number** seven times
- The phone and the computer on the same network

## Required Software and Environment

- `adb`, part of the Android SDK Platform Tools that Android Studio installs
- On Windows, it is usually at `C:\Users\you\AppData\Local\Android\Sdk\platform-tools`. Add that directory to `PATH`, or run the commands from there
- A data cable, for the older method only

Check it first:

```bash
adb version
```

## Step-by-Step Instructions

### Method 1: Pairing (Android 11 and newer)

**Step 1.** On the phone, open **Developer options > Wireless debugging**, and turn it on.

**Step 2.** Tap **Pair device with pairing code**. The phone shows a six-digit code, with an IP address and port.

**Step 3.** On the computer, use that address and port:

```bash
adb pair 192.168.1.50:37123
```

Enter the code when asked. Pairing is needed only once per computer.

**Step 4.** Close the dialog. The main Wireless debugging screen shows an address with a **different** port. Connect to that one:

```bash
adb connect 192.168.1.50:41234
```

The addresses here are examples. The port for connecting changes over time, so look at the phone each time. Often `adb` finds paired phones by itself, and this step is not needed.

### Method 2: tcpip (Android 10 and older)

**Step 1.** Turn on **USB debugging** in Developer options, connect the cable, and accept the question on the phone.

**Step 2.** Check the connection, then switch to network mode:

```bash
adb devices
adb tcpip 5555
```

`tcpip 5555` restarts the phone's debugging service on port 5555.

**Step 3.** Unplug the cable. Find the phone's IP address in its Wi-Fi settings, then connect:

```bash
adb connect 192.168.1.50:5555
```

After the phone restarts, you need the cable again for Step 2.

### Run your app

```bash
flutter devices
flutter run -d 192.168.1.50:5555
```

`-d` chooses the device, using the name from `flutter devices`. Hot reload works as usual. The first installation is slower than with a cable.

## Configuration Options Explained

- `adb pair` exchanges keys using the code and is protected by encryption. Use it whenever the phone supports it.
- `adb tcpip` opens a port without encryption. It is fine at home, but not on public networks.
- To avoid looking up the address each time, reserve a fixed IP address for the phone in your router.

## How to Verify the Connection

```bash
adb devices
```

```text
List of devices attached
192.168.1.50:5555    device
```

The word `device` means it is ready. `unauthorized` means you must accept the question on the phone, and `offline` means the connection was lost.

## Common Errors and Troubleshooting

**"failed to connect" or "connection timed out"**
Check that both are on the same network. Guest and office Wi-Fi networks often stop devices from seeing each other. A VPN on either side can also block it.

**"connection refused"**
The port is wrong. With Method 1, use the port from the main screen, not the pairing dialog. With Method 2, run `adb tcpip 5555` again.

**The device is "offline" or does not respond**
Restart the service:

```bash
adb kill-server
adb start-server
adb connect 192.168.1.50:5555
```

**"more than one device/emulator"**
Choose one: `adb -s 192.168.1.50:5555 install app.apk`.

**The connection drops when the screen turns off**
The phone is saving power on Wi-Fi. Turn on **Stay awake** in Developer options while it charges.

**"adb: unknown command pair"**
The Platform Tools are too old. Update them in Android Studio's SDK Manager.

## Security Best Practices

- Anyone with debugging access can install apps and read data. Turn wireless debugging off when you have finished.
- Do not use `adb tcpip` on public Wi-Fi.
- Accept debugging requests only from your own computers. **Revoke USB debugging authorizations** in Developer options removes all earlier approvals.

## Useful Related Commands

```bash
adb disconnect                  # end all network connections
adb usb                         # leave network mode
adb logcat                      # live device log
adb install -r app.apk          # install, keeping the app's data
```

## Conclusion

On Android 11 and newer, pair once and work without a cable from then on. On older phones, one `adb tcpip` command after each restart does the same.

## Related Articles

- [Sign a Flutter Android App for the Play Store](./sign-flutter-android-app-for-play-store.md)
- [Get SHA-1 and SHA-256 Fingerprints for Android Apps](./get-sha1-sha256-fingerprint-android.md)
