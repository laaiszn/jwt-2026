import express, { type Request, type Response } from 'express';
import PessoaController from './controller/PessoaController.js';
import UsuarioController from './controller/UsuarioController.js';
import { Auth } from './middleware/Auth.js';

const router = express.Router();

// Rotas públicas: não exigem JWT.
router.get('/', (_req: Request, res: Response) => res.send('Hello World!'));
router.post('/api/login', Auth.validacaoUsuario);
router.post('/api/usuarios', UsuarioController.cadastrar);

// Rotas privadas: o primeiro middleware verifica o JWT.
router.get('/api/protegido', Auth.verifyToken, Auth.permitirRoles('user', 'admin'),
    (_req: Request, res: Response) => res.send('Rota protegida: acesso autorizado'));

router.get('/api/pessoas', Auth.verifyToken,
    Auth.permitirRoles('user', 'admin'), PessoaController.todos);

// Somente admin pode listar contas de usuário.
router.get('/api/usuarios', Auth.verifyToken,
    Auth.permitirRoles('admin'), UsuarioController.todos);

export { router };