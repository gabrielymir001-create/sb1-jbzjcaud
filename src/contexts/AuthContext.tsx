import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  signIn: (phone: string, password: string) => Promise<void>;
  signUp: (password: string, cpf: string, phone: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Auth - Initial session:', session?.user?.id);
      setUser(session?.user ?? null);
      checkAdmin(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      console.log('Auth - State changed:', _event, session?.user?.id);
      setUser(session?.user ?? null);
      checkAdmin(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const checkAdmin = async (currentUser: User | null) => {
    if (!currentUser) {
      setIsAdmin(false);
      return;
    }

    const { data, error } = await supabase
      .from('user_profiles')
      .select('is_admin')
      .eq('id', currentUser.id)
      .maybeSingle();

    if (!error && data?.is_admin) {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
    }
  };

  const signIn = async (phone: string, password: string) => {
    const email = `${phone}@barbershop.local`;
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
  };

  const signUp = async (password: string, cpf: string, phone: string) => {
    const email = `${phone}@barbershop.local`;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          cpf: cpf,
          phone: phone,
        },
        emailRedirectTo: undefined,
      },
    });

    if (error) throw error;

    if (data.user) {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert({
          id: data.user.id,
          email: email,
          cpf: cpf,
          phone: phone,
        });

      if (profileError && !profileError.message.includes('duplicate')) {
        console.error('Error creating user profile:', profileError);
      }
    }
  };

  const signOut = async () => {
    setUser(null);
    setIsAdmin(false);
    try {
      await supabase.auth.signOut({ scope: 'local' });
    } catch (error) {
      console.error('Erro ao fazer logout:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAdmin, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
