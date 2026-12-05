// баптаулар. postgres құпиясөзі енді керек емес
module.exports = {
  port: process.env.PORT || 3003,
  // деректер сақталатын қалта
  data_dir: "data",
  // pgadmin осы порт арқылы базаны көре алады
  pgadmin_port: 5433
};
