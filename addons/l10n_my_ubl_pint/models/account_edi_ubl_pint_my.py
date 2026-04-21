from odoo import models


class AccountEdiUBLPintMYInvoice(models.AbstractModel):
    _name = "account.edi.ubl_pint_my"
    _inherit = 'account.edi.ubl_pint_base'
    _description = "UBL PINT MY Invoice"

    def _ubl_add_customization_id_node(self, vals):
        # EXTENDS account.edi.ubl_pint
        super()._ubl_add_customization_id_node(vals)
        vals['document_node']['cbc:CustomizationID']['_text'] = 'urn:peppol:pint:billing-1@my-1'

    def _ubl_add_profile_id_node(self, vals):
        # EXTENDS account.edi.ubl_pint
        super()._ubl_add_profile_id_node(vals)
        vals['document_node']['cbc:ProfileID']['_text'] = 'urn:peppol:bis:billing'

