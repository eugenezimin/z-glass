# Syntax showcase

```swift
import SwiftUI

/// A card that shows a note title.
struct NoteCard: View {
    let title: String
    @State private var isPinned = false

    var body: some View {
        HStack(spacing: 8) {
            Text(title).font(.headline)
            if isPinned { Image(systemName: "pin.fill") }
        }
        .padding(12)
        .glassEffect(.regular, in: .rect(cornerRadius: 20))
    }
}
```

```typescript
// Load notes and sort them by date
export async function loadNotes(vault: Vault, limit = 10): Promise<Note[]> {
  const files = vault.getMarkdownFiles();
  const pattern = /^\d{4}-\d{2}-\d{2}/;
  return files
    .filter((f) => pattern.test(f.basename) && f.stat.size > 0)
    .sort((a, b) => b.stat.mtime - a.stat.mtime)
    .slice(0, limit)
    .map((f) => ({ path: f.path, title: f.basename, pinned: false, size: null }));
}
```

```python
from dataclasses import dataclass

@dataclass
class Palette:
    """System colors for one appearance."""
    name: str
    accent: str = "#0088FF"

    def describe(self) -> str:
        return f"{self.name}: {self.accent}"  # formatted

print(Palette("light").describe(), 42, 3.14, True, None)
```

```rust
use std::collections::HashMap;

#[derive(Debug, Clone)]
pub struct Theme<'a> {
    name: &'a str,
    radius: u8,
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let mut themes: HashMap<&str, Theme> = HashMap::new();
    themes.insert("glass", Theme { name: "Glass", radius: 20 });
    println!("{:?}", themes.get("glass"));
    Ok(())
}
```

```css
.workspace-leaf.mod-active .view-header {
  --radius: 20px;
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  border-radius: calc(var(--radius) - 8px) !important;
}
```

```html
<!doctype html>
<section class="card" data-pinned="true">
  <h2 id="title">Glass</h2>
  <a href="https://example.com">Open</a>
</section>
```

```json
{ "name": "glass", "radius": 20, "translucent": true, "tags": ["macos", null] }
```

```bash
#!/usr/bin/env bash
for f in *.md; do
  echo "Checking $f" && grep -c "TODO" "$f" || true
done
```

```sql
SELECT n.title, COUNT(t.id) AS tasks
FROM notes n LEFT JOIN tasks t ON t.note_id = n.id
WHERE n.created_at > '2026-01-01'
GROUP BY n.title ORDER BY tasks DESC LIMIT 5;
```

```diff
- const radius = 26;
+ const radius = 20;
```
