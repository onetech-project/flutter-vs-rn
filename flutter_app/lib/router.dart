import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'screens/simple_anim_screen.dart';
import 'screens/heavy_anim_screen.dart';
import 'screens/list_screen.dart';
import 'screens/navigation_screen.dart';
import 'screens/post_detail_screen.dart';
import 'screens/nested_screen.dart';

final router = GoRouter(
  initialLocation: '/simple',
  routes: [
    ShellRoute(
      builder: (context, state, child) => ScaffoldWithNavBar(child: child),
      routes: [
        GoRoute(path: '/simple', builder: (_, __) => const SimpleAnimScreen()),
        GoRoute(path: '/heavy', builder: (_, __) => const HeavyAnimScreen()),
        GoRoute(path: '/list', builder: (_, __) => const ListScreen()),
        GoRoute(
          path: '/nav',
          builder: (_, __) => const NavigationScreen(),
          routes: [
            GoRoute(
              path: 'post/:id',
              builder: (_, state) => PostDetailScreen(
                postId: int.parse(state.pathParameters['id']!),
              ),
              routes: [
                GoRoute(
                  path: 'nested/:childId',
                  builder: (_, state) => NestedScreen(
                    postId: int.parse(state.pathParameters['id']!),
                    childId: state.pathParameters['childId']!,
                  ),
                ),
              ],
            ),
          ],
        ),
      ],
    ),
  ],
);

class ScaffoldWithNavBar extends StatelessWidget {
  final Widget child;
  const ScaffoldWithNavBar({super.key, required this.child});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: child,
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: _selectedIndex(context),
        onTap: (index) => _onTap(context, index),
        type: BottomNavigationBarType.fixed,
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.animation), label: 'Simple'),
          BottomNavigationBarItem(icon: Icon(Icons.auto_awesome), label: 'Heavy'),
          BottomNavigationBarItem(icon: Icon(Icons.list), label: 'List'),
          BottomNavigationBarItem(icon: Icon(Icons.navigation), label: 'Nav'),
        ],
      ),
    );
  }

  int _selectedIndex(BuildContext context) {
    final location = GoRouterState.of(context).uri.path;
    if (location.startsWith('/heavy')) return 1;
    if (location.startsWith('/list')) return 2;
    if (location.startsWith('/nav')) return 3;
    return 0;
  }

  void _onTap(BuildContext context, int index) {
    switch (index) {
      case 0: context.go('/simple');
      case 1: context.go('/heavy');
      case 2: context.go('/list');
      case 3: context.go('/nav');
    }
  }
}
