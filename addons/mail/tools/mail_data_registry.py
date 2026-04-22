import logging
from collections.abc import Iterable
from typing import Literal, NamedTuple

from odoo.http.routing_map import Controller
from odoo.addons.mail.tools.discuss import Store

_logger = logging.getLogger(__name__)

AUDIENCE = Literal["everyone", "logged_in", "internal"]
ALLOWED_AUDIENCE = {"everyone", "logged_in", "internal"}


class RegistryEntry(NamedTuple):
    audience: AUDIENCE
    func_name: str


class MailDataRegistry(dict[str, RegistryEntry]):
    def add(self, name: str, func_name: str, audience: AUDIENCE = "internal"):
        if audience not in ALLOWED_AUDIENCE:
            raise ValueError(
                f"Invalid audience {audience} for mail data handler {name} with function {func_name}"
            )
        if name in self and (self[name].func_name != func_name or self[name].audience != audience):
            raise ValueError(
                f"Mail data handler {name} already registered "
                f"with a different function: {self[name].func_name} vs {func_name}"
            )
        self[name] = RegistryEntry(audience=audience, func_name=func_name)

    def _execute(self, controller: Controller, name: str, store: Store, params):
        if not (entry := self.get(name)):
            _logger.warning("No mail data handler registered for %s", name)
            return
        user = controller.env.user
        if (
            entry.audience == "everyone"
            or (entry.audience == "logged_in" and not user._is_public())
            or (entry.audience == "internal" and user._is_internal())
        ):
            handler = getattr(controller, entry.func_name)
            if params is None:
                handler(store)
            elif isinstance(params, dict):
                handler(store, **params)
            elif isinstance(params, list):
                handler(store, *params)
            else:
                handler(store, params)

    def execute_for_user(self, controller: Controller, store: Store, fetch_params: Iterable | str):
        for fetch_param in fetch_params:
            name, params, data_id = (
                (fetch_param, None, None)
                if isinstance(fetch_param, str)
                else (fetch_param + [None, None])[:3]
            )
            store.data_id = data_id
            self._execute(controller, name, store, params)


mail_data_registry = MailDataRegistry()


def mail_handler(name: str | None = None, audience: AUDIENCE = "internal"):
    def mail_handler__decorator(func):
        if name:
            mail_data_registry.add(name, func.__name__, audience=audience)
        return func

    return mail_handler__decorator
