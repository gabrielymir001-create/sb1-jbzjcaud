import { Instagram, Phone, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 text-white py-16 relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="grid md:grid-cols-3 gap-12 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-6">
              <div className="relative">
                <div className="absolute inset-0 bg-amber-500/20 rounded-full blur-lg"></div>
                <img
                  src="https://i.postimg.cc/wxr53TgC/Whats-App-Image-2025-11-27-at-19-33-13.jpg"
                  alt="Mineiro Baber's Logo"
                  className="h-14 w-14 object-contain rounded-full relative z-10 ring-2 ring-amber-500/50"
                />
              </div>
              <div>
                <h3 className="text-2xl font-bold">Mineiro Baber's</h3>
                <p className="text-sm text-amber-400 font-medium">Estilo e Tradição</p>
              </div>
            </div>
            <p className="text-zinc-400 leading-relaxed">
              Modernidade, estilo e atendimento de alto padrão para você se sentir confiante e renovado.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-xl mb-6 text-amber-400">Contato</h4>
            <div className="space-y-4">
              <div className="flex items-start gap-3 text-zinc-300 hover:text-white transition-colors">
                <MapPin size={20} className="text-amber-500 mt-1 flex-shrink-0" />
                <div>
                  <p>R. José Alfaiate de Lima - Centro</p>
                  <p>Petrolina de Goiás - GO</p>
                </div>
              </div>
              <a
                href="https://wa.me/5562999537721"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-zinc-300 hover:text-amber-400 transition-colors"
              >
                <Phone size={20} className="text-amber-500 flex-shrink-0" />
                <p>(62) 99953-7721</p>
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-xl mb-6 text-amber-400">Redes Sociais</h4>
            <p className="text-zinc-400 mb-4">Siga-nos para novidades e promoções</p>
            <div className="flex gap-4">
              <a
                href="https://www.instagram.com/mineiro_barbers?igsh=NnVia3BjOGM3ZDZl"
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-zinc-800 hover:bg-gradient-to-br hover:from-amber-500 hover:to-amber-600 p-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                aria-label="Instagram"
              >
                <Instagram size={24} className="group-hover:scale-110 transition-transform duration-300" />
              </a>
              <a
                href="https://wa.me/5562999537721"
                target="_blank"
                rel="noopener noreferrer"
                className="group bg-zinc-800 hover:bg-gradient-to-br hover:from-amber-500 hover:to-amber-600 p-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1"
                aria-label="WhatsApp"
              >
                <Phone size={24} className="group-hover:scale-110 transition-transform duration-300" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-zinc-500 text-sm">
            <p>&copy; {new Date().getFullYear()} Mineiro Baber's. Todos os direitos reservados.</p>
            <p className="text-zinc-600">Desenvolvido com dedicação para você</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
