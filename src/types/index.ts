export type Language = 'te' | 'hi' | 'en';

export type SchemeCategory =
  | 'agriculture'
  | 'healthcare'
  | 'education'
  | 'housing'
  | 'financial_assistance'
  | 'welfare';

export type GovernmentLevel = 'central' | 'state';

export type AssistantStatus = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

export type EligibilityStatus =
  | 'potentially_eligible'
  | 'more_information_required'
  | 'criteria_not_matched';

export interface BackendScheme {
  scheme_id: string;
  scheme_name: string;
  description: string;
  category: SchemeCategory;
  government_level: GovernmentLevel;
  applicable_states: string[];
  target_beneficiaries: string;
  eligibility_conditions: string[];
  benefits: string;
  required_documents: string[];
  application_process: string;
  official_website: string;
  source_reference: string;
  source_verified: boolean;
  last_verified_date: string;
  supported_languages: string[];
}

export interface SchemeListResponse {
  total: number;
  page: number;
  limit: number;
  schemes: BackendScheme[];
}

export interface UserProfileInput {
  occupation: string;
  state: string;
  district: string;
  age_group: string;
  farmer_category?: string;
  income_range?: string;
  additional_information?: string;
}

export interface NormalizedUserProfile {
  occupation: string;
  state: string;
  district: string;
  age_group: string;
  farmer_category?: string | null;
  income_range?: string | null;
  additional_information?: string | null;
  privacy_notice: string;
}

export interface SchemeEligibilityResult {
  scheme_id: string;
  scheme_name: string;
  category: string;
  government_level: string;
  status: EligibilityStatus;
  reason: string;
  missing_information: string[];
  required_documents: string[];
  application_process: string;
  official_website: string;
  source_reference: string;
  source_verified: boolean;
}

export interface EligibilityCheckResponse {
  normalized_profile: NormalizedUserProfile;
  overall_status: EligibilityStatus;
  disclaimer: string;
  matched_schemes: SchemeEligibilityResult[];
}

export interface MatchedSchemeSummary {
  scheme_id: string;
  scheme_name: string;
  category: string;
  government_level: string;
  source_verified: boolean;
  official_website: string;
  recommendation_reason?: string | null;
  eligibility_status?: EligibilityStatus;
  missing_information?: string[];
  benefits?: string | null;
}

export interface ConversationContextSnapshot {
  state?: string | null;
  district?: string | null;
  occupation?: string | null;
  farmer_category?: string | null;
  age_group?: string | null;
  income_range?: string | null;
  education_level?: string | null;
  healthcare_need?: string | null;
  housing_area?: string | null;
  discussed_scheme_id?: string | null;
  current_intent: string;
}

export interface SchemeDetailExplanation {
  scheme_id: string;
  scheme_name: string;
  purpose: string;
  who_can_apply: string;
  main_benefits: string;
  eligibility_requirements: string[];
  required_documents: string[];
  application_steps: string;
  official_source: string;
  official_website: string;
  source_verified: boolean;
  verification_note: string;
}

export interface SchemeComparisonItem {
  scheme_id: string;
  scheme_name: string;
  purpose: string;
  target_beneficiaries: string;
  main_benefits: string;
  eligibility_conditions: string[];
  application_process: string;
  official_website: string;
  source_reference: string;
  source_verified: boolean;
}

export interface SchemeComparison {
  schemes: SchemeComparisonItem[];
  eligibility_differences: string[];
  official_references: string[];
}

export interface ConversationMessageResponse {
  session_id: string;
  response_message: string;
  detected_intent: string;
  language: Language;
  matched_schemes: MatchedSchemeSummary[];
  eligibility_status: EligibilityStatus;
  missing_information: string[];
  next_question?: string | null;
  official_sources: string[];
  context?: ConversationContextSnapshot | null;
  scheme_detail?: SchemeDetailExplanation | null;
  scheme_comparison?: SchemeComparison | null;
  is_clarification?: boolean;
}

export interface ConversationMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  language: Language;
  suggestedSchemeId?: string;
  matchedSchemes?: MatchedSchemeSummary[];
  officialSources?: string[];
  detectedIntent?: string;
  hasSpoken?: boolean;
  schemeDetail?: SchemeDetailExplanation | null;
  schemeComparison?: SchemeComparison | null;
}

export interface ConversationSession {
  id: string;
  backendSessionId?: string;
  title: string;
  language: Language;
  updatedAt: string;
  context?: ConversationContextSnapshot | null;
  messages: ConversationMessage[];
}

export interface ExampleQuestion {
  id: string;
  language: Language;
  languageLabel: string;
  question: string;
}

export interface QuickAccessCategory {
  id: 'farmers' | 'healthcare' | 'education' | 'financial';
  title: string;
  subtitle: string;
  schemeCountLabel: string;
  iconName: 'Sprout' | 'HeartPulse' | 'GraduationCap' | 'Wallet';
}

export interface HowItWorksStep {
  stepNumber: number;
  title: string;
  description: string;
  exampleNote: string;
  iconName: 'Mic' | 'SearchCheck' | 'ClipboardCheck';
}
