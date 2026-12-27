"""MCP server (stdio): lets Claude Desktop, IDEs and other MCP clients use the CRM tools.

Identity is fixed at start-up from CRM_USER_ID, so the client cannot switch user. Permissions and approvals
are the same as in the app: both go through tools.Toolbox. Approving is deliberately not a tool."""
import os
import sys

from mcp.server import MCPServer
from mcp.server.mcpserver.exceptions import ToolError as MCPToolError

import tools


def build(user_id):
    role = tools.user_role(user_id)
    if role is None:
        sys.exit(f"CRM_USER_ID={user_id} is not a user")
    box = tools.Toolbox(role, user_id)
    server = MCPServer("crm-copilot", instructions=f"CRM tools for a {role}. Some actions wait for human approval.")

    def call(name, **args):
        try:
            return box.call(name, args)
        except tools.ToolError as e:
            raise MCPToolError(str(e)) from None

    def get_ticket(ticket_id: int) -> dict:
        return call("get_ticket", ticket_id=ticket_id)

    def search_crm(query: str) -> dict:
        return call("search_crm", query=query)

    def draft_reply(ticket_id: int, text: str) -> dict:
        return call("draft_reply", ticket_id=ticket_id, text=text)

    def update_status(ticket_id: int, status: str, reason: str) -> dict:
        return call("update_status", ticket_id=ticket_id, status=status, reason=reason)

    def assign_ticket(ticket_id: int, user_id: int, reason: str) -> dict:
        return call("assign_ticket", ticket_id=ticket_id, user_id=user_id, reason=reason)

    functions = {f.__name__: f for f in (get_ticket, search_crm, draft_reply, update_status, assign_ticket)}
    for spec in box.specs():  # only what this role may use
        server.tool(name=spec["name"], description=spec["description"])(functions[spec["name"]])
    return server


if __name__ == "__main__":
    if not os.environ.get("CRM_USER_ID", "").isdigit():
        sys.exit("Set CRM_USER_ID to the id of the user this server acts for")
    build(int(os.environ["CRM_USER_ID"])).run()
