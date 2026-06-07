from app.services.llm_service import ask_llm


def writer_node(state):

    query = state["query"]

    plan = state["plan"]

    research = state["research"]

    prompt = f"""
    Topic:
    {query}

    Plan:
    {plan}

    Research Notes:
    {research}

    Write a professional report.
    """

    answer = ask_llm(
        prompt,
        provider=state.get("provider"),
        model=state.get("model"),
        api_keys=state.get("api_keys")
    )

    return {
        "answer": answer
    }