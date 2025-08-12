const validateInput = (data, schema, isUpdate = false) => {
    for (const field of schema) {
        if (field.Key === 'PRI' && !isUpdate) continue;
        if (field.Null === 'NO' && !(field.Field in data) && !isUpdate) {
            throw new Error(`Campo requerido faltante: ${field.Field}`);
        }

        if (field.Null === 'YES' && !data[field.Field]) return true;

        if (field.Field in data && data[field.Field] !== null) {
            const value = data[field.Field];
            if (field.Type.includes('int') && isNaN(parseInt(value))) {
                throw new Error(`Campo ${field.Field} debe ser un número entero`);
            }
            if (field.Type.includes('varchar') && typeof value !== 'string') {
                throw new Error(`Campo ${field.Field} debe ser una cadena`);
            }
            if (field.Type.includes('decimal') && isNaN(parseFloat(value))) {
                throw new Error(`Campo ${field.Field} debe ser un número decimal`);
            }
        }
    }

    return true;
}

const validateQueryParams = (params, requiredParams) => {
    for (const param of requiredParams) {
        if (!(param in params)) {
            throw new Error(`Parámetro requerido faltante: ${param}`);
        }
        if (param.includes('date') && !/^\d{4}-\d{2}-\d{2}$/.test(params[param])) {
            throw new Error(`Parámetro ${param} debe ser una fecha válida (YYYY-MM-DD)`);
        }
        if (param === 'min_clients' && isNaN(parseInt(params[param]))) {
            throw new Error(`Parámetro ${param} debe ser un número entero`);
        }
    }
    return true;
};

module.exports = { validateInput, validateQueryParams };