document.getElementById('login-form').addEventListener('submit', async function(event) {
    event.preventDefault();

    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value.trim();
    const errorMsg = document.getElementById('login-error');

    if (errorMsg) {
        errorMsg.style.display = 'none';
        errorMsg.textContent = '';
    }

    try {
        let response = await fetch(`http://localhost:3000/user?email=${encodeURIComponent(email)}`);
        let users = await response.json();

        if (users.length === 0 || users[0].password !== password) {
            if (errorMsg) {
                errorMsg.textContent = 'E-mail e/ou senha incorretos!';
                errorMsg.style.color = 'red';
                errorMsg.style.display = 'block';
            }
            return;
        }

        let currentUser = users[0];

        localStorage.removeItem('user_id');

        localStorage.setItem('user_id', currentUser.id);
        localStorage.setItem('sifinance_name', currentUser.fullname || currentUser.username);

        window.location.href = `../../modulos/home/home.html?user_id=${currentUser.id}`;

    } catch (error) {
        console.error('Erro ao efetuar login:', error);
        if (errorMsg) {
            errorMsg.textContent = 'Erro ao ligar ao servidor. Verifique se o json-server está ligado.';
            errorMsg.style.color = 'red';
            errorMsg.style.display = 'block';
        }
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