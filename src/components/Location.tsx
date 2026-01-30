import { MapPin, Phone, Clock } from 'lucide-react';

export default function Location() {
  return (
    <section className="py-24 bg-gradient-to-b from-white via-zinc-50 to-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-1/4 left-10 w-96 h-96 bg-amber-500 rounded-full blur-3xl"></div>
        <div className="absolute bottom-1/4 right-10 w-96 h-96 bg-amber-600 rounded-full blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-amber-500/10 backdrop-blur-sm border border-amber-500/20 rounded-full px-5 py-2 mb-4">
            <MapPin className="text-amber-600" size={18} />
            <span className="text-amber-600 font-semibold text-sm">Localização</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 mb-4">Onde Estamos</h2>
          <p className="text-zinc-600 text-lg max-w-2xl mx-auto">
            Venha nos visitar e conhecer nossa estrutura moderna e acolhedora
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-10">
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-10 border border-white/20 hover:shadow-3xl transition-all duration-500">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-amber-600 to-amber-500 bg-clip-text text-transparent mb-8">Informações de Contato</h3>

            <div className="space-y-8">
              <div className="group flex items-start gap-5 p-5 rounded-2xl bg-gradient-to-br from-zinc-50 to-white hover:from-amber-50 hover:to-white transition-all duration-300 border border-zinc-100 hover:border-amber-200 hover:shadow-lg">
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <MapPin className="text-white" size={26} />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-zinc-900 mb-2">Endereço</h4>
                  <p className="text-zinc-600 leading-relaxed">
                    R. José Alfaiate de Lima - Centro<br />
                    Petrolina de Goiás - GO<br />
                    CEP: 75480-000
                  </p>
                </div>
              </div>

              <div className="group flex items-start gap-5 p-5 rounded-2xl bg-gradient-to-br from-zinc-50 to-white hover:from-amber-50 hover:to-white transition-all duration-300 border border-zinc-100 hover:border-amber-200 hover:shadow-lg">
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Clock className="text-white" size={26} />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-zinc-900 mb-2">Horário de Funcionamento</h4>
                  <div className="space-y-1 text-zinc-600">
                    <p className="flex justify-between items-center">
                      <span className="font-medium">Segunda a Sexta</span>
                      <span className="text-amber-600 font-semibold">9h às 19h</span>
                    </p>
                    <p className="flex justify-between items-center">
                      <span className="font-medium">Sábado</span>
                      <span className="text-amber-600 font-semibold">9h às 17h</span>
                    </p>
                    <p className="flex justify-between items-center">
                      <span className="font-medium">Domingo</span>
                      <span className="text-red-500 font-semibold">Fechado</span>
                    </p>
                  </div>
                </div>
              </div>

              <div className="group flex items-start gap-5 p-5 rounded-2xl bg-gradient-to-br from-zinc-50 to-white hover:from-amber-50 hover:to-white transition-all duration-300 border border-zinc-100 hover:border-amber-200 hover:shadow-lg">
                <div className="bg-gradient-to-br from-amber-500 to-amber-600 p-4 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Phone className="text-white" size={26} />
                </div>
                <div className="flex-1">
                  <h4 className="text-lg font-bold text-zinc-900 mb-2">Contato</h4>
                  <div className="space-y-1 text-zinc-600">
                    <p><span className="font-medium">WhatsApp:</span> (62) 99999-9999</p>
                    <p><span className="font-medium">Email:</span> contato@mineirobabers.com.br</p>
                  </div>
                </div>
              </div>
            </div>

            <a
              href="https://www.google.com/maps/dir/-16.097298,-49.3368185/Barbearia+-+Mineiro+Baber's+-+R.+Jos%C3%A9+Alfaiate+de+Lima+-+Centro,+Petrolina+de+Goi%C3%A1s+-+GO,+75480-000/@-16.0996655,-49.3386465,17z/data=!3m1!4b1!4m9!4m8!1m1!4e1!1m5!1m1!1s0x935c33a69ffdcf4d:0x37c074b9df3f76e8!2m2!1d-49.3354108!2d-16.1020331"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white font-bold px-8 py-5 rounded-xl transition-all duration-300 inline-block text-center shadow-xl hover:shadow-2xl transform hover:-translate-y-1 text-lg"
            >
              Abrir no Google Maps
            </a>
          </div>

          <div className="rounded-3xl overflow-hidden shadow-2xl h-[600px] border-4 border-white hover:scale-[1.02] transition-transform duration-500">
            <iframe
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3833.8736784891845!2d-49.338646484771515!3d-16.102033088874196!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x935c33a69ffdcf4d%3A0x37c074b9df3f76e8!2sBarbearia%20-%20Mineiro%20Baber&#39;s!5e0!3m2!1spt-BR!2sbr!4v1649180000000!5m2!1spt-BR!2sbr"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            ></iframe>
          </div>
        </div>
      </div>
    </section>
  );
}
