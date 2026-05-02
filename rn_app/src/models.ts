export interface Post {
  id: number;
  userId: number;
  title: string;
  body: string;
}

export interface Photo {
  id: string;
  author: string;
  width: number;
  height: number;
  url: string;
  download_url: string;
}

export function photoThumbnail(id: string): string {
  return `https://picsum.photos/id/${id}/200/200`;
}
