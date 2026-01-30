import { Sparkles, Award, Users } from 'lucide-react';

export default function Hero() {
  const scrollToBooking = () => {
    document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section className="relative bg-gradient-to-br from-zinc-900 via-zinc-800 to-amber-900 text-white py-32 lg:py-40 overflow-hidden">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-64 h-64 bg-amber-500 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-amber-600 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="absolute inset-0 bg-[url('https://media2.giphy.com/media/v1.Y2lkPTc5MGI3NjExMW9veDZscXBjNGdnMnVid3Y5MWNjdmo2aWxpN2xoNnFsNTE1MTY4YSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/OEKqtXdXkGJRr0esDJ/giphy.gif')] bg-cover bg-center opacity-5"></div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 backdrop-blur-sm border border-amber-500/20 rounded-full px-6 py-3 mb-8">
            <Sparkles className="text-amber-400" size={20} />
            <span className="text-amber-400 font-semibold text-sm">Excelência em Cortes Masculinos</span>
          </div>

          <h2 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Seu Estilo em
            <span className="block bg-gradient-to-r from-amber-400 to-amber-600 bg-clip-text text-transparent mt-2">Boas Mãos</span>
          </h2>

          <p className="text-xl md:text-2xl text-zinc-300 mb-12 leading-relaxed max-w-2xl mx-auto font-light">
            Modernidade, estilo e atendimento de alto padrão.
            Na Mineiro Baber's, cada corte é uma obra de arte.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
            <button
              onClick={scrollToBooking}
              className="group bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-zinc-900 font-bold px-10 py-5 rounded-xl text-lg transition-all duration-300 shadow-2xl hover:shadow-amber-500/50 transform hover:-translate-y-1 flex items-center gap-3"
            >
              Agende Agora
              <Sparkles className="group-hover:rotate-12 transition-transform duration-300" size={20} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-3xl mx-auto">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 group">
              <div className="bg-amber-500/20 w-14 h-14 rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Award className="text-amber-400" size={28} />
              </div>
              <h3 className="font-bold text-lg mb-2">Profissionais</h3>
              <p className="text-zinc-400 text-sm">Barbeiros experientes e qualificados</p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 group">
              <div className="bg-amber-500/20 w-14 h-14 rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Users className="text-amber-400" size={28} />
              </div>
              <h3 className="font-bold text-lg mb-2">Atendimento</h3>
              <p className="text-zinc-400 text-sm">Foco total na sua satisfação</p>
            </div>

            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-all duration-300 group">
              <div className="bg-amber-500/20 w-14 h-14 rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform duration-300">
                <Sparkles className="text-amber-400" size={28} />
              </div>
              <h3 className="font-bold text-lg mb-2">Ambiente</h3>
              <p className="text-zinc-400 text-sm">Espaço moderno e confortável</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
