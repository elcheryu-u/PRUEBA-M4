SELECT
pp.name AS platform,
c.name AS client_name,
i.invoice_number,
i.billing_period,
i.invoiced_amount,
i.amount_paid,
t.transaction_date
FROM invoices i
JOIN clients c ON i.id_client = c.id_client
JOIN transactions t ON i.id_transaction = t.id_transaction
JOIN payment_platforms pp ON i.id_payment_platform = pp.id_payment_platform
WHERE pp.name = "Nequi"
;
