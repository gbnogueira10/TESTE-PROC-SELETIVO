(function () {
    'use strict';

    /* =========================================================
       MODO DEBUG
       true  -> permite avançar/enviar sem preencher nada
       false -> validação normal (produção)
       ========================================================= */
    const DEBUG_BYPASS = false;

    /* =========================================================
       FLUXO DE ETAPAS
       ========================================================= */

    const STEPS = ['inicio', 'identificacao', 'priorizacao', 'email', 'fim'];
    const form = document.getElementById('form-teste');
    const progresso = document.getElementById('progresso');
    const barra = document.getElementById('progresso-barra');
    const etapaEl = document.getElementById('progresso-etapa');
    const nomeEl = document.getElementById('progresso-nome');

    let atual = 0;

    const sections = () => Array.from(form.querySelectorAll('.hn-step'));
    const hojeISO = () => new Date().toISOString();

    function mostrar(indice) {
        atual = indice;
        sections().forEach((sec) => {
            const ativa = sec.dataset.step === STEPS[atual];
            sec.hidden = !ativa;
            sec.classList.toggle('is-active', ativa);
        });

        const total = STEPS.length - 2; // identificação, teste 1, teste 2
        const posicao = Math.min(Math.max(atual, 0), total);
        progresso.hidden = atual === 0 || STEPS[atual] === 'fim';
        etapaEl.textContent = `Etapa ${posicao} de ${total}`;
        nomeEl.textContent = form.querySelector(`[data-step="${STEPS[atual]}"]`).dataset.title;
        barra.style.width = `${(posicao / total) * 100}%`;

        window.scrollTo({ top: 0, behavior: 'auto' });
    }

    function validarEtapa() {
        if (DEBUG_BYPASS) {
            // Limpa possíveis marcações de erro ao passar direto
            form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
            return true;
        }

        const sec = form.querySelector(`[data-step="${STEPS[atual]}"]`);
        const campos = Array.from(sec.querySelectorAll('input, textarea, select'));
        let primeiroInvalido = null;

        campos.forEach((c) => {
            if (c.type === 'hidden') return;
            const ok = c.checkValidity();
            c.classList.toggle('is-invalid', !ok);
            if (!ok && !primeiroInvalido) primeiroInvalido = c;
        });

        if (primeiroInvalido) primeiroInvalido.focus();
        return !primeiroInvalido;
    }

    /* Máscara de telefone */
    const tel = document.getElementById('telefone');
    if (tel) {
        tel.addEventListener('input', () => {
            const d = tel.value.replace(/\D/g, '').slice(0, 11);
            let v = d;
            if (d.length > 10)      v = `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
            else if (d.length > 6)  v = `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
            else if (d.length > 2)  v = `(${d.slice(0, 2)}) ${d.slice(2)}`;
            tel.value = v;
            tel.setCustomValidity(d.length >= 10 ? '' : 'Telefone incompleto');
        });
        tel.setCustomValidity('Telefone incompleto');
    }

    form.addEventListener('input', (e) => {
        if (e.target.classList.contains('is-invalid') && e.target.checkValidity()) {
            e.target.classList.remove('is-invalid');
        }
    });

    /* =========================================================
       TESTE 1 — PRIORIZAÇÃO
       ========================================================= */

    const TAREFAS_PRIORIZACAO = [
        { id: 't01', texto: 'Receber uma ligação externa de um cliente que deseja falar com um gestor que está em reunião.' },
        { id: 't02', texto: 'Repor café, água e copos na copa e nos espaços comuns.' },
        { id: 't03', texto: 'Recepcionar um visitante que chegou para uma reunião agendada com um dos diretores, mas o responsável ainda não foi comunicado sobre sua chegada.' },
        { id: 't04', texto: 'Atualizar a planilha de agendamento das salas de reunião para a semana seguinte.' },
        { id: 't05', texto: 'Um colaborador informa que seu cartão de acesso não está funcionando e precisa entrar na empresa para iniciar seu expediente.' },
        { id: 't06', texto: 'Conferir os materiais de escritório e solicitar a reposição dos itens que estão em falta.' },
        { id: 't07', texto: 'Receber um entregador com mercadorias acompanhadas de nota fiscal, que precisam ser conferidas no momento da entrega; ele informa que tem pressa para seguir a rota.' },
        { id: 't08', texto: 'Identificar e protocolar correspondências recebidas no dia anterior, direcionando-as aos respectivos responsáveis.' },
        { id: 't09', texto: 'Excluir o acesso de um colaborador que foi desligado ontem.' },
        { id: 't10', texto: 'Organizar a sala de reunião que será utilizada em um treinamento agendado para o período da manhã.' },
        { id: 't11', texto: 'Verificar a agenda de um diretor e confirmar um compromisso externo previsto para o dia seguinte.' },
        { id: 't12', texto: 'Um visitante chegou sem agendamento e solicita atendimento de um gestor, alegando que o assunto é urgente.' },
        { id: 't13', texto: 'Realizar o cadastro de um novo colaborador, que iniciará suas atividades hoje, no sistema de controle de acesso.' },
        { id: 't14', texto: 'Avisar um diretor que o cliente com reunião marcada para as 10h ligou informando que vai se atrasar 30 minutos.' },
        { id: 't15', texto: 'Organizar e encaminhar três pacotes que precisam ser enviados para outras unidades da empresa até o final do expediente.' },
        { id: 't16', texto: 'Atender um colaborador que precisa de ajuda para reservar uma sala de reunião para um encontro que acontecerá na próxima semana.' },
        { id: 't17', texto: 'Organizar uma sala de reunião que está com copos e materiais deixados após uma reunião anterior, sem reserva para uso imediato.' },
        { id: 't18', texto: 'Atender um prestador de serviço que chegou para realizar uma manutenção previamente agendada.' },
        { id: 't19', texto: 'Protocolar uma correspondência confidencial recebida e entregá-la ao destinatário.' },
        { id: 't20', texto: 'Verificar a disponibilidade das salas de reunião para atender a uma solicitação da diretoria que surgiu para o mesmo dia.' },
        { id: 't21', texto: 'Resolver um conflito de agenda: duas equipes reservaram a mesma sala de reunião para as 11h.' },
        { id: 't22', texto: 'Alinhar com a outra recepcionista algumas pendências relacionadas à organização da rotina e à continuidade dos atendimentos.' }
    ];

    const PRIORIZACAO_TOTAL = TAREFAS_PRIORIZACAO.length;

    const prioridadeState = {};
    TAREFAS_PRIORIZACAO.forEach(t => { prioridadeState[t.id] = null; });

    let tarefaAtualId = null;
    let modalPrioridadeInstance = null;

    /* ---------- Helpers ---------- */

    function tarefaPorId(id) {
        return TAREFAS_PRIORIZACAO.find(t => t.id === id);
    }

    function numerosUsados(excetoId) {
        const usados = new Set();
        Object.entries(prioridadeState).forEach(([id, v]) => {
            if (id !== excetoId && v != null) usados.add(v);
        });
        return usados;
    }

    function contarDefinidas() {
        return Object.values(prioridadeState).filter(v => v != null).length;
    }

    function idNaOrdem(ordem) {
        return Object.keys(prioridadeState).find(id => prioridadeState[id] === ordem) || null;
    }

    /* ---------- Render da tabela ---------- */

    function renderTabelaPrioridade() {
        const tbody = document.getElementById('tabelaPrioridadeBody');
        if (!tbody) return;

        const ordenadas = [...TAREFAS_PRIORIZACAO].sort((a, b) => {
            const pa = prioridadeState[a.id];
            const pb = prioridadeState[b.id];
            if (pa == null && pb == null) return 0;
            if (pa == null) return 1;
            if (pb == null) return -1;
            return pa - pb;
        });

        tbody.innerHTML = ordenadas.map(t => {
            const p = prioridadeState[t.id];
            const badge = p == null
                ? '<span class="hn-ordem-badge">—</span>'
                : `<span class="hn-ordem-badge is-set">${p}</span>`;
            return `
                <tr data-tarefa-id="${t.id}" tabindex="0"
                    class="${p != null ? 'is-done' : ''}"
                    aria-label="Tarefa ${t.texto}. Prioridade ${p == null ? 'não definida' : p}">
                    <td class="hn-table__tarefa-cell">${t.texto}</td>
                    <td class="hn-table__ordem-cell">${badge}</td>
                </tr>
            `;
        }).join('');

        const definidas = contarDefinidas();
        const jsonEl = document.getElementById('prioridade_json');
        const compEl = document.getElementById('prioridade_completa');
        renderJustificativas();
        if (jsonEl) {
            jsonEl.value = JSON.stringify(
                TAREFAS_PRIORIZACAO.map(t => ({
                    id: t.id,
                    texto: t.texto,
                    ordem: prioridadeState[t.id]
                }))
            );
        }
        if (compEl) compEl.value = definidas === PRIORIZACAO_TOTAL ? '1' : '0';
    }

    /* ---------- Justificativas dinâmicas ---------- */

    function tarefaNaOrdem(ordem) {
        const id = idNaOrdem(ordem);
        return id ? tarefaPorId(id) : null;
    }

    function renderJustificativas() {
        const mapa = [
            { ordem: 1,              elTexto: 'just_1_tarefa',      textarea: 'just_1' },
            { ordem: 2,              elTexto: 'just_2_tarefa',      textarea: 'just_2' },
            { ordem: 3,              elTexto: 'just_3_tarefa',      textarea: 'just_3' },
            { ordem: PRIORIZACAO_TOTAL, elTexto: 'just_ultima_tarefa', textarea: 'just_ultima' }
        ];

        mapa.forEach(({ ordem, elTexto, textarea }) => {
            const el = document.getElementById(elTexto);
            const ta = document.getElementById(textarea);
            if (!el || !ta) return;

            const tarefa = tarefaNaOrdem(ordem);

            if (tarefa) {
                el.textContent = tarefa.texto;
                el.classList.remove('is-empty');
                ta.disabled = false;
            } else {
                el.textContent = 'Defina a prioridade para preencher esta justificativa.';
                el.classList.add('is-empty');
                ta.disabled = true;
            }
        });
    }

    /* ---------- Modal ---------- */

    function renderGridPrioridade() {
        const grid = document.getElementById('modalPrioridadeGrid');
        if (!grid) return;

        const usados = numerosUsados(tarefaAtualId);
        const atualNum = prioridadeState[tarefaAtualId];

        grid.innerHTML = '';
        for (let n = 1; n <= PRIORIZACAO_TOTAL; n++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'hn-priority-btn';
            btn.textContent = n;
            btn.dataset.numero = n;

            if (n === atualNum) {
                btn.classList.add('is-selected');
            } else if (usados.has(n)) {
                btn.classList.add('is-used');
            }

            btn.addEventListener('click', () => selecionarPrioridade(tarefaAtualId, n));
            grid.appendChild(btn);
        }
    }

    function abrirModalPrioridade(tarefaId) {
        tarefaAtualId = tarefaId;
        const tarefa = tarefaPorId(tarefaId);
        if (!tarefa) return;

        const indice = TAREFAS_PRIORIZACAO.findIndex(t => t.id === tarefaId) + 1;
        const indiceEl = document.getElementById('modalPrioridadeIndice');
        const tituloEl = document.getElementById('modalPrioridadeTitulo');
        if (indiceEl) indiceEl.textContent = `Tarefa ${indice} de ${PRIORIZACAO_TOTAL}`;
        if (tituloEl) tituloEl.textContent = tarefa.texto;

        renderGridPrioridade();

        modalPrioridadeInstance =
            modalPrioridadeInstance || new bootstrap.Modal(document.getElementById('modalPrioridade'));
        modalPrioridadeInstance.show();
    }

    /* ---------- Shift (empurrão) ---------- */

    function aplicarPrioridadeComShift(tarefaId, novaOrdem) {
        if (!tarefaId || !tarefaPorId(tarefaId)) return;

        const ordemAntiga = prioridadeState[tarefaId];
        if (ordemAntiga === novaOrdem) return;

        const ocupantesPorOrdem = {};
        Object.keys(prioridadeState).forEach(id => {
            const p = prioridadeState[id];
            if (p != null) ocupantesPorOrdem[p] = id;
        });

        // Caso 1: tarefa ainda sem prioridade
        if (ordemAntiga == null) {
            let buraco = novaOrdem;
            while (ocupantesPorOrdem[buraco]) buraco += 1;

            for (let n = buraco - 1; n >= novaOrdem; n--) {
                const id = ocupantesPorOrdem[n];
                if (id) prioridadeState[id] = n + 1;
            }

            prioridadeState[tarefaId] = novaOrdem;
            return;
        }

        // Caso 2: perdeu prioridade (número maior)
        if (novaOrdem > ordemAntiga) {
            for (let n = ordemAntiga + 1; n <= novaOrdem; n++) {
                const id = ocupantesPorOrdem[n];
                if (id) prioridadeState[id] = n - 1;
            }
            prioridadeState[tarefaId] = novaOrdem;
            return;
        }

        // Caso 3: ganhou prioridade (número menor)
        for (let n = novaOrdem; n < ordemAntiga; n++) {
            const id = ocupantesPorOrdem[n];
            if (id) prioridadeState[id] = n + 1;
        }
        prioridadeState[tarefaId] = novaOrdem;
    }

    /* ---------- Seleção com confirmação ---------- */

    function selecionarPrioridade(tarefaId, numero) {
        if (!tarefaId) return;
        if (numero < 1 || numero > PRIORIZACAO_TOTAL) return;

        const ordemAntiga = prioridadeState[tarefaId];
        const ocupanteId = idNaOrdem(numero);
        const ocupante = ocupanteId ? tarefaPorId(ocupanteId) : null;

        if (ordemAntiga === numero) {
            if (modalPrioridadeInstance) modalPrioridadeInstance.hide();
            return;
        }

        if (!ocupante) {
            aplicarPrioridadeComShift(tarefaId, numero);
            if (modalPrioridadeInstance) modalPrioridadeInstance.hide();
            renderTabelaPrioridade();
            return;
        }

        let explicacao;
        if (ordemAntiga == null) {
            explicacao = `A tarefa que está em <strong>${numero}</strong> passará para <strong>${numero + 1}</strong>, e assim por diante até abrir um espaço.`;
        } else if (numero < ordemAntiga) {
            explicacao = `A tarefa que está em <strong>${numero}</strong> passará para <strong>${numero + 1}</strong>, a ${numero + 1} para ${numero + 2}, e assim por diante até <strong>${ordemAntiga}</strong>.`;
        } else {
            explicacao = `A tarefa que está em <strong>${numero}</strong> passará para <strong>${numero - 1}</strong>, e as do intervalo sobem uma posição.`;
        }

        Swal.fire({
            icon: 'question',
            title: `A prioridade ${numero} já está em uso`,
            html: `
                <p style="margin:0 0 .5rem">
                    A prioridade <strong>${numero}</strong> pertence a:
                    <br><em>“${ocupante.texto}”</em>
                </p>
                <p style="margin:0;color:#64748b;font-size:.9rem">
                    Ao confirmar, ${explicacao}
                    <br>Deseja alterar?
                </p>
            `,
            showCancelButton: true,
            confirmButtonText: 'Sim, alterar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#0057a0',
            cancelButtonColor: '#64748b',
            reverseButtons: true,
            focusCancel: true
        }).then(result => {
            if (!result.isConfirmed) return;
            aplicarPrioridadeComShift(tarefaId, numero);
            if (modalPrioridadeInstance) modalPrioridadeInstance.hide();
            renderTabelaPrioridade();
        });
    }

    /* ---------- Eventos da priorização ---------- */

    function bindPriorizacao() {
        renderTabelaPrioridade();

        const tbody = document.getElementById('tabelaPrioridadeBody');
        if (tbody) {
            tbody.addEventListener('click', (e) => {
                const tr = e.target.closest('tr[data-tarefa-id]');
                if (!tr) return;
                abrirModalPrioridade(tr.dataset.tarefaId);
            });
            tbody.addEventListener('keydown', (e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return;
                const tr = e.target.closest('tr[data-tarefa-id]');
                if (!tr) return;
                e.preventDefault();
                abrirModalPrioridade(tr.dataset.tarefaId);
            });
        }

        const modalEl = document.getElementById('modalPrioridade');
        if (modalEl) {
            modalEl.addEventListener('hidden.bs.modal', () => {
                tarefaAtualId = null;
            });
        }
    }

    /* =========================================================
       ENVIO
       ========================================================= */

    async function enviar() {
        if (!DEBUG_BYPASS) {
            /* 1) Prioridades completas */
            const definidas = contarDefinidas();
            if (definidas < PRIORIZACAO_TOTAL) {
                return Swal.fire({
                    icon: 'warning',
                    title: 'Prioridades incompletas',
                    html: `Você definiu <strong>${definidas}</strong> de <strong>${PRIORIZACAO_TOTAL}</strong> prioridades.<br>Preencha todas antes de enviar.`,
                    confirmButtonColor: '#0057a0'
                });
            }

            /* 2) Campos obrigatórios do e-mail */
            const camposEmail = ['email_para', 'email_assunto', 'email_mensagem'];
            const faltando = camposEmail.filter(id => {
                const el = document.getElementById(id);
                return !el || el.value.trim().length < 3;
            });
            if (faltando.length) {
                return Swal.fire({
                    icon: 'warning',
                    title: 'Resposta incompleta',
                    html: 'Preencha <strong>Para</strong>, <strong>Assunto</strong> e <strong>Mensagem</strong> antes de enviar.',
                    confirmButtonColor: '#0057a0'
                });
            }

            /* 3) Aceite do termo de consentimento */
            const aceiteEl = document.getElementById('aceite');
            const termoWrap = aceiteEl ? aceiteEl.closest('.hn-termo__check') : null;

            if (!aceiteEl || !aceiteEl.checked) {
                if (aceiteEl) aceiteEl.classList.add('is-invalid');
                if (termoWrap) termoWrap.classList.add('is-invalid');

                return Swal.fire({
                    icon: 'warning',
                    title: 'Aceite necessário',
                    html: 'Para enviar o teste, é necessário <strong>ler e aceitar o termo de consentimento</strong>.',
                    confirmButtonColor: '#0057a0'
                }).then(() => {
                    if (aceiteEl) aceiteEl.focus();
                });
            }

            // Limpa marcação de erro se estiver tudo certo
            if (aceiteEl) aceiteEl.classList.remove('is-invalid');
            if (termoWrap) termoWrap.classList.remove('is-invalid');
        }

        const { isConfirmed } = await Swal.fire({
            title: 'Enviar o teste?',
            text: 'Depois de enviar, não será possível alterar as respostas.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Enviar',
            cancelButtonText: 'Revisar',
            confirmButtonColor: '#0057a0'
        });
        if (!isConfirmed) return;

        document.getElementById('fim_em').value = hojeISO();
        const dados = Object.fromEntries(new FormData(form).entries());

        // Converte aceite e prioridade_completa para boolean
        const aceiteEl = document.getElementById('aceite');
        dados.aceite = !!(aceiteEl && aceiteEl.checked);
        dados.prioridade_completa = dados.prioridade_completa === '1';

        const prioridade = window.getPrioridadeData();
        dados.prioridade_tarefas = prioridade.tarefas;
        dados.justificativa_1 = prioridade.justificativas.primeira;
        dados.justificativa_2 = prioridade.justificativas.segunda;
        dados.justificativa_3 = prioridade.justificativas.terceira;
        dados.justificativa_ultima = prioridade.justificativas.ultima;
        dados.justificativa_conclusao = prioridade.justificativas.conclusao;
        dados.tarefa_primeira = prioridade.tarefas_justificadas.primeira?.texto || '';
        dados.tarefa_segunda = prioridade.tarefas_justificadas.segunda?.texto || '';
        dados.tarefa_terceira = prioridade.tarefas_justificadas.terceira?.texto || '';
        dados.tarefa_ultima = prioridade.tarefas_justificadas.ultima?.texto || '';

        // Envia para o Flask
        try {
            const r = await fetch('/api/respostas-teste', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dados)
            });
            if (!r.ok) {
                const err = await r.json().catch(() => ({}));
                return Swal.fire('Erro', err.error || 'Não foi possível enviar. Tente novamente.', 'error');
            }
        } catch (e) {
            return Swal.fire('Erro', 'Falha de conexão. Tente novamente.', 'error');
        }

        mostrar(STEPS.indexOf('fim'));
    }

    /* =========================================================
       AÇÕES DOS BOTÕES
       ========================================================= */

    form.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;

        switch (btn.dataset.action) {
            case 'iniciar':
                document.getElementById('inicio_em').value = hojeISO();
                mostrar(1);
                break;

            case 'avancar':
                if (!validarEtapa()) break;

                if (!DEBUG_BYPASS && STEPS[atual] === 'priorizacao') {
                    const definidas = contarDefinidas();
                    if (definidas < PRIORIZACAO_TOTAL) {
                        Swal.fire({
                            icon: 'warning',
                            title: 'Faltam prioridades',
                            html: `Você definiu <strong>${definidas}</strong> de <strong>${PRIORIZACAO_TOTAL}</strong> tarefas.<br>Clique nas linhas restantes para definir a ordem.`,
                            confirmButtonColor: '#0057a0'
                        });
                        break;
                    }

                    const camposJust = ['just_1', 'just_2', 'just_3', 'just_ultima', 'just_conclusao'];
                    const vazios = camposJust.filter(id => {
                        const el = document.getElementById(id);
                        return !el || el.value.trim().length < 5;
                    });

                    if (vazios.length) {
                        Swal.fire({
                            icon: 'warning',
                            title: 'Justificativas incompletas',
                            html: 'Preencha todas as justificativas (mínimo de 5 caracteres) antes de continuar.',
                            confirmButtonColor: '#0057a0'
                        });
                        const primeiro = document.getElementById(vazios[0]);
                        if (primeiro) primeiro.focus();
                        break;
                    }
                }

                mostrar(atual + 1);
                break;

            case 'voltar':
                mostrar(atual - 1);
                break;

            case 'enviar':
                if (validarEtapa()) enviar();
                break;
        }
    });

    form.addEventListener('submit', (e) => e.preventDefault());

    /* Expõe estado para o envio ao Supabase */
    window.getPrioridadeData = () => {
        const tarefa = (ordem) => {
            const id = idNaOrdem(ordem);
            const t = id ? tarefaPorId(id) : null;
            return t ? { id: t.id, texto: t.texto } : null;
        };

        return {
            tarefas: TAREFAS_PRIORIZACAO.map(t => ({
                id: t.id,
                texto: t.texto,
                ordem: prioridadeState[t.id]
            })),
            completa: contarDefinidas() === PRIORIZACAO_TOTAL,
            justificativas: {
                primeira: document.getElementById('just_1')?.value.trim() || '',
                segunda:  document.getElementById('just_2')?.value.trim() || '',
                terceira: document.getElementById('just_3')?.value.trim() || '',
                ultima:   document.getElementById('just_ultima')?.value.trim() || '',
                conclusao: document.getElementById('just_conclusao')?.value.trim() || ''
            },
            tarefas_justificadas: {
                primeira: tarefa(1),
                segunda:  tarefa(2),
                terceira: tarefa(3),
                ultima:   tarefa(PRIORIZACAO_TOTAL)
            }
        };
    };

    /* =========================================================
       INICIALIZAÇÃO
       ========================================================= */

    function init() {
        bindPriorizacao();
        mostrar(0);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();