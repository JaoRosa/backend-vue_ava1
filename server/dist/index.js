"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
const cursos = [
    { id: 1, nome: 'Administração' },
    { id: 2, nome: 'Engenharia de Software' },
    { id: 3, nome: 'Design Gráfico' },
    { id: 4, nome: 'Ciência da Computação' }
];
const matriculas = [];
app.get('/cursos', (_req, res) => {
    res.json(cursos);
});
function isValidEmail(email) {
    const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
    return re.test(email);
}
app.post('/matricula', (req, res) => {
    const body = req.body;
    if (!body) {
        return res.status(400).json({ error: 'Body ausente' });
    }
    const { nome, email, cursoId } = body;
    // Validações básicas
    if (!nome || typeof nome !== 'string' || nome.trim().length < 3) {
        return res.status(400).json({ error: 'Nome inválido (mínimo 3 caracteres)' });
    }
    if (!email || typeof email !== 'string' || !isValidEmail(email)) {
        return res.status(400).json({ error: 'Email inválido' });
    }
    if (cursoId === undefined || typeof cursoId !== 'number' || !cursos.find(c => c.id === cursoId)) {
        return res.status(400).json({ error: 'Curso inválido' });
    }
    const matricula = { nome: nome.trim(), email: email.trim(), cursoId };
    matriculas.push(matricula);
    return res.status(201).json({ message: 'Matrícula criada com sucesso', matricula });
});
const PORT = process.env.PORT ? Number(process.env.PORT) : 3001;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
