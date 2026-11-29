const linkItems = [['Dashboard inicial','../../modulos/home/home.html'],['Minhas Finanças','../../modulos/my-finance/myfinance.html'],['Alerta de Dívidas','#'],['Orçamento Inteligente','../../modulos/orcamento/orcamento.html'],['Investimentos','#'],['Calculadoras','../../modulos/compound-interest-calculator/compound-calculator.html']];

function generateNavLinks(typeNav, listLink, activePage)
{
    let navContainer  = document.getElementById(`${typeNav}-nav`);
    let aside         = document.createElement('aside');
    let linkContainer = document.createElement('div');

    navContainer.innerHTML = "";

    const urlParams = new URLSearchParams(window.location.search);
    let currentUserId = urlParams.get('user_id') || localStorage.getItem('user_id') || '2hve5SrL1F4';

    for (let i = 0; i < listLink.length; i = i+1)
    {
        let hrefDestination = listLink[i][1] === '#' ? '#' : `${listLink[i][1]}?user_id=${currentUserId}`;

        if (i === activePage)
        { linkContainer.innerHTML = linkContainer.innerHTML + `<a class="active-page" href="${hrefDestination}">${listLink[i][0]}</a>`; }
        else
        { linkContainer.innerHTML = linkContainer.innerHTML + `<a class="nav-link" href="${hrefDestination}">${listLink[i][0]}</a>`; }
    }

    linkContainer.classList.add('link-container');

    aside.appendChild(linkContainer);
    navContainer.append(aside);
}

function toggleNavBar()
{
    const nav = document.getElementById('mobile-nav');
    const body = document.getElementById('body');
    
    nav.classList.toggle('toggle-nav');
    body.classList.toggle('with-nav-bar');
}

function switchTheme()
{ document.getElementById("body").classList.toggle('lightmode'); }

function formatNumber(number)
{ return (number.toLocaleString()); }

function formatDate(month,day,year)
{
    let output    = "";
    let strMonth  = month.toString().padStart(2,'0');
    let strDay    = day.toString().padStart(2,'0');
    let strYear   = year.toString().padStart(2,'0');

    output = strMonth + '/' + strDay + '/' + strYear;

    return (output);
}

function formatStringDateToHtml(date)
{ return (date.slice(6,10) + "-" + date.slice(0,2) + "-" + date.slice(3,5)); }

function isAllNumber(str)
{
    let result = false;
    let separatorPos = 0;

    if (str.length > 0)
    {
        let pointPos = str.indexOf('.');
        let commaPos = str.indexOf(',');

        if (pointPos !== -1 || commaPos !== -1)
        {
            if (pointPos !== -1)
            { separatorPos = pointPos; }
            else if (commaPos !== -1)
            { separatorPos = commaPos; }

            if (separatorPos > 0)
            {
                result = true;
                for (let i = 0; i < separatorPos && result; i = i+1)
                { result = ('0' <= str[i] && str[i] <= '9'); }
    
                for (let i = separatorPos+1; i < str.length && result; i = i+1)
                { result = ('0' <= str[i] && str[i] <= '9'); }
            }
        }
        else
        {
            result = true;
            for (let i = 0; i < str.length && result; i = i+1)
            { result = ('0' <= str[i] && str[i] <= '9'); }
        }
    }

    return (result);
}

function getMonthFromFullDate(date)
{ return (getMonthStr(Number.parseInt(date.slice(0,2)))); }

function getMonthStr(number)
{
    let str = "";

    if (1 <= number && number <= 12)
    {
        if (number === 1)
        { str = "JAN"; }
        else if (number === 2)
        { str = "FEV"; }
        else if (number === 3)
        { str = "MAR"; }
        else if (number === 4)
        { str = "ABR"; }
        else if (number === 5)
        { str = "MAI"; }
        else if (number === 6)
        { str = "JUN"; }
        else if (number === 7)
        { str = "JUL"; }
        else if (number === 8)
        { str = "AGO"; }
        else if (number === 9)
        { str = "SET"; }
        else if (number === 10)
        { str = "OUT"; }
        else if (number === 11)
        { str = "NOV"; }
        else
        { str = "DEZ"; }
    }

    return (str);
}

function transformMonth(capital)
{
    let str = "";

    if (capital === "JAN")
    { str = "01"; }
    else if (capital === "FEV")
    { str = "02"; }
    else if (capital === "MAR")
    { str = "03"; }
    else if (capital === "ABR")
    { str = "04"; }
    else if (capital === "MAI")
    { str = "05"; }
    else if (capital === "JUN")
    { str = "06"; }
    else if (capital === "JUL")
    { str = "07"; }
    else if (capital === "AGO")
    { str = "08"; }
    else if (capital === "SET")
    { str = "09"; }
    else if (capital === "OUT")
    { str = "10"; }
    else if (capital === "NOV")
    { str = "11"; }
    else
    { str = "12"; }


    return (str);
}

function getMonthIndex(month)
{
    let index = -1;

    if (month      === "JAN")
    { index = 0; }
    else if (month === "FEV")
    { index = 1; }
    else if (month === "MAR")
    { index = 2; }
    else if (month === "ABR")
    { index = 3; }
    else if (month === "MAI")
    { index = 4; }
    else if (month === "JUN")
    { index = 5; }
    else if (month === "JUL")
    { index = 6; }
    else if (month === "AGO")
    { index = 7; }
    else if (month === "SET")
    { index = 8; }
    else if (month === "OUT")
    { index = 9; }
    else if (month === "NOV")
    { index = 10; }
    else
    { index = 11; }


    return (index);
}

function compareMonths(e1, e2)
{
    let diff = 0;

    if (e1.year === e2.year)
    {
        let m1 = getMonthIndex(e1.month);
        let m2 = getMonthIndex(e2.month);
        if (m1 > m2)
        { diff =  -1; }
        else if (m1 < m2)
        { diff = 1; }
    }
    else if (e1.year > e2.year)
    { diff =  1; }
    else
    { diff = -1; }

    return (diff);
}

function swap(list,i1,i2)
{
    let tmp  = list[i1];
    list[i1] = list[i2];
    list[i2] = tmp;
}

function sortYears(list)
{
    let output = structuredClone(list);
    for (let i = 0; i < output.length-1; i = i+1)
    {
        let biggest = i;
        for (let z = i+1; z < output.length; z = z+1)
        {
            if (output[z] > output[biggest])
            { biggest = z; }
        }
        swap(output,i,biggest);
    }

    return (output);
}

function isValidYear(input)
{
    let answer = true;

    input = input.slice(0,4);

    for (let i = 0; i < input.length && answer; i = i+1)
    { answer = ('0' <= input[i] && input[i] <= '9'); }

    if (answer)
    {
        let tmp = Number.parseInt(input);
        answer = (1900 <= tmp && tmp <= 2100);
    }
    
    return (answer);
}

function validateYear(input)
{
    let answer = true;
    let final  = 0;

    if (input)
    {
        if (input[0] === '-')
        { final = -1; }
        else
        {
            for (let i = 0; i < input.length && answer; i = i+1)
            { answer = ('0' <= input[i] && input[i] <= '9'); }
        
            if (!answer)
            { final = 1; }
        
            if (answer)
            {
                let tmp = Number.parseInt(input);
                answer = (1900 <= tmp && tmp <= 2100);
                if (!answer)
                { final = -1; }
            }
        }
    }
  
    return (final);
}

function containsYear(data,year)
{
    let ans = false;

    for (let i = 0; i < data.length && !ans; i = i+1)
    { ans = (data[i].year === year); }

    return (ans);
}

function isValidInput(input)
{
    let answer = true;

    let comma = input.indexOf('.');
    let point = input.indexOf(',');

    if (comma !== -1)
    {
        for (let i = 0; i < comma && answer; i = i+1)
        { answer = ('0' <= input[i] && input[i] <= '9'); }
        
        if (answer)
        {
            for (let i = comma+1; i < input.length && answer; i = i+1)
            { answer = ('0' <= input[i] && input[i] <= '9'); }
        }
    } 
    else if (point !== -1)
    {
        for (let i = 0; i < point && answer; i = i+1)
        { answer = ('0' <= input[i] && input[i] <= '9'); }
        
        if (answer)
        {
            for (let i = point+1; i < input.length && answer; i = i+1)
            { answer = ('0' <= input[i] && input[i] <= '9'); }
        }
    }
    else
    { 
        for (let i = 0; i < input.length && answer; i = i+1)
        { answer = ('0' <= input[i] && input[i] <= '9'); }
    }

    return (answer);
}

function processEntry(entry)
{
    let output = structuredClone(entry);

    if (entry.revenueExpense === 'revenue')
    {
        if (entry.typeEntry === 'salary')
        { output.typeEntry = 'Salário'; }
        else if (entry.typeEntry === 'extra-revenue')
        { output.typeEntry = 'Renda extra'; }
        else if (entry.typeEntry === 'var-rent')
        { output.typeEntry = 'Renda variável'; }
        else
        { output.typeEntry = 'Outros'; }
    }
    else
    {
        if (entry.typeEntry      === 'food')
        { output.typeEntry = 'Alimentação'; }
        else if (entry.typeEntry === 'debits')
        { output.typeEntry = 'Conta'; }
        else if (entry.typeEntry === 'knowledge')
        { output.typeEntry = 'Conhecimento'; }
        else if (entry.typeEntry === 'automobile')
        { output.typeEntry = 'Custo com automóvel'; }
        else if (entry.typeEntry === 'investiment')
        { output.typeEntry = 'Investimento'; }
        else if (entry.typeEntry === 'leisure')
        { output.typeEntry = 'Lazer'; }
        else if (entry.typeEntry === 'transport')
        { output.typeEntry = 'Transporte'; }
        else
        { output.typeEntry = 'Outros'; }
    }

    const str        = output.entryDate;
    let date         =             str.slice(3,6  );
    date             = date.concat(str.slice(0,3) );
    date             = date.concat(str.slice(6,10));
    output.entryDate = date;

    return (output);
}

function processEntries(entries)
{
    let output = [];
    for (let i = 0; i < entries.length; i = i+1)
    { output.push(processEntry(entries[i])); }

    return (output);
}

// User class
class User
{
    constructor(fullname,username,email,password)
    {
        this.fullname = fullname;
        this.username = username;
        this.email    =    email;
        this.password = password;
    }
}

class Register
{
    constructor(type,description,value,date)
    {
        this.type        = type;
        this.description = description;
        this.value       = value;
        this.date        = date;
    }
}

// Entry class
class Entry
{
    constructor(year)
    {
        this.listRegisters = [];
        for (let i = 0; i < 12; i = i+1)
        { this.listRegisters[i] = []; }

        this.year          = year;
    }

    addRegister(type,description,value,date)
    {
        const register = new Register(id,type,description,value,date);

        const month = date.getMonth();
        switch (month)
        {
            case 0:
                this.listRegisters[0].push(register);
              break;
            case 1:
                this.listRegisters[1].push(register);
              break;       
            case 2:
                this.listRegisters[2].push(register);
              break; 
            case 3:
                this.listRegisters[3].push(register);
              break;   
            case 4:
                this.listRegisters[4].push(register);
              break;
            case 5:
                this.listRegisters[5].push(register);
              break;
            case 6:
                this.listRegisters[6].push(register);
              break;
            case 7:
                this.listRegisters[7].push(register);
              break;
            case 8:
                this.listRegisters[8].push(register);
              break;
            case 9:
                this.listRegisters[9].push(register);
              break;
            case 10:
                this.listRegisters[10].push(register);
              break;
            case 11:
                this.listRegisters[11].push(register);
              break;
        }
    }
}

function setMenuIconColor(isLight) {
    const iconContainer = document.getElementById('menu-icon');
    const svg = iconContainer?.querySelector('svg');
    if (!svg) return;

    const strokeColor = isLight ? '#000000' : '#e7e7e7';
    svg.setAttribute('stroke', strokeColor);
    svg.style.stroke = strokeColor;

    svg.querySelectorAll('path, line, rect, circle, polyline, polygon').forEach((shape) => {
        shape.setAttribute('stroke', strokeColor);
        shape.style.stroke = strokeColor;
    });
}