#!/usr/bin/env bash
set -Eeuo pipefail

if ! command -v docker >/dev/null 2>&1; then
  printf 'ERROR: Docker CLI is unavailable; no image or container was created.\n' >&2
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  printf 'ERROR: Docker daemon is unavailable; no image or container was created.\n' >&2
  exit 1
fi

for command_name in bun curl mktemp; do
  if ! command -v "$command_name" >/dev/null 2>&1; then
    printf 'ERROR: Required command is unavailable: %s\n' "$command_name" >&2
    exit 1
  fi
done

temporary_directory=$(mktemp -d "${TMPDIR:-/tmp}/server-logging-container.XXXXXX")
run_id=${temporary_directory##*.}
image_ref="business-website-server-logging:${run_id}"
container_name="business-website-server-logging-${run_id}"
container_created=0
image_owned=0

cleanup() {
  local exit_status=$?
  local cleanup_failed=0
  trap - EXIT

  if [ "$container_created" -eq 1 ]; then
    if ! docker rm --force "$container_name" >/dev/null; then
      printf 'ERROR: Could not remove test container %s\n' "$container_name" >&2
      cleanup_failed=1
    fi
  fi

  if [ "$image_owned" -eq 1 ]; then
    if ! docker info >/dev/null 2>&1; then
      printf 'ERROR: Docker became unavailable; could not verify cleanup of image %s\n' \
        "$image_ref" >&2
      cleanup_failed=1
    elif docker image inspect "$image_ref" >/dev/null 2>&1; then
      if ! docker image rm "$image_ref" >/dev/null; then
        printf 'ERROR: Could not remove test image %s\n' "$image_ref" >&2
        cleanup_failed=1
      fi
    fi
  fi

  if [ -d "$temporary_directory" ] && ! rm -rf "$temporary_directory"; then
    printf 'ERROR: Could not remove temporary directory %s\n' \
      "$temporary_directory" >&2
    cleanup_failed=1
  fi

  if [ "$cleanup_failed" -eq 1 ] && [ "$exit_status" -eq 0 ]; then
    exit_status=1
  fi
  exit "$exit_status"
}

trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

if docker image inspect "$image_ref" >/dev/null 2>&1; then
  printf 'ERROR: Refusing to overwrite pre-existing test image %s\n' \
    "$image_ref" >&2
  exit 1
fi
if docker container inspect "$container_name" >/dev/null 2>&1; then
  printf 'ERROR: Refusing to overwrite pre-existing test container %s\n' \
    "$container_name" >&2
  exit 1
fi

printf 'Building production image %s\n' "$image_ref"
image_owned=1
docker build --target production --file docker/Dockerfile --tag "$image_ref" .

printf 'Checking production image does not contain pino-pretty\n'
docker run --rm --entrypoint bun "$image_ref" -e '
  import { existsSync } from "node:fs";
  if (existsSync("/app/node_modules/pino-pretty")) {
    console.error("pino-pretty is present in the production image");
    process.exit(1);
  }
'

printf 'Starting isolated container %s\n' "$container_name"
docker run --detach \
  --name "$container_name" \
  --publish 127.0.0.1::3000 \
  --entrypoint /bin/sh \
  "$image_ref" \
  -c 'exec bun run serve >>/tmp/server-logging.stdout 2>>/tmp/server-logging.stderr'
container_created=1

port_mapping=$(docker port "$container_name" 3000/tcp)
case "$port_mapping" in
  127.0.0.1:*) host_port=${port_mapping##*:} ;;
  *)
    printf 'ERROR: Container port is not bound to localhost: %s\n' \
      "$port_mapping" >&2
    exit 1
    ;;
esac
case "$host_port" in
  ''|*[!0-9]*)
    printf 'ERROR: Docker returned an invalid ephemeral host port: %s\n' \
      "$host_port" >&2
    exit 1
    ;;
esac

base_url="http://127.0.0.1:${host_port}"
health_ready=0
health_deadline=$((SECONDS + 60))
while [ "$SECONDS" -lt "$health_deadline" ]; do
  if health_status=$(curl --silent --output /dev/null \
    --write-out '%{http_code}' --max-time 2 "${base_url}/health"); then
    if [ "$health_status" = "200" ]; then
      health_ready=1
      break
    fi
  fi
  sleep 1
done

if [ "$health_ready" -ne 1 ]; then
  printf 'ERROR: Container /health did not return 200 within 60 seconds\n' >&2
  exit 1
fi

page_status=$(curl --silent --output /dev/null --write-out '%{http_code}' \
  --max-time 15 "${base_url}/") || {
  printf 'ERROR: Request to the container page failed\n' >&2
  exit 1
}
if [ "$page_status" != "200" ]; then
  printf 'ERROR: Container page returned HTTP %s, expected 200\n' \
    "$page_status" >&2
  exit 1
fi

docker stop --time 10 "$container_name" >/dev/null
docker cp "${container_name}:/tmp/server-logging.stdout" \
  "${temporary_directory}/application.stdout"

bun scripts/check-server-logging-container-output.ts \
  "${temporary_directory}/application.stdout"

printf 'Production container logging acceptance passed\n'
