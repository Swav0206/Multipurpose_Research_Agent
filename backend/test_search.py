from app.services.search_service import web_search

result = web_search(
    "Latest AI developments in healthcare"
)

print(result)