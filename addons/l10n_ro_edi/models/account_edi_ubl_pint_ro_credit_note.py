from odoo import models


class AccountEdiUBLPintROCreditNote(models.AbstractModel):
    _name = "account.edi.ubl_pint_ro_credit_note"
    _inherit = ['account.edi.ubl_pint_eu_credit_note', 'account.edi.ubl_pint_ro']
    _description = "UBL PINT RO Credit Note"

    def _ubl_add_customization_id_node(self, vals):
        # EXTENDS account.edi.ubl_pint_eu_credit_note
        super()._ubl_add_customization_id_node(vals)
        vals['document_node']['cbc:CustomizationID']['_text'] = 'urn:cen.eu:en16931:2017#compliant#urn:efactura.mfinante.ro:CIUS-RO:1.0.1'

    def _ubl_add_tax_currency_code_node(self, vals):
        # EXTENDS account.edi.ubl_pint_eu_credit_note
        self._ubl_add_tax_currency_code_node_company_currency(vals)
