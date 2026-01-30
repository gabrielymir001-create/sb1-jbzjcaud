import { Image } from 'lucide-react';

export default function Gallery() {
  const images = [
    {
      src: 'https://lh3.googleusercontent.com/p/AF1QipO53d41fV3RQwasIlrwfOhAuUJ91M1wBX80Oly2=s680-w680-h510-rw',
      alt: 'Cliente após serviço de barba',
      title: 'Resultado Impecável',
    },
    {
      src: 'https://lh3.googleusercontent.com/p/AF1QipPNcUUKrS7RZKbkxkKzJQfaOtq4kq-t2rpRptUZ=s680-w680-h510-rw',
      alt: 'Fachada da barbearia',
      title: 'Nossa Fachada',
    },
    {
      src: 'https://lh3.googleusercontent.com/p/AF1QipOBxpnB-6djM6j0nIDUJEG_BlSN9bzGPieWVLjC=s680-w680-h510-rw',
      alt: 'Interior da barbearia',
      title: 'Ambiente Moderno',
    },
  ];

  return (
    <section className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 bg-amber-100 rounded-full px-5 py-2 mb-4">
            <Image className="text-amber-600" size={18} />
            <span className="text-amber-600 font-semibold text-sm">Galeria</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-zinc-900 mb-4">Nosso Espaço</h2>
          <p className="text-zinc-600 text-lg max-w-2xl mx-auto">
            Um ambiente moderno e acolhedor, pensado para oferecer o melhor atendimento
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {images.map((image, index) => (
            <div
              key={index}
              className="group relative overflow-hidden rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 cursor-pointer transform hover:-translate-y-2"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-10"></div>

              <img
                src={image.src}
                alt={image.alt}
                className="w-full h-96 object-cover transform group-hover:scale-110 transition-transform duration-700"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 z-20"></div>

              <div className="absolute bottom-0 left-0 right-0 p-6 z-30 transform translate-y-full group-hover:translate-y-0 transition-transform duration-500">
                <h3 className="text-white text-xl font-bold mb-2">{image.title}</h3>
                <p className="text-zinc-300 text-sm">{image.alt}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
