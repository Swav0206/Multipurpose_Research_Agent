from app.services.llm_service import ask_llm

response = ask_llm(
    "What is Machine Learning?"
)

print(response)