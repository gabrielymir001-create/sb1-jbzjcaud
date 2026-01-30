# Configuração do Sistema de Agendamento - Mineiro Baber's

## Configuração da Autenticação Google

Para habilitar o login com Google, siga estes passos:

### 1. Configurar Google OAuth no Google Cloud Console

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/)
2. Crie um novo projeto ou selecione um existente
3. Vá para "APIs & Services" > "Credentials"
4. Clique em "Create Credentials" > "OAuth client ID"
5. Selecione "Web application"
6. Configure as URLs autorizadas:
   - **Authorized JavaScript origins**: Adicione a URL do seu Supabase
   - **Authorized redirect URIs**: Adicione `https://[SEU-PROJECT-ID].supabase.co/auth/v1/callback`
7. Copie o **Client ID** e **Client Secret**

### 2. Configurar no Supabase

1. Acesse o [Dashboard do Supabase](https://supabase.com/dashboard)
2. Selecione seu projeto
3. Vá para "Authentication" > "Providers"
4. Encontre "Google" e clique em "Enable"
5. Cole o **Client ID** e **Client Secret** do Google
6. Salve as configurações

### 3. Criar Usuário Administrador

Por padrão, todos os usuários que fizerem login serão clientes regulares. Para tornar um usuário administrador:

1. No Dashboard do Supabase, vá para "Authentication" > "Users"
2. Encontre o usuário que deseja tornar admin
3. Clique no usuário para editar
4. Na seção "User Metadata", clique em "Raw JSON"
5. Adicione o seguinte no campo `raw_app_meta_data`:

```json
{
  "role": "admin"
}
```

6. Salve as alterações

## Funcionalidades do Sistema

### Para Clientes:
- Login obrigatório com conta Google
- Seleção de múltiplos serviços
- Visualização do valor total em tempo real
- Escolha de data e horário
- Adição de observações opcionais

### Para Administradores:
- Acesso ao painel administrativo via botão "Admin" no header
- Visualização de todos os agendamentos
- Edição completa de agendamentos:
  - Alterar data e horário
  - Modificar serviços selecionados
  - Atualizar status (Pendente, Confirmado, Concluído, Cancelado)
- Exclusão de agendamentos
- Valor total calculado automaticamente

## Status dos Agendamentos

- **Pendente**: Agendamento criado, aguardando confirmação
- **Confirmado**: Agendamento confirmado pelo estabelecimento
- **Concluído**: Serviço foi realizado
- **Cancelado**: Agendamento cancelado

## Suporte

Para qualquer dúvida sobre configuração, consulte a documentação do Supabase:
- [Supabase Auth](https://supabase.com/docs/guides/auth)
- [Google OAuth](https://supabase.com/docs/guides/auth/social-login/auth-google)
