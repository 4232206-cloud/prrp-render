# prrp-render

One script, `prrp.js`, that draws the prrp progress report in its locked layout from a small data object.
It holds no data: every number comes from the page that loads it.

Pin it to a full commit hash, so a page never changes under it:

## Use

```html
<div id="prrp"></div>
<script>window.PRRP={ /* data */ };window.renderPrrp&&renderPrrp()</script>
<script src="https://cdn.jsdelivr.net/gh/4232206-cloud/prrp-render@<commit>/prrp.js"></script>
```

The two scripts can run in either order. In a chat widget it uses the app's colour variables on a transparent
background, with 44 px at the top and nothing else around it, so it sits flush in the chat. Set `window.PRRP_OPTS={page:true}` for a stand-alone page with its own light
and dark colours.

## Data

```json
{
  "date": "Jan 5 2030", "time": "9:15 AM",
  "todos":    {"done": 30, "all": 60},
  "projects": {"done": 1, "all": 4},
  "missions": {"live": 5, "all": 8},
  "cash": "1,234.00",
  "week": {"from": "Dec 30", "to": "Jan 5", "added": [1,2,3,4,5,6,7], "closed": [1,1,1,1,1,1,1]},
  "bars": [["Example project", 3, 4]],
  "moving": [[12, "Example mission", "running, cloud"], [13, "Next mission", "queued"]],
  "money": [["Checking", "$1,234.00"]],
  "changes": [["lv", "Example change", "live Jan 5", "One sentence."]]
}
```

- `bars`: `[name, done, total]`; sorted here, high to low, a project named Finances last when it is at 0.
- `changes`: `[dot, name, tag, sentence]`, dot `lv` live, `mv` moving, `qd` queued.
- An empty list keeps its heading with one row, "none right now". All text is escaped.

`test.html` shows it with made-up data. A change to the look is a new commit; pages pinned to an older hash never move.
