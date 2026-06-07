from app.services.llm_service import ask_llm


def critic_node(state):

    answer = state["answer"]

    prompt = f"""
    Review the following report.

    Suggest improvements.

    Report:
    {answer}
    """

    review = ask_llm(
        prompt,
        provider=state.get("provider"),
        model=state.get("model"),
        api_keys=state.get("api_keys")
    )

    return {
        "review": review
    }