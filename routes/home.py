from flask import Blueprint,render_template,jsonify,request,session,redirect, url_for,current_app
from supabase import create_client
from database.access_client import supabase
from datetime import datetime
import locale
import uuid
from io import BytesIO
from flask import send_file
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from functools import wraps
from collections import defaultdict
from decimal import Decimal


home_route = Blueprint('home', __name__)




def _parse_iso(value):
    """Converte string ISO 8601 para datetime com timezone. Retorna None se inválido."""
    if not value or not isinstance(value, str):
        return None
    try:
        # Aceita 'Z' no final (toISOString do JS)
        return datetime.fromisoformat(value.replace('Z', '+00:00'))
    except ValueError:
        return None


def _as_bool(value):
    if isinstance(value, bool):
        return value
    if isinstance(value, str):
        return value.strip().lower() in ('1', 'true', 'on', 'yes', 'sim')
    return bool(value)


def _clean_text(value, max_len=None):
    if value is None:
        return None
    s = str(value).strip()
    if max_len and len(s) > max_len:
        s = s[:max_len]
    return s or None



#ROTAS DE TRANSIÇÃO WEB
@home_route.route('/')
def home():
    return render_template('index.html')


@home_route.route('/api/respostas-teste', methods=['POST'])
def salvar_resposta_teste():
    """
    Recebe o payload do teste técnico e insere em public.respostas_teste.
    Espera JSON com os campos do formulário + prioridade_tarefas (lista).
    """
    data = request.get_json(silent=True) or {}

    # ---------- Validação mínima ----------
    nome = _clean_text(data.get('nome'), 200)
    if not nome:
        return jsonify({'error': 'Nome é obrigatório.'}), 400

    prioridade_tarefas = data.get('prioridade_tarefas')
    if prioridade_tarefas is None:
        prioridade_tarefas = []
    if not isinstance(prioridade_tarefas, list):
        return jsonify({'error': 'prioridade_tarefas deve ser uma lista.'}), 400

    inicio_em = _parse_iso(data.get('inicio_em'))
    fim_em = _parse_iso(data.get('fim_em'))

    # ---------- Monta o payload do insert ----------
    payload = {
        'nome': nome,
        'telefone': _clean_text(data.get('telefone'), 30),
        'email': _clean_text(data.get('email'), 200),
        'cidade': _clean_text(data.get('cidade'), 120),
        'aceite': _as_bool(data.get('aceite')),
        'inicio_em': inicio_em.isoformat() if inicio_em else None,
        'fim_em': fim_em.isoformat() if fim_em else None,
        # duracao_segundos é GENERATED — NÃO enviar
        'prioridade_tarefas': prioridade_tarefas,
        'prioridade_completa': _as_bool(data.get('prioridade_completa')),
        'tarefa_primeira': _clean_text(data.get('tarefa_primeira')),
        'tarefa_segunda': _clean_text(data.get('tarefa_segunda')),
        'tarefa_terceira': _clean_text(data.get('tarefa_terceira')),
        'tarefa_ultima': _clean_text(data.get('tarefa_ultima')),
        'justificativa_1': _clean_text(data.get('justificativa_1')),
        'justificativa_2': _clean_text(data.get('justificativa_2')),
        'justificativa_3': _clean_text(data.get('justificativa_3')),
        'justificativa_ultima': _clean_text(data.get('justificativa_ultima')),
        'justificativa_conclusao': _clean_text(data.get('justificativa_conclusao')),
        'email_para': _clean_text(data.get('email_para')),
        'email_cc': _clean_text(data.get('email_cc')),
        'email_assunto': _clean_text(data.get('email_assunto')),
        'email_mensagem': _clean_text(data.get('email_mensagem')),
        'user_agent': _clean_text(request.headers.get('User-Agent'), 500),
        'ip': _clean_text(request.headers.get('X-Forwarded-For', request.remote_addr), 64),
    }

    # ---------- Insert no Supabase ----------
    try:
        if supabase is None:
            raise RuntimeError('Cliente Supabase não configurado.')

        res = supabase.table('respostas_teste').insert(payload).execute()

        if getattr(res, 'data', None):
            return jsonify({'ok': True, 'id': res.data[0].get('id')}), 201
        return jsonify({'ok': True}), 201

    except Exception as e:
        current_app.logger.exception('Erro ao salvar resposta do teste')
        return jsonify({'error': 'Não foi possível salvar a resposta.'}), 500

    

