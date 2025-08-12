/** @type {import('mysql2/promise').Pool} */
const db = require('../config/db');
const { validateInput } = require('../middleware/validation');
const { getSchema } = require('../models');

const getAll = async (req, res, next) => {
    try {
        const table = req.params.table;
        const [rows] = await db.execute(`SELECT * FROM ${table}`);
        res.json(rows);
    } catch (err) {
        next(err);
    }
};

/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').NextFunction} next 
 */
const getOne = async (req, res, next) => {
    try {
        const { table, id, field_name } = req.params;
        const [rows] = await db.execute(`SELECT * FROM ${table} WHERE ${field_name} = ?`, [id * 1]);

        if (!rows.length) return res.status(404).json({ error: 'Not found' });
        res.json(rows[0]);
    } catch (err) {
        next(err);
    }
};

/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').NextFunction} next 
 */
const create = async (req, res, next) => {
    try {
        const table = req.params.table;
        const data = req.body;
        const schema = await getSchema(table);
        if (!validateInput(data, schema)) return res.status(400).json({ error: 'Invalid data' });

        const fields = Object.keys(data).join(', ');
        const placeholders = Object.keys(data).map(() => '?').join(', ');
        const values = Object.values(data);
        const [result] = await db.execute(`INSERT INTO ${table} (${fields}) VALUES (${placeholders})`, values);
        res.status(201).json({ id: result.insertId });
    } catch (err) {
        next(err);
    }
}

/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').NextFunction} next 
 */
const update = async (req, res, next) => {
    try {
        const { table, id, field_name } = req.params;
        const data = req.body;
        const schema = await getSchema(table);
        if (!validateInput(data, schema, true)) return res.status(400).json({ error: 'Invalid data' });

        const sets = Object.keys(data).map(key => `${key} = ?`).join(', ');
        const values = [...Object.values(data), id * 1];
        await db.execute(`UPDATE ${table} SET ${sets} WHERE ${field_name} = ?`, values);
        res.json({ message: 'Updated' });
    } catch (err) {
        next(err);
    }
}

/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').NextFunction} next 
 */
const remove = async (req, res, next) => {
    try {
        const { table, id, field_name } = req.params;
        
        console.log(table, id, field_name)
        
        await db.execute(`DELETE FROM ${table} WHERE ${field_name} = ?`, [id * 1]);
        res.json({ message: 'Deleted' });
    } catch (err) {
        next(err);
    }
};

/**
 * 
 * @param {import('express').Request} req 
 * @param {import('express').Response} res 
 * @param {import('express').NextFunction} next 
 */
const getSchemaHandler = async (req, res, next) => {
    try {
        const table = req.params.table;
        const schema = await getSchema(table);
        res.json(schema.map(field => ({ name: field.Field, type: field.Type, key: field.Key })));
    } catch (err) {
        next(err);
    }
};

module.exports = { getAll, getOne, create, update, remove, getSchema: getSchemaHandler };