from app.services.search_service import web_search
from app.services.llm_service import ask_llm


def researcher_node(state):

    query = state["query"]

    api_keys = state.get("api_keys") or {}
    tavily_key = api_keys.get("tavily")

    search_results = web_search(query, api_key=tavily_key)

    prompt = f"""
    Topic:
    {query}

    Search Results:
    {search_results}

    Create detailed research notes.
    """

    research = ask_llm(
        prompt,
        provider=state.get("provider"),
        model=state.get("model"),
        api_keys=api_keys
    )

    return {
        "research": research
    }