const PARAMS = new URLSearchParams(window.location.search);

const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');

const moonPath = "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z";
const sunPath = "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41m12.02-12.02l-1.41 1.41M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z";

if (document.documentElement.classList.contains('dark-theme')) {
    if (themeIcon) themeIcon.innerHTML = `<path d="${moonPath}"></path>`;
} else {
    if (themeIcon) themeIcon.innerHTML = `<path d="${sunPath}"></path>`;
}

let chartC1, chartC2;

async function updateIconMenu(isLight) {
    await Promise.resolve();
    if (typeof setMenuIconColor === 'function') {
        setMenuIconColor(isLight);
    }
}

themeToggleBtn?.addEventListener('click', async () => {
    document.documentElement.classList.toggle('dark-theme');
    const isDark = document.documentElement.classList.contains('dark-theme');
    await updateIconMenu(!isDark);
    
    if (isDark) {
        if (themeIcon) themeIcon.innerHTML = `<path d="${moonPath}"></path>`;
        localStorage.setItem('theme', 'dark');
    } else {
        if (themeIcon) themeIcon.innerHTML = `<path d="${sunPath}"></path>`;
        localStorage.setItem('theme', 'light');
    }

    const novaCorTexto = getComputedStyle(document.body).getPropertyValue('--text-color').trim();
    if (chartC1) {
        chartC1.options.plugins.legend.labels.color = novaCorTexto;
        chartC1.update();
    }
    if (chartC2) {
        chartC2.options.plugins.legend.labels.color = novaCorTexto;
        chartC2.update();
    }
});

async function fetchUserYearTables(userId) {
    try {
        let response = await fetch(`http://localhost:3000/yearTable?userId=${userId}`);
        return await response.json();
    } catch (error) {
        console.error("Erro ao buscar tabelas de ano:", error);
        return [];
    }
}

async function fetchEntriesByYearTable(yearTableId) {
    try {
        let response = await fetch(`http://localhost:3000/entry?yearTableId=${yearTableId}`);
        return await response.json();
    } catch (error) {
        console.error("Erro ao buscar lançamentos:", error);
        return [];
    }
}

function formatarTipoEntrada(type) {
    const mapaTipos = {
        "salary": "Salário",
        "extra-revenue": "Renda extra",
        "var-rent": "Rendimentos",
        "food": "Alimentação",
        "debits": "Conta",
        "knowledge": "Conhecimento",
        "automobile": "Custo com automóvel",
        "investiment": "Investimento",
        "leisure": "Lazer",
        "transport": "Transporte",
        "others": "Outros",
        "account": "Conta"
    };
    return mapaTipos[type] || type;
}

function parseEntryDate(dateStr) {
    if (!dateStr) return null;
    dateStr = String(dateStr).trim();

    if (dateStr.includes('-')) {
        let parts = dateStr.split('T')[0].split('-');
        if (parts.length === 3) {
            return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        }
    } 
    else if (dateStr.includes('/')) {
        let parts = dateStr.split('/');
        if (parts.length === 3) {
            return new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
        }
    }
    
    let d = new Date(dateStr);
    return isNaN(d.getTime()) ? null : d;
}

document.addEventListener("DOMContentLoaded", async () => {
    const toggleSidebar = document.getElementById('toggle-sidebar');
    const sidebar = document.getElementById('sidebar');

    if (toggleSidebar && sidebar) {
        toggleSidebar.addEventListener('click', () => {
            sidebar.classList.toggle('closed');
        });
    }

    const isDarkInicial = document.documentElement.classList.contains('dark-theme');
    await updateIconMenu(!isDarkInicial);

    let userId = PARAMS.get('user_id');

    if (userId) {
        localStorage.setItem("user_id", userId);
    } else {
        userId = localStorage.getItem("user_id");
        
        if (userId) {
            window.location.search = `?user_id=${userId}`;
            return;
        } else {
            window.location.replace('../login/login.html');
            return;
        }
    }

    const queryUser = userId ? `?user_id=${userId}` : '';

    const financeLink = document.querySelector('a[href*="myfinance.html"]');
    if (financeLink) {
        financeLink.href = `../my-finance/myfinance.html${queryUser}`;
    }

    const homeLink = document.querySelector('a[href*="home.html"]');
    if (homeLink) {
        homeLink.href = `../home/home.html${queryUser}`;
    }

    const orcamentoLink = document.querySelector('a[href*="orcamento.html"]');
    if (orcamentoLink) {
        orcamentoLink.href = `../orcamento/orcamento.html${queryUser}`;
    }

    const calcLink = document.querySelector('a[href*="compound-calculator.html"]');
    if (calcLink) {
        calcLink.href = `../compound-interest-calculator/compound-calculator.html${queryUser}`;
    }

    const logoHome = document.getElementById('logo-home');
    if (logoHome) {
        logoHome.href = `../home/home.html${queryUser}`;
    }

    const btnProfile = document.getElementById('profile-btn');
    if (btnProfile) {
        btnProfile.href = `../profile/profile.html${queryUser}`;
    }

    const welcomeElement = document.getElementById("user-welcome");
    if (welcomeElement) {
        try {
            let response = await fetch(`http://localhost:3000/user/${userId}`);
            if (response.ok) {
                let currentUser = await response.json();
                let nomeExibir = currentUser.fullname || currentUser.username || "Utilizador";
                welcomeElement.textContent = nomeExibir;
                localStorage.setItem("sifinance_name", nomeExibir);
            } else {
                welcomeElement.textContent = localStorage.getItem("sifinance_name") || "Utilizador";
            }
        } catch (error) {
            console.error("Erro ao carregar nome do utilizador:", error);
            welcomeElement.textContent = localStorage.getItem("sifinance_name") || "Utilizador";
        }
    }

    const savedCurrency = localStorage.getItem("sifinance_currency") || "real";
    const currencySymbols = { real: "R$", euro: "€", dolar: "$" };
    const currentSymbol = currencySymbols[savedCurrency] || "R$";

    const currencyMain = document.querySelector(".card-value .currency");
    if (currencyMain) {
        currencyMain.textContent = currentSymbol;
    }

    let saldoFormatadoGlobal = "0,00";
    let isSaldoVisivel = false;
    
    const moneyToggleBtn = document.getElementById('toggle-money');
    const saldoElement = document.getElementById('current-balance');
    const eyeContainer = document.getElementById('eye-icon-container');

    const svgOlhoAberto = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle></svg>`;
    const svgOlhoFechado = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-eye-closed" aria-hidden="true"><path d="m15 18-.722-3.25"></path><path d="M2 8a10.645 10.645 0 0 0 20 0"></path><path d="m4 15 1.726-2.05"></path><path d="m9 18 .722-3.25"></path></svg>`;

    moneyToggleBtn?.addEventListener('click', () => {
        isSaldoVisivel = !isSaldoVisivel;
        if (isSaldoVisivel) {
            if (saldoElement) saldoElement.textContent = saldoFormatadoGlobal;
            if (eyeContainer) eyeContainer.innerHTML = svgOlhoAberto;
        } else {
            if (saldoElement) saldoElement.textContent = "*****";
            if (eyeContainer) eyeContainer.innerHTML = svgOlhoFechado;
        }
    });

    function atualizarCardReceitasDespesas(receita, despesa, compReceita, compDespesa, textoSub) {
        const valReceitaEl = document.getElementById('val-receita');
        const valDespesaEl = document.getElementById('val-despesa');

        if (valReceitaEl) {
        valReceitaEl.textContent = receita.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace('R$', currentSymbol);
        }
        if (valDespesaEl) {
        valDespesaEl.textContent = despesa.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace('R$', currentSymbol);
        }

        const totalDinamico = receita + despesa;

        let percentualReceita = 50;
        let percentualDespesa = 50;

        if (totalDinamico > 0) {
        percentualReceita = (receita / totalDinamico) * 100;
        percentualDespesa = (despesa / totalDinamico) * 100;
        }

        const barraReceita = document.querySelector('.receitas-bar');
        const barraDespesa = document.querySelector('.despesas-bar');

        if (barraReceita) barraReceita.style.width = `${percentualReceita}%`;
        if (barraDespesa) barraDespesa.style.width = `${percentualDespesa}%`;

        const spanCompReceita = document.getElementById('comp-receita');
        const spanCompDespesa = document.getElementById('comp-despesa');

        if (spanCompReceita) {
        let sinalReceita = compReceita.val >= 0 ? "+" : "-";
        spanCompReceita.textContent = `${sinalReceita}R$ ${Math.abs(compReceita.val).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${sinalReceita}${compReceita.perc.toFixed(1)}%)`;
        spanCompReceita.className = compReceita.val >= 0 ? "ganho" : "gasto";
        }

        if (spanCompDespesa) {
        let sinalDespesa = compDespesa.val >= 0 ? "+" : "-";
        spanCompDespesa.textContent = `${sinalDespesa}R$ ${Math.abs(compDespesa.val).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} (${sinalDespesa}${compDespesa.perc.toFixed(1)}%)`;
        spanCompDespesa.className = compDespesa.val <= 0 ? "ganho" : "gasto";
        }

        const subtexts = document.querySelectorAll('.card-receitas-despesas .comparativo-line .subtext');
        subtexts.forEach(el => {
            el.textContent = textoSub;
        });
    }

    function processarCard2ComFiltro(allEntriesList) {
        const selectFiltro = document.getElementById('filtro-periodo-card-receitas');
        const filtroTipo = selectFiltro ? selectFiltro.value : 'ultimo-mes';

        if (!allEntriesList) allEntriesList = [];

        const hoje = new Date();
        hoje.setHours(23, 59, 59, 999);

        let inicioAtual = new Date(hoje);
        let inicioAnterior = new Date(hoje);
        let fimAnterior = new Date(hoje);
        let textoSub = "em relação ao período anterior:";

        if (filtroTipo === 'hoje' || filtroTipo === 'diario') {
            inicioAtual = new Date(hoje);
            inicioAtual.setHours(0, 0, 0, 0);

            inicioAnterior = new Date(inicioAtual);
            inicioAnterior.setDate(inicioAnterior.getDate() - 1);
            inicioAnterior.setHours(0, 0, 0, 0);
            
            fimAnterior = new Date(inicioAtual);
            textoSub = "em relação ao dia anterior:";
        } 
        else if (filtroTipo === 'ultimos-15-dias' || filtroTipo === 'quinzenal') {
            inicioAtual = new Date(hoje);
            inicioAtual.setDate(hoje.getDate() - 15);
            inicioAtual.setHours(0, 0, 0, 0);

            inicioAnterior = new Date(inicioAtual);
            inicioAnterior.setDate(inicioAnterior.getDate() - 15);

            fimAnterior = new Date(inicioAtual);
            textoSub = "em relação aos 15 dias anteriores:";
        } 
        else if (filtroTipo === 'ultimo-mes' || filtroTipo === 'mensal') {
            inicioAtual = new Date(hoje);
            inicioAtual.setDate(hoje.getDate() - 30);
            inicioAtual.setHours(0, 0, 0, 0);

            inicioAnterior = new Date(inicioAtual);
            inicioAnterior.setDate(inicioAnterior.getDate() - 30);

            fimAnterior = new Date(inicioAtual);
            textoSub = "em relação ao mês anterior:";
        } 
        else if (filtroTipo === 'ultimo-semestre' || filtroTipo === 'semestral') {
            inicioAtual = new Date(hoje);
            inicioAtual.setDate(hoje.getDate() - 180);
            inicioAtual.setHours(0, 0, 0, 0);

            inicioAnterior = new Date(inicioAtual);
            inicioAnterior.setDate(inicioAnterior.getDate() - 180);

            fimAnterior = new Date(inicioAtual);
            textoSub = "em relação ao semestre anterior:";
        }

        let receitaAtual = 0, despesaAtual = 0;
        let receitaAnterior = 0, despesaAnterior = 0;

        allEntriesList.forEach(entry => {
            let dataEntry = parseEntryDate(entry.entryDate);
            if (!dataEntry || isNaN(dataEntry.getTime())) return;

            dataEntry.setHours(12, 0, 0, 0);

            let value = Number.parseFloat(entry.value) || 0;
            let isRevenue = entry.revenueExpense === 'revenue';

            if (dataEntry >= inicioAtual && dataEntry <= hoje) {
                if (isRevenue) receitaAtual += value;
                else despesaAtual += value;
            }

            if (dataEntry >= inicioAnterior && dataEntry < fimAnterior) {
                if (isRevenue) receitaAnterior += value;
                else despesaAnterior += value;
            }
        });

        let diffReceitaVal = receitaAtual - receitaAnterior;
        let diffReceitaPerc = receitaAnterior > 0 ? (diffReceitaVal / receitaAnterior) * 100 : (receitaAtual > 0 ? 100 : 0);

        let diffDespesaVal = despesaAtual - despesaAnterior;
        let diffDespesaPerc = despesaAnterior > 0 ? (diffDespesaVal / despesaAnterior) * 100 : (despesaAtual > 0 ? 100 : 0);

        atualizarCardReceitasDespesas(
        receitaAtual, 
        despesaAtual, 
        { val: diffReceitaVal, perc: diffReceitaPerc }, 
        { val: diffDespesaVal, perc: diffDespesaPerc },
        textoSub
        );
    }

    async function carregarDadosHomeDinamicos() {
        const yearTables = await fetchUserYearTables(userId);
        let allEntriesList = [];

        for (let table of yearTables) {
            const entries = await fetchEntriesByYearTable(table.id);
            allEntriesList = allEntriesList.concat(entries);
        }

        let totalBalance = 0;
        allEntriesList.forEach(entry => {
            let value = Number.parseFloat(entry.value) || 0;
            let isRevenue = entry.revenueExpense === 'revenue';
            if (isRevenue) totalBalance += value;
            else totalBalance -= value;
        });

        saldoFormatadoGlobal = totalBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        if (saldoElement) {
            saldoElement.textContent = isSaldoVisivel ? saldoFormatadoGlobal : "*****";
        }

        processarCard2ComFiltro(allEntriesList);

        const selectFiltro = document.getElementById('filtro-periodo-card-receitas');
        if (selectFiltro) {
            selectFiltro.addEventListener('change', () => {
                processarCard2ComFiltro(allEntriesList);
            });
        }

        const historyList = document.getElementById('history-list');
        if (historyList) {
            historyList.innerHTML = "";
            
            allEntriesList.sort((a, b) => {
                let dA = parseEntryDate(a.entryDate) || new Date(0);
                let dB = parseEntryDate(b.entryDate) || new Date(0);
                return dB - dA;
            });

            const recentEntries = allEntriesList.slice(0, 7);

            if (recentEntries.length === 0) {
                historyList.innerHTML = `<li style="padding: 10px; text-align: center; color: var(--text-color)">Nenhum lançamento recente encontrado.</li>`;
            } else {
                recentEntries.forEach(entry => {
                    const li = document.createElement('li');
                    let isRevenue = entry.revenueExpense === 'revenue';
                    li.className = isRevenue ? 'ganho' : 'gasto';

                    let iconSymbol = isRevenue ? '🞁' : '🞃';
                    let formattedVal = Number.parseFloat(entry.value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }).replace('R$', currentSymbol);
                    let tipoFormatado = formatarTipoEntrada(entry.typeEntry);

                    let d = parseEntryDate(entry.entryDate);
                    let dataFormatada = "";
                    if (d && !isNaN(d.getTime())) {
                        let dia = String(d.getDate()).padStart(2, '0');
                        let mes = String(d.getMonth() + 1).padStart(2, '0');
                        let ano = d.getFullYear();
                        dataFormatada = ` <span class="entry-date" style="font-size: 0.85em; opacity: 0.8; color: var(--text-color)">(${dia}/${mes}/${ano})</span>`;
                    }

                    li.innerHTML = `
                        <div class="icon">${iconSymbol}</div>
                        <p class="desc">${entry.description} (${tipoFormatado}):</p>
                        <p class="value">${formattedVal}${dataFormatada}</p>
                    `;
                    historyList.appendChild(li);
                });
            }
        }
    }

    carregarDadosHomeDinamicos();

    async function carregarOrcamentoNaHome() {
        const canvasHome = document.getElementById('grafico-orcamento-home');
        const badgeOrigem = document.getElementById('orcamento-origem-badge');
        const listaContainer = document.getElementById('lista-orcamento-home');

        if (!canvasHome) return;

        const currentUserId = userId || localStorage.getItem('user_id') || '2hve5SrL1F4';
        let dadosCompletosJson = null;

        try {
            const response = await fetch(`http://localhost:3000/user/${currentUserId}`);
            if (response.ok) {
                const usuario = await response.json();
                if (usuario.budget) {
                    dadosCompletosJson = usuario.budget;
                }
            }
        } catch (error) {
            console.warn('Não foi possível carregar do servidor...', error);
        }

        if (!dadosCompletosJson) {
            let localCompleto = localStorage.getItem('orcamento_completo');
            if (localCompleto) {
                dadosCompletosJson = JSON.parse(localCompleto);
            }
        }

        if (!dadosCompletosJson) {
            if (badgeOrigem) badgeOrigem.textContent = "(Nenhum definido)";
            if (listaContainer) {
                listaContainer.innerHTML = `<p style="opacity: 0.6; text-align: center;">Defina um cenário oficial na aba Orçamento Inteligente.</p>`;
            }
            return;
        }

        let valorTotal = Number(dadosCompletosJson.totalValue) || 0;
        let cenarioKey = dadosCompletosJson.officialStatus || 'scenario1';
        let cats = {};
        let nomeOrigem = "Cenário 1";

        if (dadosCompletosJson.scenarios && dadosCompletosJson.scenarios[cenarioKey]) {
            cats = dadosCompletosJson.scenarios[cenarioKey];
            nomeOrigem = cenarioKey === 'scenario2' ? 'Cenário 2' : 'Cenário 1';
        }

        if (badgeOrigem) {
            badgeOrigem.textContent = `(${nomeOrigem} - R$ ${valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})`;
        }

        const outros = Number(cats.otherReserve || 0);
        const custoFixo = Number(cats.fixedCost || 0);
        const lazer = Number(cats.leisure || 0);
        const conhecimento = Number(cats.knowledge || 0);
        const investimento = Number(cats.investment || 0);

        let soma = outros + custoFixo + lazer + conhecimento + investimento;
        let restante = Math.max(0, 100 - soma);

        const rotulos = ['Outros / Reserva', 'Custo Fixo', 'Lazer', 'Conhecimento', 'Investimento', 'Restante'];
        const valores = [outros, custoFixo, lazer, conhecimento, investimento, restante];
        const coresArray = ['#bd700d', '#8c52ff', '#36A2EB', '#FFCE56', '#066d34', '#2d2d42'];

        if (window.meuGraficoOrcamentoHome) {
            window.meuGraficoOrcamentoHome.destroy();
        }

        window.meuGraficoOrcamentoHome = new Chart(canvasHome.getContext('2d'), {
            type: 'pie',
            data: {
                labels: rotulos,
                datasets: [{
                    data: valores,
                    backgroundColor: coresArray,
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: { display: false },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                let pct = context.raw || 0;
                                let vDinheiro = (pct / 100) * valorTotal;
                                return ` ${context.label}: ${pct}% (R$ ${vDinheiro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})`;
                            }
                        }
                    }
                }
            }
        });

        if (listaContainer) {
            let htmlList = "";
            for (let i = 0; i < rotulos.length; i++) {
                let pct = valores[i];
                if (pct > 0) {
                    let vDinheiro = (pct / 100) * valorTotal;
                    htmlList += `
                        <div style="display: flex; justify-content: space-between; padding: 3px 0; color: var(--text-color); font-size: 1.2rem">
                            <span><strong style="color: ${coresArray[i]}">■</strong> ${rotulos[i]}</span>
                            <span><strong>${pct}%</strong> <span style="opacity: 0.65; font-size: 1rem; color: var(--text-color);">(R$ ${vDinheiro.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})</span></span>
                        </div>
                    `;
                }
            }
            listaContainer.innerHTML = htmlList;
        }
    }

    carregarOrcamentoNaHome();
});