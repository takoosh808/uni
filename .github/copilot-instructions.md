# Security review for uni

Flag agent-authored justification comments. Ignore the human-only Why section. Verify the diff and evidence independently. Do not repeat implementation rationale.

Review the changed behavior and affected callers. Check that permission decisions protect private uni content and that public views, caches, notifications and logs preserve the same visibility rules. Check input validation, safe rendering, handling of secrets, dependency changes and permissions granted to automation. Flag weakened checks or missing regression coverage.

For each concrete finding give the file and line, affected behavior, impact, evidence, smallest corrective change and a defensive regression test. Distinguish uncertain concerns from confirmed defects. Avoid style commentary. Do not expose private data or credentials. Review only. Never approve, merge or apply changes automatically.

Check new user interface text, instructions and documentation against ASD-STE100. Never push directly to `main`.
