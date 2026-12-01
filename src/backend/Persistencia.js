const ESCUTIFY_API = "http://localhost:3000"; // mesma porta do server.js

async function salvarNoServidor() {
  try {
    await fetch(`${ESCUTIFY_API}/api/dados`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        albums: EscutifyData.getAlbums(),
        songs: EscutifyData.getSongs()
      })
    });
  } catch (erro) {
    console.error("Não foi possível salvar no servidor:", erro);
  }
}

// o JSON guarda datas como texto; aqui voltam a ser datas de verdade
function converterDatas(lista) {
  lista.forEach((item) => {
    item.createdAt = new Date(item.createdAt);
    if (Array.isArray(item.evaluations)) {
      item.evaluations.forEach((av) => {
        av.createdAt = new Date(av.createdAt);
      });
    }
  });
}

async function carregarDoServidor() {
  try {
    const resposta = await fetch(`${ESCUTIFY_API}/api/dados`);
    const dados = await resposta.json();

    // primeira vez: o servidor ainda não recebeu os dados do site, então o site envia os dele
    if (!dados.sincronizado) {
      await salvarNoServidor();
      return;
    }

    converterDatas(dados.albums);
    converterDatas(dados.songs);

    const listaAlbums = EscutifyData.getAlbums();
    const listaSongs = EscutifyData.getSongs();

    listaAlbums.splice(0, listaAlbums.length, ...dados.albums);
    listaSongs.splice(0, listaSongs.length, ...dados.songs);

    preencherSelectAlbums();
    EscutifyApp.renderizarCatalogoAlbuns();
    EscutifyApp.renderizarCatalogoMusicas();
    EscutifyApp.renderizarArtistasPopulares();
  } catch (erro) {
    console.error("Não foi possível carregar do servidor:", erro);
  }
}

carregarDoServidor();