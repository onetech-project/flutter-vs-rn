# Flutter vs React Native — Head-to-Head Comparison

Two mirror-image apps — one Flutter, one React Native (Expo) — covering five comparison dimensions side-by-side on **Android + iOS**.

| App | Framework | Language | Nav | State | HTTP |
|---|---|---|---|---|---|
| `flutter_app/` | Flutter 3.27 | Dart 3.6 | go_router 14 | Riverpod 2 | Dio 5 |
| `rn_app/` | Expo SDK 54 / RN 0.81 | TypeScript 5 | expo-router 4 | React Query 5 | Axios 1 |

---

## Quick Start

### Flutter
```bash
cd flutter_app
flutter pub get
flutter run           # attach to a connected device/emulator
```

### React Native (Expo)
```bash
cd rn_app
npm install
npx expo start        # scan QR with Expo Go on device
# or: npx expo run:android / npx expo run:ios
```

---

## App Structure

Both apps have **four tabs** that map to the same scenario:

| Tab | Scenario | Screen name |
|---|---|---|
| Simple | Fetch + staggered fade/slide animation | `SimpleAnimScreen` |
| Heavy | 80-particle canvas + gesture dismiss cards | `HeavyAnimScreen` |
| List | Infinite scroll image list (Picsum) | `ListScreen` |
| Nav | Stack navigation + deep link `app://post/:id` | `NavigationScreen` |

---

## Scenario 1 — Learning Curves

> Full comparison: [docs/learning-curve.md](docs/learning-curve.md)

**TL;DR**
- Expo wins on **setup speed** (~3 min vs ~15 min).
- TypeScript wins on **day-1 familiarity** for web developers.
- Dart wins on **sound null safety** and compile-time correctness.
- Flutter wins on **stateful hot reload** DX.
- expo-router wins on **navigation convention** (file-system routing).

---

## Scenario 2 — Simple Animation + API Fetch

`GET https://jsonplaceholder.typicode.com/posts` → 100 cards with staggered entry animation + pull-to-refresh.

### Flutter — `flutter_animate` DSL
```dart
// flutter_app/lib/screens/simple_anim_screen.dart
return _PostCard(post: post)
    .animate(delay: Duration(milliseconds: index * 30))
    .fadeIn(duration: 300.ms)
    .slideY(begin: 0.3, end: 0, duration: 300.ms, curve: Curves.easeOut);
```

### React Native — Reanimated `entering` prop
```tsx
// rn_app/app/(tabs)/simple.tsx
<Animated.View
  entering={FadeInDown.delay(index * 30).duration(300)}
>
  <PostCard post={item} />
</Animated.View>
```

**Key difference:** Flutter's `flutter_animate` uses a method-chain DSL on any widget. Reanimated uses an `entering`/`exiting` prop on `Animated.View` — equally readable but coupled to the component tree.

---

## Scenario 3 — Heavy Animation + API Fetch

80-particle animated background (60 fps) + gesture-driven dismissible cards.

### Flutter — `CustomPainter` + `Ticker`
```dart
// flutter_app/lib/screens/heavy_anim_screen.dart
class _ParticlePainter extends CustomPainter {
  @override
  void paint(Canvas canvas, Size size) {
    // animated gradient rect + 80 particle circles
    final gradient = LinearGradient(...);
    canvas.drawRect(rect, Paint()..shader = gradient.createShader(rect));
    for (final p in particles) {
      canvas.drawCircle(Offset(p.x * size.width, p.y * size.height), p.radius, paint);
    }
  }
  @override
  bool shouldRepaint(_ParticlePainter old) => true;
}
```

### React Native — Reanimated worklets + Gesture Handler
```tsx
// rn_app/app/(tabs)/heavy.tsx
const panGesture = Gesture.Pan()
  .onUpdate((e) => { translateX.value = e.translationX; })
  .onEnd((e) => {
    if (Math.abs(e.translationX) > 120) {
      translateX.value = withTiming(e.translationX > 0 ? SCREEN_W : -SCREEN_W);
    } else {
      translateX.value = withSpring(0, { damping: 15, stiffness: 200 });
    }
  });
```

**Key difference:** Flutter's `CustomPainter` runs on the Raster thread (GPU) — no JS bridge latency. RN's Reanimated worklets run on the UI thread via JSI, but the canvas rendering still goes through native views (not GPU-direct unless Skia is used).

---

## Scenario 4 — List Rendering

`GET https://picsum.photos/v2/list` — infinite scroll to 300 items, 64×64 thumbnails.

### Flutter — `ListView.builder` + `cached_network_image`
```dart
// flutter_app/lib/screens/list_screen.dart
ListView.builder(
  controller: _scrollController,
  itemCount: _photos.length + (_loading ? 1 : 0),
  itemBuilder: (context, index) {
    if (index == _photos.length) return LoadingIndicator();
    return _PhotoTile(photo: _photos[index]);
  },
)
```

### React Native — `FlashList` + `expo-image`
```tsx
// rn_app/app/(tabs)/list.tsx
<FlashList
  data={allPhotos}
  keyExtractor={(item) => item.id}
  renderItem={({ item }) => <PhotoTile photo={item} />}
  estimatedItemSize={88}
  onEndReached={loadMore}
  onEndReachedThreshold={0.5}
/>
// vs FlatList (React Native core — no recycling optimisation):
// <FlatList data={...} renderItem={...} />
```

**Key difference:** `FlashList` recycles native view holders (like Android RecyclerView) — dramatically fewer blank frames on fast scrolling versus `FlatList`. Flutter's `ListView.builder` also recycles, but uses a single rendering layer (no bridge).

---

## Scenario 5 — Navigation

Stack + tabs + deep link: `app://post/42` opens Post Detail directly.

### Flutter — `go_router` (declarative)
```dart
// flutter_app/lib/router.dart
GoRoute(
  path: '/nav/post/:id',
  builder: (_, state) => PostDetailScreen(
    postId: int.parse(state.pathParameters['id']!),
  ),
  routes: [
    GoRoute(
      path: 'nested/:childId',
      builder: (_, state) => NestedScreen(...),
    ),
  ],
)
// Deep link: configure android:scheme / ios CFBundleURLSchemes
```

### React Native — `expo-router` (file-system)
```
app/
  post/
    [id].tsx            → /post/:id
    [id]/nested/
      [childId].tsx     → /post/:id/nested/:childId
```
```json
// app.json — deep link auto-configured
{ "expo": { "scheme": "app" } }
```

**Key difference:** expo-router requires zero route registration — adding a file creates a route. go_router requires explicit registration but gives full type-safe control.

**Test deep link on Android:**
```bash
adb shell am start -W -a android.intent.action.VIEW -d "app://post/42"
```

**Test deep link on iOS:**
```bash
xcrun simctl openurl booted "app://post/42"
```

---

## Performance Summary

> See [docs/benchmarks.md](docs/benchmarks.md) for measurement instructions and results table.

| Dimension | Flutter | React Native | Notes |
|---|---|---|---|
| Animation thread | Raster (GPU) | UI thread (JSI worklets) | Flutter has no JS overhead |
| List recycling | SliverList built-in | FlashList (opt-in) | FlatList has no recycling |
| Cold start | ~800–1200 ms | ~1200–2000 ms | Dart AOT vs Hermes JIT |
| Bundle size | ~8–12 MB | ~20–40 MB (Hermes + assets) | Highly variable |
| GPU rendering | Impeller (Metal/Vulkan) | RN Views + Skia (opt-in) | — |

---

## Final Scorecard

| Dimension | Winner | Runner-up |
|---|---|---|
| Setup / DX | React Native (Expo) | Flutter |
| Language safety | Flutter (Dart) | React Native (TypeScript) |
| Animation performance | Flutter | React Native (Reanimated) |
| List performance | Tie (FlashList ≈ ListView.builder) | — |
| Navigation simplicity | React Native (expo-router) | Flutter (go_router) |
| Ecosystem / libraries | React Native (npm) | Flutter (pub.dev) |
| Cold start / bundle size | Flutter | React Native |
| Web support | Tie | — |
| **Best for JS/web devs** | **React Native** | — |
| **Best for native/desktop devs** | **Flutter** | — |

---

## Docs

- [Shared API contract](shared/api.md)
- [Learning curve deep-dive](docs/learning-curve.md)
- [Performance benchmarks](docs/benchmarks.md)
- Screen recordings: `docs/gifs/` *(populate after recording)*
