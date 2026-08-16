#!/bin/bash
source .env

# Read the SQL file, split by breakpoint
IFS=''
content=$(cat src/lib/db/migrations/0000_gorgeous_tana_nile.sql)
statements=()
current=""

while read -r line; do
  if [[ "$line" == "--> statement-breakpoint" ]]; then
    statements+=("$current")
    current=""
  else
    current="$current
$line"
  fi
done <<< "$content"
statements+=("$current")

for stmt in "${statements[@]}"; do
  # escape quotes and newlines for json
  stmt_clean=$(echo "$stmt" | jq -Rs .)
  
  echo "Executing statement..."
  curl -s -X POST \
    -H "Content-Type: application/json" \
    -H "Neon-Connection-String: $DATABASE_URL_UNPOOLED" \
    -d "{\"query\": $stmt_clean}" \
    https://ep-royal-darkness-avqtygco.c-11.us-east-1.aws.neon.tech/sql
  echo ""
done
