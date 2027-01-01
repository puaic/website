export type CommunityStatistics = {
  founded: number | null;
  followers: number;
  globalRank: number | null;
  globalCompetition: string;
  nationalRank: number | null;
  nationalCompetition: string;
};
// The constitution records 2026 as the official establishment year.
// The president confirmed the approximate social community total.
export const defaultCommunityStats: CommunityStatistics = {
  founded: 2026, followers: 400, globalRank: null, globalCompetition: "",
  nationalRank: null, nationalCompetition: "",
};
export function communityStatistics(value?: CommunityStatistics): CommunityStatistics {
  return value ?? defaultCommunityStats;
}
