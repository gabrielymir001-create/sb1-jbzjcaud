# Credenciais do Administrador

## Usuário Admin Criado com Sucesso!

O usuário admin foi criado e está pronto para uso:

### Credenciais de Login

```
Telefone: 62993238236
Senha: [Use a senha que você já cadastrou para este telefone]
```

### Como Acessar o Painel Admin

1. Acesse a aplicação
2. Faça login com o telefone: **62993238236**
3. Use a senha que você já tinha cadastrado
4. Após o login, acesse: **/admin**
5. Você verá o painel administrativo completo!

### Funcionalidades Disponíveis

- Visualizar todos os agendamentos
- Editar agendamentos (data, hora, status, serviços)
- Excluir agendamentos
- Gerenciar status (Pendente, Confirmado, Concluído, Cancelado)
- Ver valor total de cada agendamento

### Criar Novos Admins

Se quiser tornar outro usuário admin, execute este SQL no Supabase:

```sql
UPDATE auth.users
SET raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'::jsonb
WHERE email = 'email_do_usuario@exemplo.com';
```

Acesse: https://supabase.com/dashboard/project/ksxdnkigrqtdqbicifjl/sql/new

### Segurança

- Apenas usuários com role "admin" podem acessar /admin
- Usuários comuns são automaticamente redirecionados
- Mantenha suas credenciais seguras!

---

**Pronto para usar! Faça login e acesse /admin** 🎉
