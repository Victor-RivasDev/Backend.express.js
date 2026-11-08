require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');

const fs = require('fs');
const path = require('path');
const { error } = require('console');
const userFilePath = path.join(__dirname, 'users.json');

const app = express();
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true}));


const PORT = process.env.PORT || 3000;
app.get('/', (req, res) =>
{
    res.send(`
        <h1>Bienvenido a mi API REST</h1> 
        <p>para mas informacion sobre mis servicios visite <a href="https://github.com/Victor-RivasDev">https://github.com/Victor-RivasDev</a></p>
        <p>La aplicacion corre en el puerto: ${PORT}... Gracias por visitarnos!!😮😮</p>
    `)
});

app.get('/users/:id', (req, res)=>{
    const userId = req.params.id;
    res.send(`<h1>Mostrando usuario con ID: ${userId}</h1>`);
})

app.get('/search', (req, res) =>{
    const terms = req.query.termino || 'No especificado';
    const category = req.query.categoria || 'Todas';

    res.send(`
        <h1>Resultados de Busqueda:</h1> 
        <p>Término: ${terms}</p>
        <p>Categoria: ${category} </p> 
        `);
});

app.post('/form', (req, res)=>{
    const name = req.body.name || 'Anónimo';
    const email = req.body.email || 'No proporcionado';
    res.json({
        message: 'Datos recibido',
        data:{
            name,
            email
        }

    })
});
app.post('/api/data', (req,res )=>{
    const data = req.body;
    if (!data || Object.keys(data).length === 0){
        return res.status(400).json({ error: 'No se recibieron datos'});
    }
    res.status(201).json({
        message:'datos recibidos correctamente',
        data
    });
});

app.get('/users', (req, res)=>{
    fs.readFile(userFilePath, 'utf-8', (err, data)=>{
        if (err){
            return res.status(500).json({error:'Error con la conexion de datos.'})
        }
        const users = JSON.parse(data);
        res.json(users);
    })
});

app.post('/users', (req, res) => {
    const { name, email, password } = req.body;

    // 1. Validar que los campos requeridos estén presentes y no estén vacíos
    if (!name || !email || !password) {
        return res.status(400).json({ 
            error: 'Faltan campos obligatorios: name, email y password son requeridos.' 
        });
    }

    fs.readFile(userFilePath, 'utf-8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Error con la conexión de datos.' });
        }

        let users = [];
        try {
            // Manejar por si el archivo está vacío inicialmente
            users = data ? JSON.parse(data) : [];
        } catch (parseError) {
            return res.status(500).json({ error: 'Error al procesar los datos de usuarios.' });
        }

        // 2. Validar si el correo ya existe en el archivo
        const userExists = users.some(user => user.email === email);
        if (userExists) {
            return res.status(409).json({ error: 'El correo electrónico ya se encuentra registrado.' });
        }

        // 3. Crear el nuevo usuario (añadiendo un ID único básico)
        const newUser = {
            id: Date.now().toString(),
            name,
            email,
            password // Nota: En producción siempre debes hashear las contraseñas (ej. con bcrypt)
        };

        users.push(newUser);

        fs.writeFile(userFilePath, JSON.stringify(users, null, 2), (err) => {
            if (err) {
                return res.status(500).json({ error: 'Error al guardar el usuario.' });
            }
            res.status(201).json(newUser);
        });
    });
});


app.put('/users/:id', (req, res)=>{
    const userId = parseInt(req.params.id, 10)
    const updateUser = req.body;

    fs.readFile(userFilePath, 'utf-8', (err, data)=>{
        if (err){
            return res.status(500).json({error: 'Error con conexion de datos.'})
        }
        let users = JSON.parse(data);
        users = users.map(user => (user.id === userId ? {...user, ...updateUser } : user));
        fs.writeFile(userFilePath, JSON.stringify(users, null, 2), (err)=>{
            return res.status(500).json({error: 'Error al actualizar el usuario'});
        });
        res.json(updateUser);     
    })
})
app.listen(PORT, () =>{
    console.log(`Servidor: http://localhost:${PORT}`)
});
