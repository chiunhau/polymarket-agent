export interface GameData {
  homeTeam: string;
  awayTeam: string;
  date: string;
  homeElo: number;
  awayElo: number;
  homeRecentForm: number; // Win % in last 10 games
  awayRecentForm: number;
  homeInjuries: number; // Impact score
  awayInjuries: number;
}

export class NbaStats {
  async getUpcomingGames(): Promise<GameData[]> {
    // TODO: Implement actual API call
    return [
      {
        homeTeam: "Lakers",
        awayTeam: "Warriors",
        date: new Date().toISOString(),
        homeElo: 1500,
        awayElo: 1520,
        homeRecentForm: 0.6,
        awayRecentForm: 0.7,
        homeInjuries: 0.1,
        awayInjuries: 0.0
      }
    ];
  }
}
