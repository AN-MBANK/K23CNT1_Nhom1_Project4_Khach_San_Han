/**
 * CAU HINH KET NOI SQL SERVER
 * File: config/db.js
 */
const sql = require('mssql');

const dbConfig = {
    server: process.env.DB_SERVER || 'localhost',
    port: parseInt(process.env.DB_PORT) || 1433,
    database: process.env.DB_DATABASE || 'QL_KhachSan_HAN',
    user: process.env.DB_USER || 'hanhotel',
    password: process.env.DB_PASSWORD || '123456',
    // Dung instanceName cho named instance (SQLEXPRESS)
    instanceName: process.env.DB_INSTANCE || 'SQLEXPRESS',
    options: {
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: true,
        enableArithAbort: true,
        charset: 'UTF-8',
        // Tang timeout len 30 giay
        connectionTimeout: 30000,
        requestTimeout: 30000
    },
    pool: {
        max: 10,
        min: 0,
        idleTimeoutMillis: 30000
    }
};

let pool = null;

/**
 * Lay ket noi pool (reuse)
 */
async function getPool() {
    if (!pool) {
        try {
            console.log('   Dang ket noi SQL Server...');
            console.log('   Server:', dbConfig.server + '\\' + dbConfig.instanceName);
            console.log('   Database:', dbConfig.database);
            console.log('   User:', dbConfig.user);
            pool = await sql.connect(dbConfig);
            console.log('✅ Ket noi SQL Server thanh cong!');
        } catch (err) {
            console.error('❌ Loi ket noi SQL Server:', err.message);
            console.error('');
            console.error('=== TRO GIUP KET NOI SQL SERVER ===');
            console.error('1. Kiem tra SQL Server dang chay:');
            console.error('   - Mo Services (services.msc)');
            console.error('   - Tim "SQL Server (SQLEXPRESS)"');
            console.error('   - Dam bao trang thai la "Running"');
            console.error('');
            console.error('2. Bat TCP/IP:');
            console.error('   - Mo SQL Server Configuration Manager');
            console.error('   - SQL Server Network Configuration > Protocols for SQLEXPRESS');
            console.error('   - Click phai "TCP/IP" > Enabled = Yes');
            console.error('   - Restart SQL Server service');
            console.error('');
            console.error('3. Bat SQL Server Browser:');
            console.error('   - Mo Services (services.msc)');
            console.error('   - Tim "SQL Server Browser"');
            console.error('   - Click phai > Start');
            console.error('');
            console.error('4. Kiem tra ten instance:');
            console.error('   - Mo SQL Server Management Studio (SSMS)');
            console.error('   - Xem ten server: "Server name" dropdown');
            console.error('   - Neu khong phai SQLEXPRESS, sua file .env:');
            console.error('     DB_INSTANCE=TEN_INSTANCE_CUA_BAN');
            console.error('');
            console.error('5. Thu dung Windows Auth (khong can user/pass):');
            console.error('   - Trong file .env, doi DB_USER=va DB_PASSWORD=');
            console.error('   - Va them DB_AUTH=windows');
            console.error('==================================');
            pool = null;
            throw err;
        }
    }
    return pool;
}

/**
 * Thuc thi query SELECT
 * @param {string} queryString - Cau query SQL
 * @returns {Promise<Array>}
 */
async function query(queryString) {
    const pool = await getPool();
    const result = await pool.request().query(queryString);
    return result.recordset;
}

/**
 * Thuc thi query voi tham so
 * @param {string} queryString - Cau query SQL co @param
 * @param {Object} params - { ten_tham_so: gia_tri }
 * @returns {Promise<Array>}
 */
async function queryWithParams(queryString, params) {
    const pool = await getPool();
    const request = pool.request();

    if (params) {
        for (const [key, value] of Object.entries(params)) {
            if (value === null || value === undefined) {
                request.input(key, sql.Null);
            } else if (typeof value === 'number') {
                request.input(key, sql.Int, value);
            } else if (value instanceof Date) {
                request.input(key, sql.Date, value);
            } else {
                request.input(key, sql.NVarChar(255), value);
            }
        }
    }

    const result = await request.query(queryString);
    return result.recordset;
}

/**
 * Thuc thi INSERT/UPDATE/DELETE
 * @param {string} queryString
 * @param {Object} params
 * @returns {Promise<Object>}
 */
async function execute(queryString, params) {
    const pool = await getPool();
    const request = pool.request();

    if (params) {
        for (const [key, value] of Object.entries(params)) {
            if (value === null || value === undefined) {
                request.input(key, sql.Null);
            } else if (typeof value === 'number' && Number.isInteger(value)) {
                request.input(key, sql.Int, value);
            } else if (typeof value === 'number') {
                request.input(key, sql.Decimal(18, 2), value);
            } else if (value instanceof Date) {
                request.input(key, sql.Date, value);
            } else {
                request.input(key, sql.NVarChar(255), value);
            }
        }
    }

    const result = await request.query(queryString);
    return result;
}

module.exports = { sql, getPool, query, queryWithParams, execute };
