export interface User {
  id: number;
  name: string;
  email: string;
  total_points: number;
  total_study_minutes: number;
  current_streak_days: number;
  longest_streak_days: number;
  last_study_date: string | null;
  created_at: string;
}

export type SessionStatus = 'active' | 'paused' | 'completed' | 'abandoned';

export interface StudySession {
  id: number;
  topic: string | null;
  status: SessionStatus;
  started_at: string;
  ended_at: string | null;
  duration_seconds: number;
  duration_minutes: number;
  formatted_duration: string;
  points_earned: number;
  notes: string | null;
  created_at: string;
}

export type RewardCategory = 'general' | 'milestone' | 'streak' | 'special';

export interface Reward {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  category: RewardCategory;
  points_cost: number;
  required_minutes: number;
  is_active: boolean;
  claimed_count: number;
  is_claimed: boolean;
}

export interface UserReward {
  id: number;
  reward: Reward;
  points_spent: number;
  claimed_at: string;
}

export interface Stats {
  today_minutes: number;
  week_minutes: number;
  month_minutes: number;
  total_sessions: number;
  total_points: number;
  total_minutes: number;
  streak_days: number;
  longest_streak: number;
  top_topics: { topic: string; count: number; total_minutes: number }[];
  daily_breakdown: { date: string; total_minutes: number; session_count: number }[];
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
  links: { first: string; last: string; next: string | null; prev: string | null };
}

export interface SessionFilters {
  date_from?: string;
  date_to?: string;
  topic?: string;
  status?: SessionStatus;
  per_page?: number;
  page?: number;
}
