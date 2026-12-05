// базаны нөлден қайта құру: npm run db
// data/ қалтасы өшіріледі, кейін кестелер мен деректер қайта жүктеледі
const fs = require("fs");
const db = require("../db");

async function main() {
  fs.rmSync(db.data_dir, { recursive: true, force: true });
  console.log("ескі база өшірілді");
  const pg = await db.connect();
  await pg.close();
}

main().catch(function (err) {
  console.error("қате:", err.message);
  process.exit(1);
});
