import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const adminPhone = '11999999999';
    const adminPassword = 'Admin@123';
    const adminEmail = `${adminPhone}@barbershop.local`;
    const adminCpf = '00000000000';

    const { data: existingUser } = await supabaseAdmin.auth.admin.listUsers();
    const userExists = existingUser?.users?.find(u => u.email === adminEmail);

    if (userExists) {
      const { error: updateError } = await supabaseAdmin.auth.admin.updateUserById(
        userExists.id,
        {
          app_metadata: { role: 'admin' },
          user_metadata: { phone: adminPhone, cpf: adminCpf },
        }
      );

      if (updateError) throw updateError;

      return new Response(
        JSON.stringify({
          success: true,
          message: 'Usuário admin já existe e foi atualizado!',
          credentials: {
            phone: adminPhone,
            password: 'Senha não foi alterada',
            note: 'Use a senha existente para fazer login',
          },
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      phone: adminPhone,
      phone_confirm: true,
      app_metadata: { role: 'admin' },
      user_metadata: { phone: adminPhone, cpf: adminCpf },
    });

    if (createError) throw createError;

    const { error: profileError } = await supabaseAdmin
      .from('user_profiles')
      .insert({
        id: newUser.user.id,
        email: adminEmail,
        cpf: adminCpf,
        phone: adminPhone,
      });

    if (profileError && profileError.code !== '23505') {
      console.error('Error creating profile:', profileError);
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Usuário admin criado com sucesso!',
        credentials: {
          phone: adminPhone,
          password: adminPassword,
          note: 'IMPORTANTE: Altere a senha após o primeiro login!',
        },
      }),
      {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error creating admin:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});