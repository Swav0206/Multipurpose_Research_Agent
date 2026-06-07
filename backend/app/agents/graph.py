from langgraph.graph import StateGraph
from langgraph.graph import END

from app.agents.state import AgentState

from app.agents.planner import planner_node
from app.agents.researcher import researcher_node
from app.agents.writer import writer_node
from app.agents.critic import critic_node


builder = StateGraph(
    AgentState
)

builder.add_node(
    "planner",
    planner_node
)

builder.add_node(
    "researcher",
    researcher_node
)

builder.add_node(
    "writer",
    writer_node
)

builder.add_node(
    "critic",
    critic_node
)

builder.set_entry_point(
    "planner"
)

builder.add_edge(
    "planner",
    "researcher"
)

builder.add_edge(
    "researcher",
    "writer"
)

builder.add_edge(
    "writer",
    "critic"
)

builder.add_edge(
    "critic",
    END
)

graph = builder.compile()