from odoo import models


class AccountEdiUBLPintSelfbilling(models.AbstractModel):
    _name = "account.edi.ubl_pint_selfbilling"
    _inherit = 'account.edi.ubl_pint_invoice'
    _description = "UBL PINT Self-Billing"

    def _ubl_add_invoice_type_code_node(self, vals):
        # EXTENDS account.edi.ubl_pint_invoice
        super()._ubl_add_invoice_type_code_node(vals)
        vals['document_node']['cbc:InvoiceTypeCode']['_text'] = 389
