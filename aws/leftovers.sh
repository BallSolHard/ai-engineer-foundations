#!/usr/bin/env bash
# Looks for anything from this course that's still alive in your AWS account.
# It only looks. It never deletes anything.
set -u
export AWS_PAGER=""
REGION="${AWS_REGION:-us-east-1}"
export AWS_REGION="$REGION" AWS_DEFAULT_REGION="$REGION"

if ! account="$(aws sts get-caller-identity --query Account --output text 2>/dev/null)"; then
  echo "You're not signed in to AWS, so nothing was checked. Type: aws login"
  exit 2
fi

found=0
unsure=0
problem="$(mktemp)"
trap 'rm -f "$problem"' EXIT
look() { # name, what it costs, then the command that lists it
  local name="$1" cost="$2"; shift 2
  local list
  if ! list="$("$@" 2>"$problem")"; then
    case "$(cat "$problem")" in *ClusterNotFoundException*) return ;; esac # there's no cluster called phoenix, and that's fine
    echo "❓ Couldn't check: $name"
    unsure=1
    return
  fi
  list="$(echo "$list" | tr '\t' '\n' | sed '/^None$/d;/^$/d')"
  [ -z "$list" ] && return
  found=1
  echo "⚠️  $name ($cost)"
  echo "$list" | sed 's/^/     /'
}

echo "Looking in the account that ends in ${account: -4}, in $REGION..."
look "Load balancers" "about 3 cents an hour each, even with no visitors" aws elbv2 describe-load-balancers --region "$REGION" --query "LoadBalancers[?starts_with(LoadBalancerName,'phoenix')].LoadBalancerName" --output text
look "Copies of Phoenix" "about 2 cents an hour each" aws ecs describe-services --region "$REGION" --cluster phoenix --services phoenix --query "services[?status!='INACTIVE'].serviceName" --output text
look "Networks" "free, but delete them so you can start again" aws ec2 describe-vpcs --region "$REGION" --filters "Name=tag:Name,Values=phoenix*" --query "Vpcs[].VpcId" --output text
look "NAT gateways (all of them, not only ours)" "about 5 cents an hour each, plus data" aws ec2 describe-nat-gateways --region "$REGION" --filter Name=state,Values=available,pending --query "NatGateways[].NatGatewayId" --output text
look "Servers (all of them, not only ours)" "charged by the second" aws ec2 describe-instances --region "$REGION" --filters Name=instance-state-name,Values=running,pending --query "Reservations[].Instances[].InstanceId" --output text
look "Database tables" "close to nothing at this size" aws dynamodb list-tables --region "$REGION" --query "TableNames[?starts_with(@,'phoenix')]" --output text
look "Image stores" "a few cents a month" aws ecr describe-repositories --region "$REGION" --query "repositories[?starts_with(repositoryName,'phoenix')].repositoryName" --output text
look "Roles" "free, but delete them before you try again" aws iam list-roles --query "Roles[?starts_with(RoleName,'phoenix')].RoleName" --output text
look "S3 buckets" "close to nothing at this size" aws s3api list-buckets --query "Buckets[?starts_with(Name,'phoenix')].Name" --output text

echo
if [ "$unsure" = 1 ]; then
  echo "I couldn't check everything, so I can't promise that it's clean. Type aws login, then run this again. If it still says this, your user isn't allowed to look, so ask in the community."
  exit 2
elif [ "$found" = 0 ]; then
  echo "✅ I looked for everything in the list below, and none of it's there."
  echo "   Load balancers, copies of Phoenix, networks, NAT gateways, servers, tables, image stores, roles and buckets."
  echo "   Is that your practice account? Did you use another Region? Then look there too. And check your bill tomorrow."
else
  echo "Finished for the day? Then take them away:"
  echo "   The network and server that you made by hand:  npm run aws:clean"
  echo "   Your live Phoenix:                             npm run aws:down"
  echo "   The bucket that you made with Terraform:       cd infra/bucket, and then terraform destroy"
  echo "Only delete what you made. If something won't go, type npm run stuck."
  exit 1
fi
