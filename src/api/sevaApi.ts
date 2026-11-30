import { apiClient } from './client';
import type {
  BackendScheme,
  ConversationMessageResponse,
  EligibilityCheckResponse,
  Language,
  NormalizedUserProfile,
  SchemeListResponse,
  UserProfileInput,
} from '../types';

export interface SchemeSearchParams {
  q?: string;
  state?: string;
  category?: string;
  occupation?: string;
  page?: number;
  limit?: number;
}

export async function fetchHealth(): Promise<{ status: string; service: string; version: string }> {
  const { data } = await apiClient.get('/api/health');
  return data;
}

export async function fetchSchemes(page = 1, limit = 20): Promise<SchemeListResponse> {
  const { data } = await apiClient.get<SchemeListResponse>('/api/schemes', {
    params: { page, limit },
  });
  return data;
}

export async function searchSchemes(params: SchemeSearchParams): Promise<SchemeListResponse> {
  const cleanParams: Record<string, string | number> = {};
  if (params.q?.trim()) cleanParams.q = params.q.trim();
  if (params.state && params.state !== 'all') cleanParams.state = params.state;
  if (params.category && params.category !== 'all') cleanParams.category = params.category;
  if (params.occupation && params.occupation !== 'all') cleanParams.occupation = params.occupation;
  if (params.page) cleanParams.page = params.page;
  if (params.limit) cleanParams.limit = params.limit;

  const { data } = await apiClient.get<SchemeListResponse>('/api/schemes/search', {
    params: cleanParams,
  });
  return data;
}

export async function fetchSchemeById(schemeId: string): Promise<BackendScheme> {
  const { data } = await apiClient.get<BackendScheme>(`/api/schemes/${encodeURIComponent(schemeId)}`);
  return data;
}

export async function submitProfile(profile: UserProfileInput): Promise<NormalizedUserProfile> {
  const { data } = await apiClient.post<NormalizedUserProfile>('/api/profile', profile);
  return data;
}

export async function checkEligibility(
  profile: UserProfileInput,
  additionalInformation?: string
): Promise<EligibilityCheckResponse> {
  const { data } = await apiClient.post<EligibilityCheckResponse>('/api/eligibility/check', {
    profile,
    additional_information: additionalInformation || undefined,
  });
  return data;
}

export async function sendConversationMessage(payload: {
  session_id?: string;
  message: string;
  language?: Language;
}): Promise<ConversationMessageResponse> {
  const { data } = await apiClient.post<ConversationMessageResponse>(
    '/api/conversation/message',
    payload
  );
  return data;
}

export async function resetConversationSession(
  sessionId: string
): Promise<{ status: string; session_id: string }> {
  const { data } = await apiClient.post<{ status: string; session_id: string }>(
    '/api/conversation/reset',
    { session_id: sessionId }
  );
  return data;
}
