# Learning Curve Comparison

## 1. Language

| Dimension | Flutter (Dart) | React Native (TypeScript) |
|---|---|---|
| Typing | Sound null-safety, strong static typing | Optional — TypeScript adds types on top of JS |
| Paradigm | OOP + widget composition | Functional (hooks) + JSX composition |
| Familiarity | New language for most devs | Familiar to web/JS devs |
| Ecosystem | pub.dev (~40k packages) | npm (~2.5M packages) |
| Dart version | Dart 3.x | TypeScript 5.x |

**Verdict:** Dart is clean and easy to learn, but TypeScript wins on day-1 familiarity for web devs.

---

## 2. Tooling Setup

### Flutter
```bash
# 1. Download and extract Flutter SDK (~750 MB)
curl -L -o flutter.tar.xz https://storage.googleapis.com/flutter_infra_release/...
tar xf flutter.tar.xz
export PATH="$PATH:/usr/local/flutter/bin"

# 2. Verify and accept licenses
flutter doctor
flutter doctor --android-licenses

# 3. Create project
flutter create flutter_app --platforms android,ios
cd flutter_app && flutter pub get
```
Steps: 4-5. Time to first `flutter run`: ~15 min (first time, JDK/Gradle).

### React Native (Expo)
```bash
# 1. Node.js + npm required (usually already installed)
npx create-expo-app rn_app --template blank-typescript
cd rn_app && npm install

# 2. Install Expo Go on device, scan QR
npx expo start
```
Steps: 2-3. Time to first app on device: ~3 min (via Expo Go).

**Verdict:** Expo wins on setup speed. Flutter requires installing a separate SDK and Android licenses.

---

## 3. Hot Reload / DX

| Feature | Flutter | React Native (Expo) |
|---|---|---|
| Hot Reload | Stateful hot reload (keeps state) | Fast Refresh (resets component tree) |
| Hot Restart | Supported | Supported |
| Error display | Red overlay in app | LogBox overlay + terminal |
| IDE support | VS Code extension, Android Studio | VS Code Expo extension, WebStorm |
| Dev menu | Shake / `r`/`R` in terminal | Shake / `j` in Expo CLI |

**Verdict:** Flutter's stateful hot reload is slightly smoother; Expo's dev UX (QR scan, OTA updates) is more convenient.

---

## 4. Lines of Code (Simple Animation Screen)

| Metric | Flutter | React Native |
|---|---|---|
| Lines (screen file) | ~130 | ~105 |
| Lines (model) | ~20 | ~10 |
| Lines (API client) | ~30 | ~25 |
| Animation boilerplate | ~5 (flutter_animate DSL) | ~8 (Reanimated entering prop) |

**Verdict:** Roughly equal. Flutter uses slightly more boilerplate for theming/widget nesting; RN uses slightly more for StyleSheet definitions.

---

## 5. Navigation Boilerplate

### Flutter (`go_router`)
```dart
// router.dart — ShellRoute + nested GoRoutes
final router = GoRouter(
  initialLocation: '/simple',
  routes: [
    ShellRoute(
      builder: (context, state, child) => ScaffoldWithNavBar(child: child),
      routes: [
        GoRoute(path: '/simple', builder: (_, __) => const SimpleAnimScreen()),
        GoRoute(
          path: '/nav',
          builder: (_, __) => const NavigationScreen(),
          routes: [
            GoRoute(
              path: 'post/:id',
              builder: (_, state) => PostDetailScreen(
                postId: int.parse(state.pathParameters['id']!),
              ),
            ),
          ],
        ),
      ],
    ),
  ],
);
```
Configuration is explicit; deep linking via URI schemes configured in AndroidManifest / Info.plist.

### React Native (`expo-router`)
```
app/
  _layout.tsx         → Stack navigator root
  (tabs)/
    _layout.tsx       → Tab navigator
    simple.tsx        → /simple tab
    navigation.tsx    → /navigation tab
  post/
    [id].tsx          → /post/:id
    [id]/nested/
      [childId].tsx   → /post/:id/nested/:childId
```
File-system routing — no explicit route config. Deep links automatically map to file paths via the `scheme` in `app.json`.

**Verdict:** expo-router wins on convention-over-configuration. go_router wins on explicit control and type-safety.

---

## 6. State Management Complexity

| Scenario | Flutter (Riverpod) | React Native (React Query) |
|---|---|---|
| Async data fetch | `FutureProvider` / `AsyncNotifier` | `useQuery` hook |
| Caching | Manual with Riverpod cache | Built-in with staleTime |
| Optimistic updates | Manual | Built-in with `mutateAsync` |
| Error boundaries | Handled in AsyncValue | Handled in error state |

**Verdict:** React Query's API is simpler for server-state. Riverpod is more powerful for complex local state.

---

## 7. Type Safety

### Flutter (Dart) — compile-time null safety
```dart
Future<Post> fetchPost(int id) async {
  final res = await _dio.get('/posts/$id');
  return Post.fromJson(res.data as Map<String, dynamic>);
}
// Post.fromJson throws at runtime if field is missing
```

### React Native (TypeScript)
```typescript
export async function fetchPost(id: number): Promise<Post> {
  const { data } = await placeholderApi.get<Post>(`/posts/${id}`);
  return data; // axios generic doesn't validate at runtime
}
```

**Verdict:** Dart's null safety is enforced at compile time and runtime (sound type system). TypeScript's generics are erased — runtime safety requires a validation library (Zod, io-ts).

---

## Summary

| Dimension | Winner |
|---|---|
| Setup speed | React Native (Expo) |
| Language familiarity | React Native (TypeScript) |
| Hot reload DX | Flutter (stateful) |
| Navigation simplicity | React Native (expo-router) |
| Type safety | Flutter (Dart) |
| Package ecosystem | React Native (npm) |
| Overall for web devs | React Native |
| Overall for native devs | Flutter |
