# Configuração do Supabase

## IMPORTANTE: Desabilitar Confirmação de Email

Por padrão, o Supabase requer confirmação de email para novos usuários. Isso causa o erro de "60 segundos" quando você tenta se cadastrar.

### Como Desabilitar a Confirmação de Email:

1. Acesse o Dashboard do Supabase: https://supabase.com/dashboard

2. Selecione seu projeto (ksxdnkigrqtdqbicifjl)

3. No menu lateral, clique em **Authentication** → **Providers**

4. Clique em **Email**

5. **DESABILITE** a opção **"Enable email confirmations"** (ou "Confirm email")

6. Salve as alterações

### Resultado:

Após desabilitar a confirmação de email:
- Os usuários poderão se cadastrar e fazer login imediatamente
- Não haverá mais o erro de rate limit (60 segundos)
- O cadastro funcionará normalmente

## Alternativa (se quiser manter confirmação de email):

Se você preferir manter a confirmação de email habilitada:

1. Configure um provedor de email (SMTP) nas configurações de Authentication
2. Os usuários receberão um email para confirmar a conta
3. Só poderão fazer login após confirmar o email

**Nota:** Para desenvolvimento local, é mais prático desabilitar a confirmação de email.
