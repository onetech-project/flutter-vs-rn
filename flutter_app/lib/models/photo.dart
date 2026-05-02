class Photo {
  final String id;
  final String author;
  final int width;
  final int height;
  final String url;
  final String downloadUrl;

  const Photo({
    required this.id,
    required this.author,
    required this.width,
    required this.height,
    required this.url,
    required this.downloadUrl,
  });

  factory Photo.fromJson(Map<String, dynamic> json) => Photo(
        id: json['id'] as String,
        author: json['author'] as String,
        width: json['width'] as int,
        height: json['height'] as int,
        url: json['url'] as String,
        downloadUrl: json['download_url'] as String,
      );

  String get thumbnailUrl => 'https://picsum.photos/id/$id/200/200';
}
