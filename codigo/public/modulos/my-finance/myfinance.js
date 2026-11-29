const PARAMS = new URLSearchParams(window.location.search);

async function fetchAllYearTable() 
{
    let data = await fetch('http://localhost:3000/yearTable');
    data = await data.json();    

    return (data);
}

async function fetchAllEntries()
{
    let data = null;
    data = await fetch('http://localhost:3000/entry');
    data = await data.json();    

    return (data);
}

async function fetchYearsFromUser(user) 
{
    let data = null;
    data = await fetch(`http://localhost:3000/yearTable?userId=${user}`);
    data = await data.json();    

    return (data);
}

async function fetchTablesFromUser(user)
{
    let data = await fetch(`http://localhost:3000/yearTable?userId=${user}`);
    data = await data.json();

    return (data);
}

async function fetchTablesFromUserYear(user,year)
{
    let output = null;
    let data   = await fetchTablesFromUser(user);

    for (let i = 0; i < data.length; i = i+1)
    { 
        if (data[i].year === year)
        { output = data[i]; }  
    }

    return (output);
}

async function postEntry(userId,dataList)
{
    let year     = await fetchTablesFromUserYear(userId, PARAMS.get('year'));
    const date   = new Date();

    const response = await fetch('http://localhost:3000/entry', {
        method: 'POST',
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({
            yearTableId: year.id,
            revenueExpense: dataList[0],
            typeEntry: dataList[1],
            description: dataList[2],
            value: dataList[3],
            entryDate: dataList[4],
            registerEntryDate: formatDate(date.getDay(),date.getMonth(),date.getFullYear())
        })
    });
                
    window.location.reload();
}

async function postYear(user,yearInput)
{
    let data = await fetchYearsFromUser(user);
    let ans = containsYear(data,yearInput);

    if (!ans)
    {
        const response = fetch('http://localhost:3000/yearTable', {
            method: 'POST',
            body: JSON.stringify({
                userId: user,
                year: yearInput,
                months: [
                    [],
                    [],
                    [],
                    [],
                    [],
                    [],
                    [],
                    [],
                    [],
                    [],
                    [],
                    []
                ]
            })
        });
    }

    window.location.reload();
}

async function putEntry(userId,dataList,entryId)
{
    let year     = await fetchTablesFromUserYear(userId, PARAMS.get('year'));
    const date   = new Date();

    const response = await fetch(`http://localhost:3000/entry/${entryId}`, {
        method: 'PUT',
        headers: {
            "Content-type": "application/json"
        },
        body: JSON.stringify({
            yearTableId: year.id,
            revenueExpense: dataList[0],
            typeEntry: dataList[1],
            description: dataList[2],
            value: dataList[3],
            entryDate: dataList[4],
            registerEntryDate: formatDate(date.getDay(),date.getMonth(),date.getFullYear())
        })
    });
    
    window.location.reload();
}

async function deleteEntry(user) 
{   
    const response = await fetch(`http://localhost:3000/entry/${user}`, {
        method: 'DELETE'
    });

    window.location.reload();
}

function updateBalance(entries)
{
    const balance = document.querySelector('.component-2');   

    let sum = 0;
    for (let i = 0; i < entries.length; i = i+1)
    {
        if (entries[i].revenueExpense === 'revenue')
        { sum = sum + Number.parseFloat(entries[i].value); }
        else
        { sum = sum - Number.parseFloat(entries[i].value); }
    }

    if (sum < 0)
    { balance.style.color = 'red'; }

    balance.textContent = `Saldo: R$ ${sum}`;
}

function extractYearTable(list,year)
{
    let output = null;

    for (let i = 0; i < list.length; i = i+1)
    {
        if (list[i].year === year)
        { output = list[i]; i = list.length; }
    }

    return (output);
}

async function fetchEntriesFromTable(tableId,month)
{
    let output = [];

    let data = await fetch(`http://localhost:3000/entry?yearTableId=${tableId}`);
    data = await data.json();

    for (let i = 0; i < data.length; i = i+1)
    {
        if (getMonthFromFullDate(data[i].entryDate) === month)
        { output.push(data[i]); }
    }

    return (output);
}

async function fetchEntriesFromMonth(user,year,month)
{
    let output = [];
    let tables = await fetchTablesFromUser(user);
    let yTable = extractYearTable(tables,year);
    
    output = await fetchEntriesFromTable(yTable.id,month);

    return (output);
}

function containsUser(list,id)
{
    let ans = false;

    for (let i = 0; i < list.length && !ans; i = i+1)
    { ans = (list[i].userId === id); }

    return (ans);
}

function getAllTables(list,id)
{
    let result;

    let count = 0;
    for (let i = 0; i < list.length; i = i+1)
    {
        if (list[i].userId === id)
        { count = count+1; }
    }

    result = new Array(count);

    count = 0;
    for (let i = 0; i < list.length; i = i+1)
    {
        if (list[i].userId === id)
        { result[count] = list[i]; count = count+1; }
    }

    return (result);
}

async function getAllEntries(list)
{
    let entries = new Array(12);
 
    const promise = await fetchAllEntries();

    for (let a = 0; a < entries.length; a = a+1)
    { entries[a] = new Array(0); }

    for (let i = 0; i < list.length; i = i+1)
    {
        for (let z = 0; z < promise.length; z = z+1)
        {
            if (list[i].id === promise[z].yearTableId)
            { 
                let month = Number.parseInt(promise[z].entryDate.slice(0,2));
                entries[month-1].push(promise[z]);
            }
        }
    }

    return (entries);
}

function formatTables(list)
{
    let output = new Array(list.length);

    let count = 0;
    for (let i = 0; i < list.length; i = i+1)
    {
        for (let z = 0; z < list[i].months.length; z = z + 1)
        {
            if (list[i].months[z].length > 0)
            { 
                output[count] = {
                    year: `${list[i].year}`,
                    month: `${getMonthStr(z+1)}`
                };

                count = count+1;
            }
        }
    }

    let ordered = sortFormatTable(output);
    let orderedWithCategory = [];

    return (ordered);
}

function sortFormatTable(list)
{
    let copy = structuredClone(list);

    for (let i = 0; i < copy.length-1; i = i+1)
    {
        for (let z = 0; z < copy.length-i-1; z = z+1)
        {
            if (compareMonths(copy[z],copy[z+1]) < 0)
            { swap(copy,z,z+1); }
        }
    }

    return (copy);
}

function showRevenuePopUp()
{
    const dialog = document.getElementById('revenue-dialog');
    dialog.showModal();
}

function showExpensePopUp()
{
    const dialog = document.getElementById('expense-dialog');
    dialog.showModal();
}

function showEditPopUp()
{
    const dialog = document.getElementById('edit-dialog');
    dialog.showModal();
}

function showYearPopUp()
{
    const dialog = document.getElementById('year-dialog');
    dialog.showModal();
}

function showTypeError(type,number)
{
    const select    = document.getElementById(`${type}-type`);
    const div      = document.querySelectorAll('.log-error');
    
    div[number].innerHTML = 'Campo obrigatório!';
    select.style.borderColor = 'red';
}

function resetTypeError(type,number)
{
    const select    = document.getElementById(`${type}-type`);
    const div         = document.querySelectorAll('.log-error');

    div[number].innerHTML = "ㅤ";
    select.style.borderColor = 'rgb(130,130,130)';
}

function showDescriptionError(type,number)
{
    const input    = document.getElementById(`${type}-description`);
    const div      = document.querySelectorAll('.log-error');
    
    div[number].innerHTML = 'Campo obrigatório!';
    input.style.borderColor = 'red';
}

function resetDescriptionError(type,number)
{
    const input = document.getElementById(`${type}-description`);
    const div   = document.querySelectorAll('.log-error');

    div[number].innerHTML = "ㅤ";
    input.style.borderColor = 'rgb(130,130,130)';
}

function showValueError(type,number)
{
    const input    = document.getElementById(`${type}-value`);
    const div      = document.querySelectorAll('.log-error');
    
    if (!input.value)
    { div[number].innerHTML = 'Campo obrigatório!'; }
    else
    { div[number].innerHTML = 'Digite apenas números!'; }
    
    input.style.borderColor = 'red';
}

function resetValueError(type,number)
{
    const input = document.getElementById(`${type}-value`);
    const div   = document.querySelectorAll('.log-error');

    div[number].innerHTML = "ㅤ";
    input.style.borderColor = 'rgb(130,130,130)';
}

function showDateError(type,number,err)
{
    const date    = document.getElementById(`${type}-date`);
    const div      = document.querySelectorAll('.log-error');
    
    if      (err === 0)
    { div[number].innerHTML = 'Campo obrigatório!'; }
    else if (err === -1)
    { div[number].innerHTML = 'Insira um intervalo válido!'; }
    else
    { div[number].innerHTML = 'Data inválida!'; }
    date.style.borderColor = 'red';
}

function resetDateError(type,number)
{
    const date = document.getElementById(`${type}-date`);
    const div   = document.querySelectorAll('.log-error');

    div[number].innerHTML = "ㅤ";
    date.style.borderColor = 'rgb(130,130,130)';
}

function showYearError(number)
{
    const year = document.getElementById('input-year');
    const div  = document.querySelectorAll('.log-error');

    if (validateYear(year.value) === 0)
    { div[number].innerHTML = 'Campo obrigatório!'; }
    else if (validateYear(year.value) === 1)
    { div[number].innerHTML = 'Digite apenas números!'; }
    else if (validateYear(year.value) === -1)
    { div[number].innerHTML = 'Insira um intervalo válido!'; }

    year.style.borderColor = 'red';
}

function resetYearError(number)
{
    const year = document.getElementById('input-year');
    const div   = document.querySelectorAll('.log-error');

    div[number].innerHTML = "ㅤ";
    year.style.borderColor = 'rgb(130,130,130)';
}

function clearFields(type)
{
    document.getElementById(`${type}-type`).value = "";
    document.getElementById(`${type}-description`).value = "";
    document.getElementById(`${type}-value`).value = "";
    document.getElementById(`${type}-date`).value = "";
}

function clearYearField()
{ document.getElementById('input-year').value = ""; }

function listenRevenueActions()
{
    const revenueDialog = document.getElementById('revenue-dialog');
    const chooseRevenue = document.getElementById('revenue');
    const cancelRevenue = document.getElementById('r-cancel'); 

    if (revenueDialog && chooseRevenue && cancelRevenue)
    {
        chooseRevenue.addEventListener('click', (e) => {
            e.preventDefault();
            showRevenuePopUp(); 
        });

        cancelRevenue.addEventListener('click', (e) => {
            e.preventDefault();

            revenueDialog.close();

            resetTypeError('revenue',0);
            resetDescriptionError('revenue',1);
            resetValueError('revenue',2);
            resetDateError('revenue',3);

            clearFields('revenue');
        });

        const revenueType  = document.getElementById('revenue-type');
        const revenueDesc  = document.getElementById('revenue-description');
        const revenueValue = document.getElementById('revenue-value');
        const revenueDate  = document.getElementById('revenue-date');
        const revenueConfirm = document.getElementById('revenue-form');

        revenueDate.setAttribute('min', `${PARAMS.get('year')}-${transformMonth(PARAMS.get('month'))}-01`);
        revenueDate.setAttribute('max', `${PARAMS.get('year')}-${transformMonth(PARAMS.get('month'))}-${new Date(PARAMS.get('year'),getMonthIndex(PARAMS.get('month'))+1,0).getDate()}`);

        revenueConfirm.addEventListener('submit', (e) => {
            e.preventDefault();
            if ((!revenueType.value || !revenueDesc.value || !revenueValue.value || !revenueDate.value) || !isValidInput(revenueValue.value))
            { 
                if (!revenueType.value)
                { 
                    showTypeError('revenue',0); 
                    revenueType.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (revenueType.value)
                        { resetTypeError('revenue',0); }
                    });
                }
                if (!revenueDesc.value)
                { 
                    showDescriptionError('revenue',2); 
                    revenueDesc.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (revenueDesc.value)
                        { resetDescriptionError('revenue',2); }
                    });
                }
                if (!revenueValue.value)
                { 
                    showValueError('revenue',3); 
                    revenueValue.addEventListener('input', (e) => {
                        e.preventDefault();
                        if (isValidInput(revenueValue.value))
                        { resetValueError('revenue',3); }
                        else
                        { showValueError('revenue',3); }
                    });
                }
                else
                {
                    if (!isValidInput(revenueValue.value))
                    { showValueError('revenue',3); }
                    else
                    { resetValueError('revenue',3); }

                    revenueValue.addEventListener('input', (e) => {
                        e.preventDefault();
                        if (isValidInput(revenueValue.value))
                        { resetValueError('revenue',3); }
                        else
                        { showValueError('revenue',3); }
                    });
                }
                if (!revenueDate.value)
                { 
                    showDateError('revenue',1); 
                    revenueDate.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (isValidYear(revenueDate.value))
                        { resetDateError('revenue',1,validateYear(revenueDate.value)); }
                        else
                        { showDateError('revenue',1,validateYear(revenueDate.value)); }
                    });
                }
                else
                {
                    resetDateError('revenue',1); 
                    revenueDate.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (isValidYear(revenueDate.value))
                        { resetDateError('revenue',1); }
                        else
                        { showDateError('revenue',1,validateYear(revenueDate.value)); }
                    });
                }
            }
            else
            {
                revenueDialog.close();
                
                let typeData  = revenueType.value;
                let descData  = revenueDesc.value;
                let valueData = revenueValue.value;
                let dateData  = revenueDate.value;
                dateData      = formatDate(dateData.slice(5,7),dateData.slice(8,10),dateData.slice(0,4));

                console.log('Data collected successfully');
                console.log("Type: " + typeData + " | Description: " + descData + " | Value: " + valueData + " | Date: " + dateData);

                postEntry(PARAMS.get('user_id'),['revenue',typeData,descData,valueData,dateData]);
            }
        });
    }
}

function listenExpenseActions()
{
    const expenseDialog = document.getElementById('expense-dialog');
    const chooseExpense = document.getElementById('expense');
    const cancelExpense = document.getElementById('e-cancel');

    if (expenseDialog && chooseExpense && cancelExpense)
    {
        chooseExpense.addEventListener('click', (e) => {
            e.preventDefault();
            showExpensePopUp(); 
        });

        cancelExpense.addEventListener('click', (e) => {
            e.preventDefault();

            expenseDialog.close();

            resetTypeError('expense',4);
            resetDescriptionError('expense',5);
            resetValueError('expense',6);
            resetDateError('expense',7);

            clearFields('expense');
        });

        const expenseType  = document.getElementById('expense-type');
        const expenseDesc  = document.getElementById('expense-description');
        const expenseValue = document.getElementById('expense-value');
        const expenseDate  = document.getElementById('expense-date');
        const expenseConfirm = document.getElementById('expense-form');

        expenseDate.setAttribute('min', `${PARAMS.get('year')}-${transformMonth(PARAMS.get('month'))}-01`);
        expenseDate.setAttribute('max', `${PARAMS.get('year')}-${transformMonth(PARAMS.get('month'))}-${new Date(PARAMS.get('year'),getMonthIndex(PARAMS.get('month'))+1,0).getDate()}`);

        expenseConfirm.addEventListener('submit', (e) => {
            e.preventDefault();
            if ((!expenseType.value || !expenseDesc.value || !expenseValue.value || !expenseDate.value) || !isValidInput(expenseValue.value))
            { 
                if (!expenseType.value)
                { 
                    showTypeError('expense',4); 
                    expenseType.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (expenseType.value)
                        { resetTypeError('expense',4); }
                    });
                }
                if (!expenseDesc.value)
                { 
                    showDescriptionError('expense',6); 
                    expenseDesc.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (expenseDesc.value)
                        { resetDescriptionError('expense',6); }
                    });
                }
                if (!expenseValue.value)
                { 
                    showValueError('expense',7); 
                    expenseValue.addEventListener('input', (e) => {
                        e.preventDefault();
                        if (isValidInput(expenseValue.value))
                        { resetValueError('expense',7); }
                        else
                        { showValueError('expense',7); }
                    });
                }
                else
                {
                    if (!isValidInput(expenseValue.value))
                    { showValueError('expense',7); }
                    else
                    { resetValueError('expense',7); }

                    expenseValue.addEventListener('input', (e) => {
                        e.preventDefault();
                        if (isValidInput(expenseValue.value))
                        { resetValueError('expense',7); }
                        else
                        { showValueError('expense',7); }
                    });
                }
                if (!expenseDate.value)
                { 
                    showDateError('expense',5); 
                    expenseDate.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (isValidYear(expenseDate.value))
                        { resetDateError('expense',5); }
                        else
                        { showDateError('expense',5); }
                    });
                }
                else
                {
                        resetDateError('expense',5); 
                        expenseDate.addEventListener('change', (e) => {
                            e.preventDefault();
                            if (isValidYear(expenseDate.value))
                            { resetDateError('expense',5); }
                            else
                            { showDateError('expense',5,validateYear(revenueDate.value)); }
                        });
                }
            }
            else
            {
                expenseDialog.close();
                let typeData  = expenseType.value;
                let descData  = expenseDesc.value;
                let valueData = expenseValue.value;
                let dateData  = expenseDate.value;
                dateData      = formatDate(dateData.slice(5,7),dateData.slice(8,10),dateData.slice(0,4));

                console.log('Data collected successfully');
                console.log("Type: " + typeData + " | Description: " + descData + " | Value: " + valueData + " | Date: " + dateData);

                postEntry(PARAMS.get('user_id'),['expense',typeData,descData,valueData,dateData]);
            }
        });
    }
}

function listenEditActions(entry)
{
    const editDialog = document.getElementById('edit-dialog');
    const cancelEdit = document.getElementById('m-cancel');

    if (editDialog && cancelEdit)
    {
        cancelEdit.addEventListener('click', (e) => {
            e.preventDefault();
            editDialog.close();

            resetTypeError('edit',9);
            resetDescriptionError('edit',11);
            resetValueError('edit',12);
            resetDateError('edit',10);

            clearFields('edit');
        });

        const editType    = document.getElementById('edit-type');
        const editDesc    = document.getElementById('edit-description');
        const editValue   = document.getElementById('edit-value');
        const editDate    = document.getElementById('edit-date');
        const editConfirm = document.getElementById('edit-form');

        editDate.setAttribute('min', `${PARAMS.get('year')}-${transformMonth(PARAMS.get('month'))}-01`);
        editDate.setAttribute('max', `${PARAMS.get('year')}-${transformMonth(PARAMS.get('month'))}-${new Date(PARAMS.get('year'),getMonthIndex(PARAMS.get('month'))+1,0).getDate()}`);

        editConfirm.addEventListener('submit', (e) => {
            e.preventDefault();
            if ((!editType.value || !editDesc.value || !editValue.value || !editDate.value) || !isValidInput(editValue.value))
            { 
                if (!editType.value)
                { 
                    showTypeError('edit',9); 
                    editType.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (editType.value)
                        { resetTypeError('edit',9); }
                    });
                }
                if (!editDesc.value)
                { 
                    showDescriptionError('edit',11); 
                    editDesc.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (editDesc.value)
                        { resetDescriptionError('edit',11); }
                    });
                }
                if (!editValue.value)
                { 
                    showValueError('edit',12); 
                    editValue.addEventListener('input', (e) => {
                        e.preventDefault();
                        if (isValidInput(editValue.value))
                        { resetValueError('edit',12); }
                        else
                        { showValueError('edit',12); }
                    });
                }
                else
                {
                    if (!isValidInput(editValue.value))
                    { showValueError('edit',12); }
                    else
                    { resetValueError('edit',12); }

                    editValue.addEventListener('input', (e) => {
                        e.preventDefault();
                        if (isValidInput(editValue.value))
                        { resetValueError('edit',12); }
                        else
                        { showValueError('edit',12); }
                    });
                }
                if (!editDate.value)
                { 
                    showDateError('edit',10); 
                    editDate.addEventListener('change', (e) => {
                        e.preventDefault();
                        if (isValidYear(editDate.value))
                        { resetDateError('edit',10); }
                        else
                        { showDateError('edit',10); }
                    });
                }
                else
                {
                        resetDateError('edit',10); 
                        editDate.addEventListener('change', (e) => {
                            e.preventDefault();
                            if (isValidYear(editDate.value))
                            { resetDateError('edit',10); }
                            else
                            { showDateError('edit',10,validateYear(editDate.value)); }
                        });
                }
            }
            else
            {
                editDialog.close();
                let typeData  = editType.value;
                let descData  = editDesc.value;
                let valueData = editValue.value;
                let dateData  = editDate.value;
                dateData      = formatDate(dateData.slice(5,7),dateData.slice(8,10),dateData.slice(0,4));

                console.log('Data collected successfully');
                console.log("Type: " + typeData + " | Description: " + descData + " | Value: " + valueData + " | Date: " + dateData);

                putEntry(PARAMS.get('user_id'),[entry.revenueExpense,typeData,descData,valueData,dateData],entry.id);
            }
        });
    }
}

function listenYearActions(buttonYearId,pos)
{
    const yearDialog    = document.getElementById('year-dialog');
    const chooseYear    = document.getElementById(buttonYearId);
    const cancelYear    = document.getElementById('y-cancel'); 

    if (yearDialog && chooseYear && cancelYear)
    {
        chooseYear.addEventListener('click', (e) => {
            e.preventDefault();
            showYearPopUp();
        });
        cancelYear.addEventListener('click', (e) => {
            e.preventDefault();
            yearDialog.close();

            resetYearError(pos);
            clearYearField();
        });

        const yearInput    = document.getElementById('input-year');  
        const registerConfirm = document.getElementById('year-form'); 

        registerConfirm.addEventListener('submit', (e) => {
            e.preventDefault();
            if ((!yearInput.value) || (yearInput.value && !isValidYear(yearInput.value)))
            {
                if (!yearInput.value)
                {
                    showYearError(pos);
                    yearInput.addEventListener('input', (e) => {
                        e.preventDefault();
                        if (isValidYear(yearInput.value))
                        { resetYearError(pos); }
                        else
                        { showYearError(pos); }
                    });
                }
                else
                {
                    showYearError(pos);
                    yearInput.addEventListener('input', (e) => {
                        e.preventDefault();
                        if (isValidYear(yearInput.value))
                        { resetYearError(pos); }
                        else
                        { showYearError(pos); }
                    }); 
                }
            }
            else
            {
                let yearData = yearInput.value;

                console.log('Data collected successfully');
                console.log(yearData);

                postYear(PARAMS.get('user_id'),yearData);
            }
        });
    }
}

function renderYearCardsPage(list,userId)
{
    const container = document.getElementById('main-content');
    let containerCards = document.createElement('div');
    let dialog = document.createElement('dialog');

    list = sortYears(list);

    container.innerHTML = '<div class="component-1"><h2 id="main-title">Minhas Finanças</h2><button type="button" id="register-year">+ Registrar novo ano</button></div>';
    container.innerHTML = container.innerHTML + `<h3>Escolha uma tabela</h3>`;

    let url = new URL(window.location.href);
    url.search = "";

    for (let i = 0; i < list.length; i = i+1)
    {
        let href = url.href + `?user_id=${userId}&year=${list[i]}`;
        containerCards.innerHTML = containerCards.innerHTML + `<a href="${href}">${list[i]}</a>`;
    }

    dialog.setAttribute('id', 'year-dialog');
    dialog.classList.add('dialog');

    dialog.innerHTML = `<p>(novo registro)</p>
                        <h4>Criar registro</h4>
                        <form class="form" id="year-form">
                            <div class="form-group">
                                <label for="input-year">Selecionar ano:</label>
                                <input type="text" id="input-year" placeholder="digite o ano (ex.: 2000)">
                                <div class="log-error">ㅤ</div>
                            </div>
                            <div class="s-group" style="margin-top: 20px;">
                                <button type="button" id="y-cancel">Cancelar</button>
                                <button type="submit" id="y-register">Registrar</button>
                            </div>
                        </form>`;

    containerCards.setAttribute('id', 'list-tables');
    container.appendChild(containerCards);
    container.appendChild(dialog);

    listenYearActions('register-year',0);
}

function renderRegisterYearPage()
{
    const container  = document.getElementById('main-content');

    container.innerHTML = `<div class="component-1"><h2 id="main-title">Minhas Finanças</h2></div>
                           <div class="empty-finance">
                               <p>Você não possui registros lançados.</p>
                               <p>Clique abaixo para registrar.</p>
                               <button id="register-year-2">+ Registrar novo ano</button>
                           </div>
                           <dialog class="dialog" id="year-dialog">
                               <p>(novo registro)</p>
                               <h4>Criar registro</h4>
                               <form class="form" id="year-form">
                                   <div class="form-group">
                                       <label for="input-year">Selecionar ano:</label>
                                       <input type="text" id="input-year" placeholder="digite o ano (ex.: 2000)">
                                       <div class="log-error">ㅤ</div>
                                   </div>
                                   <div class="s-group" style="margin-top: 20px;">
                                       <button type="button" id="y-cancel">Cancelar</button>
                                       <button type="submit" id="y-register">Registrar</button>
                                   </div>
                               </form>
                           </dialog>`;

    listenYearActions('register-year-2',0);
}

function renderYearCatalogPage()
{
    const userId = PARAMS.get('user_id');

    const promise = fetchYearsFromUser(userId);
    promise.then((res) => {
        if (res.length > 0) // if true, get all tables
        {
            let list = res.map((e) => e.year);
            renderYearCardsPage(list,userId);
        }
    });
}

function renderMonthCatalogPage()
{
    const container = document.getElementById('main-content');
    let containerCards = document.createElement('div');

    container.innerHTML = '<h2 id="main-title">Minhas Finanças</h2>';
    container.innerHTML = container.innerHTML + `<h3>Escolha um mês</h3>`;

    let url = new URL(window.location.href);
    let user = url.searchParams.get('user_id');
    let year = url.searchParams.get('year');
    url.search = "";

    for (let i = 1; i <= 12; i = i+1)
    {
        let href = url.href + `?user_id=${user}&year=${year}&month=${getMonthStr(i)}`;
        containerCards.innerHTML = containerCards.innerHTML + `<a href="${href}">${getMonthStr(i)}/${year}</a>`;
    }

    containerCards.setAttribute('id', 'list-tables');
    container.appendChild(containerCards);
}

function renderTableDiv(list)
{
    const tbody = document.getElementById('table-content');
    const tr    = document.createElement('tr');
 
    if (tbody && tr)
    {
        tbody.innerHTML = "";
        for (let i = 0; i < list.length; i = i+1)
        {
            tr.innerHTML = "";
            if (list[i].revenueExpense === 'revenue')
            { tr.innerHTML = tr.innerHTML + `<td class="revenue">Receita</td>`; }
            else
            { tr.innerHTML = tr.innerHTML + `<td class="expense">Despesa</td>`; }

            tr.innerHTML = tr.innerHTML + `<td>${list[i].description}</td>
                                           <td>${list[i].typeEntry}</td>
                                           <td>${list[i].value}</td>
                                           <td>${list[i].entryDate}</td>
                                           <td><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" id="${list[i].id}" class="bi bi-pencil edit" viewBox="0 0 16 16">
                                                <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"/>
                                                </svg>
                                            </td>
                                            <td><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" id="${list[i].id}" class="bi bi-trash trash" viewBox="0 0 16 16">
                                                <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z"/>
                                                <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z"/>
                                                </svg>
                                            </td>`;

            tbody.innerHTML = tbody.innerHTML + tr.outerHTML;
        }
    }
}

function renderMonthPageTemplate()
{
    let article = document.getElementById('main-content');

    article.innerHTML = `<div class="component-1">
                        <h2 id="main-title">Minhas Finanças | ${PARAMS.get('month')}/${PARAMS.get('year')}</h2>
                        </div>
                        <p class="component-2">Saldo: R$ 0,00</p>
                        <div class="component-3">
                            <h3>REGISTRAR</h3>
                            <button type="button" id="revenue">Receita</button>
                            <button type="button" id="expense">Despesa</button>
                        </div>
                        <dialog class="dialog" id="revenue-dialog">
                            <p>(Receita)</p>
                            <h4>Adicionar registro:</h4>
                            <form class="form" id="revenue-form">
                                <div class="form-group">
                                    <label for="revenue-type">Tipo:</label>
                                    <select name="type" class="input" id="revenue-type">
                                        <option value="">- Selecionar -</option>
                                        <option value="salary">Salário</option>
                                        <option value="extra-revenue">Renda extra</option>
                                        <option value="var-rent">Rendimentos</option>
                                        <option value="others">Outros</option>
                                    </select>
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="form-group">
                                    <label for="revenue-date">Data:</label>
                                    <input type="date" id="revenue-date" class="input">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="form-group">
                                    <label for="revenue-description">Descrição:</label>
                                    <input type="text" class="input" id="revenue-description" placeholder="ex.: salário do mês">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="form-group">
                                    <label for="revenue-value">Valor (R$):</label>
                                    <input type="text" class="input" id="revenue-value" placeholder="0,00">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="s-group">
                                    <button type="button" class="input" id="r-cancel">Cancelar</button>
                                    <button type="submit" class="input" id="r-register">Registrar</button>
                                </div>
                            </form>
                        </dialog>
                        <dialog class="dialog" id="expense-dialog">
                            <p>(Despesa)</p>
                            <h4>Adicionar registro:</h4>
                            <form class="form" id="expense-form">
                                <div class="form-group">
                                    <label for="expense-type">Tipo:</label>
                                    <select name="type" class="input" id="expense-type">
                                        <option value="">- Selecionar -</option>
                                        <option value="food">Alimentação</option>
                                        <option value="debits">Conta</option>
                                        <option value="knowledge">Conhecimento</option>
                                        <option value="automobile">Custo com automóvel</option>
                                        <option value="investiment">Investimento</option>
                                        <option value="leisure">Lazer</option>
                                        <option value="transport">Transporte</option>
                                        <option value="others">Outros</option>
                                    </select>
                                    <div class="log-error"></div>
                                </div>
                                <div class="form-group">
                                    <label for="expense-date">Data:</label>
                                    <input type="date" class="input" id="expense-date">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="form-group">
                                    <label for="expense-description">Descrição:</label>
                                    <input type="text" class="input" id="expense-description" placeholder="ex.: fatura cartão de crédito">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="form-group">
                                    <label for="expense-value">Valor (R$):</label>
                                    <input type="text" class="input" id="expense-value" placeholder="0,00">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="s-group">
                                    <button type="button" class="input" id="e-cancel">Cancelar</button>
                                    <button type="submit" class="input" id="e-register">Registrar</button>
                                </div>
                            </form>
                        </dialog>
                        <dialog class="dialog" id="year-dialog">
                            <p>(novo registro)</p>
                            <h4>Criar registro</h4>
                            <form class="form" id="year-form">
                                <div class="form-group">
                                    <label for="input-year">Selecionar mês:</label>
                                    <input type="text" id="input-year" placeholder="digite o ano (ex.: 2000)">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="s-group" style="margin-top: 20px;">
                                    <button type="button" id="y-cancel">Cancelar</button>
                                    <button type="submit" id="y-register">Registrar</button>
                                </div>
                            </form>
                        </dialog>
                        <dialog class="dialog" id="edit-dialog">
                            <h4>Modificar registro:</h4>
                            <form class="form" id="edit-form">
                                <div class="form-group">
                                    <label for="edit-type">Tipo:</label>
                                    <select name="type" class="input" id="edit-type"></select>
                                    <div class="log-error"></div>
                                </div>
                                <div class="form-group">
                                    <label for="edit-date">Data:</label>
                                    <input type="date" class="input" id="edit-date">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="form-group">
                                    <label for="edit-description">Descrição:</label>
                                    <input type="text" class="input" id="edit-description" placeholder="ex.: fatura cartão de crédito">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="form-group">
                                    <label for="edit-value">Valor (R$):</label>
                                    <input type="text" class="input" id="edit-value" placeholder="0,00">
                                    <div class="log-error">ㅤ</div>
                                </div>
                                <div class="s-group">
                                    <button type="button" class="input" id="m-cancel">Cancelar</button>
                                    <button type="submit" class="input" id="m-register">Modificar</button>
                                </div>
                            </form>
                        </dialog>
                        <div class="chart-container"></div>
                        <h2 id="title-table">Registros do mês</h2>
                        <div class="scroll-table">
                            <table class="table">
                                <thead>
                                    <th>Receita/Despesa</th>
                                    <th>Descrição</th>
                                    <th>Tipo</th>
                                    <th>Valor</th>
                                    <th>Data</th>
                                    <th><!--Edit--></th>
                                    <th><!--Delete--></th>
                                </thead>
                                <tbody id="table-content"></tbody>
                            </table>
                        </div>`;

    listenYearActions('register-year',8);
    listenRevenueActions();
    listenExpenseActions();
}

function setSelectEdit(type)
{
    const select = document.getElementById('edit-type');

    if (type === 'revenue')
    {
        select.innerHTML = `<option value="">- Selecionar -</option>
                            <option value="salary">Salário</option>
                            <option value="extra-revenue">Renda extra</option>
                            <option value="var-rent">Rendimentos</option>
                            <option value="others">Outros</option>`;
    }
    else if (type === 'expense')
    {
        select.innerHTML = `<option value="">- Selecionar -</option>
                            <option value="food">Alimentação</option>
                            <option value="debits">Conta</option>
                            <option value="knowledge">Conhecimento</option>
                            <option value="automobile">Custo com automóvel</option>
                            <option value="investiment">Investimento</option>
                            <option value="leisure">Lazer</option>
                            <option value="transport">Transporte</option>
                            <option value="others">Outros</option>`;
    }
}

function editEntry(entry)
{
    const select      = document.getElementById('edit-type');
    const date        = document.getElementById('edit-date');
    const description = document.getElementById('edit-description');
    const value       = document.getElementById('edit-value');

    select.value      = entry.typeEntry;
    date.value        = formatStringDateToHtml(entry.entryDate);
    description.value = entry.description;
    value.value       = entry.value;

    showEditPopUp();
    listenEditActions(entry);
}

function renderMonthPage()
{
    const title  = document.getElementById('main-title');

    const user  = PARAMS.get('user_id');
    const year  = PARAMS.get('year');
    const month = PARAMS.get('month');

    title.textContent = `Minhas Finanças | ${month}/${year}`;
    renderMonthPageTemplate();
    
    const data = fetchEntriesFromMonth(user,year,month);
    data.then((entries) => {
        if (entries.length > 0)
        { 
            let pEntries = processEntries(entries);
            renderTableDiv(pEntries);
            updateBalance(pEntries);
            
            for (let i = 0; i < pEntries.length; i = i+1)
            {
                let ans = false;
                const trash = document.querySelectorAll('.trash');
                trash[i].addEventListener('click', (e) => {
                    e.preventDefault();
                    ans = confirm(`Você deseja realmente excluir essa informação?`);
                    if (ans)
                    { deleteEntry(pEntries[i].id); }
                });

                const edit = document.querySelectorAll('.edit');
                edit[i].addEventListener('click', (e) => {
                    e.preventDefault();
                    if (pEntries[i].revenueExpense === 'revenue')
                    { setSelectEdit('revenue'); editEntry(entries[i]); }
                    else
                    { setSelectEdit('expense'); editEntry(entries[i]); }
                });
            }
        }
    });
}

function initMyFinance()
{
    generateNavLinks('main'  ,linkItems,1);
    generateNavLinks('mobile',linkItems,1);

    const listTables = fetchAllYearTable();
    listTables.then((e) => {
        let id = PARAMS.get('user_id');
        if (!id)
        { window.location.replace('../../modulos/home/home.html'); }
        else
        {
            if (!id || getAllTables(e,id).length <= 0)
            {  renderRegisterYearPage(); }
            else
            { 
                if (PARAMS.get('user_id') && !PARAMS.get('year') && !PARAMS.get('month'))
                { renderYearCatalogPage(); }
                else if (PARAMS.get('user_id') && PARAMS.get('year') && !PARAMS.get('month'))
                { renderMonthCatalogPage(); }
                else if (PARAMS.get('user_id') && PARAMS.get('year') && PARAMS.get('month'))
                { renderMonthPage(); }
            }
        }
    });
}

initMyFinance();
