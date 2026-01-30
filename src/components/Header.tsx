import { Scissors, LogOut, UserCog, Home } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Header() {
  const { user, isAdmin, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  const scrollToBooking = () => {
    if (isHomePage) {
      document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/');
      setTimeout(() => {
        document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error('Erro ao sair:', error);
      navigate('/login', { replace: true });
    }
  };

  return (
    <header className="bg-zinc-900/95 backdrop-blur-md text-white sticky top-0 z-50 shadow-2xl border-b border-zinc-800">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
          <div className="relative">
            <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-xl group-hover:bg-amber-500/30 transition-all duration-300"></div>
            <img
              src="https://i.postimg.cc/wxr53TgC/Whats-App-Image-2025-11-27-at-19-33-13.jpg"
              alt="Mineiro Baber's Logo"
              className="h-14 w-14 object-contain rounded-full relative z-10 ring-2 ring-amber-500/50 group-hover:ring-amber-400 transition-all duration-300"
            />
          </div>
          <div>
            <h1 className="text-xl font-bold group-hover:text-amber-400 transition-colors duration-300">Mineiro Baber's</h1>
            <p className="text-xs text-amber-400 font-medium">Estilo e Tradição</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {user && isAdmin && (
            <>
              {location.pathname === '/admin' ? (
                <button
                  onClick={() => navigate('/')}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl border border-zinc-700 hover:border-zinc-600"
                >
                  <Home size={18} />
                  <span className="hidden sm:inline">Início</span>
                </button>
              ) : (
                <button
                  onClick={() => navigate('/admin')}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white font-semibold px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl border border-zinc-700 hover:border-zinc-600"
                >
                  <UserCog size={18} />
                  <span className="hidden sm:inline">Admin</span>
                </button>
              )}
            </>
          )}

          {user ? (
            <>
              {isHomePage && (
                <button
                  onClick={scrollToBooking}
                  className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-zinc-900 font-bold px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                >
                  <Scissors size={20} />
                  <span className="hidden sm:inline">Agendar</span>
                </button>
              )}
              <button
                onClick={handleSignOut}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
              >
                <LogOut size={18} />
                <span className="hidden sm:inline">Sair</span>
              </button>
            </>
          ) : (
            <button
              onClick={() => navigate('/login')}
              className="bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-zinc-900 font-bold px-6 py-3 rounded-xl transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Entrar
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
