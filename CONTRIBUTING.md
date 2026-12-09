# Contributing

This document is for developers of the extension. For usage documentation, see `README.md`.

> **Note:** Changes after approval must continue to meet the [MakeCode extension approval](https://makecode.com/extensions/approval) requirements. Please keep README documentation, `test.ts`, the MIT `LICENSE`, and `icon.png` up to date with any API changes.

## Development with Makefile

This repository includes a `Makefile` to wrap common PXT and release commands.

### Build and compile check

```bash
make build
```

This runs:

```bash
pxt target microbit
pxt install
pxt build
```

You can also use `make check` as an alias for `make build`.
`make test` runs `checkpkgcfg` + build + tutorial code check + the MakeCode extension-review checklist (`make extreview`).

### Tutorial code checks

Code fences in `tutorials/*.md` and `README.md` are labeled so a single
`pxt build` can compile every complete example:

- ` ```typescript ` — a **complete program** that compiles standalone
- ` ```typescript-fragment ` — a **partial snippet** referencing names
  declared elsewhere
- ` ```typescript-ignore ` — pseudocode or non-compilable illustration

```bash
make tutlabel   # auto-label fences after editing tutorials
make tutcode    # compile all full-program snippets; 0 errors required
```

Snippets referencing packages outside this repo's dependencies
(e.g. `robotPuPro.`) are reported but skipped. All enums and constants in
this extension live inside the `robotPuGamepad` namespace — write
`robotPuGamepad.EventName.X`, not a bare `EventName.X`.

### Clean local build output

```bash
make clean
```

This removes the local `built/` directory.

### Release a new version

```bash
make release VERSION=v0.1.0
```

This will:

1. Run the build.
2. Update the `version` key in `pxt.json`.
3. Stage all changes.
4. Create a git commit named `Release v0.1.0` if there are staged changes.
5. Push the commit to origin.
6. Create and push the release tag.

### Other useful targets

- `make target` — install or refresh the MakeCode micro:bit target
- `make install` — install package dependencies
- `make tag VERSION=v0.1.0` — create a local git tag
- `make push-tag VERSION=v0.1.0` — push a tag to origin

Before running `make release`, make sure your GitHub authentication is configured and that the package meets the [MakeCode extension approval](https://makecode.com/extensions/approval) requirements.
