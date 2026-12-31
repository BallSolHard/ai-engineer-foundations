#!/usr/bin/env bash
# Checks that your computer is ready. Type: npm run doctor   (add 3 or 4 for those weeks)
week="${1:-1}"
ok=1
export AWS_PAGER="" AWS_REGION="${AWS_REGION:-us-east-1}" AWS_DEFAULT_REGION="${AWS_REGION:-us-east-1}"
good() { echo "✅ $1"; }
bad()  { echo "❌ $1"; echo "   $2"; ok=0; }

case "$PWD" in
  /mnt/*) bad "This folder is on your Windows drive" "Things run slowly and break here. Type cd ~ and clone your repository again inside Ubuntu." ;;
  *) good "The folder is in the right place" ;;
esac

if command -v node >/dev/null; then
  v="$(node -p 'process.versions.node')"
  if node -e 'const [a,b]=process.versions.node.split(".").map(Number); process.exit(a>22||(a===22&&b>=18)?0:1)'; then good "Node $v"; else bad "Node $v is too old" "You need 22.18 or newer. Go back to the Node step in the setup guide."; fi
else bad "Node isn't installed" "Go back to the Node step in the setup guide."; fi

if command -v git >/dev/null; then good "$(git --version)"; else bad "Git isn't installed" "Go back to the Git step in the setup guide."; fi
[ -n "$(git config user.name)" ] && [ -n "$(git config user.email)" ] && good "Git knows who you are" || bad "Git doesn't know who you are" "git config --global user.name \"Your Name\" and git config --global user.email you@example.com"

if [ "$week" -ge 3 ]; then
  if command -v aws >/dev/null; then
    good "$(aws --version 2>&1 | cut -d' ' -f1)"
    cli="$(aws --version 2>&1 | sed 's|^aws-cli/||; s| .*||')" # aws login arrived in 2.32
    node -e 'const [a,b]=process.argv[1].split(".").map(Number); process.exit(a>2||(a===2&&b>=32)?0:1)' "$cli" || bad "Your AWS CLI is too old for aws login" "Install the latest one: go back to the AWS setup guide."
    if who="$(aws sts get-caller-identity --query Arn --output text 2>/dev/null)"; then
      case "$who" in *:root) bad "You're signed in as the root user" "Sign out, and sign in as the admin user you made in the AWS setup guide." ;; *) good "Signed in to AWS" ;; esac
    else bad "You're not signed in to AWS" "Type: aws login"; fi
  else bad "The AWS CLI isn't installed" "Go to the AWS setup guide."; fi
fi
if [ "$week" -ge 4 ]; then
  command -v gh >/dev/null && gh auth status >/dev/null 2>&1 && good "Signed in to GitHub" || bad "The GitHub command isn't signed in" "Type: gh auth login"
  if command -v terraform >/dev/null; then
    version="$(terraform version | head -1)"
    if node -e 'const [a,b]=process.argv[1].replace(/^.*v/,"").split(".").map(Number); process.exit(a>1||(a===1&&b>=10)?0:1)' "$version"; then good "$version"; else bad "Your Terraform is too old. You need 1.10 or newer" "Go to the Terraform step in the AWS setup guide."; fi
  else bad "Terraform isn't installed" "Go to the Terraform step in the AWS setup guide."; fi
fi
echo
[ "$ok" = 1 ] && echo "You're ready." || echo "Fix the first ❌, then run this again."

[ "$ok" = 1 ] || exit 1
