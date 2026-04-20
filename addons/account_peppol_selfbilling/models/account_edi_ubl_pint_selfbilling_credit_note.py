from odoo import models


class AccountEdiUblPintSelfbillingCreditNote(models.AbstractModel):
    _name = "account.edi.ubl_pint_selfbilling_credit_note"
    _inherit = 'account.edi.ubl_pint_eu_credit_note'
    _description = "UBL PINT Self-Billing Credit Note"

    def _ubl_add_credit_note_type_code_node(self, vals):
        # EXTENDS account.edi.ubl_pint_credit_note
        super()._ubl_add_credit_note_type_code_node(vals)
        vals['document_node']['cbc:CreditNoteTypeCode']['_text'] = 261

    def _ubl_add_customization_id_node(self, vals):
        # EXTENDS account.edi.ubl_pint_credit_note
        super()._ubl_add_customization_id_node(vals)
        vals['document_node']['cbc:CustomizationID']['_text'] = 'urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:selfbilling:3.0'

    def _ubl_add_profile_id_node(self, vals):
        # EXTENDS account.edi.ubl_pint_credit_note
        super()._ubl_add_profile_id_node(vals)
        vals['document_node']['cbc:ProfileID']['_text'] = 'urn:fdc:peppol.eu:2017:poacc:selfbilling:01:1.0'
