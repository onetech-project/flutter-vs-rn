# Performance Benchmarks

> **Note:** Fill in actual numbers by running both apps in **release/profile mode** on real/emulated devices.
> Instructions for each metric are included below.

## Test Devices

| Platform | Device | OS |
|---|---|---|
| Android | Pixel 6 Emulator (AVD) | Android 14 API 34 |
| iOS | iPhone 15 Simulator | iOS 17 |

---

## Results Table

| Metric | Flutter (Android) | RN (Android) | Flutter (iOS) | RN (iOS) | Notes |
|---|---|---|---|---|---|
| Cold start (ms) | — | — | — | — | Time from tap to first frame |
| Release APK/IPA size (MB) | — | — | — | — | Stripped release build |
| Avg FPS — SimpleAnim scroll | — | — | — | — | Target: 60 fps |
| Avg FPS — HeavyAnim scene | — | — | — | — | Target: 55+ fps |
| List scroll jank % | — | — | — | — | % frames > 16 ms |
| Peak memory — HeavyAnim (MB) | — | — | — | — | Android Profiler / Instruments |
| Memory at idle (MB) | — | — | — | — | Background idle |

---

## How to Measure

### Cold start — Android
```bash
# Flutter
adb shell am force-stop com.example.flutterApp
adb shell am start-activity -W -n com.example.flutterApp/.MainActivity

# React Native / Expo
adb shell am force-stop com.example.fluttervsnr
adb shell am start-activity -W -n com.example.fluttervsnr/.MainActivity
```
Read `TotalTime:` from output (ms).

### Cold start — iOS
```bash
# Launch app from cold (Xcode Instruments → App Launch template)
# Or: xcrun simctl launch --console <device-id> <bundle-id>
# Measure time from process start to first `viewDidAppear`
```

### Release APK size — Flutter
```bash
cd flutter_app
flutter build apk --release --split-per-abi
ls -lh build/app/outputs/flutter-apk/app-arm64-v8a-release.apk
```

### Release APK size — React Native / EAS
```bash
cd rn_app
npx eas build --platform android --profile production --local
# or: npx expo export --platform android  (JS bundle only)
```

### FPS measurement — Flutter
Enable the Performance Overlay: `Flutter Inspector → Toggle Performance Overlay`
Or add to `MaterialApp`:
```dart
showPerformanceOverlay: true,
```
Record GPU thread (upper bar) and UI thread (lower bar) for 10 s.

### FPS measurement — React Native (Reanimated)
```tsx
import { useFrameCallback } from 'react-native-reanimated';
// In HeavyAnimScreen, log frame timestamps to calculate average FPS
```
Or use Flipper → Hermes Profiler on Android.

### List scroll jank — Android
```bash
adb shell dumpsys gfxinfo <package> reset
# Scroll the list for 10 seconds
adb shell dumpsys gfxinfo <package> | grep "Janky frames"
```

### Memory — Android Studio
1. Open Android Studio → Profiler
2. Select process → Memory tab
3. Record while navigating to HeavyAnim screen
4. Note peak RSS

---

## Expected Characteristics (based on framework design)

| Characteristic | Flutter | React Native |
|---|---|---|
| Animation thread | Dedicated Raster thread (Impeller) | JS → Native bridge (or JSI worklets) |
| Canvas rendering | Skia / Impeller (always GPU) | Yoga + native views (or Skia via library) |
| JS thread blocking | N/A (no JS) | Can block non-worklet animations |
| Startup overhead | Dart VM warm-up | Hermes JS engine warm-up |
| List recycling | `SliverList` recycler | `FlashList` (RecyclerListView) |
