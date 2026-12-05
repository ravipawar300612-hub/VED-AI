// ==========================================
// VED AI DATABASE — TURSO CLOUD (BULLETPROOF v2)
// Founder : Sayali P. R. Pawar
// ==========================================
const { createClient } = require('@libsql/client');

const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url || !authToken) {
    console.error('❌ DATABASE: Render mein TURSO_DATABASE_URL aur TURSO_AUTH_TOKEN env add karo!');
}

const client = createClient({ url: url, authToken: authToken });

const db = {
    run(query, params, callback) {
        // Flexible: db.run(q, cb) OR db.run(q, [args], cb)
        let args = [], cb = null;
        if (typeof params === 'function') { cb = params; args = []; }
        else if (Array.isArray(params)) { args = params; cb = callback || null; }
        else { args = []; cb = callback || null; }

        client.execute({ sql: query, args: args })
            .then(function (res) { 
                if (cb) cb.call({ changes: res.rowsAffected }, null); 
            })
            .catch(function (err) { 
                console.error('❌ DB run error:', err.message); 
                if (cb) cb.call({ changes: 0 }, err); 
            });
    },

    all(query, params, callback) {
        // Flexible: db.all(q, cb) OR db.all(q, [args], cb)
        let args = [], cb = null;
        if (typeof params === 'function') { cb = params; args = []; }
        else if (Array.isArray(params)) { args = params; cb = callback || null; }
        else { args = []; cb = callback || null; }

        client.execute({ sql: query, args: args })
            .then(function (res) { 
                if (cb) cb(null, res.rows); 
            })
            .catch(function (err) { 
                console.error('❌ DB all error:', err.message); 
                if (cb) cb(err, []); 
            });
    },

    get(query, params, callback) {
        // Flexible: db.get(q, cb) OR db.get(q, [args], cb)
        let args = [], cb = null;
        if (typeof params === 'function') { cb = params; args = []; }
        else if (Array.isArray(params)) { args = params; cb = callback || null; }
        else { args = []; cb = callback || null; }

        client.execute({ sql: query, args: args })
            .then(function (res) { 
                if (cb) cb(null, res.rows[0]); 
            })
            .catch(function (err) { 
                if (cb) cb(err, undefined); 
            });
    },

    exec(sql, callback) {
        client.executeMultiple(sql)
            .then(function () { if (callback) callback(null); })
            .catch(function (err) { if (callback) callback(err); });
    },

    close(cb) { if (cb) cb(null); }
};

client.execute('SELECT 1')
    .then(function () { console.log('☁️ TURSO CLOUD DATABASE CONNECTED — VED ki memory ab PERMANENT!'); })
    .catch(function (e) { console.error('❌ Turso connection fail:', e.message); });

module.exports = db;