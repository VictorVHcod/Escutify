// Parte 1: Navegação entre telas, Catálogo de Músicas, Catálogo de Álbuns e Busca.
// Pontos de integração para Parte 2 (CRUD) e Parte 3 (Detalhes e Avaliações) expostos em window.EscutifyApp.

(function () {
  const {
    getAlbums,
    getSongs,
    getAlbumById,
    getSongsByAlbumId,
    formatDuration,
    calculateAverageRating
  } = window.EscutifyData;

  let telaAtual = "musicas";
  let termoBusca = "";
  let mostrarTodasMusicas = false;
  let mostrarTodosArtistas = false;

  const LIMITE_HOME = 4;

  // Gera uma capa SVG inline quando a imagem local não existe no projeto
  function criarCapaFallback(titulo, subtitulo) {
    const iniciais = (titulo || "E")
      .split(" ")
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("");

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="300" height="300" viewBox="0 0 300 300">
        <defs>
          <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1db954"/>
            <stop offset="100%" stop-color="#191414"/>
          </linearGradient>
        </defs>
        <rect width="300" height="300" fill="url(#g)"/>
        <text x="50%" y="48%" dominant-baseline="middle" text-anchor="middle"
              fill="#ffffff" font-family="Arial, sans-serif" font-size="72" font-weight="bold">
          ${iniciais}
        </text>
        <text x="50%" y="72%" dominant-baseline="middle" text-anchor="middle"
              fill="#d9f7e3" font-family="Arial, sans-serif" font-size="16">
          ${(subtitulo || "Escutify").slice(0, 24)}
        </text>
      </svg>
    `.trim();

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  function aplicarFallbackImagem(imgEl, titulo, subtitulo) {
    imgEl.addEventListener("error", function handleError() {
      imgEl.removeEventListener("error", handleError);
      imgEl.src = criarCapaFallback(titulo, subtitulo);
    });
  }

  function mostrarTela(nomeTela) {
    telaAtual = nomeTela;

    const secoes = document.querySelectorAll("[data-tela]");
    secoes.forEach((secao) => {
      const ativa = secao.getAttribute("data-tela") === nomeTela;
      secao.style.display = ativa ? "block" : "none";
    });

    const botoesNav = {
      musicas: document.getElementById("btn-inicio"),
      albuns: document.getElementById("btn-albuns"),
      cadastro: document.getElementById("btn-cadastrar")
    };

    Object.entries(botoesNav).forEach(([chave, btn]) => {
      if (!btn) return;
      btn.classList.toggle("ativo", chave === nomeTela);
    });

    if (nomeTela === "musicas") {
      renderizarCatalogoMusicas();
      renderizarArtistasPopulares();
    } else if (nomeTela === "albuns") {
      renderizarCatalogoAlbuns();
    }
  }

  function filtrarPorBusca(lista, campos) {
    const q = termoBusca.trim().toLowerCase();
    if (!q) return lista;
    return lista.filter((item) =>
      campos.some((campo) => String(item[campo] || "").toLowerCase().includes(q))
    );
  }

  function renderizarCatalogoMusicas() {
    const container = document.getElementById("lista-musicas");
    const btnMostrarTudo = document.getElementById("btn-mostrar-musicas");
    if (!container) return;

    const todas = getSongs();
    const filtradas = filtrarPorBusca(todas, ["title", "artist", "genre"]);

    const exibidas =
      mostrarTodasMusicas || termoBusca.trim()
        ? filtradas
        : filtradas.slice(0, LIMITE_HOME);

    if (btnMostrarTudo) {
      btnMostrarTudo.style.display = filtradas.length > LIMITE_HOME ? "inline-block" : "none";
      btnMostrarTudo.textContent = mostrarTodasMusicas ? "Mostrar menos" : "Mostrar tudo";
    }

    container.innerHTML = "";

    if (!exibidas.length) {
      container.innerHTML = `<p class="estado-vazio">Nenhuma música encontrada.</p>`;
      return;
    }

    exibidas.forEach((song) => {
      const album = getAlbumById(song.albumId);
      const nomeAlbum = album ? album.title : "Single / Sem álbum";
      const nota =
        song.evaluations && song.evaluations.length
          ? calculateAverageRating(song.evaluations)
          : song.rating || 0;

      const card = document.createElement("article");
      card.className = "card-item";
      card.innerHTML = `
        <div class="card-capa-wrapper">
          <img class="card-capa" src="${song.image || ""}" alt="Capa de ${song.title}" />
          <span class="badge-nota">★ ${nota > 0 ? nota.toFixed(1) : "S/N"}</span>
        </div>
        <div class="card-corpo">
          <h3 class="card-titulo">${song.title}</h3>
          <p class="card-artista">${song.artist}</p>
          <p class="card-meta">
            <span>${song.genre}</span> · <span>${formatDuration(song.duration)}</span>
          </p>
          <p class="card-album">
            Álbum: <button type="button" class="link-album" data-album-id="${song.albumId || ""}">${nomeAlbum}</button>
          </p>
        </div>
        <div class="card-acoes">
          <button type="button" class="btn-card btn-detalhes" data-tipo="musica" data-id="${song.id}">
            Ver detalhes
          </button>
        </div>
      `;

      const img = card.querySelector(".card-capa");
      aplicarFallbackImagem(img, song.title, song.artist);

      card.querySelector(".btn-detalhes").addEventListener("click", () => {
        abrirDetalhes("musica", song.id);
      });

      const btnAlbum = card.querySelector(".link-album");
      if (btnAlbum && album) {
        btnAlbum.addEventListener("click", () => {
          abrirDetalhes("album", album.id);
        });
      }

      container.appendChild(card);
    });
  }

  function renderizarArtistasPopulares() {
    const container = document.getElementById("lista-artistas");
    const btnMostrarTudo = document.getElementById("btn-mostrar-artistas");
    if (!container) return;

    const mapaArtistas = new Map();
    getSongs().forEach((song) => {
      if (!mapaArtistas.has(song.artist)) {
        mapaArtistas.set(song.artist, {
          name: song.artist,
          genre: song.genre,
          image: song.image,
          songsCount: 1
        });
      } else {
        mapaArtistas.get(song.artist).songsCount += 1;
      }
    });

    const artistas = filtrarPorBusca(Array.from(mapaArtistas.values()), ["name", "genre"]);
    const exibidos =
      mostrarTodosArtistas || termoBusca.trim()
        ? artistas
        : artistas.slice(0, LIMITE_HOME);

    if (btnMostrarTudo) {
      btnMostrarTudo.style.display = artistas.length > LIMITE_HOME ? "inline-block" : "none";
      btnMostrarTudo.textContent = mostrarTodosArtistas ? "Mostrar menos" : "Mostrar tudo";
    }

    container.innerHTML = "";

    if (!exibidos.length) {
      container.innerHTML = `<p class="estado-vazio">Nenhum artista encontrado.</p>`;
      return;
    }

    exibidos.forEach((artista) => {
      const card = document.createElement("article");
      card.className = "card-item card-artista-circular";
      card.innerHTML = `
        <div class="card-capa-wrapper">
          <img class="card-capa" src="${artista.image || ""}" alt="${artista.name}" />
        </div>
        <div class="card-corpo">
          <h3 class="card-titulo">${artista.name}</h3>
          <p class="card-artista">${artista.genre}</p>
          <p class="card-meta">${artista.songsCount} música(s)</p>
        </div>
      `;

      const img = card.querySelector(".card-capa");
      aplicarFallbackImagem(img, artista.name, artista.genre);

      card.addEventListener("click", () => {
        const input = document.getElementById("input-pesquisa");
        if (input) {
          input.value = artista.name;
          termoBusca = artista.name;
          renderizarCatalogoMusicas();
        }
      });

      container.appendChild(card);
    });
  }

  function renderizarCatalogoAlbuns() {
    const container = document.getElementById("lista-albuns");
    if (!container) return;

    const filtrados = filtrarPorBusca(getAlbums(), ["title", "artist", "genre", "releaseYear"]);
    container.innerHTML = "";

    if (!filtrados.length) {
      container.innerHTML = `<p class="estado-vazio">Nenhum álbum encontrado.</p>`;
      return;
    }

    filtrados.forEach((album) => {
      const faixas = getSongsByAlbumId(album.id);

      const card = document.createElement("article");
      card.className = "card-item";
      card.innerHTML = `
        <div class="card-capa-wrapper">
          <img class="card-capa" src="${album.image || ""}" alt="Capa de ${album.title}" />
          <span class="badge-ano">${album.releaseYear}</span>
        </div>
        <div class="card-corpo">
          <h3 class="card-titulo">${album.title}</h3>
          <p class="card-artista">${album.artist}</p>
          <p class="card-meta">
            <span>${album.genre}</span> · <span>${faixas.length} faixa(s)</span>
          </p>
        </div>
        <div class="card-acoes">
          <button type="button" class="btn-card btn-detalhes" data-tipo="album" data-id="${album.id}">
            Ver álbum
          </button>
        </div>
      `;

      const img = card.querySelector(".card-capa");
      aplicarFallbackImagem(img, album.title, album.artist);

      card.querySelector(".btn-detalhes").addEventListener("click", () => {
        abrirDetalhes("album", album.id);
      });

      container.appendChild(card);
    });
  }

  // Hook de integração para Parte 3 (Detalhes e Avaliações)
  function abrirDetalhes(tipo, id) {
    if (typeof window.renderizarDetalhesParte3 === "function") {
      window.renderizarDetalhesParte3(tipo, id);
      mostrarTela("detalhes");
      return;
    }

    const alvo = document.getElementById("detalhes-conteudo");
    if (alvo) {
      alvo.innerHTML = `
        <div class="aviso-integracao">
          <h3>Tela de Detalhes (${tipo === "album" ? "Álbum" : "Música"} #${id})</h3>
          <p>Espaço reservado para a <strong>Parte 3</strong> implementar os detalhes completos, lista de faixas e avaliações.</p>
          <button type="button" class="btn-primario" id="btn-voltar-catalogo">Voltar ao catálogo</button>
        </div>
      `;
      document.getElementById("btn-voltar-catalogo")?.addEventListener("click", () => {
        mostrarTela(tipo === "album" ? "albuns" : "musicas");
      });
    }
    mostrarTela("detalhes");
  }

  // Hook de integração para Parte 2 (Edição)
  function abrirEdicao(tipo, id) {
    if (typeof window.renderizarEdicaoParte2 === "function") {
      window.renderizarEdicaoParte2(tipo, id);
    }
    mostrarTela("editar");
  }

  function configurarEventos() {
    document.getElementById("nav-inicio")?.addEventListener("click", (e) => {
      e.preventDefault();
      mostrarTela("musicas");
    });

    document.getElementById("btn-inicio")?.addEventListener("click", () => {
      mostrarTela("musicas");
    });

    document.getElementById("btn-albuns")?.addEventListener("click", () => {
      mostrarTela("albuns");
    });

    document.getElementById("btn-cadastrar")?.addEventListener("click", () => {
      mostrarTela("cadastro");
    });

    document.getElementById("btn-mostrar-musicas")?.addEventListener("click", () => {
      mostrarTodasMusicas = !mostrarTodasMusicas;
      renderizarCatalogoMusicas();
    });

    document.getElementById("btn-mostrar-artistas")?.addEventListener("click", () => {
      mostrarTodosArtistas = !mostrarTodosArtistas;
      renderizarArtistasPopulares();
    });

    document.getElementById("input-pesquisa")?.addEventListener("input", (e) => {
      termoBusca = e.target.value;
      if (telaAtual === "albuns") {
        renderizarCatalogoAlbuns();
      } else {
        renderizarCatalogoMusicas();
        renderizarArtistasPopulares();
      }
    });

    // Botões de autenticação existentes no header
    document.getElementById("btn-inscrever")?.addEventListener("click", () => {
      window.location.href = "auth.html?modo=cadastro";
    });

    document.getElementById("btn-logar")?.addEventListener("click", () => {
      window.location.href = "auth.html?modo=login";
    });

    const usuarioLogado = JSON.parse(localStorage.getItem("escutify_usuario_logado") || "null");
    const navbarDireita = document.querySelector(".navbar-direita");
    if (usuarioLogado && navbarDireita) {
      navbarDireita.innerHTML = `
        <span class="usuario-logado">Olá, ${usuarioLogado.nome}</span>
        <button type="button" id="btn-sair" class="btn-secundario">Sair</button>
      `;
      document.getElementById("btn-sair")?.addEventListener("click", () => {
        localStorage.removeItem("escutify_usuario_logado");
        window.location.reload();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    configurarEventos();
    mostrarTela("musicas");
  });

  window.EscutifyApp = {
    mostrarTela,
    renderizarCatalogoMusicas,
    renderizarCatalogoAlbuns,
    renderizarArtistasPopulares,
    abrirDetalhes,
    abrirEdicao
  };
})();
