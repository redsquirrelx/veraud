import json
from pathlib import Path

from shelf.inventory import Inventory


def save_json(inventory: Inventory, path: Path) -> None:
    path.write_text(json.dumps(inventory.items(), indent=2, sort_keys=True), encoding="utf-8")


def load_json(path: Path) -> Inventory:
    inventory = Inventory()
    for sku, quantity in json.loads(path.read_text(encoding="utf-8")).items():
        inventory.add_item(sku, quantity)
    return inventory
