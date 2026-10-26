import {readFile} from 'node:fs/promises';
import {db} from './db.js';
const client=await db.connect();
try{await client.query('BEGIN');await client.query(await readFile(new URL('../schema.sql',import.meta.url),'utf8'));await client.query('COMMIT');console.log('Database migration completed');}catch(e){await client.query('ROLLBACK');throw e;}finally{client.release();await db.end();}
