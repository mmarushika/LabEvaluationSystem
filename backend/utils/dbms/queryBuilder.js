const oracledb = require('oracledb');

const VARCHAR_MAX_SIZE = 100;
function buildCreateTableQuery(schema) {
    const rows = schema.rows;
    let sql = `CREATE TABLE ${schema.tableName} (`
    for (let i = 0; i < rows.length; i++) {
        sql += `${rows[i].columnName} ${rows[i].columnType}`
        if (rows[i].columnType == 'VARCHAR2') {
            sql += `(${VARCHAR_MAX_SIZE})`;
        }
        if (i != rows.length - 1) {
            sql += ", "
        } else {
            sql += ")";
        }
    }
    return sql;
}

function buildDropTableQuery(tableName) {
    return `DROP TABLE ${tableName}`;
}
function buildInsertTableQuery(tableName, rows) {
    let sql = `INSERT INTO ${tableName} VALUES (`

    let columnNames = Object.keys(rows[0]);
    for (let i = 0; i < columnNames.length; i++) {
        sql += `:${columnNames[i]}`
        if (i != columnNames.length - 1) {
            sql += ", "
        } else {
            sql += ")";
        }
    }

    return {
        sql: sql,
        binds: rows
    }
}

function buildSelectTableQuery(tableName) {
    return `SELECT * FROM ${tableName}`;
}

function buildSelectAllTableNamesQuery() {
    return  `SELECT TABLE_NAME FROM USER_TABLES`
}

function buildPLSQLCall(name, variables) {
    const args = variables
        .map(v => `${v.name} => :${v.name}`)
        .join(', ');
    return `${name}(${args})`;
}

function buildBindVariables(variables, returnValue) {
    let bindVar = {};
    for(const v of variables) {
        bindVar[v.name] = {
            dir: _getBindDir(v.dir),
            type: _getBindType(v.type)
        }
        if(v.dir == "IN" || v.dir == "INOUT") {
            bindVar[v.name]["val"] = v.value;
        }
        if((v.type == "VARCHAR2" || v.type == "STRING") && (v.dir == "OUT" || v.dir == "INOUT")) {
            bindVar[v.name]["maxSize"] = 100;
        }
    }
    if(returnValue) {
        bindVar["returnVal"] = {
            dir: oracledb.BIND_OUT,
            type: _getBindType(returnValue.type)
        }
    }
    return bindVar;
}

module.exports = {
    buildDropTableQuery,
    buildInsertTableQuery,
    buildCreateTableQuery,
    buildSelectTableQuery,
    buildSelectAllTableNamesQuery,
    buildPLSQLCall,
    buildBindVariables,
    
}

function _getBindDir(type) {
    switch(type) {
        case 'IN':
            return oracledb.BIND_IN;
        case 'OUT':
            return oracledb.BIND_OUT;
        case 'INOUT':
            return oracledb.BIND_INOUT;
        default:
            return null;
    }
}

function _getBindType(type) {
    switch(type) {
        case 'NUMBER':
            return oracledb.NUMBER;
        case 'STRING':
        case 'VARCHAR2':
            return oracledb.STRING;
        case 'DATE':
            return oracledb.DATE;
        default:
            return null;
    }
}