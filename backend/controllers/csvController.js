const fs = require('fs');
const csv = require('csv-parser');
/** @type {import('mysql2/promise').Pool} */
const db = require('../config/db');
const { getSchema } = require('../models');
const { validateInput } = require('../middleware/validation');

/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').NextFunction} next 
 * @returns 
 */
const uploadCSV = async (req, res, next) => {
    console.log(req.params)
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
    if (!req.params.table) return res.status(400).json({ error: 'Table name required' });


    const table = req.params.table;
    const filePath = req.file.path;
    let conn;

    try {
        conn = await db.getConnection();
        const schema = await getSchema(table);

        const rows = [];
        await new Promise((resolve, reject) => {
            fs.createReadStream(filePath)
                .pipe(csv())
                .on('data', (data) => rows.push(data))
                .on('error', reject)
                .on('end', resolve);
        });

        if (rows.length === 0) throw new Error('CSV file is empty');

        await conn.beginTransaction();

        const columns = Object.keys(rows[0]);
        const placeholders = columns.map(() => '?').join(',');

        for (const row of rows) {
            if (!validateInput(row, schema)) {
                throw new Error('Invalidad row data');
            }

            const values = columns.map(col => row[col] || null);
            await conn.execute(
                `INSERT INTO \`${table}\` (${columns.join(',')}) VALUES (${placeholders})`,
                values
            );
        }

        await conn.commit();
        await fs.promises.unlink(filePath);

        res.json({ message: 'CSV uploaded successfully', rows: rows.length });
    } catch (err) {
        if (conn) {
            try { await conn.rollback(); } catch {}
        }
        next(err);
    } finally {
        if (conn) conn.release();
    }
};

module.exports = { uploadCSV };