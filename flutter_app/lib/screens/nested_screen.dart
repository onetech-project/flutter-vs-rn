import 'package:flutter/material.dart';

class NestedScreen extends StatelessWidget {
  final int postId;
  final String childId;

  const NestedScreen({super.key, required this.postId, required this.childId});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Nested: $childId'),
        backgroundColor: Theme.of(context).colorScheme.inversePrimary,
      ),
      body: Center(
        child: Card(
          margin: const EdgeInsets.all(24),
          child: Padding(
            padding: const EdgeInsets.all(24),
            child: Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Icon(Icons.layers, size: 48, color: Theme.of(context).colorScheme.primary),
                const SizedBox(height: 16),
                Text('Deep nested route', style: Theme.of(context).textTheme.titleMedium),
                const SizedBox(height: 8),
                Text('Post ID: $postId', style: Theme.of(context).textTheme.bodySmall),
                Text('Child ID: $childId', style: Theme.of(context).textTheme.bodySmall),
                const SizedBox(height: 4),
                Text(
                  'Route: /nav/post/$postId/nested/$childId',
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        fontFamily: 'monospace',
                        color: Theme.of(context).colorScheme.secondary,
                      ),
                  textAlign: TextAlign.center,
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
