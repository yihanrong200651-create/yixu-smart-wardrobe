import pg from 'pg';
export const db=new pg.Pool({connectionString:process.env.DATABASE_URL,max:10});
export async function query(sql,args=[]){return (await db.query(sql,args)).rows;}
