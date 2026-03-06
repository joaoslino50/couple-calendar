FROM mcr.microsoft.com/devcontainers/typescript-node:20

# Optional: Install extra tools for your workflow
# RUN apt-get update && export DEBIAN_FRONTEND=noninteractive \
#     && apt-get -y install --no-install-recommends postgresql-client

WORKDIR /app
