import os
from docx import Document
from datetime import datetime

def gerar_carta(dados, caminho_modelo, caminho_saida):
    doc = Document(caminho_modelo)

    substituicoes = {
        "(numero_processo)": dados.get("numero_processo", ""),
        "(seguradora)": dados.get("seguradora", ""),
        "(nome_reu)": dados.get("nome_reu", ""),
        "(data_audiencia)": dados.get("data_audiencia", ""),
        "(hora_audiencia)": dados.get("hora_audiencia", ""),
        "(modalidade)": dados.get("modalidade", ""),
        "(local)": dados.get("local", ""),
        "(detalhe_modalidade)": dados.get("detalhe_modalidade", ""),
        "(nome_testemunha)": dados.get("nome_testemunha", ""),
        "(cpf)": dados.get("cpf_testemunha", ""),
        "(lagradouro)": dados.get("logradouro", ""),
        "(numero)": dados.get("numero", ""),
        "(bairro)": dados.get("bairro", ""),
        "(cidade)": dados.get("cidade", ""),
        "(uf)": dados.get("uf", ""),
        "(complemento)": dados.get("complemento", ""),
        "(cep)": dados.get("cep", ""),
        "(dinâmica)": dados.get("dinamica_ocorrida", ""),
        "(advogado)": dados.get("advogado", ""),
    }

    for paragrafo in doc.paragraphs:
        # Tenta primeiro nos runs (mantém formatação)
        for run in paragrafo.runs:
            for chave, valor in substituicoes.items():
                if chave in run.text:
                    run.text = run.text.replace(chave, str(valor))

        # Fallback — caso o placeholder esteja quebrado entre runs
        for chave, valor in substituicoes.items():
            if chave in paragrafo.text:
                paragrafo.text = paragrafo.text.replace(chave, str(valor))

    # Salva o novo documento
    doc.save(caminho_saida)
