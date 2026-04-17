from odoo import models

from odoo.addons.account_edi_ubl_cii.models.account_edi_common import EUROPEAN_ECONOMIC_AREA_COUNTRY_CODES


class AccountEdiUBLPintEUInvoice(models.AbstractModel):
    _name = "account.edi.ubl_pint_eu_invoice"
    _inherit = 'account.edi.ubl_pint_invoice'
    _description = "UBL PINT EU Invoice"

    def _ubl_add_customization_id_node(self, vals):
        # EXTENDS account.edi.ubl_pint_invoice
        super()._ubl_add_customization_id_node(vals)
        vals['document_node']['cbc:CustomizationID']['_text'] = 'urn:cen.eu:en16931:2017#compliant#urn:fdc:peppol.eu:2017:poacc:billing:3.0'

    def _ubl_add_profile_id_node(self, vals):
        # EXTENDS account.edi.ubl_pint_invoice
        super()._ubl_add_profile_id_node(vals)
        vals['document_node']['cbc:ProfileID']['_text'] = 'urn:fdc:peppol.eu:2017:poacc:billing:01:1.0'

    def _ubl_invoice_update_delivery_node_from_delivery_address(self, vals, node):
        # EXTENDS account.edi.ubl_pint
        # Intracom delivery inside European area.
        node = super()._ubl_invoice_update_delivery_node_from_delivery_address(vals, node)
        invoice = vals['invoice']
        customer = vals['customer']
        supplier = vals['supplier']
        if (
            customer.country_id.code in EUROPEAN_ECONOMIC_AREA_COUNTRY_CODES
            and supplier.country_id.code in EUROPEAN_ECONOMIC_AREA_COUNTRY_CODES
            and supplier.country_id != customer.country_id
        ):
            node['cbc:ActualDeliveryDate']['_text'] = invoice.invoice_date
        return node

    def _ubl_invoice_update_add_payment_means_nodes(self, vals):
        # EXTENDS account.edi.ubl_pint
        super()._ubl_invoice_update_add_payment_means_nodes(vals)
        # [DK] In Denmark payment code 30 is not allowed. Hardcode to 1 ("unknown")
        # as we cannot deduce this information from the invoice.
        customer = vals['customer'].commercial_partner_id
        if customer.country_code == 'DK':
            nodes = vals['document_node']['cac:PaymentMeans']
            for node in nodes:
                node['cbc:PaymentMeansCode']['_text'] = 1
                node['cbc:PaymentMeansCode']['name'] = 'unknown'
