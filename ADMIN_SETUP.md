# Como Criar o Usuário Administrador

O sistema de administração está pronto e funcionando! Agora você precisa criar o usuário administrador.

## Passo 1: Criar o Usuário Admin

### Opção 1: Via Interface da Aplicação (Recomendado)

1. Acesse a página de **Login/Cadastro** da aplicação
2. Clique em **"Cadastrar"**
3. Preencha os dados:
   - **Telefone**: `11999999999` (ou o número que preferir)
   - **Senha**: `admin123` (ou a senha que preferir)
   - **CPF**: `00000000000` (ou um CPF válido)
4. Clique em **"Criar Conta"**
5. Anote o telefone e senha escolhidos!

### Opção 2: Via SQL Editor do Supabase

Se preferir criar via SQL:

1. Acesse: https://supabase.com/dashboard/project/ksxdnkigrqtdqbicifjl/sql/new

2. Cole e execute este SQL (ajuste telefone e senha conforme necessário):

```sql
-- Crie o usuário primeiro através da aplicação usando o cadastro normal
-- Depois execute este SQL para torná-lo admin:

UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
WHERE email = '11999999999@barbershop.local';
```

**IMPORTANTE:** Substitua `11999999999` pelo número de telefone que você cadastrou.

## Passo 2: Acessar o Painel Admin

1. Faça login com o telefone e senha do admin
2. Acesse: `/admin` na URL da aplicação
3. Você verá o painel administrativo completo!

## Funcionalidades do Painel Admin

### Visualizar Agendamentos
- Veja todos os agendamentos em cards organizados
- Informações completas: cliente, telefone, data, hora, serviços e valor

### Editar Agendamentos
- Clique no botão azul (ícone de lápis)
- Altere:
  - Data e horário
  - Status (Pendente, Confirmado, Concluído, Cancelado)
  - Serviços contratados
- O valor total é atualizado automaticamente

### Excluir Agendamentos
- Clique no botão vermelho (ícone de lixeira)
- Confirme a exclusão

### Status dos Agendamentos
- **Pendente** (amarelo): Aguardando confirmação
- **Confirmado** (verde): Cliente confirmou presença
- **Concluído** (azul): Serviço realizado
- **Cancelado** (vermelho): Agendamento cancelado

## Segurança

- Apenas usuários com role "admin" podem acessar `/admin`
- Usuários comuns são redirecionados para a página inicial
- Sempre altere a senha padrão após o primeiro acesso!

## Credenciais Padrão Sugeridas

```
Telefone: 11999999999
Senha: admin123
CPF: 00000000000
```

**ATENÇÃO:** Altere estas credenciais após o primeiro acesso por segurança!
