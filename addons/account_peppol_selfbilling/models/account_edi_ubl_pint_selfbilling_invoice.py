from odoo import models


class AccountEdiUblPintSelfbillingInvoice(models.AbstractModel):
    _name = "account.edi.ubl_pint_selfbilling_invoice"
    _inherit = 'account.edi.ubl_pint_eu_invoice'
    _description = "UBL PINT Self-Billing Invoice"

    def _ubl_add_invoice_type_code_node(self, vals):
        # EXTENDS account.edi.ubl_pint_invoice
        super()._ubl_add_invoice_type_code_node(vals)
        vals['document_node']['cbc:InvoiceTypeCode']['_text'] = 389

    def _ubl_add_customization_id_node(self, vals):
        # EXTENDS account.edi.ubl_pint_invoice
        super()._ubl_add_customization_id_node(vals)
        vals['document_node']['cbc:CustomizationID']['_text'] = 'urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:selfbilling:3.0'

    def _ubl_add_profile_id_node(self, vals):
        # EXTENDS account.edi.ubl_pint_invoice
        super()._ubl_add_profile_id_node(vals)
        vals['document_node']['cbc:ProfileID']['_text'] = 'urn:fdc:peppol.eu:2017:poacc:selfbilling:01:1.0'
