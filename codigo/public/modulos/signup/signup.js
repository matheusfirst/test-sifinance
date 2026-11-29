document.getElementById('signup-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    const fullname = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorMsg = document.getElementById('signup-error');

    errorMsg.style.display = 'none';
    errorMsg.textContent = '';

    try {
        let response = await fetch(`http://localhost:3000/user?email=${encodeURIComponent(email)}`);
        let existingUsers = await response.json();

        if (existingUsers.length > 0) {
            errorMsg.textContent = 'Este e-mail já está associado a uma conta.';
            errorMsg.style.display = 'block';
            return;
        }

        const generatedId = crypto.randomUUID();
        const formattedDate = new Date().toLocaleDateString('en-US');

        const newUser = {
            fullname: fullname,
            username: fullname.split(' ')[0].toLowerCase(),
            email: email,
            password: password,
            userRegisterDate: formattedDate,
            id: generatedId,
            budget: {
                totalValue: 0,
                scenarios: {
                    scenario1: { otherReserve: 0, fixedCost: 0, leisure: 0, knowledge: 0, investment: 0 },
                    scenario2: { otherReserve: 0, fixedCost: 0, leisure: 0, knowledge: 0, investment: 0 }
                },
                officialStatus: "scenario1"
            }
        };

        const postResponse = await fetch('http://localhost:3000/user', {
            method: 'POST',
            headers: {
                "Content-type": "application/json"
            },
            body: JSON.stringify(newUser)
        });

        if (!postResponse.ok) {
            throw new Error('Erro ao comunicar com o servidor.');
        }

        const createdUser = await postResponse.json();
        const finalUserId = createdUser.id || generatedId;

        localStorage.removeItem('user_id');
        localStorage.removeItem('orcamento_completo');
        localStorage.removeItem('orcamento_ativo');

        localStorage.setItem('user_id', finalUserId);
        localStorage.setItem('sifinance_name', fullname);

        await new Promise((resolve) => setTimeout(resolve, 150));
        window.location.href = `../../modulos/home/home.html?user_id=${finalUserId}`;

    } catch (error) {
        console.error('Erro no cadastro:', error);
        errorMsg.textContent = 'Ocorreu um erro ao ligar ao servidor. Verifique se o json-server está ligado.';
        errorMsg.style.display = 'block';
    }
});

document.addEventListener('DOMContentLoaded', () => {
    const track = document.querySelector('.slider-track');
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slider-dot');
    const prevBtn = document.querySelector('.slider-arrow.prev');
    const nextBtn = document.querySelector('.slider-arrow.next');

    if (!track || slides.length === 0) return;

    let currentIndex = 0;
    let autoSlideInterval;
    const slideIntervalMs = 15000;

    function goToSlide(index){
        currentIndex = (index + slides.length) % slides.length;
        track.style.transform = `translateX(-${currentIndex * 100}%)`;

        dots.forEach((dot, i) => {
            const isActive = i === currentIndex;
            dot.classList.toggle('active', isActive);
            dot.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
    }

    function startAutoSlide(){
        stopAutoSlide();
        autoSlideInterval = setInterval(() => {
            goToSlide(currentIndex + 1);
        }, slideIntervalMs);
    }

    function stopAutoSlide(){
        clearInterval(autoSlideInterval);
    }

    if (prevBtn){
        prevBtn.addEventListener('click', () => {
            goToSlide(currentIndex - 1);
            startAutoSlide();
        });
    }
    
    if (nextBtn){
        nextBtn.addEventListener('click', () => {
            goToSlide(currentIndex + 1);
            startAutoSlide();
        });
    }

    dots.forEach((dot) => {
        dot.addEventListener('click', () => {
            const targetIndex = Number(dot.dataset.slide);
            goToSlide(targetIndex);
            startAutoSlide();
        });
    });

    startAutoSlide();
})