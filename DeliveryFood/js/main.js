'use strict';

const buttonAuth = document.querySelector('.button-auth');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');
const userName = document.querySelector('.user-name');
const buttonOut = document.querySelector('.button-out');
const buttonCart = document.querySelector('.button-cart');
const cardsRestaurants = document.querySelector('.cards-restaurants');
const containerPromo = document.querySelector('.container-promo');
const restaurants = document.querySelector('.restaurants');
const menu = document.querySelector('.menu');
const logo = document.querySelector('.logo');
const cardsMenu = document.querySelector('.cards-menu');
const inputSearch = document.querySelector('.input-search');
const restaurantTitle = document.querySelector('.restaurant-title');
const menuInfo = document.querySelector('.menu .card-info');

let login = localStorage.getItem('gloDelivery');
function toggleModalAuth() {
    modalAuth.classList.toggle('is-open');
    loginInput.style.borderColor = '';
    passwordInput.style.borderColor = '';

    if (modalAuth.classList.contains('is-open')) disableScroll();
    else enableScroll();
}

modalAuth.addEventListener('click', function (event) {
    if (event.target.classList.contains('is-open')) 
    {
        toggleModalAuth();
    }
});
function authorized() {
    console.log('Авторизований');

    function logOut() {
        login = null;
        localStorage.removeItem('gloDelivery');
        buttonAuth.style.display = '';
        userName.style.display = '';
        buttonOut.style.display = '';
        buttonCart.style.display = '';
        buttonOut.removeEventListener('click', logOut);
        checkAuth();
    }
    userName.textContent = login;
    buttonAuth.style.display = 'none';
    userName.style.display = 'inline';
    buttonOut.style.display = 'flex';
    buttonCart.style.display = 'flex';
    buttonOut.addEventListener('click', logOut);
}

function notAuthorized() {
    console.log('Не авторизований');

    function logIn(event) {
        event.preventDefault();
        if (!loginInput.value.trim()) 
            loginInput.style.borderColor = 'red';

        if (!passwordInput.value.trim()) 
            passwordInput.style.borderColor = 'red';

        if (!loginInput.value.trim() || !passwordInput.value.trim()) return;
        login = loginInput.value.trim();
        localStorage.setItem('gloDelivery', login);
        toggleModalAuth();
        buttonAuth.removeEventListener('click', toggleModalAuth);
        closeAuth.removeEventListener('click', toggleModalAuth);
        logInForm.removeEventListener('submit', logIn);
        logInForm.reset();
        checkAuth();
    }

    buttonAuth.addEventListener('click', toggleModalAuth);
    closeAuth.addEventListener('click', toggleModalAuth);
    logInForm.addEventListener('submit', logIn);
}

function checkAuth() {
    if (login) authorized();
    else notAuthorized();
}
checkAuth();

const getData = async function (url) {
    const response = await fetch(url);
    return await response.json();
};

function createCardRestaurant({ image, kitchen, name, price, products, stars, time_of_delivery: timeOfDelivery }) {
    const card = `
        <a class="card card-restaurant" data-products="${products}">
            <img src="${image}" alt="image" class="card-image" />
            <div class="card-text">
                <div class="card-heading">
                    <h3 class="card-title">${name}</h3>
                    <span class="card-tag tag">${timeOfDelivery} хвилин</span>
                </div>
                <div class="card-info">
                    <div class="rating">${stars}</div>
                    <div class="price">Від ${price} ₴</div>
                    <div class="category">${kitchen}</div>
                </div>
            </div>
        </a>
    `;
    cardsRestaurants.insertAdjacentHTML('beforeend', card);
}

function createCardGood(goods) {
    const { description, id, image, name, price } = goods;
    const card = document.createElement('div');
    card.className = 'card';
    card.insertAdjacentHTML('beforeend', `
        <img src="${image}" alt="image" class="card-image" />
        <div class="card-text">
            <div class="card-heading">
                <h3 class="card-title card-title-reg">${name}</h3>
            </div>
            <div class="card-info">
                <div class="ingredients">${description}</div>
            </div>
            <div class="card-buttons">
                <button class="button button-primary button-add-cart" id="${id}">
                    <span class="button-card-text">У кошик</span>
                    <span class="button-cart-svg"></span>
                </button>
                <strong class="card-price-bold">${price} ₴</strong>
            </div>
        </div>
    `);
    cardsMenu.insertAdjacentElement('beforeend', card);
}

function openGoods(event) {
    const target = event.target;
    const restaurant = target.closest('.card-restaurant');
    if (restaurant) {
        if (login) {
            cardsMenu.textContent = '';
            restaurantTitle.textContent = restaurant.querySelector('.card-title').textContent;
            menuInfo.style.display = '';
            containerPromo.classList.add('hide');
            restaurants.classList.add('hide');
            menu.classList.remove('hide');
            getData(`./db/${restaurant.dataset.products}`).then(function (data) {
                data.forEach(createCardGood);
            });
        } else { toggleModalAuth(); }
    }
}

function searchGoods(event) {
    if (event.key !== 'Enter') return;
    const value = inputSearch.value.trim().toLowerCase();
    if (!value) {
        inputSearch.value = '';
        inputSearch.style.borderColor = 'red';
        setTimeout(function () {
            inputSearch.style.borderColor = '';
        }, 1500);
        return;
    }

    cardsMenu.textContent = '';
    containerPromo.classList.add('hide');
    restaurants.classList.add('hide');
    menu.classList.remove('hide');
    restaurantTitle.textContent = 'Результати пошуку';
    menuInfo.style.display = 'none';
    getData('./db/partners.json').then(function (partners) {
        return Promise.all(partners.map(function (partner) {
            return getData(`./db/${partner.products}`);
        }));
    }).then(function (allGoods) {
        const goods = allGoods.flat().filter(function (item) {
            return item.name.toLowerCase().includes(value);
        });

        if (goods.length === 0) { cardsMenu.textContent = 'Нічого не знайдено'; } 
        else { goods.forEach(createCardGood); }
    });
}

function init() {
    getData('./db/partners.json').then(function (data) {
        data.forEach(createCardRestaurant);
    });

    cardsRestaurants.addEventListener('click', openGoods);
    inputSearch.addEventListener('keydown', searchGoods);
    logo.addEventListener('click', function () {
        containerPromo.classList.remove('hide');
        restaurants.classList.remove('hide');
        menu.classList.add('hide');
    });
}

init();