import apiClient from '@/lib/api-client';
import type {
  PaginatedResponse,
  Reward,
  SessionFilters,
  Stats,
  StudySession,
  User,
  UserReward,
} from '@/types';

// ─── Auth ────────────────────────────────────────────────────────────────────

export const authApi = {
  register: (data: { name: string; email: string; password: string; password_confirmation: string }) =>
    apiClient.post<{ user: User; token: string }>('/register', data).then((r) => r.data),

  login: (data: { email: string; password: string }) =>
    apiClient.post<{ user: User; token: string }>('/login', data).then((r) => r.data),

  logout: () => apiClient.post('/logout').then((r) => r.data),

  me: () => apiClient.get<{ user: User }>('/me').then((r) => r.data.user),
};

// ─── Sessions ────────────────────────────────────────────────────────────────

export const sessionsApi = {
  list: (filters?: SessionFilters) =>
    apiClient.get<PaginatedResponse<StudySession>>('/sessions', { params: filters }).then((r) => r.data),

  active: () =>
    apiClient.get<{ session: StudySession | null }>('/sessions/active').then((r) => r.data.session),

  start: (topic?: string) =>
    apiClient.post<{ session: StudySession }>('/sessions', { topic }).then((r) => r.data.session),

  pause: (id: number) =>
    apiClient.put<{ session: StudySession }>(`/sessions/${id}`, { action: 'pause' }).then((r) => r.data.session),

  resume: (id: number) =>
    apiClient.put<{ session: StudySession }>(`/sessions/${id}`, { action: 'resume' }).then((r) => r.data.session),

  complete: (id: number, notes?: string) =>
    apiClient
      .put<{ session: StudySession }>(`/sessions/${id}`, { action: 'complete', notes })
      .then((r) => r.data.session),

  abandon: (id: number) =>
    apiClient.put<{ session: StudySession }>(`/sessions/${id}`, { action: 'abandon' }).then((r) => r.data.session),

  delete: (id: number) => apiClient.delete(`/sessions/${id}`).then((r) => r.data),
};

// ─── Rewards ─────────────────────────────────────────────────────────────────

export const rewardsApi = {
  list: () => apiClient.get<{ data: Reward[] }>('/rewards').then((r) => r.data.data),

  claim: (rewardId: number) =>
    apiClient
      .post<{ user_reward: UserReward; total_points: number }>(`/rewards/${rewardId}/claim`)
      .then((r) => r.data),

  myClaims: () => apiClient.get<{ data: UserReward[] }>('/my-rewards').then((r) => r.data.data),
};

// ─── Stats ───────────────────────────────────────────────────────────────────

export const statsApi = {
  summary: () => apiClient.get<Stats>('/stats').then((r) => r.data),
};
