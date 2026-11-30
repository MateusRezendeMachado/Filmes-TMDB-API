// Proxy para a API do TMDB.
// O token fica só no servidor (variável de ambiente TMDB_TOKEN no Netlify)
// e nunca chega ao navegador.

const TMDB_BASE = "https://api.themoviedb.org/3/";

// Só estes endpoints podem ser chamados, para ninguém usar o proxy
// como acesso livre à sua conta do TMDB.
const ROTAS_PERMITIDAS = ["movie/popular", "search/movie", "genre/movie/list"];
const PARAMETROS_PERMITIDOS = ["page", "query", "language"];

exports.handler = async (event) => {
    const token = process.env.TMDB_TOKEN;
    if (!token) {
        return resposta(500, { erro: "TMDB_TOKEN não configurado no servidor." });
    }

    const params = event.queryStringParameters || {};
    const rota = params.rota;

    if (!ROTAS_PERMITIDAS.includes(rota)) {
        return resposta(400, { erro: "Rota não permitida." });
    }

    const url = new URL(rota, TMDB_BASE);
    url.searchParams.set("language", "pt-BR");
    for (const nome of PARAMETROS_PERMITIDOS) {
        if (params[nome]) url.searchParams.set(nome, params[nome]);
    }

    try {
        const r = await fetch(url, {
            headers: {
                accept: "application/json",
                Authorization: `Bearer ${token}`
            }
        });
        const corpo = await r.text();
        return {
            statusCode: r.status,
            headers: {
                "Content-Type": "application/json",
                "Cache-Control": "public, max-age=300"
            },
            body: corpo
        };
    } catch (erro) {
        return resposta(502, { erro: "Falha ao contatar o TMDB." });
    }
};

function resposta(statusCode, dados) {
    return {
        statusCode,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
    };
}
