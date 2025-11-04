// === CONFIGURAÇÃO DE SENHA DO RELATÓRIO ===
const senhaCorreta = "123";

function autenticarRelatorio() {
    const senha = document.getElementById("senha-relatorio").value;
    const erro = document.getElementById("erro-senha");

    if (senha === senhaCorreta) {
        document.getElementById("tela-senha").style.display = "none";
        document.getElementById("conteudo-relatorio").style.display = "block";
        carregarRelatorio();
    } else {
        erro.innerText = "Senha incorreta.";
    }
}

// === FILTRO DE ADVOGADOS POR EQUIPE ===
function atualizarAdvogadosFiltro() {
    const equipe = document.getElementById("filtro-equipe").value;
    const advogadoSelect = document.getElementById("filtro-advogado");
    advogadoSelect.innerHTML = '<option value="">Todos</option>';

    const advogados = {
        autos: [
            "ALESSANDRA CRISTINA LAURINDO DE OLIVEIRA", "ANDRESSA ALVES DA SILVA",
            "JULIA ÁGATHA ACKERMANN RODRIGUES", "GUILHERME DE OLIVEIRA OSINSKI",
            "GABRIEL DE ARAUJO DOS SANTOS", "JOÃO VICTOR BAHLS BORNACIN",
            "LUIS HENRIQUE FELICIANO DA SILVA", "MARCUS VINICIUS ROCHA BONCZKOVISKI",
            "MATHEUS DA SILVA ARUDA", "MEIRE CRISTINA DOS SANTOS",
            "OCTAVIO BRUSAMOLIN LIPSKI", "FLAVIA MANTOVANI DOS SANTOS MIOTTO",
            "BRUNA CAROLINA DE OLIVEIRA", "ANAIRAM DE SOUZA SILVA",
            "MADELAINE EDUARDA DA CRUZ SARAIVA", "CAMILA DOS SANTOS PACHECO",
            "IGOR GRIGGIO", "GREGORY GEOVANE LOPES DA SILVA"
        ],
        danos: [
            "ANA JULIA ZANINI", "BRIANNA COSTA SANT'ANNA", "BRUNO VEIGA MIRANDA",
            "EDUARDO DE SOUZA SAPORITI ARAUJO", "GUILHERME KLEINKE",
            "JENIFER CRISTINA SANTANA DE LIMA", "KAUANNA PUTRIQUE HORCHULHACK",
            "LUCAS RENAN COIMBRA TAVARES", "MILENE MEDEIROS DA SILVA",
            "NASHILA JESSICA FARIA BRIZOLA", "RAYANE OLIVEIRA DOS SANTOS"
        ]
    };

    advogados[equipe]?.forEach(nome => {
        const option = document.createElement("option");
        option.value = nome;
        option.textContent = nome;
        advogadoSelect.appendChild(option);
    });
}

// === CARREGA O RELATÓRIO ===
function carregarRelatorio() {
    const equipe = document.getElementById("filtro-equipe").value;
    const advogado = document.getElementById("filtro-advogado").value;
    const inicio = document.getElementById("filtro-inicio").value;
    const fim = document.getElementById("filtro-fim").value;

    fetch("/relatorio/dados", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ equipe, advogado, inicio, fim })
    })
    .then(res => res.json())
    .then(dados => {
        const corpoTabela = document.querySelector("#tabela-relatorio tbody");
        corpoTabela.innerHTML = "";

        document.getElementById("total-audiencias").innerText = dados.length;
        document.getElementById("detalhes-formulario").style.display = "none";

        dados.forEach(form => {
            const tr = document.createElement("tr");
            tr.innerHTML = `
                <td>${form.data_audiencia || "-"}</td>
                <td>${form.equipe || "-"}</td>
                <td>${form.advogado || "-"}</td>
                <td>${form.nome_testemunha || "-"}</td>
                <td>${form.sexo === "F" ? "Feminino" : "Masculino"}</td>
                <td>${form.modalidade || "-"}</td>
                <td><button class="btn btn-sm btn-primary" onclick='verDetalhes(${JSON.stringify(form)})'>Visualizar</button></td>
            `;
            corpoTabela.appendChild(tr);
        });
    });
}

// === MOSTRA DETALHES DO FORMULÁRIO ===
function verDetalhes(formulario) {
    document.getElementById("detalhes-formulario").style.display = "block";
    const campo = document.getElementById("formulario-detalhado");
    const botaoCarta = document.getElementById("botao-carta");

    campo.innerText = `
ID do Registro: ${formulario.id}
Criado em: ${formulario.criado_em}

Data da Audiência: ${formulario.data_audiencia} às ${formulario.hora_audiencia}
Equipe: ${formulario.equipe}
Advogado: ${formulario.advogado}
Modalidade: ${formulario.modalidade}
Detalhe da Modalidade: ${formulario.detalhe_modalidade}

Réu: ${formulario.nome_reu}

Nome da Testemunha: ${formulario.nome_testemunha}
Sexo: ${formulario.sexo === "F" ? "Feminino" : "Masculino"}
CPF: ${formulario.cpf}
Telefones: ${formulario.telefones}

Endereço:
  Rua: ${formulario.logradouro}
  Número: ${formulario.numero}
  Bairro: ${formulario.bairro}
  Complemento: ${formulario.complemento || "-"}
  Cidade: ${formulario.cidade} - ${formulario.uf}
  CEP: ${formulario.cep}

Dinâmica:
${formulario.dinamica}
    `;

    // Exibe botão para baixar carta
    botaoCarta.style.display = "inline-block";
    botaoCarta.href = `/gerar_carta/${formulario.id}`;
}
