#!/usr/bin/env bash

set -euo pipefail
umask 077

tmp=$(mktemp -d)
trap 'rm -rf -- "$tmp"' EXIT

cat > "$tmp/askpass.sh" <<'ASKPASS'
#!/bin/sh
case "$1" in
    *Username*) printf '%s\n' "$GITHUB_USER" ;;
    *Password*) printf '%s\n' "$GITHUB_TOKEN" ;;
    *) exit 1 ;;
esac
ASKPASS

chmod 700 "$tmp/askpass.sh"

export GIT_ASKPASS="$tmp/askpass.sh"
export GIT_TERMINAL_PROMPT=0
export LC_ALL=C

git -c credential.helper= clone \
    --single-branch \
    --branch gitops \
    https://github.com/najjaramin/taskmanager-devops.git \
    "$tmp/repo"

git -C "$tmp/repo" rm -r --ignore-unmatch -- k8s

git archive HEAD k8s | tar -x -C "$tmp/repo"

for svc in auth task notification frontend
do
    if [ "$svc" = "frontend" ]; then
        manifest="$tmp/repo/k8s/frontend.yaml"
    else
        manifest="$tmp/repo/k8s/${svc}-service.yaml"
    fi

    sed -i -E \
      "s|^([[:space:]]*image: aminnajjar/taskmanager-${svc}:).*|\1ci-${BUILD_NUMBER}|" \
      "$manifest"

    grep -F "image: aminnajjar/taskmanager-${svc}:ci-${BUILD_NUMBER}" \
      "$manifest"
done

git -C "$tmp/repo" config user.name "Jenkins CI"
git -C "$tmp/repo" config user.email "jenkins@taskmanager.local"

git -C "$tmp/repo" add k8s

if git -C "$tmp/repo" diff --cached --quiet; then
    echo "No GitOps changes required"
    exit 0
fi

git -C "$tmp/repo" commit -m "ci: deploy build ${BUILD_NUMBER}"

git -C "$tmp/repo" -c credential.helper= push origin HEAD:refs/heads/gitops
