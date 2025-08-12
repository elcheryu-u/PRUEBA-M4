const db = require('../config/db');
const { validateQueryParams } = require('../middleware/validation');

const queryDefinitions = {
    getTables: {
        sql: `
            SHOW TABLES
        `,
        params: []
    },
    getTotalPaid: {
        sql: `SELECT 
            c.id_client, 
            c.name, 
            AVG(i.invoiced_amount) AS total_paid
            FROM invoices i 
            JOIN clients c ON i.id_client = c.id_client 
            GROUP BY c.id_client
        `,
        params: []
    },
    getPending: {
        sql: `SELECT 
            i.id_invoice,
            t.id_transaction,
            c.id_client,
            s.name
            FROM invoices i
            JOIN transactions t ON i.id_transaction = t.id_transaction
            JOIN clients c ON i.id_client = c.id_client
            JOIN states s ON t.id_state = s.id_state
            WHERE s.name = "Pendiente"
        `,
        params: []
    },
    getPerPlatform: {
        sql: `SELECT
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
            WHERE pp.name = ?
        `,
        params: ['name']
    }
};

/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next 
 */
const executeQuery = async (req, res, next) => {
    const { type } = req.params;
    const queryParams = req.body;

    if (!queryDefinitions[type]) {
        return res.status(400).json({ error: `Tipo de consulta inválido: ${type}`});
    }

    const { sql, params } = queryDefinitions[type];

    try {
        validateQueryParams(queryParams, params);

        const values = params.map(param => {
            if (!(param in queryParams)) {
                throw new Error(`Parámetro requerido faltante: ${param}`);
            }
            return queryParams[param];
        });

        const [results] = await db.execute(sql, values);
        res.json({ results, message: `Consulta ${type} ejecutada exitosamente` });
    } catch (err) {
        console.error('Query Error:', err.message, { type, queryParams });
        res.status(400).json({ error: err.message || 'Error al ejecutar la consulta' });
    }
};

module.exports = { executeQuery };