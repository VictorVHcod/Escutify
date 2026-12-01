
/*
 * Prompt:
 * "Analisando a estrutura existente no escutify implemente
 * a função renderizarDetalhesParte3(tipo, id), utilizando
 * os dados disponíveis em EscutifyData. Mantenha a
 * implementação separada do app.js e respeite a
 * integração já existente no projeto."
 */

(function () {
    const {
        getSongById,
        getAlbumById,
        getSongsByAlbumId,
        formatDuration,
        calculateAverageRating
    } = window.EscutifyData;

    const container = document.getElementById("detalhes-conteudo");

    let tipoAtual = null;
    let idAtual = null;

    function escaparHTML(valor) {
        return String(valor ?? "").replace(/[&<>"']/g, caractere => {
            const entidades = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            };

            return entidades[caractere];
        });
    }

    function formatarData(data) {
        if (!data) return "Não informada";

        const dataFormatada = new Date(data);

        if (Number.isNaN(dataFormatada.getTime())) {
            return escaparHTML(data);
        }

        return dataFormatada.toLocaleDateString("pt-BR");
    }

    function obterAvaliacoes(item) {
        if (!Array.isArray(item.evaluations)) {
            item.evaluations = [];
        }

        return item.evaluations;
    }

    function atualizarNota(item) {
    const avaliacoes = obterAvaliacoes(item);

    if (avaliacoes.length > 0) {
        item.rating = calculateAverageRating(avaliacoes);
    }

    return item.rating || 0;
}

/*
 *Prompt: "Implemente a listagem das avaliações existentes
 * para músicas e álbuns, apresentando a nota e o comentário de cada avaliação */

    function renderizarAvaliacoes(item) {
        const avaliacoes = obterAvaliacoes(item);
        const nota = atualizarNota(item);

        return `
            <section class="detalhes-avaliacoes">

                <h2>Avaliações</h2>

                <div class="detalhes-nota">
                    ⭐ ${avaliacoes.length > 0
                        ? nota.toFixed(1)
                        : "Sem avaliações"}
                </div>

                ${
                    avaliacoes.length > 0
                        ? avaliacoes.map(avaliacao => `
                            <div class="avaliacao-item">

                                <strong>
                                    ⭐ ${escaparHTML(avaliacao.score)}
                                </strong>

                                <p>
                                    ${escaparHTML(
                                        avaliacao.comment || "Sem comentário."
                                    )}
                                </p>

                                ${
                                    avaliacao.createdAt
                                        ? `<small>${formatarData(avaliacao.createdAt)}</small>`
                                        : ""
                                }

                            </div>
                        `).join("")
                        : `<p class="estado-vazio">
                            Ainda não existem avaliações.
                           </p>`
                }

            </section>
        `;
    }

/*
 * Prompt: "Crie um formulário para permitir que o usuário avalie uma música ou um álbum, informando uma
 * nota entre 0 e 10 e um comentário, o formulário deve identificar o tipo e o ID do conteúdo avaliado."
 */


    function renderizarFormularioAvaliacao(tipo, id) {
        return `
            <section class="formulario-avaliacao">

                <h2>Avaliar ${tipo === "musica" ? "música" : "álbum"}</h2>

                <form id="form-avaliacao"
                      data-tipo="${tipo}"
                      data-id="${id}">

                    <div class="campo-avaliacao">

                        <label for="nota-avaliacao">
                            Sua nota (0 a 10)
                        </label>

                        <input
                            type="number"
                            id="nota-avaliacao"
                            name="score"
                            min="0"
                            max="10"
                            step="0.1"
                            required
                        >

                    </div>

                    <div class="campo-avaliacao">

                        <label for="comentario-avaliacao">
                            Seu comentário
                        </label>

                        <textarea
                            id="comentario-avaliacao"
                            name="comment"
                            rows="4"
                            placeholder="Escreva sua opinião..."
                            required
                        ></textarea>

                    </div>

                    <button type="submit" class="btn-card">
                        Enviar avaliação
                    </button>

                </form>

            </section>
        `;
    }


/*
 * Prompt:
 * "Crie a visualização detalhada de uma música apresentando título, artista, gênero, duração,
 * álbum relacionado, imagem, identificador e outras informações disponíveis no objeto da música."
 */


    function renderizarDetalhesMusica(id) {
        const musica = getSongById(id);

        if (!musica) {
            container.innerHTML = `
                <p class="estado-vazio">Música não encontrada.</p>
            `;
            return;
        }

        const album = getAlbumById(musica.albumId);

        container.innerHTML = `
            <div class="detalhes-pagina">

                <button class="btn-card" data-action="voltar">
                    ← Voltar ao catálogo
                </button>

                <div class="detalhes-cabecalho">

                    <img
                        src="${escaparHTML(musica.image || album?.image || "")}"
                        alt="Capa de ${escaparHTML(musica.title)}"
                        class="detalhes-capa"
                    >

                    <div class="detalhes-informacoes">

                        <span class="detalhes-tipo">MÚSICA</span>

                        <h1>${escaparHTML(musica.title)}</h1>

                        <p>Artista: ${escaparHTML(musica.artist)}</p>

                        <p>Gênero: ${escaparHTML(musica.genre)}</p>

                        <p>Duração: ${formatDuration(musica.duration)}</p>

                        <p>
                            Álbum:
                            ${album
                                ? escaparHTML(album.title)
                                : "Não informado"}
                        </p>

                        <p>ID: ${escaparHTML(musica.id)}</p>

                        <p>
                            Cadastrada em:
                            ${formatarData(musica.createdAt)}
                        </p>

                        ${
                            musica.audio
                                ? `
                                    <div class="detalhes-audio">
                                        <p>Ouvir música:</p>
                                        <audio controls src="${escaparHTML(musica.audio)}">
                                            Seu navegador não suporta áudio.
                                        </audio>
                                    </div>
                                `
                                : ""
                        }

                    </div>

                </div>

                ${renderizarAvaliacoes(musica)}

                ${renderizarFormularioAvaliacao("musica", musica.id)}

            </div>
        `;
    }


/*
 * Prompt : "Implemente a visualização detalhada de um álbum, exibindo suas informações e todas as músicas
 * relacionadas"
 */

    function renderizarDetalhesAlbum(id) {
        const album = getAlbumById(id);

        if (!album) {
            container.innerHTML = `
                <p class="estado-vazio">Álbum não encontrado.</p>
            `;
            return;
        }

        const musicas = getSongsByAlbumId(id);

        container.innerHTML = `
            <div class="detalhes-pagina">

                <button class="btn-card" data-action="voltar">
                    ← Voltar ao catálogo
                </button>

                <div class="detalhes-cabecalho">

                    <img
                        src="${escaparHTML(album.image || "")}"
                        alt="Capa de ${escaparHTML(album.title)}"
                        class="detalhes-capa"
                    >

                    <div class="detalhes-informacoes">

                        <span class="detalhes-tipo">ÁLBUM</span>

                        <h1>${escaparHTML(album.title)}</h1>

                        <p>Artista: ${escaparHTML(album.artist)}</p>

                        <p>Gênero: ${escaparHTML(album.genre)}</p>

                        <p>
                            Ano de lançamento:
                            ${escaparHTML(album.releaseYear)}
                        </p>

                        <p>ID: ${escaparHTML(album.id)}</p>

                        <p>
                            Cadastrado em:
                            ${formatarData(album.createdAt)}
                        </p>

                        <p>${musicas.length} música(s)</p>

                    </div>

                </div>

                <section class="detalhes-musicas">

                    <h2>Faixas do álbum</h2>

                    ${
                        musicas.length > 0
                            ? musicas.map(musica => `
                                <div class="detalhe-faixa">

                                    <div>
                                        <strong>
                                            ${escaparHTML(musica.title)}
                                        </strong>

                                        <p>
                                            ${escaparHTML(musica.artist)}
                                        </p>
                                    </div>

                                    <span>
                                        ${formatDuration(musica.duration)}
                                    </span>

                                    <button
                                        class="btn-card"
                                        data-action="abrir-musica"
                                        data-id="${escaparHTML(musica.id)}"
                                    >
                                        Ver detalhes
                                    </button>

                                </div>
                            `).join("")
                            : `
                                <p class="estado-vazio">
                                    Este álbum ainda não possui músicas.
                                </p>
                            `
                    }

                </section>

                ${renderizarAvaliacoes(album)}

                ${renderizarFormularioAvaliacao("album", album.id)}

            </div>
        `;
    }

    function renderizarDetalhesParte3(tipo, id) {
        if (!container) {
            console.error("Elemento detalhes-conteudo não encontrado.");
            return;
        }

        tipoAtual = tipo;
        idAtual = Number(id);

        if (tipo === "musica") {
            renderizarDetalhesMusica(idAtual);
            return;
        }

        if (tipo === "album") {
            renderizarDetalhesAlbum(idAtual);
            return;
        }

        container.innerHTML = `
            <p class="estado-vazio">
                Tipo de conteúdo não reconhecido.
            </p>
        `;
    }

    container.addEventListener("click", function (event) {
        const botao = event.target.closest("button[data-action]");

        if (!botao) return;

        const acao = botao.dataset.action;

        if (acao === "voltar") {
            const telaAnterior = window.detalhesTelaAnterior || "musicas";

            window.EscutifyApp.mostrarTela(telaAnterior);
        }

        if (acao === "abrir-musica") {
            const id = Number(botao.dataset.id);

            window.detalhesTelaAnterior = "albuns";

            renderizarDetalhesParte3("musica", id);
        }
    });


/*
 * Prompt: "Implemente o envio das avaliações, validando a nota e o comentário. Adicione a nova avaliação ao array
 * evaluations e atualize a média rating utilizando calculateAverageRating(). Atualize a interface
 * após o envio sem recarregar a página."
 */

    container.addEventListener("submit", function (event) {
        if (event.target.id !== "form-avaliacao") return;

        event.preventDefault();

        const formulario = event.target;

        const tipo = formulario.dataset.tipo;
        const id = Number(formulario.dataset.id);

        const nota = Number(formulario.elements.score.value);
        const comentario = formulario.elements.comment.value.trim();

        if (
            !Number.isFinite(nota) ||
            nota < 0 ||
            nota > 10 ||
            comentario === ""
        ) {
            alert("Informe uma nota entre 0 e 10 e um comentário.");
            return;
        }

        const item = tipo === "musica"
            ? getSongById(id)
            : getAlbumById(id);

        if (!item) {
            alert("Não foi possível encontrar o conteúdo.");
            return;
        }

        const avaliacoes = obterAvaliacoes(item);

        avaliacoes.push({
            score: nota,
            comment: comentario,
            createdAt: new Date().toISOString()
        });

        atualizarNota(item);
        
        if (typeof salvarNoServidor === "function") salvarNoServidor();

        renderizarDetalhesParte3(tipo, id);

        alert("Avaliação enviada com sucesso!");
    });

    window.renderizarDetalhesParte3 = function (tipo, id) {
        window.detalhesTelaAnterior =
            tipo === "album" ? "albuns" : "musicas";

        renderizarDetalhesParte3(tipo, id);
    };

})();

/*
 * Prompt:
 * "Desenvolva os estilos das telas de detalhes e avaliações, mantendo a identidade visual existente
 * no Escutify e garantindo responsividade."
 */