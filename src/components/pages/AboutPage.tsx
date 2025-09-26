import { ImageWithFallback } from '../figma/ImageWithFallback';

export function AboutPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      {/* Hero Section */}
      <section className="py-12 px-4 bg-gradient-to-r from-amber-100 to-orange-100">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl text-amber-900 mb-4">
            O mnie
          </h1>
          <p className="text-lg text-amber-800">
            Poznaj historię mojej pasji do drewna
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Personal Story */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            <div>
              <h2 className="text-3xl text-amber-900 mb-6">
                Moja historia
              </h2>
              <p className="text-amber-800 mb-4">
                Witam! Jestem Marcin, rzemieślnikiem z pasją do obróbki drewna. 
                Moja przygoda z tym pięknym materiałem zaczęła się ponad 15 lat temu, 
                gdy po raz pierwszy wzięłam do ręki dłuto i kawałek drewna.
              </p>
              <p className="text-amber-800 mb-4">
                Co zaczęło się jako hobby, szybko stało się moją największą pasją. 
                Fascynuje mnie możliwość przekształcania surowego drewna w funkcjonalne 
                i piękne przedmioty, które będą służyć ludziom przez lata.
              </p>
              <p className="text-amber-800">
                Każdy projekt to dla mnie nowe wyzwanie i możliwość wyrażenia kreatywności. 
                Uwielbiam pracować z różnymi gatunkami drewna, odkrywając ich unikalne właściwości 
                i naturalne piękno.
              </p>
            </div>
            <div>
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1726931535415-edbc43d42c28?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxoYW5kY3JhZnQlMjBhcnRpc2FuJTIwd29ya3xlbnwxfHx8fDE3NTgwMDgyNTZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Rzemieślnik przy pracy"
                className="rounded-lg shadow-lg w-full"
              />
            </div>
          </div>

          {/* Workshop */}
          <div className="grid md:grid-cols-2 gap-12 items-center mb-16">
            <div className="md:order-2">
              <h2 className="text-3xl text-amber-900 mb-6">
                Moja pracownia
              </h2>
              <p className="text-amber-800 mb-4">
                Moja pracownia to miejsce, gdzie magia się dzieje. Znajduje się w spokojnej 
                dzielnicy Warszawy, w starym budynku, który sam w sobie ma duszę i historię.
              </p>
              <p className="text-amber-800 mb-4">
                Wyposażona jest w tradycyjne narzędzia stolarskie oraz nowoczesne urządzenia, 
                które pozwalają mi realizować nawet najbardziej skomplikowane projekty. 
                Ale najważniejsze są moje ręce i doświadczenie.
              </p>
              <p className="text-amber-800">
                W pracowni panuje niepowtarzalny zapach świeżego drewna i naturalnych olejów, 
                które używam do impregnacji. To miejsce, gdzie czas płynie wolniej, 
                a każdy ruch jest przemyślany i precyzyjny.
              </p>
            </div>
            <div className="md:order-1">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1675721128213-a9052641488e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3b29kJTIwd29ya3Nob3AlMjB0b29sc3xlbnwxfHx8fDE3NTgwNTQ5Njh8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Pracownia strolarska"
                className="rounded-lg shadow-lg w-full"
              />
            </div>
          </div>

          {/* Philosophy */}
          <div className="text-center mb-16">
            <h2 className="text-3xl text-amber-900 mb-6">
              Moja filozofia
            </h2>
            <div className="max-w-3xl mx-auto">
              <p className="text-amber-800 mb-4 text-lg">
                "Drewno to żywy materiał z własną historią. Moja rola to wysłuchać tej historii 
                i pomóc jej się objawić w nowej formie."
              </p>
              <p className="text-amber-800">
                Wierzę, że każdy kawałek drewna ma swój unikalny charakter, który należy uszanować. 
                Dlatego w swojej pracy kieruję się zasadami zrównoważonego rozwoju, 
                używając tylko drewna z certyfikowanych źródeł i minimalizując odpady.
              </p>
            </div>
          </div>

          {/* Values */}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 bg-amber-50 rounded-lg">
              <div className="text-4xl mb-4">🌿</div>
              <h3 className="text-xl text-amber-900 mb-3">Ekologia</h3>
              <p className="text-amber-700">
                Używam tylko drewna z odnawialnych źródeł i naturalnych wykończeń
              </p>
            </div>
            <div className="text-center p-6 bg-amber-50 rounded-lg">
              <div className="text-4xl mb-4">⚒️</div>
              <h3 className="text-xl text-amber-900 mb-3">Tradycja</h3>
              <p className="text-amber-700">
                Łączę tradycyjne techniki z nowoczesnymi rozwiązaniami
              </p>
            </div>
            <div className="text-center p-6 bg-amber-50 rounded-lg">
              <div className="text-4xl mb-4">❤️</div>
              <h3 className="text-xl text-amber-900 mb-3">Pasja</h3>
              <p className="text-amber-700">
                Każdy produkt tworzę z pełnym zaangażowaniem i miłością do detali
              </p>
            </div>
          </div>

          {/* Contact */}
          <div className="mt-16 text-center p-8 bg-amber-50 rounded-lg">
            <h2 className="text-2xl text-amber-900 mb-4">
              Skontaktuj się ze mną
            </h2>
            <p className="text-amber-800 mb-4">
              Masz pytania o produkty lub chciałbyś zamówić coś specjalnego? 
              Zapraszam do kontaktu!
            </p>
            <div className="flex flex-wrap justify-center gap-4 text-amber-700">
              <span>📧 marcin@drewniane-rekodzieło.pl</span>
              <span>📱 +48 123 456 789</span>
              <span>📍 Warszawa, Polska</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}