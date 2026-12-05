// дерекқор: pglite — node ішінде жұмыс істейтін нағыз postgresql
// postgres орнату да, құпиясөз де керек емес, деректер data/ қалтасында сақталады
const fs = require("fs");
const path = require("path");
const config = require("./config");

const data_dir = path.join(__dirname, config.data_dir);
let ready = null;

// pg кітапханасы сияқты: bigint және numeric жол болып келеді
const parsers = { 20: String, 1700: String };

// бірінші рет ашылғанда кестелер мен деректерді өзі жүктейді
async function open() {
  const { PGlite } = await import("@electric-sql/pglite");
  let pg;
  try {
    pg = await PGlite.create(data_dir, { parsers });
  } catch (err) {
    // data/ бұзылып қалса (мысалы сервер екі рет қосылса) оны шетке қойып, жаңасын жасаймыз
    const broken = data_dir + "-broken-" + Date.now();
    fs.renameSync(data_dir, broken);
    console.log("база бұзылған екен, ол " + path.basename(broken) + " болып сақталды, жаңасы жасалады");
    pg = await PGlite.create(data_dir, { parsers });
  }
  const found = await pg.query("select 1 from information_schema.tables where table_name = 'users'");
  if (found.rows.length === 0) {
    console.log("база бос, деректер жүктеліп жатыр...");
    await pg.exec(fs.readFileSync(path.join(__dirname, "db", "schema.sql"), "utf8"));
    await pg.exec(fs.readFileSync(path.join(__dirname, "db", "seed.sql"), "utf8"));
    console.log("база дайын");
  }
  return pg;
}

function connect() {
  if (!ready) ready = open();
  return ready;
}

// сұраныс жіберудің қысқа жолы: db.query("select ...", [параметрлер])
// жауабы pg сияқты: result.rows және result.rowCount
async function query(sql, params) {
  const pg = await connect();
  const result = await pg.query(sql, params || []);
  return { rows: result.rows, rowCount: result.affectedRows ?? result.rows.length };
}

// pgadmin немесе psql үшін базаны порт арқылы ашу (тек өз компьютерге)
// pgadmin да: host localhost, port 5433, user postgres, пароль кез келген, база postgres
async function open_port(port) {
  const { PGLiteSocketServer } = require("@electric-sql/pglite-socket");
  const server = new PGLiteSocketServer({ db: await connect(), port: port, host: "127.0.0.1", maxConnections: 10 });
  await server.start();
}

// сервер тоқтағанда базаны дұрыс жабу
async function close() {
  if (ready) await (await ready).close();
}

module.exports = { query, connect, close, open_port, data_dir };
