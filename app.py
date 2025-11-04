from flask import Flask, render_template, request, redirect, flash, jsonify, send_file, session
from flask_mysqldb import MySQL
from datetime import datetime, timedelta
import config
import os
import bcrypt
from gerar_carta import gerar_carta

app = Flask(__name__)
app.config.from_object(config)
app.secret_key = "chave_super_secreta"

mysql = MySQL(app)

# ------------------- HOME -------------------
@app.route("/")
def home():
    return render_template("home.html")

# ------------------- FORMULÁRIO -------------------
@app.route("/formularios", methods=["GET", "POST"])
def formularios():
    if request.method == "POST":
        dados = request.form
        detalhe_modalidade = ""

        # === Trata modalidade ===
        if dados.get("modalidade") == "Presencial":
            detalhe_modalidade = dados.get("local_presencial", "")
        elif dados.get("modalidade") == "Virtual":
            detalhe_modalidade = dados.get("link_virtual", "")

        try:
            # === Converte data/hora ===
            data_audiencia = None
            if dados.get("data"):
                try:
                    data_audiencia = datetime.strptime(dados.get("data"), "%Y-%m-%d").date()
                except ValueError:
                    data_audiencia = None

            hora_audiencia = dados.get("hora") if dados.get("hora") else None

            # === Captura e valida o sexo ===
            sexo = dados.get("sexo", "M").upper()
            if sexo not in ["M", "F"]:
                sexo = "M"

            # === Insere no banco ===
            cur = mysql.connection.cursor()
            cur.execute("""
                INSERT INTO audiencias (
                    seguradora, numero_processo,
                    equipe, advogado, data_audiencia, hora_audiencia,
                    modalidade, detalhe_modalidade,
                    nome_reu,
                    nome_testemunha, sexo, cpf, telefones,
                    cep, logradouro, numero, bairro, complemento, cidade, uf,
                    dinamica
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                dados.get("seguradora"),
                dados.get("numero_processo"),
                dados.get("equipe"),
                dados.get("advogado"),
                data_audiencia,
                hora_audiencia,
                dados.get("modalidade"),
                detalhe_modalidade,
                dados.get("reu"),
                dados.get("nome"),
                sexo,
                dados.get("cpf"),
                dados.get("telefones"),
                dados.get("cep"),
                dados.get("logradouro"),
                dados.get("numero"),
                dados.get("bairro"),
                dados.get("complemento"),
                dados.get("cidade"),
                dados.get("uf"),
                dados.get("dinamica")
            ))
            mysql.connection.commit()
            id_audiencia = cur.lastrowid
            cur.close()

# === Gera automaticamente a carta ===
            dados_carta = {
        "numero_processo": dados.get("numero_processo"),
        "seguradora": dados.get("seguradora"),
        "nome_reu": dados.get("reu"),
        "data_audiencia": dados.get("data"),
        "hora_audiencia": dados.get("hora"),
        "modalidade": dados.get("modalidade"),
        "local": "Sede Estalk - Curitiba" if dados.get("modalidade") == "Presencial" else "Virtual",
        "detalhe_modalidade": detalhe_modalidade,
        "nome_testemunha": dados.get("nome"),
        "cpf_testemunha": dados.get("cpf"),
        "logradouro": dados.get("logradouro"),
        "numero": dados.get("numero"),
        "bairro": dados.get("bairro"),
        "cidade": dados.get("cidade"),
        "uf": dados.get("uf"),
        "complemento": dados.get("complemento"),
        "cep": dados.get("cep"),
        "dinamica_ocorrida": dados.get("dinamica"),
        "advogado": dados.get("advogado")
                            }


            # === Define o modelo conforme o sexo ===
            if sexo == "F":
                caminho_modelo = os.path.join("static", "modelos", "MODELO carta de intimação testemunha FEMI.docx")
            else:
                caminho_modelo = os.path.join("static", "modelos", "MODELO carta de intimação testemunha MASC.docx")

            # === Cria a pasta por ano/mês/dia ===
            hoje = datetime.now()
            pasta_anexos = os.path.join("anexos", str(hoje.year), f"{hoje.month:02}", f"{hoje.day:02}")
            os.makedirs(pasta_anexos, exist_ok=True)

            nome_arquivo = f"carta_intimacao_{id_audiencia}.docx"
            caminho_saida = os.path.join(pasta_anexos, nome_arquivo)

            # === Gera a carta ===
            gerar_carta(dados_carta, caminho_modelo, caminho_saida)

            # === Atualiza o caminho da carta no banco ===
            cur2 = mysql.connection.cursor()
            cur2.execute("UPDATE audiencias SET caminho_carta = %s WHERE id = %s", (caminho_saida, id_audiencia))
            mysql.connection.commit()
            cur2.close()

            # Guarda o último ID para exibir o botão de download
            session['ultimo_id'] = id_audiencia

            flash("Formulário e carta salvos com sucesso!", "success")

        except Exception as e:
            flash(f"Erro ao salvar: {str(e)}", "danger")

        return redirect("/formularios")

    return render_template("formularios.html")




# ------------------- RELATÓRIO -------------------
@app.route("/relatorio")
def relatorio():
    return render_template("relatorio.html")

@app.route("/relatorio/dados", methods=["POST"])
def dados_relatorio():
    filtros = request.get_json()
    equipe = filtros.get("equipe")
    advogado = filtros.get("advogado")
    inicio = filtros.get("inicio")
    fim = filtros.get("fim")

    query = "SELECT * FROM audiencias WHERE 1=1"
    params = []

    if equipe:
        query += " AND equipe = %s"
        params.append(equipe)

    if advogado:
        query += " AND advogado = %s"
        params.append(advogado)

    if inicio:
        query += " AND DATE(data_audiencia) >= %s"
        params.append(inicio)

    if fim:
        query += " AND DATE(data_audiencia) <= %s"
        params.append(fim)

    print("Filtros recebidos:", filtros)
    print("Query SQL:", query)
    print("Parâmetros:", params)

    cur = mysql.connection.cursor()
    cur.execute(query, params)

    linhas = cur.fetchall()
    colunas = [desc[0] for desc in cur.description]

    resultados = []
    for row in linhas:
        item = dict(zip(colunas, row))
        for k, v in item.items():
            if isinstance(v, (datetime, timedelta)):
                item[k] = str(v)
        resultados.append(item)

    cur.close()
    print("✅ Total encontrados:", len(resultados))
    return jsonify(resultados)

@app.route("/gerar_carta/<int:id_audiencia>", methods=["GET"])
def gerar_carta_intimacao(id_audiencia):
    cursor = mysql.connection.cursor()
    cursor.execute("SELECT caminho_carta FROM audiencias WHERE id = %s", (id_audiencia,))
    resultado = cursor.fetchone()
    cursor.close()

    if not resultado or not resultado[0]:
        return "Erro: Nenhum arquivo encontrado para esta audiência."

    caminho_arquivo = resultado[0]

    if not os.path.exists(caminho_arquivo):
        return "Erro: Arquivo não encontrado no servidor."

    return send_file(caminho_arquivo, as_attachment=True)


# ------------------- MAIN -------------------
if __name__ == "__main__":
    app.run(host='0.0.0.0', port=5000, debug=True)
