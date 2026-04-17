import inspect

from odoo import models


class AccountEdiXmlUBLBIS3(models.AbstractModel):
    _inherit = "account.edi.xml.ubl_bis3"

    def _can_export_selfbilling(self):
        # At the moment, self-billing is only supported for BIS3.
        return self._name == 'account.edi.xml.ubl_bis3'

    def _resolve_pint_layer(self, vals, *args, **kwargs):
        method_name = inspect.stack()[1][3]
        if vals.get('process_type') == 'selfbilling':
            getattr(self.env['account.edi.ubl_pint_selfbilling'], method_name)(vals, *args, **kwargs)
        elif (invoice := vals.get('invoice')) and invoice.move_type == 'out_invoice':
            getattr(self.env['account.edi.ubl_pint_invoice'], method_name)(vals, *args, **kwargs)
        elif (invoice := vals.get('invoice')) and invoice.move_type == 'out_refund':
            getattr(self.env['account.edi.ubl_pint_credit_note'], method_name)(vals, *args, **kwargs)
        else:
            getattr(self.env['account.edi.ubl_pint'], method_name)(vals, *args, **kwargs)

    def _ubl_add_customization_id_node(self, vals):
        super()._ubl_add_customization_id_node(vals)
        if vals.get('process_type') == 'selfbilling':
            vals['document_node']['cbc:CustomizationID']['_text'] = self._get_selfbilling_customization_ids()['ubl_bis3']

    def _ubl_add_profile_id_node(self, vals):
        super()._ubl_add_profile_id_node(vals)
        if vals.get('process_type') == 'selfbilling':
            vals['document_node']['cbc:ProfileID']['_text'] = 'urn:fdc:peppol.eu:2017:poacc:selfbilling:01:1.0'

    def _add_invoice_config_vals(self, vals):
        # EXTENDS account.edi.ubl_bis3
        vals['process_type'] = 'selfbilling' if vals['invoice'].is_purchase_document() and self._can_export_selfbilling() else 'billing'
        super()._add_invoice_config_vals(vals)
        if vals['process_type'] != 'selfbilling':
            return

        customer = vals['customer']
        supplier = vals['supplier']
        vals['supplier'] = customer
        vals['customer'] = supplier
        vals['delivery'] = supplier.child_ids.filtered(lambda p: p.type == 'delivery')[:1] or supplier
