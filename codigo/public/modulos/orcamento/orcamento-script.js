const themeToggleBtn = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');

const moonPath = "M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z";
const sunPath = "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41m12.02-12.02l-1.41 1.41M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12z";

const PARAMS = new URLSearchParams(window.location.search);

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

document.addEventListener('DOMContentLoaded', async () => {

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
        } else {
            userId = '2hve5SrL1F4';
            localStorage.setItem("user_id", userId);
        }
    }

    if (!userId) {
        window.location.replace('../login/login.html');
        return;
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

    const corTextoInicial = getComputedStyle(document.body).getPropertyValue('--text-color').trim();
    const inputValorTotal = document.getElementById('input-valor-total');
    if (inputValorTotal) {
        inputValorTotal.addEventListener('input', (e) => {
            e.preventDefault();
            inputValorTotal.value = Math.abs(inputValorTotal.value);
        });
    }

    const categorias = ['Outros / Reserva', 'Custo Fixo', 'Lazer', 'Conhecimento', 'Investimento', 'Restante'];
    const cores = ['#bd700d', '#8c52ff', '#36A2EB', '#FFCE56', '#066d34', '#2d2d42'];

    const canvasC1 = document.getElementById('graficoC1');
    if (canvasC1) {
        chartC1 = criarGrafico(canvasC1.getContext('2d'), corTextoInicial, cores, categorias);
    }

    const canvasC2 = document.getElementById('graficoC2');
    if (canvasC2) {
        chartC2 = criarGrafico(canvasC2.getContext('2d'), corTextoInicial, cores, categorias);
    }

    function criarGrafico(ctx, corTexto, coresArray, rotulosArray) {
        return new Chart(ctx, {
            type: 'pie',
            data: {
                labels: rotulosArray,
                datasets: [{
                    data: [0, 0, 0, 0, 0, 100],
                    backgroundColor: coresArray,
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: { color: corTexto, boxWidth: 12, font: { size: 13 } }
                    },
                    tooltip: {
                        callbacks: {
                            title: function() { return ''; },
                            label: function(context) {
                                let rotulo = context.label || '';
                                let porcentagem = context.raw || 0;
                                let valorTotal = parseFloat(inputValorTotal.value) || 0;
                                let valorDinheiro = (porcentagem / 100) * valorTotal;
                                return ` ${rotulo}: ${porcentagem}% (R$ ${valorDinheiro.toFixed(2)})`;
                            }
                        }
                    }
                }
            }
        });
    }

    function processarCenario(prefixo, chartInstance) {
        if (!chartInstance) return;

        const inpOutros = document.getElementById(`${prefixo}-input-outros`);
        const inpCustoFixo = document.getElementById(`${prefixo}-input-custo-fixo`);
        const inpLazer = document.getElementById(`${prefixo}-input-lazer`);
        const inpConhecimento = document.getElementById(`${prefixo}-input-conhecimento`);
        const inpInvestimento = document.getElementById(`${prefixo}-input-investimento`);
        const erroEl = document.getElementById(`${prefixo}-erro-orcamento`);

        if (!inpOutros || !inpCustoFixo || !inpLazer || !inpConhecimento || !inpInvestimento) return;

        inpOutros.addEventListener('input', (e) => { e.preventDefault(); inpOutros.value = Math.abs(inpOutros.value); });
        inpCustoFixo.addEventListener('input', (e) => { e.preventDefault(); inpCustoFixo.value = Math.abs(inpCustoFixo.value); });
        inpLazer.addEventListener('input', (e) => { e.preventDefault(); inpLazer.value = Math.abs(inpLazer.value); });
        inpConhecimento.addEventListener('input', (e) => { e.preventDefault(); inpConhecimento.value = Math.abs(inpConhecimento.value); });
        inpInvestimento.addEventListener('input', (e) => { e.preventDefault(); inpInvestimento.value = Math.abs(inpInvestimento.value); });

        let outros = Math.abs(parseFloat(inpOutros.value)) || 0;
        let custoFixo = Math.abs(parseFloat(inpCustoFixo.value)) || 0;
        let lazer = Math.abs(parseFloat(inpLazer.value)) || 0;
        let conhecimento = Math.abs(parseFloat(inpConhecimento.value)) || 0;
        let investimento = Math.abs(parseFloat(inpInvestimento.value)) || 0;

        let somaTotal = outros + custoFixo + lazer + conhecimento + investimento;

        if (somaTotal > 100) {
            if (erroEl) erroEl.style.display = 'block';
            let inputsLista = [
                { el: inpOutros, val: outros },
                { el: inpCustoFixo, val: custoFixo },
                { el: inpLazer, val: lazer },
                { el: inpConhecimento, val: conhecimento },
                { el: inpInvestimento, val: investimento }
            ];

            let acumulado = 0;
            for (let item of inputsLista) {
                if (acumulado + item.val >= 100) {
                    item.val = Math.max(0, 100 - acumulado);
                    item.el.value = item.val > 0 ? item.val : '';
                }
                acumulado += item.val;
            }

            outros = parseFloat(inpOutros.value) || 0;
            custoFixo = parseFloat(inpCustoFixo.value) || 0;
            lazer = parseFloat(inpLazer.value) || 0;
            conhecimento = parseFloat(inpConhecimento.value) || 0;
            investimento = parseFloat(inpInvestimento.value) || 0;
            somaTotal = outros + custoFixo + lazer + conhecimento + investimento;
        } else {
            if (erroEl) erroEl.style.display = 'none';
        }

        let restante = 100 - somaTotal;
        if (restante < 0) restante = 0;

        chartInstance.data.datasets[0].data = [outros, custoFixo, lazer, conhecimento, investimento, restante];
        chartInstance.update();

        atualizarResumoComparativo();
    }

    function atualizarResumoComparativo() {
        const corpoTabela = document.getElementById('corpo-tabela-resumo');
        if (!corpoTabela || !chartC1 || !chartC2) return;

        const valorTotal = parseFloat(inputValorTotal ? inputValorTotal.value : 0) || 0;

        const d1 = chartC1.data.datasets[0].data;
        const d2 = chartC2.data.datasets[0].data;

        let htmlTabela = "";
        for (let i = 0; i < categorias.length; i++) {
            let p1 = d1[i];
            let p2 = d2[i];
            let diffP = p2 - p1;

            let v1 = (p1 / 100) * valorTotal;
            let v2 = (p2 / 100) * valorTotal;
            let diffV = v2 - v1;

            let sinalP = diffP > 0 ? "+" : "";
            let sinalV = diffV > 0 ? "+" : "";
            let corTextoDiff = diffV > 0 ? "#ff4d4d" : (diffV < 0 ? "#4caf50" : "inherit");

            htmlTabela += `
                <tr style="border-bottom: 1px solid #ffffff0d;">
                    <td style="padding: 12px 10px; font-weight: bold;">${categorias[i]}</td>
                    <td style="padding: 12px 10px;">${p1}% <span style="font-size: 12px; opacity: 0.7;">(R$ ${v1.toFixed(2)})</span></td>
                    <td style="padding: 12px 10px;">${p2}% <span style="font-size: 12px; opacity: 0.7;">(R$ ${v2.toFixed(2)})</span></td>
                    <td style="padding: 12px 10px; color: ${corTextoDiff}; font-weight: bold;">
                        ${sinalP}${diffP.toFixed(1)}% (${sinalV}R$ ${diffV.toFixed(2)})
                    </td>
                </tr>
            `;
        }

        corpoTabela.innerHTML = htmlTabela;
    }

    const campos = ['outros', 'custo-fixo', 'lazer', 'conhecimento', 'investimento'];

    campos.forEach(cat => {
        const elC1 = document.getElementById(`c1-input-${cat}`);
        if (elC1) elC1.addEventListener('input', () => processarCenario('c1', chartC1));

        const elC2 = document.getElementById(`c2-input-${cat}`);
        if (elC2) elC2.addEventListener('input', () => processarCenario('c2', chartC2));
    });

    if (inputValorTotal) {
        inputValorTotal.addEventListener('input', () => {
            if (chartC1) chartC1.update();
            if (chartC2) chartC2.update();
            atualizarResumoComparativo();
        });
    }

    function capturarDadosFormulario() {
        const valorTotal = parseFloat(document.getElementById('input-valor-total').value) || 0;
        
        const cenario1 = {
            otherReserve: parseFloat(document.getElementById('c1-input-outros').value) || 0,
            fixesCost: parseFloat(document.getElementById('c1-input-custo-fixo').value) || 0,
            leisure: parseFloat(document.getElementById('c1-input-lazer').value) || 0,
            knowledge: parseFloat(document.getElementById('c1-input-conhecimento').value) || 0,
            investment: parseFloat(document.getElementById('c1-input-investimento').value) || 0
        };
        const cenario2 = {
            otherReserve: parseFloat(document.getElementById('c2-input-outros').value) || 0,
            fixesCost: parseFloat(document.getElementById('c2-input-custo-fixo').value) || 0,
            leisure: parseFloat(document.getElementById('c2-input-lazer').value) || 0,
            knowledge: parseFloat(document.getElementById('c2-input-conhecimento').value) || 0,
            investment: parseFloat(document.getElementById('c2-input-investimento').value) || 0
        };

        return { valorTotal, cenario1, cenario2 };
    }
            
    async function salvarOrcamentoOficial(numeroCenario) {
        const dados = capturarDadosFormulario();

        const estruturaOrcamento = {
            totalValue: dados.valorTotal,
            scenarios: {
                scenario1: dados.cenario1,
                scenario2: dados.cenario2
            },
            officialStatus: `scenario${numeroCenario}`,
            updatedAt: new Date().toISOString()
        };
        
        localStorage.setItem('orcamento_completo', JSON.stringify(estruturaOrcamento));
        const cenarioOficialDado = numeroCenario === 1 ? dados.cenario1 : dados.cenario2;
        const orcamentoAtivoParaHome = {
            valorTotal: dados.valorTotal,
            categorias: cenarioOficialDado,
            origem: `Cenário ${numeroCenario}`
        };
        localStorage.setItem('orcamento_ativo', JSON.stringify(orcamentoAtivoParaHome));

        const currentUserId = userId || localStorage.getItem('user_id') || '2hve5SrL1F4'; 

        try {
            const response = await fetch(`http://localhost:3000/user/${currentUserId}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    budget: estruturaOrcamento
                })
            });

            if (!response.ok) {
                throw new Error('Erro ao salvar o orçamento no servidor.');
            }

            alert(`Cenário ${numeroCenario} definido como o Orçamento Oficial e salvo na base de dados com sucesso!`);
        }
        catch (error) {
            console.error(error);
            alert('O orçamento foi guardado localmente, mas ocorreu um erro ao sincronizar com o servidor.');
        }
    }

    const btnC1 = document.getElementById('btnSalvarC1');
    const btnC2 = document.getElementById('btnSalvarC2');

    if (btnC1){
        btnC1.addEventListener('click', () => salvarOrcamentoOficial(1));
    }
    if (btnC2){
        btnC2.addEventListener('click', () => salvarOrcamentoOficial(2));
    }

    processarCenario('c1', chartC1);
    processarCenario('c2', chartC2);
});