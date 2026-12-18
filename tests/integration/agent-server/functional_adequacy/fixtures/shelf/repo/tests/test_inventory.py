import pytest
from shelf import InsufficientStock, Inventory


def test_remove_more_than_available_fails():
    inventory = Inventory()
    inventory.add_item("A-1", 2)
    with pytest.raises(InsufficientStock):
        inventory.remove_item("A-1", 3)


def export_csv(inventory):
    """Test helper only: the library itself has no CSV export."""
    return "\n".join(f"{sku},{quantity}" for sku, quantity in inventory.items().items())
