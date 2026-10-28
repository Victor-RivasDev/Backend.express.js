require('dotenv').config();
const express = require('express');
const app = express();

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) =>
{
    res.send(`
        <h1>Bienvenido a mi API REST</h1> 
        <p>para mas informacion sobre mis servicios visite <a href="https://github.com/Victor-RivasDev">https://github.com/Victor-RivasDev</a></p>
        <p>La aplicacion corre en el puerto: ${PORT}... Gracias por visitarnos!!😮😮</p>
    `)
});

app.listen(PORT, () =>{
    console.log(`Servidor: http://localhost:${PORT}`)
});
