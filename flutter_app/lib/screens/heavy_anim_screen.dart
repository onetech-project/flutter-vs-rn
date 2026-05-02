import 'dart:math';
import 'package:flutter/material.dart';
import 'package:flutter/scheduler.dart';
import 'package:flutter_animate/flutter_animate.dart';
import '../api/api_client.dart';
import '../models/post.dart';

class HeavyAnimScreen extends StatefulWidget {
  const HeavyAnimScreen({super.key});

  @override
  State<HeavyAnimScreen> createState() => _HeavyAnimScreenState();
}

class _HeavyAnimScreenState extends State<HeavyAnimScreen>
    with TickerProviderStateMixin {
  late final Ticker _ticker;
  double _t = 0;
  List<_Particle> _particles = [];

  List<Post> _posts = [];
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _particles = List.generate(80, (_) => _Particle.random());
    _ticker = createTicker((elapsed) {
      setState(() {
        _t = elapsed.inMilliseconds / 1000.0;
        for (final p in _particles) {
          p.update(0.016);
        }
      });
    })
      ..start();
    _loadPosts();
  }

  Future<void> _loadPosts() async {
    try {
      final posts = await ApiClient().fetchPosts();
      if (mounted) setState(() { _posts = posts.take(20).toList(); _loading = false; });
    } catch (_) {
      if (mounted) setState(() => _loading = false);
    }
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      extendBodyBehindAppBar: true,
      appBar: AppBar(
        title: const Text('Heavy Animation'),
        backgroundColor: Colors.transparent,
        foregroundColor: Colors.white,
        elevation: 0,
      ),
      body: Stack(
        children: [
          // Particle canvas fills screen
          CustomPaint(
            painter: _ParticlePainter(_particles, _t),
            child: const SizedBox.expand(),
          ),
          // Foreground content
          SafeArea(
            child: _loading
                ? const Center(child: CircularProgressIndicator(color: Colors.white))
                : ListView.builder(
                    padding: const EdgeInsets.fromLTRB(12, 8, 12, 12),
                    itemCount: _posts.length,
                    itemBuilder: (context, index) {
                      return _DismissibleCard(post: _posts[index], index: index);
                    },
                  ),
          ),
        ],
      ),
    );
  }
}

// ── Particle ────────────────────────────────────────────────────────────────

class _Particle {
  double x, y, vx, vy, radius;
  Color color;

  _Particle({
    required this.x,
    required this.y,
    required this.vx,
    required this.vy,
    required this.radius,
    required this.color,
  });

  factory _Particle.random() {
    final rnd = Random();
    final hue = rnd.nextDouble() * 360;
    return _Particle(
      x: rnd.nextDouble(),
      y: rnd.nextDouble(),
      vx: (rnd.nextDouble() - 0.5) * 0.002,
      vy: (rnd.nextDouble() - 0.5) * 0.002,
      radius: rnd.nextDouble() * 3 + 1,
      color: HSVColor.fromAHSV(0.7, hue, 0.8, 1.0).toColor(),
    );
  }

  void update(double dt) {
    x += vx;
    y += vy;
    if (x < 0 || x > 1) vx = -vx;
    if (y < 0 || y > 1) vy = -vy;
  }
}

class _ParticlePainter extends CustomPainter {
  final List<_Particle> particles;
  final double t;

  _ParticlePainter(this.particles, this.t);

  @override
  void paint(Canvas canvas, Size size) {
    // Animated gradient background
    final angle = t * 0.5;
    final rect = Offset.zero & size;
    final gradient = LinearGradient(
      begin: Alignment(cos(angle), sin(angle)),
      end: Alignment(-cos(angle), -sin(angle)),
      colors: const [Color(0xFF1A1A2E), Color(0xFF16213E), Color(0xFF0F3460)],
    );
    canvas.drawRect(rect, Paint()..shader = gradient.createShader(rect));

    // Draw particles
    for (final p in particles) {
      canvas.drawCircle(
        Offset(p.x * size.width, p.y * size.height),
        p.radius,
        Paint()..color = p.color,
      );
    }
  }

  @override
  bool shouldRepaint(_ParticlePainter old) => true;
}

// ── Dismissible card ────────────────────────────────────────────────────────

class _DismissibleCard extends StatefulWidget {
  final Post post;
  final int index;
  const _DismissibleCard({required this.post, required this.index});

  @override
  State<_DismissibleCard> createState() => _DismissibleCardState();
}

class _DismissibleCardState extends State<_DismissibleCard>
    with SingleTickerProviderStateMixin {
  late final AnimationController _ctrl;
  double _dragX = 0;

  @override
  void initState() {
    super.initState();
    _ctrl = AnimationController(vsync: this, duration: 300.ms);
  }

  @override
  void dispose() {
    _ctrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onHorizontalDragUpdate: (d) => setState(() => _dragX += d.delta.dx),
      onHorizontalDragEnd: (_) {
        if (_dragX.abs() > 120) {
          // Dismiss
          setState(() => _dragX = _dragX.sign * 400);
        } else {
          // Spring back
          setState(() => _dragX = 0);
        }
      },
      child: AnimatedContainer(
        duration: 300.ms,
        curve: Curves.elasticOut,
        transform: Matrix4.translationValues(_dragX, 0, 0),
        child: Card(
          color: Colors.white.withValues(alpha: 0.12),
          margin: const EdgeInsets.only(bottom: 8),
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Row(
              children: [
                CircleAvatar(
                  backgroundColor: Colors.indigo.shade700,
                  child: Text(
                    '${widget.post.id}',
                    style: const TextStyle(color: Colors.white, fontSize: 11),
                  ),
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Text(
                    widget.post.title,
                    style: const TextStyle(color: Colors.white, fontWeight: FontWeight.w500),
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                  ),
                ),
              ],
            ),
          ),
        )
            .animate(delay: Duration(milliseconds: widget.index * 40))
            .fadeIn(duration: 400.ms)
            .scale(begin: const Offset(0.85, 0.85), end: const Offset(1, 1)),
      ),
    );
  }
}
