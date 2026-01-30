# ⚠️ IMPORTANTE - Aplicar Migração SQL

## Ação Necessária

Para que o sistema de assinaturas funcione, você precisa **aplicar uma migração SQL no banco de dados Supabase**.

## Passo a Passo

### 1. Acesse o Dashboard do Supabase
Abra este link no seu navegador:
```
https://supabase.com/dashboard/project/ksxdnkigrqtdqbicifjl/sql
```

### 2. Cole o SQL Abaixo

Copie TODO o código SQL abaixo e cole no editor SQL do Supabase:

```sql
-- Criar tabela de assinaturas
CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  plan_type text NOT NULL CHECK (plan_type IN ('cabelo', 'cabelo_barba')),
  price numeric NOT NULL CHECK (price IN (100, 200)),
  is_paid boolean DEFAULT false NOT NULL,
  paid_at timestamptz,
  start_date timestamptz,
  end_date timestamptz,
  visit_date_1 timestamptz,
  visit_date_2 timestamptz,
  visit_date_3 timestamptz,
  visit_date_4 timestamptz,
  created_at timestamptz DEFAULT now() NOT NULL,
  updated_at timestamptz DEFAULT now() NOT NULL
);

-- Habilitar RLS
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Política: Usuários podem ver suas próprias assinaturas
DROP POLICY IF EXISTS "Users can view own subscriptions" ON subscriptions;
CREATE POLICY "Users can view own subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Política: Admins podem ver todas as assinaturas
DROP POLICY IF EXISTS "Admins can view all subscriptions" ON subscriptions;
CREATE POLICY "Admins can view all subscriptions"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Política: Usuários podem criar suas próprias assinaturas
DROP POLICY IF EXISTS "Users can create own subscriptions" ON subscriptions;
CREATE POLICY "Users can create own subscriptions"
  ON subscriptions FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Política: Admins podem atualizar todas as assinaturas
DROP POLICY IF EXISTS "Admins can update all subscriptions" ON subscriptions;
CREATE POLICY "Admins can update all subscriptions"
  ON subscriptions FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Política: Admins podem deletar assinaturas
DROP POLICY IF EXISTS "Admins can delete subscriptions" ON subscriptions;
CREATE POLICY "Admins can delete subscriptions"
  ON subscriptions FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_profiles
      WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_admin = true
    )
  );

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_is_paid ON subscriptions(is_paid);
CREATE INDEX IF NOT EXISTS idx_subscriptions_end_date ON subscriptions(end_date);
```

### 3. Execute o SQL

Clique no botão **"Run"** ou pressione **Ctrl+Enter** para executar o SQL.

### 4. Verifique o Sucesso

Se tudo funcionar, você verá uma mensagem de sucesso. Agora o sistema de assinaturas está pronto para uso!

## O que Este SQL Faz?

- ✅ Cria a tabela `subscriptions` com todos os campos necessários
- ✅ Configura segurança (RLS) para proteger os dados
- ✅ Define políticas de acesso (clientes veem só suas assinaturas, admins veem tudo)
- ✅ Cria índices para melhorar a performance

## Precisa de Ajuda?

Se encontrar algum erro ao executar o SQL, compartilhe a mensagem de erro comigo!
