// ── Pagination ────────────────────────────────────────────────────────────────

export interface Paginated<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

export interface PaginationParams {
  limit?: number;
  offset?: number;
}

// ── Auth ──────────────────────────────────────────────────────────────────────

export type Role = "super_admin" | "platform_admin" | "club_manager";

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  is_active: boolean;
  club_ids?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface Invite {
  id: string;
  email: string;
  full_name: string;
  role: Role;
  club_ids: string[];
  expires_at: string;
  invited_by: string | null;
  accepted_at: string | null;
  created_at: string;
  invite_url?: string | null;
  email_sent?: boolean;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

// ── Clubs ─────────────────────────────────────────────────────────────────────

export interface Club {
  id: string;
  name: string;
  short_name: string | null;
  logo_url: string | null;
  home_ground: string | null;
  founded_year: number | null;
  description: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// ── Players ───────────────────────────────────────────────────────────────────

export type Position = "goalkeeper" | "defender" | "midfielder" | "forward";
export type PreferredFoot = "left" | "right" | "both";

export interface Player {
  id: string;
  club_id: string | null;
  club_name: string | null;
  club_logo_url: string | null;
  full_name: string;
  position: Position | null;
  jersey_number: number | null;
  date_of_birth: string | null;
  nationality: string;
  photo_url: string | null;
  height_cm: number | null;
  preferred_foot: PreferredFoot | null;
  bio: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PlayerStats {
  goals: number;
  assists: number;
  own_goals: number;
  yellow_cards: number;
  red_cards: number;
  penalties: number;
}

export interface PlayerTournamentStats extends PlayerStats {
  tournament_id: string;
  tournament_name: string;
  season: string;
}

export interface PlayerProfile extends Player {
  career_totals: PlayerStats;
  tournament_stats: PlayerTournamentStats[];
}

// ── Tournaments ───────────────────────────────────────────────────────────────

export type TournamentStatus = "upcoming" | "active" | "completed";
export type RulesetPreset = "grassroots" | "cup_formal" | "custom";

export interface RulesetConfig {
  preset: RulesetPreset;
  second_yellow_policy?: "warn" | "auto_red";
  events_after_ft?: "allow_with_warning" | "block";
  max_substitutions?: number | null;
  require_player_on_events?: boolean;
  clock_transitions?: "flexible" | "strict";
  duplicate_event_window_ms?: number;
}

export interface MatchRuleset {
  preset: RulesetPreset;
  second_yellow_policy: "warn" | "auto_red";
  events_after_ft: "allow_with_warning" | "block";
  max_substitutions: number | null;
  require_player_on_events: boolean;
  clock_transitions: "flexible" | "strict";
  duplicate_event_window_ms: number;
}

export interface Tournament {
  id: string;
  name: string;
  season: string;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  status: TournamentStatus;
  logo_url: string | null;
  is_current: boolean;
  ruleset: RulesetConfig;
  club_count: number;
  created_at: string;
  updated_at: string;
}

// ── Fixtures ──────────────────────────────────────────────────────────────────

export type FixtureStatus =
  | "scheduled"
  | "live"
  | "completed"
  | "postponed"
  | "cancelled";

export type MatchPeriod =
  | "first_half"
  | "half_time"
  | "second_half"
  | "full_time";

export type ClockAction =
  | "start_1h"
  | "ht"
  | "start_2h"
  | "ft"
  | "nudge"
  | "set_stoppage";

export interface ClubSummary {
  id: string;
  name: string;
  short_name: string | null;
  logo_url: string | null;
}

export interface GoalScorer {
  player_name: string | null;
  minute: number;
  extra_time_minute: number | null;
  is_own_goal: boolean;
  club_id: string;
}

export interface Fixture {
  id: string;
  tournament_id: string;
  tournament_name: string;
  home_club: ClubSummary;
  away_club: ClubSummary;
  match_date: string;
  match_time: string | null;
  venue: string | null;
  round: string | null;
  status: FixtureStatus;
  home_score: number;
  away_score: number;
  period: MatchPeriod | null;
  period_started_at: string | null;
  period_base_minute: number;
  stoppage_minutes: number | null;
  clock_minute: number | null;
  clock_label: string | null;
  ruleset_snapshot: MatchRuleset | null;
  goal_scorers: { home: GoalScorer[]; away: GoalScorer[] };
  created_at: string;
  updated_at: string;
}

// ── Match Events ──────────────────────────────────────────────────────────────

export type EventType =
  | "goal"
  | "own_goal"
  | "yellow_card"
  | "red_card"
  | "substitution_in"
  | "substitution_out"
  | "penalty_scored"
  | "penalty_missed";

export interface MatchEvent {
  id: string;
  fixture_id: string;
  client_event_id: string | null;
  source_event_id: string | null;
  player_id: string | null;
  player_name: string | null;
  club_id: string | null;
  club_name: string | null;
  event_type: EventType;
  minute: number;
  extra_time_minute: number | null;
  description: string | null;
  created_at: string;
}

export interface AuditEntry {
  id: string;
  actor_user_id: string | null;
  actor_name: string | null;
  actor_role: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  fixture_id: string | null;
  club_id: string | null;
  before_data: unknown;
  after_data: unknown;
  reason: string | null;
  ruleset: unknown;
  request_id: string | null;
  created_at: string;
}

// ── Standings ─────────────────────────────────────────────────────────────────

export interface StandingRow {
  position: number;
  club_id: string;
  club_name: string;
  club_short_name: string | null;
  club_logo_url: string | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
}

export interface Standings {
  tournament_id: string;
  tournament_name: string;
  season: string;
  table: StandingRow[];
}

// ── News ──────────────────────────────────────────────────────────────────────

export interface NewsArticle {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string | null;
  image_url: string | null;
  author_id: string | null;
  author_name: string | null;
  is_published: boolean;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

// ── WebSocket payloads ────────────────────────────────────────────────────────

export interface WsInitPayload {
  type: "init";
  fixture: Fixture;
  events: MatchEvent[];
  server_time?: string;
}

export interface WsEventPayload {
  type: "event";
  event: MatchEvent;
  score: { home: number; away: number };
  status?: string;
  fixture?: Fixture;
  server_time?: string;
}

export interface WsScorePayload {
  type: "score_update";
  score: { home: number; away: number };
  fixture?: Fixture;
  server_time?: string;
}

export interface WsClockPayload {
  type: "clock_update";
  fixture: Fixture;
  server_time?: string;
}

export interface WsHeartbeatPayload {
  type: "heartbeat";
  server_time?: string;
}

export type WsPayload =
  | WsInitPayload
  | WsEventPayload
  | WsScorePayload
  | WsClockPayload
  | WsHeartbeatPayload;

// ── Lineups ───────────────────────────────────────────────────────────────────

export interface LineupPlayer {
  player_id: string;
  full_name: string;
  jersey_number: number | null;
  photo_url: string | null;
  position: Position | null;
  slot_key: string;
  slot_label: string;
  x: number;
  y: number;
  offset_x: number;
  offset_y: number;
  is_starter: boolean;
}

export interface Lineup {
  id: string;
  fixture_id: string;
  club_id: string;
  club_name: string;
  club_short_name: string | null;
  club_logo_url: string | null;
  formation: string;
  players: LineupPlayer[];
  updated_at: string;
}

export interface FixtureLineups {
  fixture_id: string;
  home: Lineup | null;
  away: Lineup | null;
}

export interface LineupPlayerInput {
  player_id: string;
  slot_key: string;
  offset_x?: number;
  offset_y?: number;
}
