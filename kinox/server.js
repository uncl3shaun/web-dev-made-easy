// kinox сервері: express + postgresql (pglite)
const express = require("express");
const path = require("path");
const config = require("./config");
const db = require("./db");

const app = express();

// json денесін оқу
app.use(express.json());

// public қалтасындағы беттер: /movies сілтемесі movies.html файлын ашады
app.use(express.static(path.join(__dirname, "public"), { extensions: ["html"] }));

// api маршруттары
app.use(require("./routes/auth"));
app.use(require("./routes/movies"));
app.use(require("./routes/catalog"));
app.use(require("./routes/reviews"));
app.use(require("./routes/me"));
app.use(require("./routes/users"));
app.use(require("./routes/messages"));

// табылмаған api сұранысы
app.use("/api", function (req, res) {
  res.status(404).json({ ok: false, error: "мұндай api жоқ" });
});

// табылмаған бет — 404.html
app.use(function (req, res) {
  res.status(404).sendFile(path.join(__dirname, "public", "404.html"));
});

// серверде қате болса
app.use(function (err, req, res, next) {
  console.error(err.message);
  res.status(500).json({ ok: false, error: "сервер қатесі: " + err.message });
});

// алдымен порт тексеріледі, кейін база ашылады (бірінші рет өзі толтырылады)
// сервер екі рет қосылып кетсе, екіншісі базаға тимей тоқтайды
const server = app.listen(config.port, function () {
  db.connect().then(function () {
    console.log("kinox іске қосылды: http://localhost:" + config.port);
    return db.open_port(config.pgadmin_port).then(function () {
      console.log("pgadmin үшін база: localhost:" + config.pgadmin_port + " (user postgres, пароль кез келген)");
    }, function () {
      console.log(config.pgadmin_port + " порты бос емес, pgadmin қосылымы өшірулі");
    });
  }).catch(function (err) {
    console.error("база ашылмады:", err.message);
    process.exit(1);
  });
});

server.on("error", function (err) {
  if (err.code === "EADDRINUSE") console.error(config.port + " порты бос емес, kinox басқа терминалда қосулы тұрған жоқ па?");
  else console.error(err.message);
  process.exit(1);
});

// ctrl+c немесе --watch қайта қосқанда базаны жауып шығамыз
function stop() {
  server.close();
  db.close().finally(function () { process.exit(0); });
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
