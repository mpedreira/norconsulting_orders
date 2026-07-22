# Recovery Success

Template for reporting a successful auto-recovery to the user.

## When to Use

After the original failing command succeeds following asdf plugin + version installation.

## Report Format

```
Auto-recovery: installed missing tool.

  Command : <original failing command>
  Tool    : <command name>  →  asdf plugin: <plugin-name>
  Version : <version>  (source: .tool-versions / asdf current)
  Steps   :
    ✓ Plugin added      — asdf plugin add <plugin-name> <url>
    ✓ Version installed — asdf install <plugin-name> <version>
    ✓ Version pinned    — asdf set <plugin-name> <version>  (scope as appropriate)
    ✓ Original command retried — succeeded

Continuing with the original task.
```

## Notes

- If the version came from `latest` (no pin found), add a follow-up recommendation:
  ```
  Recommendation: pin the version by adding "<plugin-name> <version>" to .tool-versions
  for reproducible builds.
  ```
- Do not interrupt the task after reporting — proceed immediately.
