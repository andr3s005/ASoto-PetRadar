const { Client } = require('pg');

async function test() {
  console.log('🔧 Probando conexión con localhost...');
  
  const client = new Client({
    host: 'localhost',  // ← CAMBIA ESTO A localhost
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    database: 'petradar',
  });

  try {
    await client.connect();
    console.log('✅ CONECTADO!');
    const res = await client.query('SELECT NOW()');
    console.log('   Hora DB:', res.rows[0].now);
    await client.end();
  } catch (err) {
    console.error('❌ ERROR:', err.message);
  }
}

test();