// === INICIALIZA FORMULÁRIO ===
function iniciarFormulario() {
    document.getElementById("inicio-container").style.display = "none";
    document.getElementById("formulario-audiencia").style.display = "block";
}

// === MODALIDADE ===
function mostrarCamposModalidade() {
    const modalidade = document.getElementById("modalidade").value;
    document.getElementById("campo-presencial").style.display = modalidade === "Presencial" ? "block" : "none";
    document.getElementById("campo-virtual").style.display = modalidade === "Virtual" ? "block" : "none";
}

// === ADVOGADOS POR EQUIPE ===
function atualizarAdvogados() {
    const equipe = document.getElementById("equipe").value;
    const advogadoSelect = document.getElementById("advogado");
    advogadoSelect.innerHTML = '<option value="">Selecione</option>';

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

// === BUSCA ENDEREÇO (ViaCEP, sem mapa) ===
function buscarEndereco() {
    const cep = document.getElementById("cep").value.replace(/\D/g, "");
    if (cep.length !== 8) return;

    fetch(`https://viacep.com.br/ws/${cep}/json/`)
        .then(res => res.json())
        .then(dados => {
            if (dados.erro) return;

            const campos = {
                logradouro: dados.logradouro,
                bairro: dados.bairro,
                cidade: dados.localidade,
                uf: dados.uf
            };

            for (const id in campos) {
                const el = document.getElementById(id);
                el.removeAttribute("readonly");
                el.value = campos[id];
                el.setAttribute("readonly", true);
                validarCampo(el);
            }
        });
}

// === VALIDAÇÃO E MÁSCARAS ===
document.addEventListener("DOMContentLoaded", function () {
    const inputs = document.querySelectorAll("#formulario-audiencia input, #formulario-audiencia select, #formulario-audiencia textarea");

    inputs.forEach(input => {
        if (input.id === "complemento") return; // complemento não é obrigatório

        if (!input.parentNode.querySelector("small.text-danger")) {
            const msg = document.createElement("small");
            msg.className = "text-danger";
            input.parentNode.appendChild(msg);
        }

        input.addEventListener("input", () => validarCampo(input));
        input.addEventListener("change", () => validarCampo(input));
    });

    // Máscara CPF
    document.getElementById("cpf").addEventListener("input", function () {
        let value = this.value.replace(/\D/g, "");
        value = value.slice(0, 11).replace(/(\d{3})(\d)/, "$1.$2")
                                 .replace(/(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
                                 .replace(/(\d{3})\.(\d{3})\.(\d{3})(\d)/, "$1.$2.$3-$4");
        this.value = value;
    });

    // Máscara CEP
    document.getElementById("cep").addEventListener("input", function () {
        let value = this.value.replace(/\D/g, "");
        value = value.slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");
        this.value = value;
    });

    // Máscara Telefone
    document.getElementById("telefones").addEventListener("input", function () {
        let value = this.value.replace(/\D/g, "");
        value = value.slice(0, 11).replace(/(\d{2})(\d)/, "($1) $2")
                                  .replace(/(\(\d{2}\))\s(\d{1})(\d{4})(\d)/, "$1 $2 $3-$4");
        this.value = value;
    });

    // Só números no campo Número
    document.getElementById("numero").addEventListener("input", function () {
        this.value = this.value.replace(/\D/g, "");
    });
});

function validarCampo(input) {
    const msg = input.parentNode.querySelector("small.text-danger");
    let erro = "";
    const valor = input.value.trim();

    if (input.required && !valor) {
        erro = "Este campo é obrigatório.";
    } else if (input.id === "data") {
        const valid = validarData(valor);
        if (valid !== true) erro = valid;
    } else if (input.id === "hora") {
        const valid = validarHora(valor);
        if (valid !== true) erro = valid;
    }

    if (erro) {
        input.classList.add("is-invalid");
        msg.innerText = erro;
    } else {
        input.classList.remove("is-invalid");
        msg.innerText = "";
    }
}

function validarData(valor) {
    const data = new Date(valor);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const diff = (data - hoje) / (1000 * 60 * 60 * 24);
    if (diff < 20) return "Data mínima: 20 dias.";
    if (diff > 40) return "Data máxima: 40 dias.";
    if ([0, 6].includes(data.getDay())) return "Fins de semana não são permitidos.";
    return true;
}

function validarHora(valor) {
    const [h, m] = valor.split(":").map(Number);
    const total = h * 60 + m;
    if (total < 465) return "Antes de 07:45 não é permitido.";
    if (total > 1080) return "Após 18:00 não é permitido.";
    return true;
}

function validarFormulario() {
    const inputs = document.querySelectorAll("#formulario-audiencia input, #formulario-audiencia select, #formulario-audiencia textarea");
    let tudoValido = true;
    let primeiroErro = null;

    inputs.forEach(input => {
        if (input.id === "complemento") return;

        validarCampo(input);

        const invalido = input.classList.contains("is-invalid") || (input.required && !input.value.trim());
        if (invalido) {
            tudoValido = false;
            if (!primeiroErro) primeiroErro = input;
        }
    });

    if (!tudoValido && primeiroErro) {
        primeiroErro.scrollIntoView({ behavior: "smooth", block: "center" });
        primeiroErro.focus();
        return false;
    }
function validarFormulario() {
    const inputs = document.querySelectorAll("#formulario-audiencia input, #formulario-audiencia select, #formulario-audiencia textarea");
    let tudoValido = true;
    let primeiroErro = null;

    inputs.forEach(input => {
        if (input.id === "complemento") return;
        validarCampo(input);

        const invalido = input.classList.contains("is-invalid") || (input.required && !input.value.trim());
        if (invalido) {
            tudoValido = false;
            if (!primeiroErro) primeiroErro = input;
        }
    });

    // ✅ Validação do campo sexo
    const sexoSelecionado = document.querySelector('input[name="sexo"]:checked');
    const erroSexo = document.getElementById("erro-sexo");
    if (!sexoSelecionado) {
        erroSexo.textContent = "Selecione o tratamento.";
        tudoValido = false;
        if (!primeiroErro) primeiroErro = document.getElementById("sexoM");
    } else {
        erroSexo.textContent = "";
    }

    if (!tudoValido && primeiroErro) {
        primeiroErro.scrollIntoView({ behavior: "smooth", block: "center" });
        primeiroErro.focus();
        return false;
    }

    return true;
}

    return true;
}
