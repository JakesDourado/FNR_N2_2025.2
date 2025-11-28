

# Cuida !!!

## Visão Geral

Sistema web para agendamento de serviços, com backend em Node.js/Express e frontend em React/TypeScript, persistindo dados em SQLite via sql.js. O projeto segue arquitetura separada (frontend/backend) e utiliza Material UI para interface e Axios para requisições HTTP.

### Principais Ferramentas e Tecnologias
- **Backend:** Node.js, Express, sql.js (SQLite), CORS
- **Frontend:** React, TypeScript, Vite, Material UI, Axios
- **Banco de Dados:** SQLite (arquivo em `backend/data/appointments.sqlite`)

## Instalação e Execução

**Pré-requisito:** Node.js 18+ instalado.

1. **Clone o repositório e acesse a pasta do projeto.**

2. **Abra dois terminais:**

#### Backend
```powershell
cd backend
npm install
npm start
```
O backend ficará disponível em: http://localhost:4000

#### Frontend
```powershell
cd frontend
npm install
npm start
```
O frontend ficará disponível em: http://localhost:5173

## Como o sistema funciona
- O backend expõe uma API REST para CRUD de clientes, serviços, colaboradores e agendamentos.
- O frontend consome essa API e apresenta telas para cada módulo, seguindo padrões de CRUD.
- Todos os dados são persistidos em um banco SQLite local.

## Arquitetura Resumida
- **Separação clara:** frontend (interface e lógica de usuário) e backend (API e persistência).
- **Comunicação:** HTTP (Axios) entre frontend e backend.
- **Banco:** SQLite acessado via sql.js no backend.
- **UI:** Material UI para componentes visuais e feedback ao usuário.

## Observações
- Para visualizar o banco, utilize o DB Browser for SQLite ou a CLI `sqlite3`.
- Para alterar a porta do backend, defina a variável de ambiente `PORT` antes de iniciar.

---





# Características e Padrões do Sistema

- Cada tela que representa um CRUD deve apresentar uma área para inserir as informações com um botão de Salvar.
- Na mesma tela, deve existir uma lista com todos os registros realizados, contendo ícones de Editar e Excluir em cada linha.
- Cada ação realizada deve apresentar um alerta informando o resultado da operação.
- Todas as informações inseridas, editadas ou excluídas devem ser persistidas no banco de dados.

## [US1] Cadastro de Cliente

Como recepcionista, quero cadastrar o cliente para realizar o agendamento em outro momento.

Critérios de Aceitação:
- A tela deve conter campos para inserir nome completo, e-mail e telefone.
- A tela deve exibir uma tabela com a lista de clientes cadastrados, incluindo os ícones de editar e excluir para cada registro.
- Cada ação realizada deve exibir um alerta de sucesso.

Regras de Negócio:
- O campo de e-mail deve ser do tipo email.
- Todos os campos são obrigatórios.
- O campo de telefone deve ter no máximo 11 caracteres para atender ao padrão de número de celular.
- Ao clicar no ícone de editar, os dados do cliente devem retornar para os campos de cadastro, permitindo a edição. Após salvar, deve apresentar uma mensagem confirmando a edição.
- Ao clicar no ícone de lixeira, o registro deve ser excluído e um alerta deve informar a confirmação da exclusão.

## [US2] Cadastro de Serviço

Como administrador e dono da empresa, quero cadastrar os serviços existentes para vinculá-los às necessidades dos clientes.

Critérios de Aceitação:
- A tela deve conter campos para inserir Nome do serviço e Descrição.
- Deve existir uma tabela listando todos os serviços cadastrados, com ícones de editar e excluir.
- Cada ação realizada deve apresentar um alerta de sucesso.

Regras de Negócio:
- Apenas o campo Nome do serviço é obrigatório.
- Ao clicar em editar, os dados devem retornar aos campos para permitir a alteração, apresentando mensagem de sucesso ao salvar.
- No ícone de excluir, o item deve ser removido e um alerta deve confirmar a exclusão.

## [US3] Cadastro de Colaborador (Prestador de Serviço)

Como administrador e dono da empresa, quero cadastrar os dados dos prestadores de serviço, para que esses colaboradores possam executar os serviços no cliente.

Critérios de Aceitação:
- A tela deve conter campos para inserir Nome do colaborador, Função, Telefone e E-mail.
- A tabela deve listar todos os colaboradores cadastrados, exibindo todos os dados e ícones de editar e excluir.
- Cada ação realizada deve apresentar um alerta de sucesso.

Regras de Negócio:
- Todos os campos são obrigatórios.
- O campo telefone deve aceitar apenas números e ter no máximo 11 caracteres.
- O campo e-mail deve ser do tipo email.
- No ícone de editar, os dados devem retornar para os campos de cadastro e, ao salvar, deve aparecer a mensagem de sucesso.
- No ícone de excluir, ao clicar na lixeira, os dados devem ser excluídos visualmente e também do banco de dados.

## [US4] Agendamento

Como recepcionista, quero realizar o agendamento dos clientes para controlar a agenda entre cliente, serviço e colaborador.

Critérios de Aceitação:
- A tela deve apresentar selects para Cliente, Serviço e Colaborador, além dos campos de Data e Hora.
- Todos os campos são obrigatórios.
- Deve existir uma tabela com a lista de agendamentos, contendo as ações de editar e excluir.
- Deve existir um campo de filtro de data para pesquisa dos agendamentos.

Regras de Negócio:
- O select Cliente deve retornar os clientes previamente cadastrados. Este campo não deve permitir digitação manual.
- O select Serviço deve retornar todos os serviços cadastrados.
- O select Colaborador deve retornar todos os colaboradores cadastrados.
- A data só pode ser selecionada a partir da data atual; não é permitido escolher datas anteriores.
- O campo hora deve permitir seleção apenas em intervalos de 30 minutos (não são permitidos horários quebrados).
- Um colaborador não pode ter dois agendamentos no mesmo dia e horário. Caso tentem cadastrar, deve exibir mensagem informando conflito.
- Um cliente não pode ter agendamento duplicado com o mesmo colaborador no mesmo dia e horário.
- Um cliente não pode ter dois agendamentos no mesmo horário. Se isso ocorrer, deve ser exibido alerta informando que essa agenda já existe.
- Na função de editar, as informações devem retornar para os campos de cadastro e, ao salvar, deve aparecer mensagem de sucesso.
- Na função de excluir, deve aparecer uma mensagem perguntando se deseja realmente excluir; ao confirmar, deve aparecer mensagem informando que foi excluído com sucesso.
- No filtro de data, ao selecionar uma data, a lista deve exibir somente os agendamentos relacionados à data filtrada.
