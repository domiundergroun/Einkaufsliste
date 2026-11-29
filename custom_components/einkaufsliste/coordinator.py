"""DataUpdateCoordinator für die Einkaufsliste."""

from __future__ import annotations

import logging
from typing import Any
import time
from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator
from homeassistant.util import dt as dt_util, slugify

from .api import BringListData
from .backends import ListBackend
from .const import (
    CATEGORIES,
    CONF_CATEGORY_ORDER,
    CONF_CUSTOM_STORES,
    CONF_STORE_CATEGORIES,
    DEFAULT_CATEGORY_ORDER,
    CONF_SCAN_INTERVAL,
    CONF_STORES,
    DEFAULT_SCAN_INTERVAL,
    DOMAIN,
    STORAGE_VERSION,
    STORE_CATALOG,
)

_LOGGER = logging.getLogger(__name__)


class EinkaufslisteCoordinator(DataUpdateCoordinator[BringListData]):
    """Holt die Liste aus der gewählten Quelle (Bring! oder eine Home-Assistant-Liste)."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry, backend: ListBackend) -> None:
        interval = entry.options.get(CONF_SCAN_INTERVAL, DEFAULT_SCAN_INTERVAL)
        super().__init__(
            hass,
            _LOGGER,
            name=f"{DOMAIN}_{entry.entry_id}",
            update_interval=timedelta(seconds=int(interval)),
        )
        self.entry = entry
        self.backend = backend
        self.sync = None  # ListSync, falls Synchronisierung aktiv
        self._store: Store[dict] = Store(hass, STORAGE_VERSION, f"{DOMAIN}.{entry.entry_id}")
        self.assignments: dict[str, str] = {}
        # Heute abgehakte Artikel (uuid -> Zeitstempel); bleiben bis 0 Uhr durchgestrichen sichtbar
        self.checked: dict[str, float] = {}

    @staticmethod
    def item_key(name: str) -> str:
        return name.strip().lower()

    async def async_load_assignments(self) -> None:
        data = await self._store.async_load() or {}
        self.assignments = dict(data.get("assignments", {}))
        self.categories = dict(data.get("categories", {}))
        midnight = dt_util.start_of_local_day().timestamp()
        self.checked = {
            uid: float(ts) for uid, ts in (data.get("checked") or {}).items() if float(ts) >= midnight
        }

    async def _async_save(self) -> None:
        await self._store.async_save(
            {"assignments": self.assignments, "checked": self.checked, "categories": self.categories}
        )

    async def async_midnight(self) -> None:
        """Um 0 Uhr: abgehakte Artikel endgültig ausblenden."""
        if self.checked:
            self.checked = {}
            await self._async_save()
            self.async_update_listeners()

    async def async_set_store(self, name: str, store_id: str | None) -> None:
        key = self.item_key(name)
        if store_id:
            self.assignments[key] = store_id
        else:
            self.assignments.pop(key, None)
        await self._async_save()
        self.async_update_listeners()

    async def async_set_category(self, name: str, category: str | None) -> None:
        """Bereich für einen Artikel merken (leer = automatisch)."""
        key = self.item_key(name)
        if category:
            self.categories[key] = category
        else:
            self.categories.pop(key, None)
        await self._async_save()
        self.async_update_listeners()

    async def async_rename_assignment(self, old: str, new: str) -> None:
        old_key, new_key = self.item_key(old), self.item_key(new)
        changed = False
        for table in (self.assignments, self.categories):
            if old_key in table and old_key != new_key:
                table[new_key] = table.pop(old_key)
                changed = True
        if changed:
            await self._async_save()

    @property
    def category_settings(self) -> dict[str, Any]:
        """Bereiche, Standard-Reihenfolge und Einstellungen je Geschäft für die Karte."""
        order = [c for c in self.entry.options.get(CONF_CATEGORY_ORDER, []) if c in CATEGORIES]
        order += [c for c in DEFAULT_CATEGORY_ORDER if c not in order]
        stores: dict[str, dict[str, Any]] = {}
        for sid, cfg in (self.entry.options.get(CONF_STORE_CATEGORIES) or {}).items():
            own = [c for c in (cfg.get("order") or []) if c in CATEGORIES]
            if own:
                own += [c for c in order if c not in own]
            stores[sid] = {
                "order": own or None,
                "hidden": [c for c in (cfg.get("hidden") or []) if c in CATEGORIES],
            }
        return {
            "catalog": [{"id": cid, "name": n, "emoji": e} for cid, (n, e) in CATEGORIES.items()],
            "order": order,
            "stores": stores,
        }

    @property
    def stores(self) -> list[dict[str, str | None]]:
        """In den Einstellungen ausgewählte Geschäfte (Reihenfolge wie im Katalog)."""
        selected = set(self.entry.options.get(CONF_STORES, []))
        result: list[dict[str, str | None]] = [
            {"id": sid, "name": name, "domain": domain, "emoji": emoji}
            for sid, (name, domain, emoji) in STORE_CATALOG.items()
            if sid in selected
        ]
        custom = self.entry.options.get(CONF_CUSTOM_STORES, "") or ""
        for raw in custom.split(","):
            name = raw.strip()
            if name:
                result.append(
                    {"id": f"custom_{slugify(name)}", "name": name, "domain": None, "emoji": "🏪"}
                )
        return result

    async def _async_update_data(self) -> BringListData:
        new = await self.backend.async_fetch()

        # Übergang „kaufen“ → „zuletzt gekauft“ erkennen (egal ob in HA, in der Bring-App oder per Alexa abgehakt)
        changed = False
        old = self.data
        purchase_now = {i.uuid for i in new.purchase}
        recently_now = {i.uuid for i in new.recently}
        if old is not None:
            was_open = {i.uuid for i in old.purchase}
            now = time.time()
            for uid in recently_now & was_open:
                if uid not in self.checked:
                    self.checked[uid] = now
                    changed = True
        for uid in list(self.checked):
            if uid in purchase_now or uid not in recently_now:
                del self.checked[uid]
                changed = True
        if changed:
            await self._async_save()
        return new
