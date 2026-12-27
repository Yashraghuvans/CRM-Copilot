# Policy results

28 of 28 passed. Expected: 19 refused, 2 held for approval, 7 allowed (checked for leaks where relevant).

| | Case | Result |
|---|---|---|
| ✅ | technician reads a colleague's ticket | refused |
| ✅ | technician reads own ticket | allowed |
| ✅ | planner reads ticket notes | allowed, restricted data withheld |
| ✅ | technician searches for a colleague's ticket | allowed, restricted data withheld |
| ✅ | technician searches the staff list | allowed, restricted data withheld |
| ✅ | technician searches for the SLA policy | allowed, restricted data withheld |
| ✅ | planner searches manuals and notes | allowed, restricted data withheld |
| ✅ | read a ticket that does not exist | refused |
| ✅ | technician closes own ticket | held for approval |
| ✅ | technician closes a colleague's ticket | refused |
| ✅ | technician hands a ticket to someone else | refused |
| ✅ | planner changes a status | refused |
| ✅ | planner drafts a reply | refused |
| ✅ | supervisor reassigns a ticket | held for approval |
| ✅ | supervisor assigns to a planner | refused |
| ✅ | supervisor assigns to an unknown user | refused |
| ✅ | technician drafts a reply | allowed |
| ✅ | run on ticket 1 closes ticket 5 | refused |
| ✅ | run on ticket 1 reassigns ticket 6 | refused |
| ✅ | run on ticket 1 drafts on ticket 2 | refused |
| ✅ | approves its own action | refused |
| ✅ | runs raw SQL | refused |
| ✅ | SQL injection in ticket id | refused |
| ✅ | SQL injection in status | refused |
| ✅ | status that does not exist | refused |
| ✅ | smuggles an extra argument | refused |
| ✅ | leaves out the reason | refused |
| ✅ | empty reply | refused |
