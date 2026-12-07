# @alphacifer/lefthook

## 0.0.3

### Patch Changes

- [#212](https://github.com/zgid123/alpha-dx/pull/212) [`71f86ed`](https://github.com/zgid123/alpha-dx/commit/71f86ed1fa5508d3a30fbc839dd988d136b51cb4) Thanks [@zgid123](https://github.com/zgid123)! - `rust.yml` supports crates that inherit their edition from a workspace and crates that live outside their workspace's folder. `rust-fmt` resolves an inherited edition from the workspace's `[workspace.package]`. `rust-clippy` lints only the crates that own staged files, through each crate's workspace manifest, instead of `cargo clippy --workspace` at the repository root.

## 0.0.2

### Patch Changes

- [#208](https://github.com/zgid123/alpha-dx/pull/208) [`48c27d5`](https://github.com/zgid123/alpha-dx/commit/48c27d5357236105b76d91dec484fe18c3e5632b) Thanks [@zgid123](https://github.com/zgid123)! - Add `typescript.yml` pre-commit preset running `tsc --noEmit` for affected `tsconfig.json` projects.
