class UnknownItem(KeyError):
    """The SKU is not registered in the inventory."""


class InsufficientStock(ValueError):
    """A removal asks for more units than the inventory holds."""

    def __init__(self, sku: str, requested: int, available: int):
        super().__init__(f"{sku}: requested {requested}, available {available}")
        self.sku = sku
        self.requested = requested
        self.available = available
