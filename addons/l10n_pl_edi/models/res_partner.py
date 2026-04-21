from odoo import fields, models


class ResPartner(models.Model):
    _inherit = 'res.partner'

    invoice_edi_format = fields.Selection(selection_add=[('fa3_pl', "Polish FA3")])
    l10n_pl_is_lgu = fields.Boolean("LGU",
        help="Whether this partner is a Local Government Unit.\n"
        "If checked, children partner will be considered as subordinated to this LGU.\n"
        "This will be reflected in the FA (3) documents.\n")

    def _get_suggested_invoice_edi_format(self):
        # EXTENDS 'account'
        if self.country_code == 'PL':
            return 'fa3_pl'
        return super()._get_suggested_invoice_edi_format()
