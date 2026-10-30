require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');

const fs = require('fs');
const path = require('path');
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

});


app.listen(PORT, () =>{
    console.log(`Servidor: http://localhost:${PORT}`)
});
