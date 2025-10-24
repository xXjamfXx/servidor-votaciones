const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Conectar a MongoDB
mongoose.connect(process.env.MONGODB_URI)
.then(() => console.log('✅ Conectado a MongoDB'))
.catch(err => console.error('❌ Error MongoDB:', err));

// Modelo de Delegado
const delegadoSchema = new mongoose.Schema({
    nombre: String,
    departamento: String,
    comision: String,
    votos: { type: Number, default: 0 },
    enlace: String
});

const Delegado = mongoose.model('Delegado', delegadoSchema);

// RUTAS DE LA API
app.get('/api/hola', (req, res) => {
    res.json({ mensaje: '¡Hola! El servidor está funcionando 🎉' });
});

app.get('/api/delegados', async (req, res) => {
    try {
        const delegados = await Delegado.find();
        res.json({ 
            success: true, 
            data: delegados,
            total: delegados.length 
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/delegados/departamento/:depto', async (req, res) => {
    try {
        const delegados = await Delegado.find({ 
            departamento: req.params.depto 
        });
        res.json({ 
            success: true, 
            data: delegados,
            departamento: req.params.depto
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Poblar la base de datos con tus delegados
app.post('/api/poblar-datos', async (req, res) => {
    try {
        await Delegado.deleteMany({});
        
        const delegadosArray = [];
        for (const [departamento, delegados] of Object.entries({
            "Antioquia": [
                { nombre: "Beatriz Elena Quesada Cuesta", comision: "COMISIÓN QUINTA", votos: 0 },
                { nombre: "Fulgencia Serna Chaverra", comision: "COMISIÓN SEGUNDA", votos: 0 }
            ],
            "Bogotá D.C.": [
                { nombre: "Anyela María Guanga Marquinez", comision: "COMISIÓN SEXTA", votos: 0 }
            ]
            // Agrega aquí TODOS tus departamentos y delegados
        })) {
            delegados.forEach(delegado => {
                delegadosArray.push({
                    nombre: delegado.nombre,
                    departamento: departamento,
                    comision: delegado.comision,
                    votos: delegado.votos,
                    enlace: delegado.enlace
                });
            });
        }
        
        await Delegado.insertMany(delegadosArray);
        
        res.json({
            success: true,
            message: `Base de datos poblada con ${delegadosArray.length} delegados`
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});