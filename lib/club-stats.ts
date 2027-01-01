export type ClubStatistics = {
  enabled: boolean;
  committee: number;
  members: number;
  events: number;
  membersPlus: boolean;
  eventsPlus: boolean;
};

// Club president's confirmed historical totals. These are not online verification counts.
export const defaultClubStats: ClubStatistics = {
  enabled: true,
  committee: 17,
  members: 60,
  events: 7,
  membersPlus: true,
  eventsPlus: true,
};

export function clubStatistics(value?: ClubStatistics): ClubStatistics {
  return value ?? defaultClubStats;
}
