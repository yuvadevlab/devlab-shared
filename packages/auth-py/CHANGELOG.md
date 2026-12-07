# @yuva-devlab/auth-py

## 0.4.0

### Minor Changes

- e58344e: Add app-access claims (`apps`), M2M `tenant_id`/`user_id`/`scope` extraction, JWKS kid-miss refresh cooldown, and FastAPI `require_app_access`/`require_permission`/`DevLabAuth` dependency enforcement.

## 0.3.1

### Patch Changes

- 91fa4de: Bump `opentelemetry-api` to 1.45.2 in `@yuva-devlab/auth-py`

## 0.3.0

### Minor Changes

- f5100bc: feat(packages): centralize jwks discovery path and fix cli iterator

  - Define `DEFAULT_JWKS_PATH` and `DEFAULT_OPENID_CONFIG_PATH` across auth-server, auth-client, auth-py, and cli
  - Replace ad-hoc string literals with canonical constants for ecosystem-wide route configuration
  - Fix TS2802 iterator error in CLI token inspection command and configure es2022 compiler target

## 0.2.0

### Minor Changes

- 4896b97: Add universal Python authentication SDK (`devlab-auth`) with RS256 JWKS validation, M2M API key caching, and FastAPI route guards.
