function calculateCompoundInterest(initialAmount, monthlyAmount, tax, time)
{ 
    let listResult = [], totalInvested = 0, totalAmount = 0, totalInterest = 0;
    const taxIndex = tax/100;

    totalAmount   = initialAmount;
    totalInvested = initialAmount;
    for (let i = 1; i < time; i = i+1)
    { 
        totalAmount = totalAmount*(1+taxIndex)+monthlyAmount; 
        totalInvested = totalInvested+monthlyAmount;
    }

    totalInterest = totalAmount - totalInvested;

    listResult[0] = totalAmount;
    listResult[1] = totalInvested;
    listResult[2] = totalInterest;

    return (listResult);
}

function displayResult(initialAmount, monthlyAmount, tax, time)
{
    const area   = document.createElement('section');
    const div1   = document.createElement('div');
    const div2   = document.createElement('div');
    const div3   = document.createElement('div');
    const title1 = document.createElement('h3');
    const title2 = document.createElement('h3');
    const title3 = document.createElement('h3');
    const p1     = document.createElement('p');
    const p2     = document.createElement('p');
    const p3     = document.createElement('p');

    let results = calculateCompoundInterest(initialAmount, monthlyAmount, tax, time);

    div1.classList.add('container-result');
    div2.classList.add('container-result');
    div3.classList.add('container-result');
    
    title1.textContent = "Valor total final";
    p1.textContent     = `R$ ${formatNumber(results[0])}`;
    div1.appendChild(title1);
    div1.appendChild(p1);

    title2.textContent = "Valor total investido";
    div2.appendChild(title2);
    p2.textContent     = `R$ ${formatNumber(results[1])}`;
    div2.appendChild(p2);

    title3.textContent = "Juros total acumulado";
    div3.appendChild(title3);
    p3.textContent     = `R$ ${formatNumber(results[2])}`;
    div3.appendChild(p3);

    document.getElementById('result-area').appendChild(area);
    area.setAttribute('id', 'cards-result');

    area.appendChild(div1);
    area.appendChild(div2);
    area.appendChild(div3);
}

function displayTable(initialAmount, monthlyAmount, tax, time)
{
    const section   = document.getElementById('result-area');
    const scrollDiv = document.createElement('div');
    const table     = document.createElement('table');
    const tbody     = document.createElement('tbody');
    const title     = document.createElement('h3');

    scrollDiv.classList.add('scroll-table');
    table.classList.add('table');

    title.setAttribute('id', 'table-title');                   
    title.textContent = "Tabela";
    section.appendChild(title);

    table.innerHTML = `<thead>
                           <th>Mês</th>      
                           <th>Juros</th> 
                           <th>Total Investido</th> 
                           <th>Total Juros</th> 
                           <th>Total Acumulado</th>   
                       </thead>`;

    let actualInterest = 0, totalInvested = initialAmount, totalInterest = 0, totalAmount = initialAmount;
    const taxIndex = tax/100;

    tbody.innerHTML = tbody.innerHTML +
                        `<tbody>
                            <tr>
                            <td>${0}</td>
                            <td>R$ ${formatNumber(actualInterest)}</td>
                            <td>R$ ${formatNumber(totalInvested)}</td>
                            <td>R$ ${formatNumber(totalInterest)}</td>
                            <td>R$ ${formatNumber(totalAmount)}</td>
                            </tr>`;

    for (let i = 1; i < time; i = i+1)
    { 
        actualInterest = totalAmount*taxIndex;
        totalInvested = totalInvested+monthlyAmount;
        totalAmount = totalAmount*(1+taxIndex)+monthlyAmount; 
        totalInterest = totalAmount - totalInvested;

        tbody.innerHTML = tbody.innerHTML + 
                            `<tr>
                               <td>${i}</td>
                               <td>R$ ${formatNumber(actualInterest)}</td>
                               <td>R$ ${formatNumber(totalInvested)}</td>
                               <td>R$ ${formatNumber(totalInterest)}</td>
                               <td>R$ ${formatNumber(totalAmount)}</td>
                             </tr>`;
    }

    table.appendChild(tbody);
    scrollDiv.appendChild(table);
    section.appendChild(scrollDiv);
}

function clearDisplay()
{ document.getElementById('result-area').textContent = ""; }

function clearInput()
{
    document.getElementById('initial-amount')
    .value = "";
    document.getElementById('tax')
    .value = ""; 
    document.getElementById('monthly-amount')
    .value = "";
    document.getElementById('time')
    .value = "";
}

function callInterestAPI()
{
    const xhr = new XMLHttpRequest();
    const url = "https://api.bcb.gov.br/dados/serie/bcdata.sgs.1178/dados/ultimos/1?formato=json&data";

    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200)
        {
            const data = JSON.parse(xhr.responseText);
            document.getElementById('tax').value = data[0].valor;

            const p = document.getElementById('selic');
            p.innerHTML = `Taxa selic hoje: ${data[0].valor}`;
        }
    };

    xhr.open('GET', url, true);
    xhr.send();
}

function postDbAPI(initialAmount, monthlyAmount, tax, taxOption, time, timeOption)
{
    const xhr = new XMLHttpRequest();
    const url = "http://localhost:3000/compoundInterestLog";
    const date = new Date();
    const data = {
        date: date.toDateString(),
        initialAmount: initialAmount,
        monthlyAmount: monthlyAmount,
        tax: tax,
        taxOption: taxOption,
        period: time,
        periodOption: timeOption,
    };
    const dataString = JSON.stringify(data);

    xhr.onreadystatechange = function() {
        if (xhr.readyState === 4 && xhr.status === 200)
        { console.log(`OK`); }
    };

    xhr.open("POST", url, true);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(dataString);
}

function setTodayData()
{
    document.getElementById('date').innerHTML = `Data hoje: ${new Date().toLocaleTimeString()}`;
}

function initCalculator()
{
    generateNavLinks('main'  ,linkItems,5);
    generateNavLinks('mobile',linkItems,5);

    const initialField = document.getElementById('initial-amount');
    const monthlyField = document.getElementById('monthly-amount');
    const taxField     = document.getElementById('tax'           );
    const taxSelect    = document.getElementById('tax-option'    );
    const timeField    = document.getElementById('time'          );
    const timeSelect   = document.getElementById('time-option'   );
    const calcButton   = document.getElementById('calc-button'   );
    const cleanButton  = document.getElementById('clean-button'  );

    callInterestAPI();
    setTodayData();
    setInterval(setTodayData, 1000);

    calcButton.addEventListener('click', function(e) {
        e.preventDefault();

        let initialAmount = initialField.value;
        let monthlyAmount = monthlyField.value;
        let tax           = taxField.value;
        let taxOption     = taxSelect.value;
        let time          = timeField.value;
        let timeOption    = timeSelect.value;

        if (isAllNumber(initialAmount) && isAllNumber(monthlyAmount) && isAllNumber(tax) && isAllNumber(time))
        {
            initialAmount = Number.parseFloat(initialField.value);
            monthlyAmount = Number.parseFloat(monthlyField.value);
            tax           = Number.parseFloat(taxField.value);
            time          = Number.parseFloat(timeField.value);

            if (timeOption === "ano")
            { time = time*12; }

            if (taxOption === "ano")
            { tax = tax/12; }

            postDbAPI(initialAmount, monthlyAmount, tax, taxOption, time, timeOption);

            clearDisplay();
            displayResult(initialAmount, monthlyAmount, tax, time);
            displayTable(initialAmount, monthlyAmount, tax, time);
        }
    });

    cleanButton.addEventListener('click', function (e) {
        e.preventDefault();
        clearDisplay();
        clearInput();
    });
}

// initialize all script
initCalculator();
