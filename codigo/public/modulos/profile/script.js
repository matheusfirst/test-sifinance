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
    let isDark = document.documentElement.classList.contains('dark-theme');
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
    } 
    else {
        userId =localStorage.getItem("user_id");
        if (userId){
        window.location.search = `?user_id=${userId}`;
        return;
        }
    }

    if (!userId) {
        window.location.replace('../login/login.html');
        return;
    }

    const queryUser = `?user_id=${userId}`;

    const linksMap = [
        { selector: 'a[href*="myfinance.html"]', path: '../my-finance/myfinance.html' },
        { selector: 'a[href*="home.html"]', path: '../home/home.html' },
        { selector: 'a[href*="orcamento.html"]', path: '../orcamento/orcamento.html' },
        { selector: 'a[href*="compound-calculator.html"]', path: '../compound-interest-calculator/compound-calculator.html' },
        { selector: '#logo-home', path: '../home/home.html' },
        { selector: '#profile-btn', path: '../profile/profile.html' }
    ];

    linksMap.forEach(item => {
        const el = document.querySelector(item.selector);
        if (el) el.href = `${item.path}${queryUser}`;
    });

    const nameInput = document.getElementById("input-name");
    const ageInput = document.getElementById("input-age");
    const phoneInput = document.getElementById("input-phone");
    const usernameInput = document.getElementById("input-username");
    const emailInput = document.getElementById("input-email");

    try {
        let response = await fetch(`http://localhost:3000/user/${userId}`);
        if (response.ok) {
            let currentUser = await response.json();

            if (nameInput) nameInput.value = currentUser.fullname || "";
            if (usernameInput) usernameInput.value = currentUser.username || "";
            if (emailInput) emailInput.value = currentUser.email || "";
            if (ageInput) ageInput.value = currentUser.age || "";
            if (phoneInput) phoneInput.value = currentUser.phone || "";
        }
    } catch (error) {
        console.error("Erro ao carregar dados do perfil:", error);
    }

  const saveProfileChanges = async (updatedData) => {
      try {
          await fetch(`http://localhost:3000/user/${userId}`, {
              method: 'PATCH',
              headers: {
                  "Content-type": "application/json"
              },
              body: JSON.stringify(updatedData)
          });
      } catch (error) {
          console.error("Erro ao atualizar perfil:", error);
      }
  };

  if (nameInput) {
      nameInput.addEventListener("input", (e) => {
          saveProfileChanges({ fullname: e.target.value });
      });
  }
  if (usernameInput) {
      usernameInput.addEventListener("input", (e) => {
          saveProfileChanges({ username: e.target.value });
      });
  }
  if (phoneInput) {
      phoneInput.addEventListener("input", (e) => {
          saveProfileChanges({ phone: e.target.value });
      });
  }
  if (ageInput) {
      ageInput.addEventListener("input", (e) => {
          saveProfileChanges({ age: e.target.value });
      });
  }

  const currencySelect = document.getElementById("currency-select");
  if (currencySelect) {
      const savedCurrency = localStorage.getItem(`sifinance_currency_${userId}`) || "real";
      currencySelect.value = savedCurrency;

      currencySelect.addEventListener("change", (e) => {
          localStorage.setItem(`sifinance_currency_${userId}`, e.target.value);
      });
  }
});