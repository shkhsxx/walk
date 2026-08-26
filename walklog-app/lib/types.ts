export const MOODS = ["평온", "설렘", "그리움", "활기", "쓸쓸함"] as const;
export type Mood = (typeof MOODS)[number];

export interface WalkRecord {
  id: string;
  user_id: string;
  photo_url: string;
  lat: number;
  lng: number;
  caption: string;
  tags: string[];
  mood: Mood;
  captured_at: string;
  created_at: string;
}

export interface AnalyzePhotoResult {
  caption: string;
  tags: string[];
  mood: Mood;
}
