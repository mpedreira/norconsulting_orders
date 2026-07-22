---
description: "Instructions for converting to ADOC. Useful in the Documentation agent."
---

# Markdown to AsciiDoc Conversion - MÉTODO DEFINITIVO

## ⚠️ MANDATORY: Use create_file tool ONLY - Never use heredoc

**CRITICAL:** Python heredoc in terminal ALWAYS corrupts files. Use `create_file` tool exclusively.

---

## STEP-BY-STEP PROCESS (Follow exactly)

### Step 1: Read the source Markdown file

Use `read_file` tool to read the **entire** content of the `.md` file:

```
read_file(
  filePath="/path/to/source.md",
  startLine=1,
  endLine=<total_lines>
)
```

### Step 2: Manually convert MD to AsciiDoc in memory

Apply these conversions to the markdown content **in your mind** or as a string:

- `# Title` → `= Title`
- `## Section` → `== Section`
- `### Subsection` → `=== Subsection`
- `#### Level 4` → `==== Level 4`
- `**bold**` → `*bold*`
- `*italic*` → `_italic_`
- `- Item` → `* Item`
- `[text](url)` → `link:url[text]`
- Remove `---` horizontal separators
- Tables: Remove `|---|---|` separator line, use `|===` format

**Important for line breaks:**
- Use `+` at end of lines that need hard breaks (like metadata)
- Example: `*Status:* In progress +`

### Step 3: Create .adoc file using create_file tool

**THIS IS THE ONLY SAFE METHOD**

```
create_file(
  filePath="/tmp/converted-docs/filename.adoc",
  content="<full AsciiDoc content here>"
)
```

**If file exists, delete it first:**

```bash
rm -f /tmp/converted-docs/filename.adoc
```

Then use `create_file`.

### Step 4: Copy to target GitHub repo

```bash
mkdir -p /tmp/app-icpxxxx/docs/src/modules/{module}/pages
cp /tmp/converted-docs/filename.adoc /tmp/app-icpxxxx/docs/src/modules/{module}/pages/
```

### Step 5: Verify file was created correctly

```bash
ls -lh /tmp/app-icpxxxx/docs/src/modules/{module}/pages/filename.adoc
head -20 /tmp/app-icpxxxx/docs/src/modules/{module}/pages/filename.adoc
```

---

## ❌ NEVER DO THIS (Will corrupt files)

```bash
# ❌ NEVER use heredoc - it corrupts files
python3 << 'PYEOF'
import re
md_content = """..."""
PYEOF

# ❌ NEVER use cat with heredoc
cat > file.adoc << 'EOF'
...
EOF
```

---

## ✅ ALWAYS DO THIS

```
# ✅ ALWAYS use create_file tool
create_file(
  filePath="/tmp/converted-docs/myfile.adoc",
  content="= Title\n\n== Section\n\nContent here..."
)
```

---

## Markdown to AsciiDoc Conversion Rules

### Quick Reference Table

| Element | Markdown Syntax | AsciiDoc Syntax | Notes |
|---------|----------------|-----------------|-------|
| **Headers** | | | |
| Title (H1) | `# Title` | `= Title` | Document title |
| Section (H2) | `## Section` | `== Section` | Main sections |
| Subsection (H3) | `### Subsection` | `=== Subsection` | |
| Level 4 | `#### Level 4` | `==== Level 4` | |
| Level 5 | `##### Level 5` | `===== Level 5` | |
| **Formatting** | | | |
| Bold | `**bold**` | `*bold*` | Single asterisks |
| Italic | `*italic*` | `_italic_` | Underscores |
| Code inline | `` `code` `` | `` `code` `` | Same syntax |
| **Lists** | | | |
| Unordered | `- Item` | `* Item` | Asterisk |
| Ordered | `1. Item` | `. Item` | Single dot |
| **Links** | | | |
| Link | `[text](url)` | `link:url[text]` | Different order |
| **Separators** | | | |
| Horizontal rule | `---` | (remove) | Not needed in AsciiDoc |

### Code Blocks

**Markdown:**
```
```python
code here
```
```

**AsciiDoc:**
```
[source,python]
----
code here
----
```

### Tables

**Markdown table:**
```
| Column 1 | Column 2 |
|----------|----------|
| Cell A   | Cell B   |
| Cell C   | Cell D   |
```

**AsciiDoc table:**
```
|===
| Column 1 | Column 2

| Cell A   | Cell B
| Cell C   | Cell D
|===
```

**Important notes for tables:**
- Remove the separator line (`|---|---|`)
- Header row ends with a blank line before data rows
- Each data row on a new line
- End with `|===`

### Python Conversion Script

Use this script for programmatic conversion:

```python
import re

def convert_md_to_adoc(md_content):
    """Convert Markdown content to AsciiDoc format."""
    
    # Headers: # -> =, ## -> ==, etc.
    adoc = re.sub(r'^##### (.+)$', r'===== \1', md_content, flags=re.M)
    adoc = re.sub(r'^#### (.+)$', r'==== \1', adoc, flags=re.M)
    adoc = re.sub(r'^### (.+)$', r'=== \1', adoc, flags=re.M)
    adoc = re.sub(r'^## (.+)$', r'== \1', adoc, flags=re.M)
    adoc = re.sub(r'^# (.+)$', r'= \1', adoc, flags=re.M)
    
    # Bold: **text** -> *text*
    adoc = re.sub(r'\*\*([^\*]+)\*\*', r'*\1*', adoc)
    
    # Lists: - -> *
    adoc = re.sub(r'^- ', r'* ', adoc, flags=re.M)
    
    # Remove --- separators
    adoc = re.sub(r'^---$', '', adoc, flags=re.M)
    
    # Links: [text](url) -> link:url[text]
    adoc = re.sub(r'\[([^\]]+)\]\(([^\)]+)\)', r'link:\2[\1]', adoc)
    
    return adoc

# Usage
with open('source.md', 'r', encoding='utf-8') as f:
    md_content = f.read()

adoc_content = convert_md_to_adoc(md_content)

with open('output.adoc', 'w', encoding='utf-8') as f:
    f.write(adoc_content)
```

**NOTE:** This script is for reference only. In practice, **always use create_file tool** after manual conversion.

---

## Why create_file is THE ONLY Safe Method

✅ **No heredoc corruption** - create_file tool handles content safely
✅ **Full control** - Content is properly escaped and formatted
✅ **Easy debugging** - Files can be inspected before copying
✅ **Reliable** - VS Code file operations never corrupt data
✅ **Proven** - This method always works correctly

---

## Complete Working Example

```
# Step 1: Read source
read_file(filePath="docs/my-doc.md", startLine=1, endLine=500)

# Step 2: Convert in your mind (apply conversion rules)

# Step 3: Create AsciiDoc file (THE ONLY SAFE METHOD)
create_file(
  filePath="/tmp/converted-docs/my-doc.adoc",
  content="= My Document Title

*Epic Key:* PROJ-123 +
*Status:* In progress +

== Main Section

Content here with *bold* and _italic_.

=== Subsection

* List item 1
* List item 2

|===
| Column 1 | Column 2

| Cell A | Cell B
| Cell C | Cell D
|===
"
)

# Step 4: Copy to repo
run_in_terminal("mkdir -p /tmp/app-repo/docs/src/modules/features/pages")
run_in_terminal("cp /tmp/converted-docs/my-doc.adoc /tmp/app-repo/docs/src/modules/features/pages/")

# Step 5: Verify
run_in_terminal("head -20 /tmp/app-repo/docs/src/modules/features/pages/my-doc.adoc")
```

---

## Real Example That Worked

This is the exact process that successfully created `indeploy-development-retool.adoc`:

1. Read the full MD file with `read_file`
2. Manually converted all syntax in memory
3. Used `create_file` with full AsciiDoc content
4. Copied file to `/tmp/app-iopprocop/docs/src/modules/knowledge-center/pages/`
5. Verified with `ls -lh` and `head`

**Result:** ✅ Perfect file, no corruption, ready to commit       