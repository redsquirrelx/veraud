from datetime import UTC, datetime

from shelf.errors import InsufficientStock, UnknownItem


class Inventory:
    """Stock levels per SKU and the history of movements."""

    def __init__(self):
        self._stock: dict[str, int] = {}
        self.history: list[tuple[str, str, int, datetime]] = []

    def add_item(self, sku: str, quantity: int) -> int:
        if quantity <= 0:
            raise ValueError("quantity must be positive")
        self._stock[sku] = self._stock.get(sku, 0) + quantity
        self.history.append(("add", sku, quantity, datetime.now(UTC)))
        return self._stock[sku]

    def remove_item(self, sku: str, quantity: int) -> int:
        if sku not in self._stock:
            raise UnknownItem(sku)
        available = self._stock[sku]
        if quantity > available:
            raise InsufficientStock(sku, quantity, available)
        self._stock[sku] = available - quantity
        self.history.append(("remove", sku, quantity, datetime.now(UTC)))
        return self._stock[sku]

    def quantity(self, sku: str) -> int:
        return self._stock.get(sku, 0)

    def items(self) -> dict[str, int]:
        return dict(sorted(self._stock.items()))
