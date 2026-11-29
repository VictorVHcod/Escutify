const express = require("express");
const cors = require("cors");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get("/api/mensagem", (req, res) => {
  res.json({
    mensagem: `Olá! Mensagem recebida do servidor! ${new Date().toString()}`
  });
});

app.listen(PORT, () => {
  console.log(`Servidor executando em http://localhost:${PORT}`);
});