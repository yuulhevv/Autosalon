// Динамічна зміна стилю посилань у навігації
document.addEventListener("DOMContentLoaded", () => {
    const navLinks = document.querySelectorAll("nav a");
    const currentPage = window.location.pathname;

    navLinks.forEach(link => {
        if (link.getAttribute("href") === currentPage.split("/").pop()) {
            link.style.backgroundColor = "#444";
        }
    });
});

document.querySelectorAll('.faq-question').forEach(button => {
    button.addEventListener('click', function() {
        const faqItem = this.closest('.faq-item');
        faqItem.classList.toggle('open');
    });
});

// Отримуємо список автомобілів з бекенду
fetch('/api/cars')
  .then((response) => response.json())
  .then((cars) => {
    const carsList = document.getElementById('cars-list');
    cars.forEach((car) => {
      const carItem = document.createElement('li');
      carItem.textContent = `${car.Make} ${car.Model} - ${car.Price} $`;
      carsList.appendChild(carItem);
    });
  })
  .catch((error) => console.error('Помилка:', error));

  document.addEventListener("DOMContentLoaded", async () => {
    try {
        const response = await fetch('http://localhost:3000/api/cars'); // Запит до API
        const cars = await response.json(); // Перетворення відповіді в JSON

        const itemsContainer = document.getElementById('catalog');
        itemsContainer.innerHTML = ''; // Очистити контейнер перед додаванням елементів

        cars.forEach(car => {
            const carItem = document.createElement('div');
            carItem.classList.add('item');

            // Додати HTML для кожного автомобіля
            carItem.innerHTML = `
                <a href="car-details.html?id=${car.CarID}">
                    <img src="${car.ImageURL}" alt="${car.Make} ${car.Model}">
                    <p>${car.Year}</p>
                    <p class="price">$${car.Price}</p>
                </a>
            `;
            itemsContainer.appendChild(carItem);
        });
    } catch (error) {
        console.error('Помилка отримання списку автомобілів:', error);
    }
});

// Отримуємо ID автомобіля з URL
const urlParams = new URLSearchParams(window.location.search);
const carId = urlParams.get('id'); // Ось ми отримуємо ID машини з URL параметра

async function fetchCarDetails() {
    try {
        const response = await fetch(`/cars/${carId}`);
        const car = await response.json();

        const carDetailsContainer = document.getElementById('car-details');

        carDetailsContainer.innerHTML = `
            <h1>${car.Make} ${car.Model}</h1>
            <img src="${car.ImageURL}" alt="${car.Make} ${car.Model}" style="width: 100%; max-width: 600px;">
            <p><strong>Price:</strong><br> $${car.Price}</p>
            <p><strong>Year:</strong><br> ${car.Year}</p>
            <p><strong>Make:</strong><br> ${car.Make}</p>
            <p><strong>Model:</strong><br> ${car.Model}</p>
            <p><strong>Description:</strong><br> ${car.Description || 'No description available.'}</p>
        `;
    } catch (error) {
        console.error('Error fetching car details:', error);
    }
}

// Викликаємо функцію для отримання даних
fetchCarDetails();

fetch('/reviews')
.then(response => response.json())
    .then(data => {
        const reviewsContainer = document.getElementById('reviews-container');
        if (data.length > 0) {
            data.forEach(review => {
                const blockquote = document.createElement('blockquote');
                blockquote.innerHTML = `
                    <p>"${review.ReviewText}"</p>
                    <footer>- ${review.CustomerName} (Car: ${review.CarModel}, Rating: ${review.Rating} stars)</footer>
                    <small>Reviewed on: ${new Date(review.ReviewDate).toLocaleDateString()}</small>
                `;
                reviewsContainer.appendChild(blockquote);
            });
        } else {
            reviewsContainer.innerHTML = 'No reviews found.';
        }
    })
    .catch(err => {
        console.error('Error loading reviews:', err);
    });

async function loadLatestCars() {
    try {
        // Запит до API, щоб отримати останні три автомобілі
        console.log('Function loadLatestCars is called');
        const response = await fetch('http://localhost:3000/latest-cars');
        const cars = await response.json();

        // Перевірка на наявність автомобілів
        if (cars.length === 0) {
            document.getElementById('latest-additions').innerHTML = "<p>No cars found</p>";
            return;
        }

        // Очищаємо контейнер, щоб вставити нові елементи
        const container = document.getElementById('latest-additions');
        container.innerHTML = ''; 

        cars.forEach(car => {
            const carItem = document.createElement('div');
            carItem.classList.add('item');

            // Додати HTML для кожного автомобіля
            carItem.innerHTML = `
                <a href="car-details.html?id=${car.CarID}">
                    <img src="${car.ImageURL}" alt="${car.Make} ${car.Model}">
                    <p>${car.Year}</p>
                    <p class="price">$${car.Price}</p>
                </a>
            `;
            container.appendChild(carItem);
        });
    } catch (err) {
        console.error('Error fetching latest cars:', err);
        document.getElementById('latest-additions').innerHTML = "<p>Sorry, there was an error loading the cars.</p>";
    }
}
document.addEventListener('DOMContentLoaded', () => {
    loadLatestCars();
});

// Завантажуємо дані для вибору брендів, моделей, років та станів
async function fetchData() {
    try {
        // Отримати марки
        const brandsResponse = await fetch('/api/brands');
        const brands = await brandsResponse.json();
        const brandSelect = document.getElementById('brand');
        brands.forEach(brand => {
            const option = document.createElement('option');
            option.value = brand.Make;
            option.textContent = brand.Make;
            brandSelect.appendChild(option);
        });

        // Отримати роки
        const yearsResponse = await fetch('/api/years');
        const years = await yearsResponse.json();
        const yearSelect = document.getElementById('year');
        years.forEach(year => {
            const option = document.createElement('option');
            option.value = year.Year;
            option.textContent = year.Year;
            yearSelect.appendChild(option);
        });

        // Отримати стани
        const conditionsResponse = await fetch('/api/conditions');
        const conditions = await conditionsResponse.json();
        const conditionSelect = document.getElementById('condition');
        conditions.forEach(condition => {
            const option = document.createElement('option');
            option.value = condition;
            option.textContent = condition.charAt(0).toUpperCase() + condition.slice(1);
            conditionSelect.appendChild(option);
        });
        
        // Додати слухач подій для вибору марки
        brandSelect.addEventListener('change', async function() {
            const selectedBrand = this.value;
            if (selectedBrand) {
                const modelsResponse = await fetch(`/api/models?brand=${selectedBrand}`);
                const models = await modelsResponse.json();
                const modelSelect = document.getElementById('model');
                modelSelect.innerHTML = '<option value="">Model</option>';  // очищуємо попередні значення
                models.forEach(model => {
                    const option = document.createElement('option');
                    option.value = model.Model;
                    option.textContent = model.Model;
                    modelSelect.appendChild(option);
                });
            } else {
                document.getElementById('model').innerHTML = '<option value="">Model</option>';
            }
        });
    } catch (err) {
        console.error('Error fetching data:', err);
    }
}

fetchData(); // викликаємо функцію, щоб заповнити випадаючі списки на сторінці

document.getElementById('search-form').addEventListener('submit', function(event) {
    event.preventDefault(); // Запобігаємо перезавантаженню сторінки

    const brand = document.getElementById('brand').value;
    const model = document.getElementById('model').value;
    const year = document.getElementById('year').value;
    const condition = document.getElementById('condition').value;

    // Створюємо параметри для запиту
    const queryParams = new URLSearchParams({
        brand,
        model,
        year,
        condition
    }).toString();

    // Перехід на сторінку результатів з параметрами
    window.location.href = `search-results.html?${queryParams}`;
});


// Функція для отримання параметрів пошуку з URL
function getSearchParams() {
    const urlParams = new URLSearchParams(window.location.search);
    return {
        brand: urlParams.get('brand'),
        model: urlParams.get('model'),
        year: urlParams.get('year'),
        condition: urlParams.get('condition')
    };
}


// Функція для запиту результатів з сервера
async function fetchSearchResults() {
    const params = getSearchParams();  // Отримуємо параметри з URL
    const queryString = new URLSearchParams(params).toString();
    
    console.log("Making API request with URL:", `/search?${queryString}`); // Лог для запиту

    try {
        const response = await fetch(`/search?${queryString}`);
        
        // Перевіряємо, чи є помилки з відповіддю
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }

        // Перевіряємо, що відповіді є
        const cars = await response.json();
        console.log("Cars data received:", cars); // Лог для перевірки отриманих даних

        // Якщо дані є, виводимо їх
        const catalogContainer = document.getElementById('search-results');
        catalogContainer.innerHTML = ''; // очищаємо контейнер перед додаванням нових результатів

        if (cars.length === 0) {
            catalogContainer.innerHTML = '<p>No cars found matching your criteria.</p>';
        } else {
            cars.forEach(car => {
                const carElement = document.createElement('div');
                carElement.classList.add('car-item');
                carElement.innerHTML = `
                    <div class="car-info">
                        <h2>${car.Make} ${car.Model}</h2>
                        <p><strong>Year:</strong> ${car.Year}</p>
                        <p><strong>Condition:</strong> ${car.Condition}</p>
                    </div>
                `;
                catalogContainer.appendChild(carElement);
            });
        }
    } catch (error) {
        console.error("Error fetching search results:", error);
        const catalogContainer = document.getElementById('search-results');
        catalogContainer.innerHTML = `<p>Error fetching data: ${error.message}</p>`;
    }
}

// Викликаємо функцію для отримання результатів при завантаженні сторінки
if (document.getElementById('search-results')) {
    fetchSearchResults();
}


document.getElementById('contactForm').addEventListener('submit', function(event) {
    event.preventDefault();  // Зупиняємо стандартну відправку форми

    const formData = new FormData(this);

    // Створення AJAX-запиту
    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/submit', true);

    xhr.onload = function() {
        if (xhr.status === 200) {
            alert('Your message has been sent successfully!');
            document.getElementById('contactForm').reset();  // Очищаємо форму
        } else {
            alert('There was an error sending your message.');
        }
    };

    // Перетворення FormData у формат JSON
    const data = {};
    formData.forEach((value, key) => {
        data[key] = value;
    });

    // Відправляємо дані у вигляді JSON
    xhr.setRequestHeader('Content-Type', 'application/json');
    xhr.send(JSON.stringify(data));
});