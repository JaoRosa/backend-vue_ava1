import express from 'express';
import cors from 'cors';
import { Matricula, Curso } from './types';

const app = express();
app.use(cors());
app.use(express.json());

const cursos: Curso[] = [
  { id: 1, nome: 'Administração' },
  { id: 2, nome: 'Engenharia de Software' },
  { id: 3, nome: 'Design Gráfico' },
  { id: 4, nome: 'Ciência da Computação' }
];

const matriculas: Matricula[] = [];

app.get('/cursos', (_req, res) => {
  res.json(cursos);
});

function isValidEmail(email: string) {
  const re = /^(([^<>()[\]\\.,;:\s@\"]+(\.[^<>()[\]\\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\\.,;:\s@\"]+\.)+[^<>()[\]\\.,;:\s@\"]{2,})$/i;
  return re.test(email);
}

app.post('/matricula', (req, res) => {
  const body = req.body as Partial<Matricula> | undefined;
  if (!body) {
    return res.status(400).json({ error: 'Body ausente' });
  }

  const { nome, email, cursoId } = body as any;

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

  const matricula: Matricula = { nome: nome.trim(), email: email.trim(), cursoId };
  matriculas.push(matricula);

  return res.status(201).json({ message: 'Matrícula criada com sucesso', matricula });
});

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
