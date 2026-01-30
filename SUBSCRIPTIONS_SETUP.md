# Sistema de Assinaturas - Instruções de Configuração

## Visão Geral

Este documento descreve o sistema de assinaturas mensais da barbearia que foi implementado. O sistema permite que clientes assinem planos mensais e o administrador gerencie pagamentos e visitas.

## Planos Disponíveis

1. **Plano Cabelo** - R$ 100/mês
   - Cortes de cabelo à vontade durante 30 dias

2. **Plano Cabelo e Barba** - R$ 200/mês
   - Cortes de cabelo e barba à vontade durante 30 dias

## Funcionalidades

### Para Clientes:
- Visualizar planos disponíveis na página inicial
- Assinar planos (requer login)
- Aguardar confirmação de pagamento pelo administrador

### Para Administradores:
- Nova aba "Assinaturas" no painel admin
- Marcar assinaturas como pagas
- Sistema define automaticamente:
  - Data de pagamento
  - Data de início da assinatura
  - Data de término (30 dias após início)
- Registrar até 4 visitas do cliente
- Visualizar histórico completo de cada assinatura

## Configuração do Banco de Dados

**IMPORTANTE**: Para que o sistema funcione, você precisa aplicar a seguinte migração SQL no seu banco de dados Supabase:

### SQL Migration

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

### Como Aplicar a Migration

1. Acesse o [Dashboard do Supabase](https://supabase.com/dashboard)
2. Selecione seu projeto
3. Vá em "SQL Editor" no menu lateral
4. Cole o SQL acima
5. Clique em "Run" para executar

## Estrutura da Tabela

| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | uuid | ID único da assinatura |
| user_id | uuid | ID do usuário (referência para auth.users) |
| plan_type | text | Tipo do plano: 'cabelo' ou 'cabelo_barba' |
| price | numeric | Valor do plano: 100 ou 200 |
| is_paid | boolean | Status do pagamento |
| paid_at | timestamptz | Data e hora do pagamento |
| start_date | timestamptz | Data de início da assinatura |
| end_date | timestamptz | Data de término da assinatura (30 dias) |
| visit_date_1 | timestamptz | Data da primeira visita |
| visit_date_2 | timestamptz | Data da segunda visita |
| visit_date_3 | timestamptz | Data da terceira visita |
| visit_date_4 | timestamptz | Data da quarta visita |
| created_at | timestamptz | Data de criação do registro |
| updated_at | timestamptz | Data da última atualização |

## Fluxo de Uso

1. **Cliente assina um plano**:
   - Cliente clica em "Assinar Agora" na página inicial
   - Sistema cria registro com `is_paid = false`
   - Cliente aguarda confirmação

2. **Admin confirma pagamento**:
   - Admin acessa aba "Assinaturas"
   - Clica em "Marcar como Pago"
   - Sistema automaticamente:
     - Define `is_paid = true`
     - Registra `paid_at` com data/hora atual
     - Define `start_date` como data atual
     - Define `end_date` como 30 dias após `start_date`

3. **Cliente visita a barbearia**:
   - Admin registra a visita clicando em "Marcar Visita"
   - Sistema registra data e hora da visita
   - Admin pode limpar uma visita se necessário (botão X)

## Componentes Criados

- `SubscriptionsManager.tsx` - Gerenciamento de assinaturas no admin
- Atualização em `Services.tsx` - Cards de assinatura na página inicial
- Atualização em `AdminDashboard.tsx` - Nova aba de assinaturas

## Segurança (RLS)

O sistema utiliza Row Level Security (RLS) do Supabase:
- Clientes só podem ver suas próprias assinaturas
- Clientes podem criar assinaturas
- Apenas admins podem atualizar e deletar assinaturas
- Apenas admins podem ver todas as assinaturas
