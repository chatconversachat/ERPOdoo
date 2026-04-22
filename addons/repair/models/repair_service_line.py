from odoo import fields, models


class RepairServiceLine(models.Model):
    _name = 'repair.service.line'
    _description = "Repair Service Line"

    description = fields.Char()
    product_id = fields.Many2one(
        'product.product', string='Service',
        domain="[('type', '=', 'service'), '|', ('company_id', '=', company_id), ('company_id', '=', False)]",
        check_company=True)
    repair_id = fields.Many2one('repair.order', check_company=True, index='btree_not_null', copy=False, ondelete='cascade')
    uom_id = fields.Many2one(
        'uom.uom', 'Unit', related='product_id.uom_id')
    quantity = fields.Float(
        'Quantity', digits='Product Unit', required=True, default=1.0)
    company_id = fields.Many2one(
        'res.company', 'Company', index=True)
    sale_order_id = fields.Many2one(
        'sale.order', 'Sale Order', related='repair_id.sale_order_id')

    def _create_repair_service_sale_order_line(self):
        if not self:
            return
        so_line_vals = []
        for service in self:
            if not service.repair_id.sale_order_id:
                continue
            so_line_vals.append({
                'order_id': service.repair_id.sale_order_id.id,
                'product_id': service.product_id.id,
                'product_uom_qty': service.quantity,
                'product_uom_id': service.uom_id.id,
                'qty_delivered': service.quantity if service.repair_id.state == 'done' else 0.0,
            })
            if service.repair_id.under_warranty:
                so_line_vals[-1]['price_unit'] = 0.0
            else:
                so_line_vals[-1]['price_unit'] = service.product_id.lst_price

        self.env['sale.order.line'].create(so_line_vals)

    def _set_service_qty_delivered(self):
        for line in self.sale_order_id.order_line:
            line.qty_delivered = line.product_uom_qty
