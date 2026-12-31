#!/usr/bin/env bash
# Puts a new version of Phoenix live on AWS. The pipeline runs this. You don't have to.
#   ./release.sh IMAGE RELEASE_NAME COPIES
set -euo pipefail
export AWS_PAGER=""
IMAGE="$1"; RELEASE="$2"; COPIES="${3:-2}"

echo "1. Read the recipe that's running now"
aws ecs describe-task-definition --task-definition phoenix --query taskDefinition --output json > now.json

echo "2. Write a new one, with the new image in it"
jq --arg image "$IMAGE" --arg release "$RELEASE" '
  .containerDefinitions[0].image = $image
  | .containerDefinitions[0].environment |= map(if .name == "RELEASE" then .value = $release else . end)
  | {family, networkMode, cpu, memory, requiresCompatibilities, executionRoleArn, taskRoleArn, containerDefinitions}
' now.json > next.json
NEW="$(aws ecs register-task-definition --cli-input-json file://next.json --query taskDefinition.taskDefinitionArn --output text)"
rm -f now.json next.json
echo "   $NEW"

echo "3. Ask ECS to start the new copies, and only stop the old ones once the new ones are healthy"
aws ecs update-service --cluster phoenix --service phoenix --task-definition "$NEW" --desired-count "$COPIES" > /dev/null

echo "4. Wait until the new copies are healthy (this takes a few minutes)"
# Each wait gives up after ten minutes. Two are enough for a good release, and for ECS to undo a bad one.
STABLE=yes
aws ecs wait services-stable --cluster phoenix --services phoenix || aws ecs wait services-stable --cluster phoenix --services phoenix || STABLE=no

LIVE="$(aws ecs describe-services --cluster phoenix --services phoenix --query 'services[0].taskDefinition' --output text)"
if [ "$LIVE" != "$NEW" ] || [ "$STABLE" = no ]; then
  if [ "$LIVE" != "$NEW" ]; then
    echo "❌ The new release never got healthy. ECS is using this one: $LIVE"
  else
    echo "❌ It's been twenty minutes, and ECS still can't say that the new copies are healthy. Don't count this as live."
  fi
  echo "   ECS says:"
  aws ecs describe-services --cluster phoenix --services phoenix --query 'services[0].events[:5].message' --output text | tr '\t' '\n' | sed 's/^/     /'
  exit 1
fi
echo "✅ Release $RELEASE is live"
