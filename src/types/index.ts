export interface RollingPaper {
  id: string;
  slug: string;
  recipient_name: string;
  created_at: string;
}

export interface Message {
  id: string;
  rolling_paper_id: string;
  author_name: string;
  content: string;
  color: string;
  style: string;
  image_url: string | null;
  created_at: string;
}

export interface CreatePaperRequest {
  recipientName: string;
}

export interface CreatePaperResponse {
  slug: string;
}

export interface CreateMessageRequest {
  rollingPaperId: string;
  authorName: string;
  content: string;
  color: string;
  style: string;
  imageUrl?: string | null;
}

export interface CreateMessageResponse {
  id: string;
}

export interface ApiError {
  error: string;
}
