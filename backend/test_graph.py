from app.agents.graph import graph


result = graph.invoke(
    {
        "query":
        "Future of AI in healthcare"
    }
)

print(result)