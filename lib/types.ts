export type Category =
  | 'All'
  | 'AI'
  | 'Robotics'
  | 'Startups'
  | 'BigTech'
  | 'Cybersecurity'
  | 'EmergingTech';

export interface Engagement {
  views: number;
  shares: number;
  bookmarks: number;
}

export interface Article {
  id: string;
  title: string;
  description: string;
  link: string;
  image: string | null;
  author: string | null;
  source: string;
  publishedAt: number;
  category: Exclude<Category, 'All'>;
  tags: string[];
  engagement?: Engagement;
}
