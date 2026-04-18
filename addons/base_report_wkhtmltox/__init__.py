# Part of Odoo. See LICENSE file for full copyright and licensing details.

from . import models


def post_init_hook(env):  # noqa: RUF067
    env.cr.execute("""
        UPDATE res_company
        SET report_rendering_engine = 'wkhtmltopdf'
        WHERE report_rendering_engine = 'html'
    """)
