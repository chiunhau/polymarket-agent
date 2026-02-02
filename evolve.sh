#!/bin/bash

# 1. Run Evaluation (fetches scores, calculates Brier, finds failures)
echo "Running Evaluation..."
node dist/evaluate.js

# 2. Check if failure analysis exists
if [ -f "logs/failure_analysis.md" ]; then
    echo "Failure analysis found. Triggering Evolution..."
    
    # 3. Call Gemini Agent to read the analysis and update the config
    gemini "Read logs/failure_analysis.md and src/strategy/config.ts. 
    based on the failures, UPDATE the weights in src/strategy/config.ts to minimize future error.
    Keep the structure of the config file exactly the same, only change the numbers.
    Refer to the failure analysis for context.
    Increment the version number in config.ts.
    Do NOT delete any code. Just update values."
    
    echo "Evolution signal sent."
else
    echo "No failure analysis found. Skipping evolution."
fi
