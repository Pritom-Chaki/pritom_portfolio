---
title: "Check Laptop Battery Health with powercfg on Windows"
slug: "windows-battery-report-powercfg"
description: "Create a Windows battery report with powercfg and calculate how much of the original battery capacity is left."
category: "Windows"
tags:
  - windows
  - battery
  - powercfg
  - laptop
difficulty: "Beginner"
published: false
createdAt: "2026-12-20"
updatedAt: "2026-12-20"
---

Windows can produce a detailed report on your laptop's battery, including how much of its original capacity is left. The tool is built in, free, and needs a single command. This guide creates the report and explains how to read it.

## What You Will Learn

- How to create the report and save it where you can find it
- How to calculate the health of your battery
- What the other sections tell you
- How to find out what is using power

## Prerequisites

- A laptop or tablet with a battery. A desktop computer shows no useful data

## Required Software and Environment

- Windows 10 or 11
- Command Prompt or PowerShell. The battery report does not need administrator rights
- Any web browser

## Step-by-Step Instructions

### Step 1: Open a terminal

Press the Windows key, type `cmd`, and press Enter.

### Step 2: Create the report

In Command Prompt:

```text
powercfg /batteryreport /output "%USERPROFILE%\battery-report.html"
```

In PowerShell:

```powershell
powercfg /batteryreport /output "$env:USERPROFILE\battery-report.html"
```

- `powercfg` is the Windows power settings tool.
- `/batteryreport` creates the battery report.
- `/output` sets the file to write. Without it, the file goes to the current directory, which is `C:\Windows\System32` in an administrator window and easy to lose.

### Step 3: Open it

In Command Prompt:

```text
start "" "%USERPROFILE%\battery-report.html"
```

In PowerShell:

```powershell
Invoke-Item "$env:USERPROFILE\battery-report.html"
```

### Step 4: Calculate the battery's health

Under **Installed batteries**, find two values:

- **Design capacity:** what the battery could hold when new
- **Full charge capacity:** what it can hold now

Divide the second by the first. For example, with a design capacity of 50,000 mWh and a full charge capacity of 41,000 mWh:

```text
41,000 / 50,000 = 0.82, so the battery has 82% of its original capacity
```

## Configuration Options Explained

The other sections of the report:

- **Cycle count:** how many full charges the battery has been through. Some laptops do not report it.
- **Recent usage:** when the computer was active, asleep, charging or on battery.
- **Battery capacity history:** how the full charge capacity has fallen over time. A steady, slow fall is normal. A sudden drop suggests a failing battery or a changed measurement.
- **Battery life estimates:** the expected running time, based on your real use. Compare the column for the current capacity with the one for the design capacity.

To cover a certain number of days in the usage sections:

```text
powercfg /batteryreport /duration 14 /output "%USERPROFILE%\battery-report.html"
```

## How to Verify the Report

The command prints the path of the saved file. At the top of the report, check the computer name and the time, to be sure you are not reading an old one.

## Common Errors and Troubleshooting

**"Unable to perform operation. An unexpected error has occurred"**
The path is wrong or not writable. Save to your own user folder, as shown.

**The report lists no battery**
Windows does not detect one. Open Device Manager, then **Batteries**, and look for warnings. On a desktop computer, this is expected.

**Full charge capacity is higher than design capacity**
This is common with new batteries, because the stated capacity is a minimum.

**The numbers jump up and down**
The battery's own measurement is an estimate. One full charge, followed by normal use down to a low level, often steadies it.

## Security Best Practices

- The report contains your computer's name, model and times of use. Remove these before posting it publicly.
- A swollen battery is dangerous, whatever the report says. If the case bulges or the touchpad lifts, stop using the laptop and have the battery replaced.
- Use parts approved by the manufacturer.

## Useful Related Commands

Run these in an administrator window:

```text
powercfg /energy /output "%USERPROFILE%\energy-report.html"
powercfg /sleepstudy /output "%USERPROFILE%\sleepstudy.html"
powercfg /requests
```

- `/energy` watches the system for 60 seconds and lists settings that waste power.
- `/sleepstudy` shows what drained the battery during sleep, on supported devices.
- `/requests` shows which programs are keeping the computer awake.

## Conclusion

One command tells you how worn your battery is. Save a report every few months, and you can see the trend before the battery becomes a problem.

## Related Articles

- [Debug Android Apps over Wi-Fi with ADB](../flutter-android/adb-wireless-debugging-android.md)
