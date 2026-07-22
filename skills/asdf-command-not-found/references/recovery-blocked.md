# Recovery Blocked

Template for reporting when auto-recovery cannot proceed due to the allow-list.

## When to Use

When the missing tool's plugin is not in the approved allow-list, or when the required version is outside the allowed constraints.

## Report Format: Plugin Not Approved

```
Auto-recovery blocked: plugin not in allow-list.

  Command : <original failing command>
  Tool    : <command name>  →  asdf plugin: <plugin-name>
  Reason  : "<plugin-name>" is not listed in references/allowed-plugins.md

The original task cannot proceed until this tool is available.

To unblock:
  1. Identify the plugin's official or internal repository URL.
  2. Add a new row to references/allowed-plugins.md:
       | <plugin-name> | <repository-url> | * | <notes> |
  3. Merge the change through the normal review process.
  4. Re-run the task.
```

## Report Format: Version Blocked by Constraint

```
Auto-recovery blocked: version outside allowed constraints.

  Command  : <original failing command>
  Tool     : <command name>  →  asdf plugin: <plugin-name>
  Version  : <requested version>
  Allowed  : <value from Allowed Versions column>
  Reason   : Version does not match allowed constraints

The original task cannot proceed until an approved version is available.

To unblock:
  1. Update the "Allowed Versions" column for "<plugin-name>" in references/allowed-plugins.md
     to include "<requested version>" or a matching prefix.
  2. Merge the change through the normal review process.
  3. Re-run the task.
```

## Do Not

- Do not suggest alternative tools or workarounds that bypass asdf.
- Do not install via any other package manager (brew, apt, nvm, sdkman, etc.).
- Do not retry with a different version to work around the constraint.
