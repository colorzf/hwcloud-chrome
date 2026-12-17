# syntax=docker/dockerfile:1
ARG UPSTREAM_IMAGE=ghcr.io/xiit02/hwcloud:latest
FROM ${UPSTREAM_IMAGE} AS chrome

USER root

# Keep the upstream application, data paths and entrypoint; use genuine Chrome.
# Google publishes this Linux package for amd64 only.
RUN set -eux; \
    test "$(dpkg --print-architecture)" = "amd64"; \
    apt-get update; \
    apt-get install -y --no-install-recommends ca-certificates curl gnupg; \
    curl -fsSL --retry 3 https://dl.google.com/linux/linux_signing_key.pub \
      | gpg --dearmor -o /usr/share/keyrings/google-chrome.gpg; \
    chmod 0644 /usr/share/keyrings/google-chrome.gpg; \
    echo 'deb [arch=amd64 signed-by=/usr/share/keyrings/google-chrome.gpg] https://dl.google.com/linux/chrome/deb/ stable main' \
      > /etc/apt/sources.list.d/google-chrome.list; \
    apt-get update; \
    apt-get install -y --no-install-recommends google-chrome-stable; \
    google-chrome-stable --version; \
    apt-get clean; \
    rm -rf /var/lib/apt/lists/*

ENV CHROME_PATH=/usr/bin/google-chrome-stable
