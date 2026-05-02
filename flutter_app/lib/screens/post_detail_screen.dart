import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../api/api_client.dart';
import '../models/post.dart';

class PostDetailScreen extends StatefulWidget {
  final int postId;
  const PostDetailScreen({super.key, required this.postId});

  @override
  State<PostDetailScreen> createState() => _PostDetailScreenState();
}

class _PostDetailScreenState extends State<PostDetailScreen> {
  Post? _post;
  bool _loading = true;
  String? _error;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    try {
      final post = await ApiClient().fetchPost(widget.postId);
      if (mounted) setState(() { _post = post; _loading = false; });
    } catch (e) {
      if (mounted) setState(() { _error = e.toString(); _loading = false; });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: Text('Post #${widget.postId}'),
        backgroundColor: Theme.of(context).colorScheme.inversePrimary,
        actions: [
          if (_post != null)
            IconButton(
              icon: const Icon(Icons.layers),
              tooltip: 'Open nested',
              onPressed: () => context.push('/nav/post/${widget.postId}/nested/child-1'),
            ),
          if (_post != null)
            IconButton(
              icon: const Icon(Icons.open_in_new),
              tooltip: 'Open modal',
              onPressed: () => _showModal(context),
            ),
        ],
      ),
      body: _buildBody(context),
    );
  }

  Widget _buildBody(BuildContext context) {
    if (_loading) return const Center(child: CircularProgressIndicator());
    if (_error != null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text('Error: $_error'),
            ElevatedButton(onPressed: _load, child: const Text('Retry')),
          ],
        ),
      );
    }
    final post = _post!;
    return SingleChildScrollView(
      padding: const EdgeInsets.all(20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(post.title, style: Theme.of(context).textTheme.headlineSmall),
          const SizedBox(height: 12),
          Text('User ID: ${post.userId}', style: Theme.of(context).textTheme.labelMedium),
          const SizedBox(height: 16),
          Text(post.body, style: Theme.of(context).textTheme.bodyMedium),
          const SizedBox(height: 32),
          FilledButton.icon(
            onPressed: () => context.push('/nav/post/${post.id}/nested/child-1'),
            icon: const Icon(Icons.subdirectory_arrow_right),
            label: const Text('Open nested route'),
          ),
        ],
      ),
    );
  }

  void _showModal(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(16)),
      ),
      builder: (_) => DraggableScrollableSheet(
        initialChildSize: 0.5,
        expand: false,
        builder: (_, sc) => Column(
          children: [
            Container(
              margin: const EdgeInsets.symmetric(vertical: 8),
              width: 40,
              height: 4,
              decoration: BoxDecoration(
                color: Colors.grey.shade400,
                borderRadius: BorderRadius.circular(2),
              ),
            ),
            const Padding(
              padding: EdgeInsets.all(20),
              child: Text('This is a modal bottom sheet route.'),
            ),
          ],
        ),
      ),
    );
  }
}
