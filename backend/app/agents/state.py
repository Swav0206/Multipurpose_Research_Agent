from typing import TypedDict, Optional, Dict


class AgentState(TypedDict):

    query: str

    plan: str

    research: str

    answer: str

    review: str

    provider: Optional[str]

    model: Optional[str]

    api_keys: Optional[Dict[str, str]]