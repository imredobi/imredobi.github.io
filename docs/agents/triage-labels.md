# Triage Labels

The skills speak in terms of five canonical triage roles. Hublot has no labels, so each role is a Hublot ticket **state** of the same name. Where a skill says "apply label X", call `change_state` to state X; "remove label X" means moving the ticket to the next appropriate state.

| Label in mattpocock/skills | Hublot state      | Meaning                                  |
| -------------------------- | ----------------- | ---------------------------------------- |
| `needs-triage`             | `needs-triage`    | Maintainer needs to evaluate this issue  |
| `needs-info`               | `needs-info`      | Waiting on reporter for more information |
| `ready-for-agent`          | `ready-for-agent` | Fully specified, ready for an AFK agent  |
| `ready-for-human`          | `ready-for-human` | Requires human implementation            |
| `wontfix`                  | `wontfix`         | Will not be actioned                     |

Edit the "Hublot state" column if the state names change. `list_states` shows the current states and their categories.
