# Application architecture

- Use the existing endpoint definitions in `src/api/Index.ts` and the API token from `AuthContext` for application data and authentication; do not introduce Cloud client calls, because the owner requires their supplied API only.
- Preserve existing migration histories and generated integration/configuration files as historical/platform records; they are not application runtime dependencies.