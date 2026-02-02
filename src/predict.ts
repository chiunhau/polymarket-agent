import { Polymarket } from './engine/polymarket.js';
import { NbaStats } from './engine/nba-stats.js';
import { STRATEGY_CONFIG } from './strategy/config.js';
import { SYSTEM_PROMPT } from './strategy/prompt.js';
import fs from 'fs';
import path from 'path';

async function main() {
  console.log("Starting NBA Prediction Agent...");
  console.log(`Using Strategy Version: ${STRATEGY_CONFIG.version}`);

  const polymarket = new Polymarket("mock-api-key");
  const nbaStats = new NbaStats();

  const games = await nbaStats.getUpcomingGames();

  for (const game of games) {
    console.log(`Analyzing game: ${game.homeTeam} vs ${game.awayTeam}`);

    // Apply Strategy (Simplified logic for now)
    const eloEdge = (game.homeElo - game.awayElo) / 200; // Normalize
    const formEdge = game.homeRecentForm - game.awayRecentForm;
    const injuryEdge = game.awayInjuries - game.homeInjuries; // Positive if away has more injuries

    const logicDetails = {
        elo: eloEdge,
        form: formEdge,
        injury: injuryEdge,
        homeCourt: 1 // Boolean-ish
    };

    const rawScore = 
      eloEdge * STRATEGY_CONFIG.weights.eloRating +
      formEdge * STRATEGY_CONFIG.weights.recentForm +
      injuryEdge * STRATEGY_CONFIG.weights.injuryImpact +
      1 * STRATEGY_CONFIG.weights.homeCourtAdvantage; // Simplified home court

    // Sigmoid or simple clamping for probability
    const predictedProb = 0.5 + (rawScore * 0.2); // Arbitrary scaling for demo
    const clampedProb = Math.min(Math.max(predictedProb, 0), 1);

    console.log(`Predicted Home Win Probability: ${clampedProb.toFixed(2)}`);

    // Log Prediction
    const predictionRecord = {
      timestamp: new Date().toISOString(),
      game: `${game.homeTeam} vs ${game.awayTeam}`,
      predictedProb: clampedProb,
      logicUsed: JSON.stringify(STRATEGY_CONFIG),
      features: game
    };

    // Ensure logs directory exists
    const logDir = path.join(process.cwd(), 'logs');
    if (!fs.existsSync(logDir)) {
      fs.mkdirSync(logDir);
    }

    const logFile = path.join(logDir, 'predictions.json');
    let logs = [];
    if (fs.existsSync(logFile)) {
        const content = fs.readFileSync(logFile, 'utf-8');
        if (content) {
            logs = JSON.parse(content);
        }
    }
    logs.push(predictionRecord);
    fs.writeFileSync(logFile, JSON.stringify(logs, null, 2));
    console.log(`Prediction saved to ${logFile}`);
  }
}

main().catch(console.error);
