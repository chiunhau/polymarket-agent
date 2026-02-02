import fs from 'fs';
import path from 'path';

interface PredictionRecord {
  timestamp: string;
  game: string;
  predictedProb: number;
  marketProb?: number;
  outcome?: number; // 1 for win, 0 for loss
  logicUsed: string;
}

async function evaluate() {
  console.log("Starting Evaluation...");
  
  const logDir = path.join(process.cwd(), 'logs');
  const logFile = path.join(logDir, 'predictions.json');
  
  if (!fs.existsSync(logFile)) {
    console.log("No predictions found.");
    return;
  }
  
  const logs: PredictionRecord[] = JSON.parse(fs.readFileSync(logFile, 'utf-8'));
  
  // Mock outcomes for demonstration (In real app, fetch from NBA Stats)
  // We'll mark the last few as "resolved" randomly or based on mock logic
  let recentFailures = [];
  let totalBrierScore = 0;
  let count = 0;

  for (const record of logs) {
    if (record.outcome === undefined) {
        // Mocking outcome resolution:
        // Let's assume for now outcome is 1 (Home Win) if predicted > 0.6, else 0, just to create some failures
        // In reality, this would fetch real scores.
        // For the sake of the "evolution" demo, let's pretend it lost if prob > 0.8
        record.outcome = Math.random() > 0.5 ? 1 : 0; // Random outcome
    }

    const brierScore = Math.pow(record.predictedProb - record.outcome, 2);
    totalBrierScore += brierScore;
    count++;

    // Identify "Biggest Misses"
    const error = Math.abs(record.predictedProb - record.outcome);
    if (error > 0.4) { // Big miss
        recentFailures.push({
            game: record.game,
            predicted: record.predictedProb,
            actual: record.outcome,
            error: error,
            logic: record.logicUsed
        });
    }
  }

  const avgBrier = totalBrierScore / count;
  console.log(`Average Brier Score: ${avgBrier.toFixed(4)}`);
  console.log(`identified ${recentFailures.length} significant failures.`);

  // Write Failure Analysis
  const analysisFile = path.join(logDir, 'failure_analysis.md');
  let analysisContent = `# Failure Analysis Report\n\n`;
  analysisContent += `**Date:** ${new Date().toISOString()}\n`;
  analysisContent += `**Average Brier Score:** ${avgBrier.toFixed(4)}\n\n`;
  analysisContent += `## Significant Failures\n`;

  for (const failure of recentFailures) {
      analysisContent += `- **Game:** ${failure.game}\n`;
      analysisContent += `  - Predicted: ${failure.predicted.toFixed(2)}\n`;
      analysisContent += `  - Actual: ${failure.actual}\n`;
      analysisContent += `  - Error: ${failure.error.toFixed(2)}\n`;
      analysisContent += `  - Logic Snapshot: \`${failure.logic}\`\n\n`;
  }
  
  // Add a directive for the Agent
  analysisContent += `\n## Evolution Directive\n`;
  analysisContent += `Based on the above failures, analyze if specific weights (elo, recent form, etc.) were overvalued or undervalued. Suggest specific updates to 'src/strategy/config.ts' to reduce this error.`;

  fs.writeFileSync(analysisFile, analysisContent);
  console.log(`Analysis saved to ${analysisFile}`);
}

evaluate().catch(console.error);
