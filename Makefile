# x86_64 only: every image declares arch x86_64 and the workspace rtk layer
# is a prebuilt x86_64 musl binary (see Dockerfile.workspace / AGENTS.md).
ARCHES := x86
# overrides to s9pk.mk must precede the include statement
include node_modules/@start9labs/start-sdk/s9pk.mk
