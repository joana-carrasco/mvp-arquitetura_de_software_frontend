const API_URL = window.API_URL || window.location.origin;

function aplicarMascaraData(event) {
    const input = event.target;
    let valor = input.value.replace(/\D/g, "");

    if (valor.length > 2 && valor.length <= 4) {
        valor = valor.slice(0, 2) + "/" + valor.slice(2);
    } else if (valor.length > 4) {
        valor = valor.slice(0, 2) + "/" + valor.slice(2, 4) + "/" + valor.slice(4, 8);
    }

    input.value = valor;
}

function validarDataDDMMAAAA(data) {
    return /^\d{2}\/\d{2}\/\d{4}$/.test(data);
}

function resetarChamadaCadastro() {
    const chamadaCadastro = document.getElementById("chamada-cadastro");
    if (chamadaCadastro) chamadaCadastro.style.display = "none";
}

function limparCamposConselho() {
    const anoInput = document.getElementById("ano");
    const aniversarioInput = document.getElementById("aniversario");
    const resultadoDiv = document.getElementById("resultado");

    if (anoInput) anoInput.value = "";
    if (aniversarioInput) aniversarioInput.value = "";
    if (resultadoDiv) resultadoDiv.innerHTML = "";

    resetarChamadaCadastro();
}

function limparCamposHoroscopo() {
    const aniversarioInput = document.getElementById("aniversario");
    const resultadoDiv = document.getElementById("resultado");

    if (aniversarioInput) aniversarioInput.value = "";
    if (resultadoDiv) resultadoDiv.innerHTML = "";

    resetarChamadaCadastro();
}

function mostrarFormularioCadastro() {
    const modal = document.getElementById("modalCadastro");
    if (modal) modal.style.display = "flex";
}

function fecharModal() {
    const modal = document.getElementById("modalCadastro");
    if (modal) modal.style.display = "none";
}

function cadastrarUsuario() {
    const nomeInput = document.getElementById("nome");
    const emailInput = document.getElementById("email");
    const mensagem = document.getElementById("mensagemCadastro");

    if (!nomeInput || !emailInput || !mensagem) return;

    const nome = nomeInput.value.trim();
    const email = emailInput.value.trim();

    if (!nome || nome.split(" ").length < 2) {
        mensagem.innerText = "Por favor, informe seu nome completo.";
        mensagem.style.color = "red";
        return;
    }

    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!email || !emailValido) {
        mensagem.innerText = "Informe um e-mail válido.";
        mensagem.style.color = "red";
        return;
    }

    fetch(`${API_URL}/consulentes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email })
    })
    .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw data;
        return data;
    })
    .then(() => {
        mensagem.innerText = "Cadastro realizado com sucesso!";
        mensagem.style.color = "green";
    })
    .catch((err) => {
        mensagem.innerText = (err && err.erro) ? err.erro : "Erro ao cadastrar.";
        mensagem.style.color = "red";
    });
}

function gerarConselho() {
    const anoInput = document.getElementById("ano");
    const aniversarioInput = document.getElementById("aniversario");
    const resultadoDiv = document.getElementById("resultado");

    if (!anoInput || !aniversarioInput || !resultadoDiv) return;

    const ano = parseInt(anoInput.value.trim());
    const aniversario = aniversarioInput.value.trim();

    if (!ano || !aniversario) {
        alert("Preencha todos os campos!");
        return;
    }

    if (!validarDataDDMMAAAA(aniversario)) {
        alert("Informe a data no formato DD/MM/AAAA.");
        return;
    }

    fetch(`${API_URL}/conselho`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ano, aniversario })
    })
    .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw data;
        return data;
    })
    .then(data => {
        const numero = data.numero_arcano;
        const nome = data.nome_arcano;
        const conselho = data.conselho;

        resultadoDiv.innerHTML = `
            <div class="modal-conselho">
                <h2>Seu Conselho</h2>
                <h3>${nome} (Arcano ${numero})</h3>
                <img src="imagens/${numero}.jpg" style="width:200px; margin:20px 0;">
                <p>${conselho}</p>
            </div>
        `;

        const chamadaCadastro = document.getElementById("chamada-cadastro");
        if (chamadaCadastro) {
            chamadaCadastro.style.display = "block";
        }

        resultadoDiv.scrollIntoView({ behavior: "smooth", block: "start" });
    })
    .catch(err => alert((err && err.erro) ? err.erro : "Erro ao gerar conselho."));
}

function abrirHistorico() {
    const resultadoDiv = document.getElementById("resultado");
    if (!resultadoDiv) return;

    resetarChamadaCadastro();

    fetch(`${API_URL}/historico`)
        .then(async (r) => {
            const data = await r.json().catch(() => ([]));
            if (!r.ok) throw data;
            return data;
        })
        .then(data => {
            let html = `
                <div class="historico-container">
                    <h3>Histórico de Conselhos</h3>
                    <ul style="list-style:none; padding-left:0;">
            `;

            if (!Array.isArray(data) || data.length === 0) {
                html += `<li>Nenhum histórico encontrado.</li>`;
            } else {
                data.forEach(item => {
                    html += `
                        <li>
                            <b>${item.nome_arcano} (${item.numero_arcano})</b><br>
                            ${item.conselho}<br>
                            Ano: ${item.ano} | Aniversário: ${item.aniversario} | Data: ${item.data_geracao}
                            <hr>
                        </li>
                    `;
                });
            }

            html += "</ul></div>";
            resultadoDiv.innerHTML = html;

            resultadoDiv.scrollIntoView({ behavior: "smooth", block: "start" });
        })
        .catch(() => {
            resultadoDiv.innerHTML = "<p>Não foi possível carregar o histórico.</p>";
        });
}

function gerarHoroscopo() {
    const aniversarioInput = document.getElementById("aniversario");
    const resultadoDiv = document.getElementById("resultado");

    if (!aniversarioInput || !resultadoDiv) return;

    resetarChamadaCadastro();

    const aniversario = aniversarioInput.value.trim();

    if (!aniversario) {
        alert("Informe sua data de nascimento.");
        return;
    }

    if (!validarDataDDMMAAAA(aniversario)) {
        alert("Informe a data no formato DD/MM/AAAA.");
        return;
    }

    fetch(`${API_URL}/horoscopo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ aniversario })
    })
    .then(async (r) => {
        const data = await r.json().catch(() => ({}));
        if (!r.ok) throw data;
        return data;
    })
    .then(data => {
        resultadoDiv.innerHTML = `
            <div class="modal-conselho">
                <h2>Horóscopo de Hoje</h2>
                <h3>${data.signo}</h3>
                <p>${data.mensagem}</p>
            </div>
        `;

        resultadoDiv.scrollIntoView({ behavior: "smooth", block: "start" });
    })
    .catch(err => alert((err && err.erro) ? err.erro : "Erro ao buscar horóscopo."));
}
