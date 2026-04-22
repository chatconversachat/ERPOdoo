# Part of Odoo. See LICENSE file for full copyright and licensing details.

import odoo
from odoo.addons.web.tests.test_js import unit_test_error_checker


class PublicSpreadsheetTestSuite(odoo.tests.HttpCase):
    def test_public_spreadsheet(self):
        self.browser_js(
            "/web/tests/public_spreadsheet?headless&loglevel=2&preset=desktop",
            "",
            "",
            login="admin",
            timeout=1800,
            success_signal="[HOOT] Test suite succeeded",
            error_checker=unit_test_error_checker,
        )
