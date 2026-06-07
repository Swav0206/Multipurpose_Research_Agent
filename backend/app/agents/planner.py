from app.services.llm_service import ask_llm


def planner_node(state):

    query = state["query"]

    prompt = f"""
    Break the following research question
    into smaller tasks.

    Question:
    {query}
    """

    plan = ask_llm(
        prompt,
        provider=state.get("provider"),
        model=state.get("model"),
        api_keys=state.get("api_keys")
    )

    return {
        "plan": plan
    }