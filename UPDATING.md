# Updating the upstream version

Upstream is the `upstream-project` git submodule (`https://github.com/n8n-io/nod`), pinned to
a `nod-v*` release tag. The three root Dockerfiles build the `nod`, `browser` and `workspace`
images from it; `postgres` is the `postgres:17-alpine` tag in `startos/manifest/index.ts`.

## Determining the upstream version

The current pin:

```
git -C upstream-project describe --tags
```

The latest upstream release:

```
gh release view -R n8n-io/nod --json tagName -q .tagName
```

## Applying the bump

1. Move the submodule to the new tag and stage it:

   ```
   git -C upstream-project fetch --tags
   git -C upstream-project checkout nod-v<X.Y.Z>
   git add upstream-project
   ```

2. Set `version` in `startos/versions/current.ts` to `<X.Y.Z>:0` (the tag without its
   `nod-v` prefix).
3. Diff upstream's own `Dockerfile.browser` and `Dockerfile.workspace` against the old tag
   and carry their changes into the root Dockerfiles, keeping the `upstream-project/` prefix
   on every `COPY` and `-o APT::Sandbox::User=root` on every `apt-get`.
4. Check `src/server/network.ts`, `src/server/access.ts` and
   `src/providers/environment/key-store.ts` for changes to the environment variables, token
   format or vault-key format that `startos/main.ts` and `startos/init/onInit.ts` rely on.
5. Check what the stand-in `docker` depends on (`docker-shim/`):
   - every `docker` call in `src/providers/docker/command.ts` and
     `src/providers/container-browser/index.ts`: its arguments, users, uid ranges, `--env` names and
     working folders must match `parse` and `identity` in `agent.mjs`, and `client.mjs`;
   - the blocked ranges in `src/providers/docker/workspace-network.sh` must match both `.nft` files.
