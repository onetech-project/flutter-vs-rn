import 'package:dio/dio.dart';
import '../models/post.dart';
import '../models/photo.dart';

class ApiClient {
  static final ApiClient _instance = ApiClient._();
  factory ApiClient() => _instance;
  ApiClient._();

  final _dio = Dio(
    BaseOptions(
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 10),
    ),
  );

  Future<List<Post>> fetchPosts() async {
    final res = await _dio.get('https://jsonplaceholder.typicode.com/posts');
    return (res.data as List).map((e) => Post.fromJson(e as Map<String, dynamic>)).toList();
  }

  Future<Post> fetchPost(int id) async {
    final res = await _dio.get('https://jsonplaceholder.typicode.com/posts/$id');
    return Post.fromJson(res.data as Map<String, dynamic>);
  }

  Future<List<Photo>> fetchPhotos({int page = 1, int limit = 30}) async {
    final res = await _dio.get(
      'https://picsum.photos/v2/list',
      queryParameters: {'page': page, 'limit': limit},
    );
    return (res.data as List).map((e) => Photo.fromJson(e as Map<String, dynamic>)).toList();
  }
}
