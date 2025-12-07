export interface Article {
  id: string;
  headline: string;
  summary: string;
  date: string;
  url: string;
  category: 'loss' | 'merger';
}

export type FetchStatus = 'idle' | 'loading' | 'success' | 'error';

export interface NewsState {
  items: Article[];
  status: FetchStatus;
  error?: string;
  lastUpdated?: Date;
}
