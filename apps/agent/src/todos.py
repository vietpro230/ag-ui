from langchain.agents import AgentState as BaseAgentState
from typing import TypedDict, Literal, Optional

class RailIssue(TypedDict):
    id: str
    code: str
    title: str
    description: str
    location: str
    severity: Literal["high", "medium", "low"]
    status: Literal["open", "in_progress", "resolved"]
    coachId: str
    coachName: str
    trainId: str

class AgentState(BaseAgentState):
    issues: Optional[list[RailIssue]]
