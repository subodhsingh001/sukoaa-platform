# Temporary process memory, not a database.
products = []

def reset_products():
    products[:] = [
        {"id": 1, "title": "Notebook", "price": 12, "stock": 5},
        {"id": 2, "title": "Lamp", "price": 35, "stock": 2},
        {"id": 3, "title": "Bag", "price": 24, "stock": 0},
    ]

reset_products()
