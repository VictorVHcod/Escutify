require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;
const ARQUIVO_DADOS = path.join(__dirname, "dados.json");

app.use(cors());
app.use(express.json({ limit: "5mb" }));

// ==========================================
// DADOS EM MEMÓRIA (carregados de dados.json ao iniciar)
// ==========================================
let nextUserId = 1;
let nextAlbumId = 2;
let nextSongId = 2;
let sincronizado = false; // vira true quando o site envia seus dados pela primeira vez

const usuarios = [];

const albums = [
  {
    id: 1,
    title: "Álbum Exemplo",
    artist: "Artista Exemplo",
    genre: "Pop",
    releaseYear: 2024,
    image: "",
    rating: 0,
    evaluations: [],
    createdAt: new Date().toISOString()
  }
];

const songs = [
  {
    id: 1,
    title: "Música Exemplo",
    artist: "Artista Exemplo",
    albumId: 1,
    genre: "Pop",
    duration: 210,
    audio: "",
    image: "",
    rating: 0,
    evaluations: [],
    createdAt: new Date().toISOString()
  }
];

// ==========================================
// UTILIDADES
// ==========================================
const texto = (valor) => String(valor ?? "").trim();

function proximoId(lista) {
  return lista.length ? Math.max(...lista.map((item) => item.id)) + 1 : 1;
}

function gerarHash(senha) {
  const sal = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(senha, sal, 64).toString("hex");
  return `${sal}:${hash}`;
}

function senhaConfere(senha, guardado) {
  const [sal, hash] = String(guardado).split(":");
  if (!sal || !hash) return false;
  const esperado = Buffer.from(hash, "hex");
  const teste = crypto.scryptSync(senha, sal, esperado.length);
  return crypto.timingSafeEqual(teste, esperado);
}

// ==========================================
// PERSISTÊNCIA EM ARQUIVO (dados.json)
// ==========================================
function salvarDados() {
  const dados = {
    sincronizado,
    nextUserId,
    nextAlbumId,
    nextSongId,
    usuarios,
    albums,
    songs
  };
  const temporario = ARQUIVO_DADOS + ".tmp";
  try {
    fs.writeFileSync(temporario, JSON.stringify(dados, null, 2));
    fs.renameSync(temporario, ARQUIVO_DADOS); // troca o arquivo de uma vez, sem deixá-lo pela metade
  } catch (erro) {
    console.error("Erro ao salvar dados.json:", erro.message);
  }
}

function carregarDados() {
  if (!fs.existsSync(ARQUIVO_DADOS)) {
    salvarDados(); // primeira execução: grava os dados iniciais
    return;
  }

  try {
    const dados = JSON.parse(fs.readFileSync(ARQUIVO_DADOS, "utf-8"));
    if (!Array.isArray(dados.albums) || !Array.isArray(dados.songs)) {
      throw new Error("formato inválido");
    }

    // troca o conteúdo sem criar arrays novos (as rotas continuam apontando para os mesmos)
    albums.splice(0, albums.length, ...dados.albums);
    songs.splice(0, songs.length, ...dados.songs);
    usuarios.splice(
      0,
      usuarios.length,
      ...(Array.isArray(dados.usuarios) ? dados.usuarios : [])
    );

    sincronizado = dados.sincronizado === true;
    nextUserId = Math.max(dados.nextUserId || 1, proximoId(usuarios));
    nextAlbumId = Math.max(dados.nextAlbumId || 1, proximoId(albums));
    nextSongId = Math.max(dados.nextSongId || 1, proximoId(songs));

    console.log(`Dados carregados: ${albums.length} álbuns, ${songs.length} músicas.`);
  } catch (erro) {
    try {
      fs.copyFileSync(ARQUIVO_DADOS, ARQUIVO_DADOS + ".corrompido");
    } catch {}
    console.error(
      "Não foi possível ler dados.json (cópia em dados.json.corrompido):",
      erro.message
    );
  }
}

carregarDados();

// Depois de qualquer alteração bem-sucedida na API, grava o arquivo
app.use("/api", (req, res, next) => {
  if (req.method !== "GET") {
    res.on("finish", () => {
      if (res.statusCode < 400) salvarDados();
    });
  }
  next();
});

// ==========================================
// AVALIAÇÕES
// ==========================================
function calcularMedia(avaliacoes) {
  if (!avaliacoes.length) return 0;
  const soma = avaliacoes.reduce((acc, item) => acc + item.score, 0);
  return Number((soma / avaliacoes.length).toFixed(1));
}

function adicionarAvaliacao(item, req, res) {
  const nota = Number(req.body.score);
  const comentario = texto(req.body.comment);

  if (!Number.isFinite(nota) || nota < 0 || nota > 10 || comentario === "") {
    return res
      .status(400)
      .json({ erro: "Informe uma nota entre 0 e 10 e um comentário." });
  }

  if (!Array.isArray(item.evaluations)) item.evaluations = [];

  const novaAvaliacao = {
    id: item.evaluations.length
      ? Math.max(...item.evaluations.map((a) => a.id || 0)) + 1
      : 1,
    score: nota,
    comment: comentario,
    createdAt: new Date().toISOString()
  };

  item.evaluations.push(novaAvaliacao);
  item.rating = calcularMedia(item.evaluations);

  return res.status(201).json({
    avaliacao: novaAvaliacao,
    rating: item.rating
  });
}

// ==========================================
// ROTA DE TESTE
// ==========================================
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ==========================================
// SINCRONIZAÇÃO COM O SITE (álbuns e músicas inteiros)
// ==========================================
app.get("/api/dados", (req, res) => {
  res.json({ sincronizado, albums, songs });
});

app.put("/api/dados", (req, res) => {
  const { albums: novosAlbums, songs: novasSongs } = req.body;

  if (!Array.isArray(novosAlbums) || !Array.isArray(novasSongs)) {
    return res.status(400).json({ erro: "Envie as listas albums e songs." });
  }

  albums.splice(0, albums.length, ...novosAlbums);
  songs.splice(0, songs.length, ...novasSongs);
  nextAlbumId = Math.max(nextAlbumId, proximoId(albums));
  nextSongId = Math.max(nextSongId, proximoId(songs));
  sincronizado = true;

  res.json({ ok: true });
});

// ==========================================
// AUTENTICAÇÃO E USUÁRIOS
// ==========================================
app.post("/api/auth/cadastro", (req, res) => {
  const nome = texto(req.body.nome);
  const emailNormalizado = texto(req.body.email).toLowerCase();
  const senha = String(req.body.senha ?? "");

  if (!nome || !emailNormalizado || !senha) {
    return res.status(400).json({ erro: "Nome, e-mail e senha são obrigatórios." });
  }

  if (usuarios.some((u) => u.email === emailNormalizado)) {
    return res.status(409).json({ erro: "Já existe uma conta com esse e-mail." });
  }

  const novoUsuario = {
    id: nextUserId++,
    nome,
    email: emailNormalizado,
    senha: gerarHash(senha)
  };

  usuarios.push(novoUsuario);
  res.status(201).json({
    id: novoUsuario.id,
    nome: novoUsuario.nome,
    email: novoUsuario.email
  });
});

app.post("/api/auth/login", (req, res) => {
  const emailNormalizado = texto(req.body.email).toLowerCase();
  const senha = String(req.body.senha ?? "");

  if (!emailNormalizado || !senha) {
    return res.status(400).json({ erro: "E-mail e senha são obrigatórios." });
  }

  const usuario = usuarios.find(
    (u) => u.email === emailNormalizado && senhaConfere(senha, u.senha)
  );

  if (!usuario) {
    return res.status(401).json({ erro: "E-mail ou senha inválidos." });
  }

  res.json({ id: usuario.id, nome: usuario.nome, email: usuario.email });
});

app.get("/api/usuarios", (req, res) => {
  res.json(usuarios.map(({ id, nome, email }) => ({ id, nome, email })));
});

// ==========================================
// CRUD DE ÁLBUNS + AVALIAÇÕES
// ==========================================
app.get("/api/albuns", (req, res) => {
  const { busca } = req.query;
  if (!busca) return res.json(albums);

  const q = String(busca).toLowerCase();
  const filtrados = albums.filter((a) =>
    [a.title, a.artist, a.genre, a.releaseYear].some((campo) =>
      String(campo || "").toLowerCase().includes(q)
    )
  );
  res.json(filtrados);
});

app.get("/api/albuns/:id", (req, res) => {
  const album = albums.find((a) => a.id === Number(req.params.id));
  if (!album) return res.status(404).json({ erro: "Álbum não encontrado." });

  const faixas = songs.filter((s) => s.albumId === album.id);
  res.json({ ...album, songs: faixas });
});

app.post("/api/albuns", (req, res) => {
  const title = texto(req.body.title);
  const artist = texto(req.body.artist);
  const genre = texto(req.body.genre);
  const releaseYear = Number(req.body.releaseYear);

  if (!title || !artist || !genre || !Number.isFinite(releaseYear)) {
    return res
      .status(400)
      .json({ erro: "Título, artista, gênero e ano são obrigatórios." });
  }

  const novoAlbum = {
    id: nextAlbumId++,
    title,
    artist,
    genre,
    releaseYear,
    image: texto(req.body.image),
    rating: 0,
    evaluations: [],
    createdAt: new Date().toISOString()
  };

  albums.push(novoAlbum);
  res.status(201).json(novoAlbum);
});

app.put("/api/albuns/:id", (req, res) => {
  const index = albums.findIndex((a) => a.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ erro: "Álbum não encontrado." });

  const atual = albums[index];
  const { title, artist, genre, releaseYear, image } = req.body;

  const atualizado = {
    ...atual,
    title: title !== undefined ? texto(title) : atual.title,
    artist: artist !== undefined ? texto(artist) : atual.artist,
    genre: genre !== undefined ? texto(genre) : atual.genre,
    releaseYear: releaseYear !== undefined ? Number(releaseYear) : atual.releaseYear,
    image: image !== undefined ? texto(image) : atual.image
  };

  if (
    !atualizado.title ||
    !atualizado.artist ||
    !atualizado.genre ||
    !Number.isFinite(atualizado.releaseYear)
  ) {
    return res.status(400).json({ erro: "Dados inválidos." });
  }

  albums[index] = atualizado;
  res.json(atualizado);
});

app.delete("/api/albuns/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = albums.findIndex((a) => a.id === id);
  if (index === -1) return res.status(404).json({ erro: "Álbum não encontrado." });

  albums.splice(index, 1);

  // Músicas vinculadas ficam sem álbum
  songs.forEach((song) => {
    if (song.albumId === id) song.albumId = null;
  });

  res.status(204).send();
});

app.post("/api/albuns/:id/avaliacoes", (req, res) => {
  const album = albums.find((a) => a.id === Number(req.params.id));
  if (!album) return res.status(404).json({ erro: "Álbum não encontrado." });

  return adicionarAvaliacao(album, req, res);
});

// ==========================================
// CRUD DE MÚSICAS + AVALIAÇÕES
// ==========================================
app.get("/api/musicas", (req, res) => {
  const { busca } = req.query;
  if (!busca) return res.json(songs);

  const q = String(busca).toLowerCase();
  const filtradas = songs.filter((s) =>
    [s.title, s.artist, s.genre].some((campo) =>
      String(campo || "").toLowerCase().includes(q)
    )
  );
  res.json(filtradas);
});

app.get("/api/musicas/:id", (req, res) => {
  const musica = songs.find((s) => s.id === Number(req.params.id));
  if (!musica) return res.status(404).json({ erro: "Música não encontrada." });

  res.json(musica);
});

app.post("/api/musicas", (req, res) => {
  const title = texto(req.body.title);
  const artist = texto(req.body.artist);
  const genre = texto(req.body.genre);
  const duration = Number(req.body.duration);

  if (!title || !artist || !genre || !Number.isFinite(duration) || duration <= 0) {
    return res
      .status(400)
      .json({ erro: "Título, artista, gênero e duração são obrigatórios." });
  }

  let albumId = null;
  if (req.body.albumId !== undefined && req.body.albumId !== null && req.body.albumId !== "") {
    albumId = Number(req.body.albumId);
    if (!albums.some((a) => a.id === albumId)) {
      return res.status(400).json({ erro: "O álbum informado não existe." });
    }
  }

  const novaMusica = {
    id: nextSongId++,
    title,
    artist,
    albumId,
    genre,
    duration,
    audio: texto(req.body.audio),
    image: texto(req.body.image),
    rating: 0,
    evaluations: [],
    createdAt: new Date().toISOString()
  };

  songs.push(novaMusica);
  res.status(201).json(novaMusica);
});

app.put("/api/musicas/:id", (req, res) => {
  const index = songs.findIndex((s) => s.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ erro: "Música não encontrada." });

  const atual = songs[index];
  const { title, artist, genre, duration, albumId, audio, image } = req.body;

  let novoAlbumId = atual.albumId;
  if (albumId !== undefined) {
    if (albumId === null || albumId === "") {
      novoAlbumId = null;
    } else {
      novoAlbumId = Number(albumId);
      if (!albums.some((a) => a.id === novoAlbumId)) {
        return res.status(400).json({ erro: "O álbum informado não existe." });
      }
    }
  }

  const atualizada = {
    ...atual,
    title: title !== undefined ? texto(title) : atual.title,
    artist: artist !== undefined ? texto(artist) : atual.artist,
    genre: genre !== undefined ? texto(genre) : atual.genre,
    duration: duration !== undefined ? Number(duration) : atual.duration,
    albumId: novoAlbumId,
    audio: audio !== undefined ? texto(audio) : atual.audio,
    image: image !== undefined ? texto(image) : atual.image
  };

  if (
    !atualizada.title ||
    !atualizada.artist ||
    !atualizada.genre ||
    !Number.isFinite(atualizada.duration) ||
    atualizada.duration <= 0
  ) {
    return res.status(400).json({ erro: "Dados inválidos." });
  }

  songs[index] = atualizada;
  res.json(atualizada);
});

app.delete("/api/musicas/:id", (req, res) => {
  const index = songs.findIndex((s) => s.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ erro: "Música não encontrada." });

  songs.splice(index, 1);
  res.status(204).send();
});

app.post("/api/musicas/:id/avaliacoes", (req, res) => {
  const musica = songs.find((s) => s.id === Number(req.params.id));
  if (!musica) return res.status(404).json({ erro: "Música não encontrada." });

  return adicionarAvaliacao(musica, req, res);
});

// ==========================================
// ERROS
// ==========================================
app.use("/api", (req, res) => {
  res.status(404).json({ erro: "Rota não encontrada." });
});

// JSON malformado e outros erros viram resposta em JSON (em vez de página HTML de erro)
app.use((erro, req, res, next) => {
  if (erro.type === "entity.parse.failed") {
    return res.status(400).json({ erro: "JSON inválido." });
  }
  console.error(erro);
  res.status(500).json({ erro: "Erro interno do servidor." });
});

// ==========================================
// INICIAR
// ==========================================
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});