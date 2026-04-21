from functools import wraps

from odoo import models

def pint_keys(*keys: str):
    def decorator(func):
        @wraps(func)
        def wrapper(self, vals, *args, **kwargs):
            vals_pint_keys = vals.get('pint_keys', {})
            if any(k in vals_pint_keys for k in keys):
                return func(self, vals, *args, **kwargs)
            return None
        return wrapper
    return decorator


class AccountEdiUBLPintEU(models.AbstractModel):
    _name = "account.edi.ubl_pint_base"
    _inherit = 'account.edi.ubl_pint'
    _description = "UBL PINT EU"

    # -------------------------------------------------------------------------
    # EXPORT: Invoice & Credit Note layer
    # -------------------------------------------------------------------------

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_id_node(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_id_node(vals)
        self._ubl_invoice_update_id_node(vals)

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_issue_date_node(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_issue_date_node(vals)
        self._ubl_invoice_update_issue_date_node(vals)

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_due_date_node(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_due_date_node(vals)
        self._ubl_invoice_update_due_date_node(vals)

    @pint_keys('pint_invoice')
    def _ubl_add_invoice_type_code_node(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_invoice_type_code_node(vals)
        vals['document_node']['cbc:InvoiceTypeCode']['_text'] = 380

    @pint_keys('pint_credit_note')
    def _ubl_add_credit_note_type_code_node(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_credit_note_type_code_node(vals)
        vals['document_node']['cbc:CreditNoteTypeCode']['_text'] = 381

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_notes_nodes(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_notes_nodes(vals)
        self._ubl_invoice_update_notes_node(vals)

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_order_reference_node(self, vals):
        # EXTENDS account.edi.xml.ubl_pint
        super()._ubl_add_order_reference_node(vals)
        self._ubl_invoice_update_order_reference_node(vals)

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_get_delivery_node_from_delivery_address(self, vals):
        # EXTENDS account.edi.ubl
        node = super()._ubl_get_delivery_node_from_delivery_address(vals)
        self._ubl_invoice_update_delivery_node_from_delivery_address(vals, node)
        return node

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_invoice_delivery_nodes(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_invoice_delivery_nodes(vals)
        self._ubl_invoice_update_delivery_nodes(vals)

    @pint_keys('pint_credit_note')
    def _ubl_add_billing_reference_nodes(self, vals):
        # EXTENDS account.edi.ubl
        # A group of business terms providing information on one or more preceding Invoices.
        # [ibr-055]-Each Preceding Invoice reference (ibg-03) MUST contain a Preceding Invoice reference (ibt-025).
        # [ibr-sr-06]-Preceding invoice reference (ibt-025) MUST occur maximum once
        super()._ubl_add_billing_reference_nodes(vals)

        credit_note = vals['invoice']
        payment_term_lines = credit_note.line_ids.filtered(lambda line: line.account_id.account_type == 'asset_receivable')
        preceding_invoice_names = [
            preceding_invoice_name
            for preceding_invoice_name in (
                payment_term_lines
                .matched_credit_ids.credit_move_id.move_id
                .mapped('name')
            )
            if preceding_invoice_name and preceding_invoice_name != '/'
        ]

        nodes = vals['document_node']['cac:BillingReference']
        for preceding_invoice_name in preceding_invoice_names:
            nodes.append({
                'cac:InvoiceDocumentReference': {
                    'cbc:ID': {'_text': preceding_invoice_name},
                }
            })

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_payment_means_nodes(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_payment_means_nodes(vals)
        self._ubl_invoice_update_add_payment_means_nodes(vals)

    @pint_keys('pint_invoice')
    def _ubl_add_payment_terms_nodes(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_payment_terms_nodes(vals)
        self._ubl_invoice_update_add_payment_terms_nodes(vals)

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_allowance_charge_nodes(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_allowance_charge_nodes(vals)
        self._ubl_invoice_update_add_allowance_charge_nodes(vals)

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_legal_monetary_total_payable_rounding_amount_node(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_legal_monetary_total_payable_rounding_amount_node(vals)
        self._ubl_invoice_update_legal_monetary_total_payable_rounding_amount_node(vals)

    @pint_keys('pint_invoice', 'pint_credit_note')
    def _ubl_add_legal_monetary_total_prepaid_payable_amount_node(self, vals):
        # EXTENDS account.edi.ubl
        super()._ubl_add_legal_monetary_total_prepaid_payable_amount_node(vals)
        self._ubl_invoice_update_legal_monetary_total_prepaid_payable_amount_node(vals)
