# TaskFlow

Aplicação web acadêmica para gerenciamento de tarefas pessoais com autenticação de usuários, prioridades e subtarefas.

## Tecnologias utilizadas

- **Frontend:** React, Vite, React Router, Bootstrap 5 (CDN), Fetch API
- **Backend:** Node.js, Express 5, JWT (`jsonwebtoken`), `bcryptjs`, `dotenv`, `cors`
- **Banco Relacional:** PostgreSQL com Prisma ORM
- **Banco Não Relacional:** MongoDB com Mongoose

## Responsabilidade dos bancos de dados

- **PostgreSQL (Prisma ORM):** armazena exclusivamente os usuários (`id`, `name`, `email`, `password` em hash e `createdAt`) para cadastro e autenticação.
- **MongoDB (Mongoose):** armazena as tarefas pessoais (`userId`, `title`, `description`, `priority`, `status`, `dueDate`, `createdAt`, `updatedAt`) e o array incorporado de subtarefas (`id`, `title`, `status`, `createdAt`).
- Não existe chave estrangeira física entre os dois bancos: a ligação lógica é feita pelo campo `userId` nas tarefas, obtido exclusivamente do JWT validado no servidor.

## Pré-requisitos

- Node.js (v18+ recomendado) e npm
- PostgreSQL em execução (com um banco criado, ex.: `taskflow`)
- MongoDB em execução (local ou Atlas)

## Variáveis de ambiente

Copie os arquivos de exemplo e preencha com valores locais válidos:

**`backend-api/.env`** (baseado em `backend-api/.env.example`):
```env
PORT=3000
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://usuario:senha@localhost:5432/taskflow?schema=public
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=substitua_por_uma_chave_secreta_segura
JWT_EXPIRES_IN=1d
```

**`frontend/.env`** (baseado em `frontend/.env.example`):
```env
VITE_API_URL=http://localhost:3000/api
```

## Instalação, configuração e execução

> **Windows PowerShell:** caso `npm` ou `npx` esteja bloqueado pela política de execução de scripts, utilize `npm.cmd` e `.\node_modules\.bin\prisma.cmd`.

### 1. Backend (`backend-api/`)
```powershell
cd backend-api
npm.cmd install
.\node_modules\.bin\prisma.cmd generate
.\node_modules\.bin\prisma.cmd migrate deploy
npm.cmd run dev
```

### 2. Frontend (`frontend/`)
```powershell
cd frontend
npm.cmd install
npm.cmd run dev
```

## Principais endpoints (`/api`)

### Autenticação (`/api/auth`)
- `POST /api/auth/register` — cadastra usuário (`name`, `email`, `password`)
- `POST /api/auth/login` — autentica e retorna token JWT + dados básicos do usuário
- `GET /api/auth/me` — retorna `{ id, name, email }` do usuário autenticado *(requer `Authorization: Bearer <token>`)*

### Tarefas e subtarefas (`/api/tasks`, todas protegidas por JWT)
- `POST /api/tasks` — cria tarefa (`title` obrigatório; `priority`: `LOW` | `MEDIUM` | `HIGH`; `status`: `PENDING` | `IN_PROGRESS` | `COMPLETED`)
- `GET /api/tasks` — lista tarefas do usuário autenticado
- `GET /api/tasks/:id` — consulta tarefa do usuário autenticado
- `PUT /api/tasks/:id` — atualiza dados da tarefa
- `DELETE /api/tasks/:id` — exclui tarefa
- `POST /api/tasks/:id/subtasks` — adiciona subtarefa (`title`)
- `PUT /api/tasks/:id/subtasks/:subtaskId` — edita `title` ou `status` (`PENDING` | `COMPLETED`) da subtarefa
- `DELETE /api/tasks/:id/subtasks/:subtaskId` — remove subtarefa

## Fluxo básico de teste

1. Acesse a URL do frontend (`http://localhost:5173`).
2. Clique em **Cadastre-se** (`/register`), crie uma conta e faça login em `/login`.
3. No **Dashboard** (`/`), confira os dados do usuário e o resumo inicial das tarefas.
4. Acesse **Tarefas** (`/tasks`), crie uma tarefa com prioridade e status, edite e teste a exclusão.
5. Abra **Subtarefas** em uma tarefa (`/tasks/:id`), adicione subtarefas, marque como concluídas, edite um título e exclua uma subtarefa.
6. Clique em **Sair** para encerrar a sessão no frontend.
