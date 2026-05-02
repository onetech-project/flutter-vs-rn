import axios from 'axios';
import type { Post, Photo } from '../models';

const placeholderApi = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com',
  timeout: 10_000,
});

const picsumApi = axios.create({
  baseURL: 'https://picsum.photos',
  timeout: 10_000,
});

export async function fetchPosts(): Promise<Post[]> {
  const { data } = await placeholderApi.get<Post[]>('/posts');
  return data;
}

export async function fetchPost(id: number): Promise<Post> {
  const { data } = await placeholderApi.get<Post>(`/posts/${id}`);
  return data;
}

export async function fetchPhotos(page = 1, limit = 30): Promise<Photo[]> {
  const { data } = await picsumApi.get<Photo[]>('/v2/list', {
    params: { page, limit },
  });
  return data;
}
