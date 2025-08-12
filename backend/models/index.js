const db = require('../config/db');

const getSchema = async (table) => {
    const [fields] = await db.execute(`DESCRIBE ${table}`);
    return fields;
};

module.exports = {
    getSchema,
};