import { initAuthCreds } from './auth-utils.js';
import { BufferJSON } from './generics.js';
export const useSqliteAuthState = async (dbPath = './auth_state.sqlite') => {
    const { DatabaseSync } = (await import('node:sqlite'));
    const db = new DatabaseSync(dbPath);
    db.exec(`CREATE TABLE IF NOT EXISTS auth (key TEXT PRIMARY KEY, value TEXT)`);
    const readData = (key) => {
        const row = db.prepare('SELECT value FROM auth WHERE key = ?').get(key);
        return row?.value ? JSON.parse(row.value, BufferJSON.reviver) : null;
    };
    const writeData = (key, value) => {
        db.prepare('INSERT OR REPLACE INTO auth (key, value) VALUES (?, ?)').run(key, JSON.stringify(value, BufferJSON.replacer));
    };
    const removeData = (key) => {
        db.prepare('DELETE FROM auth WHERE key = ?').run(key);
    };
    const creds = readData('creds') || initAuthCreds();
    return {
        state: {
            creds,
            keys: {
                get: async (type, ids) => {
                    const data = {};
                    for (const id of ids) {
                        data[id] = readData(`${type}-${id}`);
                    }
                    return data;
                },
                set: async (data) => {
                    for (const category in data) {
                        for (const id in data[category]) {
                            const value = data[category][id];
                            const key = `${category}-${id}`;
                            if (value)
                                writeData(key, value);
                            else
                                removeData(key);
                        }
                    }
                }
            }
        },
        saveCreds: async () => writeData('creds', creds)
    };
};
