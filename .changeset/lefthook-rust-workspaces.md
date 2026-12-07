---
"@alphacifer/lefthook": patch
---

`rust.yml` supports crates that inherit their edition from a workspace and crates that live outside their workspace's folder. `rust-fmt` resolves an inherited edition from the workspace's `[workspace.package]`. `rust-clippy` lints only the crates that own staged files, through each crate's workspace manifest, instead of `cargo clippy --workspace` at the repository root.
