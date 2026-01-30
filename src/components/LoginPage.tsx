import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Navigate } from 'react-router-dom';
import { LogIn, UserPlus, Lock, CreditCard, Phone, Scissors, Sparkles, Clock } from 'lucide-react';

export default function LoginPage() {
  const { user, loading, signIn, signUp } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [password, setPassword] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-800 to-amber-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-amber-500 mx-auto mb-4"></div>
          <p className="text-white text-xl font-light">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!loading && user) {
    return <Navigate to="/" replace />;
  }

  const formatCPF = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }
    return value;
  };

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    setCpf(formatted);
  };

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      if (numbers.length <= 10) {
        return numbers
          .replace(/(\d{2})(\d)/, '($1) $2')
          .replace(/(\d{4})(\d)/, '$1-$2');
      }
      return numbers
        .replace(/(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');
    }
    return value;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhone(e.target.value);
    setPhone(formatted);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsSubmitting(true);

    try {
      const phoneNumbers = phone.replace(/\D/g, '');

      if (phoneNumbers.length < 10 || phoneNumbers.length > 11) {
        setError('Telefone deve conter 10 ou 11 dígitos');
        setIsSubmitting(false);
        return;
      }

      if (isLogin) {
        await signIn(phoneNumbers, password);
      } else {
        const cpfNumbers = cpf.replace(/\D/g, '');

        if (cpfNumbers.length !== 11) {
          setError('CPF deve conter 11 dígitos');
          setIsSubmitting(false);
          return;
        }

        await signUp(password, cpfNumbers, phoneNumbers);
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Ocorreu um erro. Tente novamente.';

      if (errorMessage.includes('Signups not allowed')) {
        setError('Cadastros estão desabilitados. Entre em contato com o administrador.');
      } else if (errorMessage.includes('rate_limit') || errorMessage.includes('60 seconds')) {
        setError('Muitas tentativas. Por favor, aguarde 60 segundos e tente novamente.');
      } else if (errorMessage.includes('already registered') || errorMessage.includes('already exists') || errorMessage.includes('duplicate')) {
        setError('Este telefone já está cadastrado. Tente fazer login.');
      } else if (errorMessage.includes('Invalid login credentials')) {
        setError('Telefone ou senha incorretos.');
      } else {
        setError(errorMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-900 via-zinc-800 to-amber-900 flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-transparent z-10"></div>
        <div className="absolute inset-0 bg-[url('https://images.pexels.com/photos/1319460/pexels-photo-1319460.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2')] bg-cover bg-center opacity-30"></div>

        <div className="relative z-20 flex flex-col justify-center items-center w-full p-12 text-white">
          <div className="max-w-md space-y-8">
            <div className="space-y-4">
              <img
                src="https://i.postimg.cc/wxr53TgC/Whats-App-Image-2025-11-27-at-19-33-13.jpg"
                alt="Mineiro Baber's Logo"
                className="h-32 w-32 object-contain rounded-full mx-auto border-4 border-amber-500/50 shadow-2xl backdrop-blur-sm bg-white/10 p-2"
              />
              <h1 className="text-5xl font-bold text-center bg-gradient-to-r from-amber-200 to-amber-500 bg-clip-text text-transparent">
                Mineiro Baber's
              </h1>
              <p className="text-xl text-center text-zinc-300 font-light">
                Excelência em cortes masculinos
              </p>
            </div>

            <div className="space-y-6 mt-12">
              <div className="flex items-start gap-4 bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <div className="bg-amber-500/20 p-3 rounded-lg">
                  <Scissors className="text-amber-400" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Profissionais Qualificados</h3>
                  <p className="text-zinc-400 text-sm">Barbeiros experientes e dedicados</p>
                </div>
              </div>

              <div className="flex items-start gap-4 bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <div className="bg-amber-500/20 p-3 rounded-lg">
                  <Clock className="text-amber-400" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Agendamento Fácil</h3>
                  <p className="text-zinc-400 text-sm">Marque seu horário rapidamente</p>
                </div>
              </div>

              <div className="flex items-start gap-4 bg-white/5 backdrop-blur-sm rounded-xl p-4 border border-white/10">
                <div className="bg-amber-500/20 p-3 rounded-lg">
                  <Sparkles className="text-amber-400" size={24} />
                </div>
                <div>
                  <h3 className="font-semibold text-lg">Ambiente Premium</h3>
                  <p className="text-zinc-400 text-sm">Conforto e estilo para você</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          <div className="lg:hidden text-center mb-8">
            <img
              src="https://i.postimg.cc/wxr53TgC/Whats-App-Image-2025-11-27-at-19-33-13.jpg"
              alt="Mineiro Baber's Logo"
              className="h-24 w-24 object-contain rounded-full mx-auto border-4 border-amber-500/50 shadow-xl mb-4"
            />
            <h1 className="text-3xl font-bold text-white mb-2">Mineiro Baber's</h1>
          </div>

          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 lg:p-10 border border-white/20">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-zinc-900 mb-2">
                {isLogin ? 'Bem-vindo de volta' : 'Criar conta'}
              </h2>
              <p className="text-zinc-600">
                {isLogin ? 'Entre para gerenciar seus agendamentos' : 'Cadastre-se para começar'}
              </p>
            </div>

            <div className="flex gap-3 mb-8 bg-zinc-100 p-1.5 rounded-xl">
              <button
                onClick={() => {
                  setIsLogin(true);
                  setError('');
                  setSuccess('');
                }}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-300 ${
                  isLogin
                    ? 'bg-white text-amber-600 shadow-md'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Login
              </button>
              <button
                onClick={() => {
                  setIsLogin(false);
                  setError('');
                  setSuccess('');
                }}
                className={`flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-300 ${
                  !isLogin
                    ? 'bg-white text-amber-600 shadow-md'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                Cadastrar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-700">
                  Telefone
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
                  <input
                    type="text"
                    value={phone}
                    onChange={handlePhoneChange}
                    required
                    maxLength={15}
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-zinc-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none bg-white"
                    placeholder="(00) 00000-0000"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-700">
                  Senha
                </label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    className="w-full pl-12 pr-4 py-3.5 border-2 border-zinc-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none bg-white"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              {!isLogin && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="block text-sm font-semibold text-zinc-700">
                    CPF
                  </label>
                  <div className="relative">
                    <CreditCard className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
                    <input
                      type="text"
                      value={cpf}
                      onChange={handleCPFChange}
                      required
                      maxLength={14}
                      className="w-full pl-12 pr-4 py-3.5 border-2 border-zinc-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all outline-none bg-white"
                      placeholder="000.000.000-00"
                    />
                  </div>
                </div>
              )}

              {success && (
                <div className="bg-green-50 border-2 border-green-200 text-green-700 px-4 py-3.5 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-2 duration-200">
                  {success}
                </div>
              )}

              {error && (
                <div className="bg-red-50 border-2 border-red-200 text-red-700 px-4 py-3.5 rounded-xl text-sm font-medium animate-in fade-in slide-in-from-top-2 duration-200">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold px-6 py-4 rounded-xl transition-all duration-300 flex items-center justify-center gap-3 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed transform hover:-translate-y-0.5 mt-6"
              >
                {isLogin ? (
                  <>
                    <LogIn size={22} />
                    {isSubmitting ? 'Entrando...' : 'Entrar'}
                  </>
                ) : (
                  <>
                    <UserPlus size={22} />
                    {isSubmitting ? 'Cadastrando...' : 'Criar Conta'}
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-zinc-500 text-sm mt-6">
              {isLogin ? (
                <>Primeira vez aqui? <button onClick={() => setIsLogin(false)} className="text-amber-600 font-semibold hover:text-amber-700">Criar conta</button></>
              ) : (
                <>Já tem uma conta? <button onClick={() => setIsLogin(true)} className="text-amber-600 font-semibold hover:text-amber-700">Fazer login</button></>
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
