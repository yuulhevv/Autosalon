const express = require('express');
const sql = require('mssql');

const app = express();

// Парсинг JSON
app.use(express.json());

const cors = require('cors');
app.use(cors());

// Конфігурація підключення до SQL Server
const config = {
    user: 'yuliahevalo',
    password: 'audi1707',
    server: 'localhost', 
    database: 'autosalon',
    options: {
        encrypt: false, 
        trustServerCertificate: true, 
    },
};

// Підключення до бази даних
sql.connect(config)
    .then(() => console.log('Connected to SQL Server'))
    .catch(err => console.error('Database connection failed:', err));


// Запуск сервера
const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});


// Маршрут для отримання всіх автомобілів
app.get('/api/cars', async (req, res) => {
    try {
        let pool = await sql.connect(config); // Підключення до бази даних
        let result = await pool.request().query('SELECT * FROM Cars'); // Запит на отримання всіх записів із таблиці Cars
        res.json(result.recordset); // Відправляємо результат клієнту
    } catch (err) {
        res.status(500).send(err.message); // Помилка сервера
    }
});

// Маршрут для отримання автомобіля за ID
app.get('/api/cars/:id', async (req, res) => {
    try {
        let carId = req.params.id; // Отримуємо ID автомобіля з параметрів запиту
        let pool = await sql.connect(config); // Підключення до бази даних
        let result = await pool.request() // Запит на отримання автомобіля за ID
            .input('CarID', sql.Int, carId)
            .query('SELECT * FROM Cars WHERE CarID = @CarID');
        res.json(result.recordset[0]); // Відправляємо результат клієнту
    } catch (err) {
        res.status(500).send(err.message); // Помилка сервера
    }
});

// Маршрут для створення нового автомобіля
app.post('/api/cars', async (req, res) => {
    try {
        let { make, model, year, price, quantity } = req.body; // Отримуємо дані з тіла запиту
        let pool = await sql.connect(config); // Підключення до бази даних
        let result = await pool.request() // Запит на вставку нового автомобіля
            .input('Make', sql.NVarChar, make)
            .input('Model', sql.NVarChar, model)
            .input('Year', sql.Int, year)
            .input('Price', sql.Decimal(10, 2), price)
            .input('Quantity', sql.Int, quantity)
            .query('INSERT INTO Cars (Make, Model, Year, Price, Quantity) VALUES (@Make, @Model, @Year, @Price, @Quantity)');
        res.status(201).send('Автомобіль успішно додано'); // Успішна відповідь
    } catch (err) {
        res.status(500).send(err.message); // Помилка сервера
    }
});

// Маршрут для оновлення інформації про автомобіль
app.put('/api/cars/:id', async (req, res) => {
    try {
        let carId = req.params.id; // Отримуємо ID автомобіля з параметрів запиту
        let { make, model, year, price, quantity } = req.body; // Отримуємо дані з тіла запиту
        let pool = await sql.connect(config); // Підключення до бази даних
        let result = await pool.request() // Запит на оновлення даних про автомобіль
            .input('CarID', sql.Int, carId)
            .input('Make', sql.NVarChar, make)
            .input('Model', sql.NVarChar, model)
            .input('Year', sql.Int, year)
            .input('Price', sql.Decimal(10, 2), price)
            .input('Quantity', sql.Int, quantity)
            .query('UPDATE Cars SET Make = @Make, Model = @Model, Year = @Year, Price = @Price, Quantity = @Quantity WHERE CarID = @CarID');
        res.send('Інформацію про автомобіль оновлено'); // Успішна відповідь
    } catch (err) {
        res.status(500).send(err.message); // Помилка сервера
    }
});

// Маршрут для видалення автомобіля
app.delete('/api/cars/:id', async (req, res) => {
    try {
        let carId = req.params.id; // Отримуємо ID автомобіля з параметрів запиту
        let pool = await sql.connect(config); // Підключення до бази даних
        let result = await pool.request() // Запит на видалення автомобіля
            .input('CarID', sql.Int, carId)
            .query('DELETE FROM Cars WHERE CarID = @CarID');
        res.send('Автомобіль успішно видалено'); // Успішна відповідь
    } catch (err) {
        res.status(500).send(err.message); // Помилка сервера
    }
});

//Маршрут GET /cars/:id – детальна інформація про авто
app.get('/cars/:id', async (req, res) => {
    try {
        let carId = req.params.id;
        let pool = await sql.connect(config);
        let result = await pool.request()
            .input('CarID', sql.Int, carId)
            .query('SELECT * FROM Cars WHERE CarID = @CarID');

        if (result.recordset.length === 0) {
            return res.status(404).send('Автомобіль не знайдено');
        }

        res.status(200).json(result.recordset[0]);
    } catch (err) {
        res.status(500).send('Помилка отримання інформації про автомобіль: ' + err.message);
    }
});

//Маршрут POST /booking – бронювання авто
app.post('/booking', async (req, res) => {
    try {
        const { carId, userId, startDate, endDate } = req.body;

        let pool = await sql.connect(config);
        await pool.request()
            .input('CarID', sql.Int, carId)
            .input('UserID', sql.Int, userId)
            .input('StartDate', sql.Date, startDate)
            .input('EndDate', sql.Date, endDate)
            .query(`
                INSERT INTO Bookings (CarID, UserID, StartDate, EndDate)
                VALUES (@CarID, @UserID, @StartDate, @EndDate)
            `);

        res.status(201).send('Бронювання успішно створено');
    } catch (err) {
        res.status(500).send('Помилка створення бронювання: ' + err.message);
    }
});

app.get('/cars', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request().query('SELECT * FROM Cars');
        res.status(200).json(result.recordset);
    } catch (err) {
        res.status(500).send('Помилка отримання списку автомобілів: ' + err.message);
    }
});

// Отримати унікальні марки автомобілів
app.get('/api/brands', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .query('SELECT DISTINCT Make FROM Cars ORDER BY Make');
        res.status(200).json(result.recordset);
    } catch (err) {
        res.status(500).send('Помилка отримання марок автомобілів: ' + err.message);
    }
});

// Отримати унікальні моделі для конкретної марки
app.get('/api/models', async (req, res) => {
    const brand = req.query.brand; // Марка авто
    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .input('Brand', sql.NVarChar, brand)
            .query('SELECT DISTINCT Model FROM Cars WHERE Make = @Brand ORDER BY Model');
        res.status(200).json(result.recordset);
    } catch (err) {
        res.status(500).send('Помилка отримання моделей: ' + err.message);
    }
});

// Отримати унікальні роки
app.get('/api/years', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        let result = await pool.request()
            .query('SELECT DISTINCT Year FROM Cars ORDER BY Year DESC');
        res.status(200).json(result.recordset);
    } catch (err) {
        res.status(500).send('Помилка отримання років: ' + err.message);
    }
});

// Отримати унікальні стани
app.get('/api/conditions', async (req, res) => {
    try {
        const conditions = ['new', 'used'];
        res.status(200).json(conditions);
    } catch (err) {
        res.status(500).send('Помилка отримання станів: ' + err.message);
    }
});

// Пошук автомобілів за критеріями
app.get('/search', async (req, res) => {
    try {
        const { brand, model, year, condition } = req.query;
        
        let query = 'SELECT * FROM Cars WHERE 1=1';
        let queryParams = [];

        if (brand) {
            query += ' AND Make = @brand';
            queryParams.push({ name: 'brand', value: brand });
        }

        if (model) {
            query += ' AND Model = @model';
            queryParams.push({ name: 'model', value: model });
        }

        if (year) {
            query += ' AND Year = @year';
            queryParams.push({ name: 'year', value: year });
        }

        if (condition) {
            query += ' AND Condition = @condition';
            queryParams.push({ name: 'condition', value: condition });
        }

        let pool = await sql.connect(config);
        let request = pool.request();
        queryParams.forEach(param => {
            request.input(param.name, sql.NVarChar, param.value);
        });

        let result = await request.query(query);
        res.status(200).json(result.recordset);
    } catch (err) {
        res.status(500).send('Помилка пошуку автомобілів: ' + err.message);
    }
});

app.get('/latest-cars', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        // Отримуємо останні три автомобілі за датою створення
        let result = await pool.request()
            .query('SELECT TOP 3 * FROM Cars ORDER BY CreatedAt DESC');

        console.log('Fetched latest cars:', result.recordset);
        res.json(result.recordset); // Відправляємо дані на клієнт
    } catch (err) {
        console.error('Error fetching latest cars:', err.message);
        res.status(500).send('Помилка отримання новинок: ' + err.message);
    }
});

app.get('/reviews', async (req, res) => {
    try {
        let pool = await sql.connect(config);
        // SQL query to fetch reviews, joining customers and cars for detailed info
        const query = `
            SELECT r.ReviewText, r.Rating, r.ReviewDate, 
                   CONCAT(c.FirstName, ' ', c.LastName) AS CustomerName, 
                   ca.Model
            FROM reviews r
            JOIN customers c ON r.CustomerID = c.CustomerID
            JOIN cars ca ON r.CarID = ca.CarID
            ORDER BY r.ReviewDate DESC
        `;
        
        let result = await pool.request().query(query);
        res.json(result.recordset); // Return the reviews to the client
    } catch (err) {
        console.error('Error fetching reviews:', err);
        res.status(500).send('Error fetching reviews');
    }
});

app.post('/submit', async (req, res) => {
    const { firstName, lastName, email, message } = req.body;

    try {
        let pool = await sql.connect(config);

        // Вставка користувача в таблицю User
        let result = await pool.request()
            .input('FirstName', sql.NVarChar, firstName)
            .input('LastName', sql.NVarChar, lastName)
            .input('Email', sql.NVarChar, email)
            .query('INSERT INTO User (first_name, last_name, email) VALUES (@FirstName, @LastName, @Email); SELECT SCOPE_IDENTITY() AS userId');

        const userId = result.recordset[0].userId; // Отримуємо ID останнього вставленого користувача

        // Вставка повідомлення в таблицю Message
        await pool.request()
            .input('UserId', sql.Int, userId)
            .input('Message', sql.NVarChar, message)
            .query('INSERT INTO Message (user_id, message) VALUES (@UserId, @Message)');

        console.log('Message sent successfully');
        res.status(200).send('Message sent successfully');
    } catch (err) {
        console.error('Error processing your request:', err);
        res.status(500).send('Error processing your request');
    }
});


const path = require('path');

// Налаштування обслуговування статичних файлів
app.use(express.static(path.join(__dirname, 'public')));