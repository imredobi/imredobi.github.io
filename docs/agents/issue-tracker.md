# Issue tracker: Hublot

Issues for this repo live as **tickets** in Hublot, a local tracker at `localhost:8077`, reached through the `Hublot` MCP server (configured in `.mcp.json`). Hublot calls issues "tickets", keyed like `BLG-12`. This repo's project key is **`BLG`**.

## Conventions

- **Create a ticket**: `create_ticket` (projectKey `BLG`, title, description, optional state, optional parentKey).
- **Read a ticket**: `get_ticket` (ticketKey). Returns state, parent, subtasks, links, blocked flag and comments.
- **List tickets**: `list_tickets` (projectKey `BLG`, optional state, query, includeSubtasks, limit). Filters by state, not label. `search_tickets` does text search across projects.
- **Comment**: `add_comment` (ticketKey, body, author name). Use `Claude` as the author.
- **Edit**: `update_ticket` changes only title and description.
- **Triage state**: `change_state`. Hublot has no labels: triage roles are states (see `triage-labels.md`). Whenever a skill says "apply / remove label X", change the state instead.
- **Close**: `change_state` to a state whose category is `CLOSED` (`list_states` shows categories).
- **Parent/child**: only at creation, via `create_ticket` with `parentKey`. Tickets can't be re-parented later; if the parent is known only afterwards, put `Part of <KEY>` at the top of the description and add a `RELATES_TO` link.
- **Ordering**: `reorder_ticket`.
- **No deletion**: no tool deletes tickets. Close them instead.

## Pull requests as a triage surface

**PRs as a request surface: no.** Hublot doesn't track PRs.

## When a skill says "publish to the issue tracker"

Create a Hublot ticket in project `BLG`.

## When a skill says "fetch the relevant ticket"

Use `get_ticket`.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single ticket with **child** tickets (Hublot subtasks).

- **Map**: one ticket titled `[map] …`, holding the Notes / Decisions-so-far / Fog body (Hublot has no `wayfinder:map` label).
- **Child ticket**: created with `parentKey` set to the map. Type goes in a title prefix: `[research]`, `[prototype]`, `[grilling]` or `[task]`.
- **Blocking**: `add_link` with type `BLOCKS`, where the source is the blocking ticket; `remove_link` to undo. `get_ticket` reports the blocked flag. A ticket is unblocked when every blocker is closed.
- **Frontier query**: list the map's open subtasks (`get_ticket` on the map, or `list_tickets` with `includeSubtasks`), drop any that are blocked or already claimed; first in map order wins.
- **Claim**: Hublot has no assignee. `add_comment` "Claimed by <dev>" as the session's first write, then `change_state` to an in-progress state.
- **Resolve**: `add_comment` with the answer, then `change_state` to a `CLOSED` state, then append a context pointer (gist + key) to the map's Decisions-so-far.
