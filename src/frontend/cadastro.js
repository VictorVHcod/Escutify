// ---------- UTIL ----------
function irPara(idTela) {
  document.querySelectorAll("[data-tela]").forEach((tela) => {
    tela.style.display = "none";
  });
  document.getElementById(idTela).style.display = "block";
}

function preencherSelectAlbums() {
  const idsDosSelects = ["musica-album", "editar-musica-album"];
  const albums = EscutifyData.getAlbums();

  idsDosSelects.forEach((idSelect) => {
    const select = document.getElementById(idSelect);
    select.innerHTML = '<option value="">Sem álbum</option>';

    albums.forEach((album) => {
      const opcao = document.createElement("option");
      opcao.value = album.id;
      opcao.textContent = album.title;
      select.appendChild(opcao);
    });
  });
}

preencherSelectAlbums();

// ---------- CADASTRAR MÚSICA ----------
const formMusica = document.getElementById("form-musica");

formMusica.addEventListener("submit", (event) => {
  event.preventDefault();

  const titulo = document.getElementById("musica-titulo").value.trim();
  const artista = document.getElementById("musica-artista").value.trim();
  const albumSelecionado = document.getElementById("musica-album").value;
  const genero = document.getElementById("musica-genero").value.trim();
  const duracao = document.getElementById("musica-duracao").value;
  const imagem = document.getElementById("musica-imagem").value.trim();

  const novaMusica = {
    id: EscutifyData.getNextSongId(),
    title: titulo,
    artist: artista,
    albumId: albumSelecionado === "" ? null : Number(albumSelecionado),
    genre: genero,
    duration: Number(duracao),
    audio: "",
    image: imagem,
    rating: 0,
    evaluations: [],
    createdAt: new Date()
  };

  EscutifyData.getSongs().push(novaMusica);

  formMusica.reset();
  EscutifyApp.renderizarCatalogoMusicas();
});

// ---------- CADASTRAR ÁLBUM ----------
const formAlbum = document.getElementById("form-album");

formAlbum.addEventListener("submit", (event) => {
  event.preventDefault();

  const titulo = document.getElementById("album-titulo").value.trim();
  const artista = document.getElementById("album-artista").value.trim();
  const genero = document.getElementById("album-genero").value.trim();
  const ano = document.getElementById("album-ano").value;
  const capa = document.getElementById("album-capa").value.trim();

  const novoAlbum = {
    id: EscutifyData.getNextAlbumId(),
    title: titulo,
    artist: artista,
    genre: genero,
    releaseYear: Number(ano),
    image: capa,
    createdAt: new Date()
  };

  EscutifyData.getAlbums().push(novoAlbum);

  formAlbum.reset();
  EscutifyApp.renderizarCatalogoAlbuns();
  preencherSelectAlbums();
});

// ---------- GANCHO DA EDIÇÃO ----------
window.renderizarEdicaoParte2 = function (tipo, id) {
  irPara("tela-editar");

  const formEditarMusica = document.getElementById("form-editar-musica");
  const formEditarAlbum = document.getElementById("form-editar-album");

  formEditarMusica.style.display = "none";
  formEditarAlbum.style.display = "none";

  if (tipo === "musica") {
    const musica = EscutifyData.getSongById(id);
    if (!musica) return;

    document.getElementById("editar-musica-id").value = musica.id;
    document.getElementById("editar-musica-titulo").value = musica.title;
    document.getElementById("editar-musica-artista").value = musica.artist;
    document.getElementById("editar-musica-album").value = musica.albumId ?? "";
    document.getElementById("editar-musica-genero").value = musica.genre;
    document.getElementById("editar-musica-duracao").value = musica.duration;
    document.getElementById("editar-musica-imagem").value = musica.image;

    formEditarMusica.style.display = "block";
  }

  if (tipo === "album") {
    const album = EscutifyData.getAlbumById(id);
    if (!album) return;

    document.getElementById("editar-album-id").value = album.id;
    document.getElementById("editar-album-titulo").value = album.title;
    document.getElementById("editar-album-artista").value = album.artist;
    document.getElementById("editar-album-genero").value = album.genre;
    document.getElementById("editar-album-ano").value = album.releaseYear;
    document.getElementById("editar-album-capa").value = album.image;

    formEditarAlbum.style.display = "block";
  }
};

// ---------- SALVAR EDIÇÃO DA MÚSICA ----------
document.getElementById("form-editar-musica").addEventListener("submit", (event) => {
  event.preventDefault();

  const id = document.getElementById("editar-musica-id").value;
  const musica = EscutifyData.getSongById(id);
  if (!musica) return;

  const albumSelecionado = document.getElementById("editar-musica-album").value;

  musica.title = document.getElementById("editar-musica-titulo").value.trim();
  musica.artist = document.getElementById("editar-musica-artista").value.trim();
  musica.albumId = albumSelecionado === "" ? null : Number(albumSelecionado);
  musica.genre = document.getElementById("editar-musica-genero").value.trim();
  musica.duration = Number(document.getElementById("editar-musica-duracao").value);
  musica.image = document.getElementById("editar-musica-imagem").value.trim();

  EscutifyApp.renderizarCatalogoMusicas();
  irPara("tela-musicas");
});

// ---------- SALVAR EDIÇÃO DO ÁLBUM ----------
document.getElementById("form-editar-album").addEventListener("submit", (event) => {
  event.preventDefault();

  const id = document.getElementById("editar-album-id").value;
  const album = EscutifyData.getAlbumById(id);
  if (!album) return;

  album.title = document.getElementById("editar-album-titulo").value.trim();
  album.artist = document.getElementById("editar-album-artista").value.trim();
  album.genre = document.getElementById("editar-album-genero").value.trim();
  album.releaseYear = Number(document.getElementById("editar-album-ano").value);
  album.image = document.getElementById("editar-album-capa").value.trim();

  preencherSelectAlbums();
  EscutifyApp.renderizarCatalogoAlbuns();
  EscutifyApp.renderizarCatalogoMusicas();
  irPara("tela-albuns");
});

// ---------- EXCLUIR MÚSICA ----------
document.getElementById("btn-excluir-musica").addEventListener("click", () => {
  const id = Number(document.getElementById("editar-musica-id").value);

  if (!confirm("Excluir esta música?")) return;

  const lista = EscutifyData.getSongs();
  const posicao = lista.findIndex((musica) => musica.id === id);
  if (posicao === -1) return;

  lista.splice(posicao, 1);

  EscutifyApp.renderizarCatalogoMusicas();
  irPara("tela-musicas");
});

// ---------- EXCLUIR ÁLBUM ----------
document.getElementById("btn-excluir-album").addEventListener("click", () => {
  const id = Number(document.getElementById("editar-album-id").value);

  if (!confirm("Excluir este álbum? As músicas dele ficarão sem álbum.")) return;

  const lista = EscutifyData.getAlbums();
  const posicao = lista.findIndex((album) => album.id === id);
  if (posicao === -1) return;

  lista.splice(posicao, 1);

  // músicas vinculadas: ficam sem álbum
  EscutifyData.getSongs().forEach((musica) => {
    if (musica.albumId === id) {
      musica.albumId = null;
    }
  });

  preencherSelectAlbums();
  EscutifyApp.renderizarCatalogoAlbuns();
  EscutifyApp.renderizarCatalogoMusicas();
  irPara("tela-albuns");
});
// ---------- BOTÃO EDITAR DA NAVBAR ----------
function preencherSeletorEdicao() {
  const tipo = document.getElementById("editar-tipo").value;
  const selectItem = document.getElementById("editar-item");
  selectItem.innerHTML = "";

  const itens = tipo === "musica" ? EscutifyData.getSongs() : EscutifyData.getAlbums();

  itens.forEach((item) => {
    const opcao = document.createElement("option");
    opcao.value = item.id;
    opcao.textContent = item.title;
    selectItem.appendChild(opcao);
  });
}

document.getElementById("btn-editar").addEventListener("click", () => {
  irPara("tela-editar");

  document.getElementById("form-editar-musica").style.display = "none";
  document.getElementById("form-editar-album").style.display = "none";

  document.querySelectorAll(".nav-btn").forEach((btn) => btn.classList.remove("ativo"));
  document.getElementById("btn-editar").classList.add("ativo");

  preencherSeletorEdicao();
});

document.getElementById("editar-tipo").addEventListener("change", preencherSeletorEdicao);

document.getElementById("btn-carregar-edicao").addEventListener("click", () => {
  const tipo = document.getElementById("editar-tipo").value;
  const id = document.getElementById("editar-item").value;
  if (!id) return;

  window.renderizarEdicaoParte2(tipo, id);
});
document.querySelectorAll(".nav-btn, #nav-inicio").forEach((elemento) => {
  if (elemento.id !== "btn-editar") {
    elemento.addEventListener("click", () => {
      document.getElementById("btn-editar").classList.remove("ativo");
    });
  }
});