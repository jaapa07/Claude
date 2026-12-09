// ===== Bancos de nomes e "sementes" de clubes FICTÍCIOS =====
// Todos os clubes são inventados. Só cores e cidades lembram o mundo real.
'use strict';
const NAMES = {
  br: {
    f: ['Lucas','Gabriel','Matheus','Pedro','Rafael','Gustavo','Felipe','João','Thiago','Bruno','Diego','Vinícius','Leandro','Rodrigo','Eduardo','Caio','Henrique','André','Marcelo','Igor','Wesley','Everton','Danilo','Renan','Douglas','Alisson','Weverton','Jefferson','Luan','Kauã','Davi','Arthur','Emerson','Fábio','Hugo','Ítalo','Júlio','Kleber','Márcio','Nathan','Otávio','Paulo','Ramon','Samuel','Tiago','Valdir','Wellington','Yuri','Alexsandro','Cauê','Jean','Maicon','Ronei','Sidnei'],
    s: ['Silva','Santos','Oliveira','Souza','Lima','Pereira','Costa','Ferreira','Almeida','Ribeiro','Carvalho','Gomes','Martins','Araújo','Rocha','Barbosa','Moura','Cardoso','Teixeira','Nascimento','Mendes','Freitas','Batista','Correia','Pinto','Vieira','Monteiro','Campos','Duarte','Machado','Ramos','Nunes','Farias','Moreira','Brandão','Siqueira','Assunção','Prates','Queiroz','Bezerra','Cavalcanti','Fontes','Guedes','Holanda','Lacerda','Peixoto'],
    nick: ['Tico','Dedé','Biel','Pipoca','Tchê','Bigode','Paulinho Baiano','Zé Ricardo','Caio Mineiro','Didi Neto','Fumaça','Canhoto','Toninho','Luquinha','Gaúcho','Mineirinho','Careca Jr.','Cearense','Marquinho','Juca','Tatu','Neguinho','Bolacha','Piauí','Xandão','Rafinha Paulista','Dudu Carioca','Lelê','Wendel Jr.','Guiga']
  },
  es: {
    f: ['Juan','Matías','Lucas','Santiago','Nicolás','Facundo','Agustín','Franco','Gonzalo','Lautaro','Tomás','Joaquín','Federico','Emiliano','Ezequiel','Rodrigo','Sebastián','Diego','Cristian','Maximiliano','Ignacio','Brian','Alan','Leandro','Mauro','Gastón','Kevin','Nahuel','Thiago','Bautista','Jhon','Wilmer','Yerson','Andrés','Carlos','Luis','Jorge','Miguel','Óscar','Héctor'],
    s: ['González','Rodríguez','Fernández','López','Martínez','Pérez','Gómez','Sánchez','Romero','Díaz','Álvarez','Torres','Ruiz','Ramírez','Flores','Acosta','Benítez','Medina','Herrera','Suárez','Aguirre','Giménez','Molina','Castro','Ortiz','Silva','Rojas','Núñez','Vargas','Ríos','Ledesma','Quiroga','Villalba','Cabrera','Paredes','Arce','Zapata','Mosquera','Valencia','Cuesta']
  },
  en: {
    f: ['Jack','Harry','Oliver','George','Charlie','James','Thomas','Jacob','Alfie','Joe','Ben','Callum','Ryan','Lewis','Mason','Kieran','Luke','Sam','Tyler','Connor','Declan','Reece','Jordan','Aaron','Nathan'],
    s: ['Smith','Jones','Taylor','Brown','Williams','Wilson','Johnson','Davies','Robinson','Wright','Thompson','Evans','Walker','White','Roberts','Green','Hall','Wood','Jackson','Clarke','Hughes','Ward','Turner','Barnes','Fletcher','Holt']
  },
  it: {
    f: ['Marco','Luca','Andrea','Matteo','Lorenzo','Alessandro','Francesco','Davide','Simone','Federico','Riccardo','Gianluca','Stefano','Nicolò','Pietro','Tommaso','Daniele','Fabio','Emanuele','Leonardo'],
    s: ['Rossi','Russo','Ferrari','Esposito','Bianchi','Romano','Colombo','Ricci','Marino','Greco','Bruno','Gallo','Conti','De Luca','Mancini','Costa','Giordano','Rizzo','Lombardi','Moretti','Barbieri','Fontana','Santoro','Caruso']
  },
  de: {
    f: ['Lukas','Leon','Finn','Jonas','Felix','Maximilian','Paul','Niklas','Tim','Jan','Florian','Tobias','Moritz','Julian','Kai','Sebastian','Marvin','Dennis','Philipp','Kevin'],
    s: ['Müller','Schmidt','Schneider','Fischer','Weber','Meyer','Wagner','Becker','Schulz','Hoffmann','Koch','Richter','Klein','Wolf','Schröder','Neumann','Braun','Zimmermann','Krüger','Hartmann','Lange','Werner']
  },
  fr: {
    f: ['Lucas','Hugo','Louis','Théo','Nathan','Enzo','Mathis','Clément','Antoine','Maxime','Alexandre','Julien','Kylian','Ousmane','Moussa','Yanis','Rayan','Bastien','Florian','Adrien'],
    s: ['Martin','Bernard','Dubois','Thomas','Robert','Richard','Petit','Durand','Leroy','Moreau','Simon','Laurent','Lefebvre','Michel','Garcia','David','Bertrand','Roux','Vincent','Fournier','Diallo','Traoré','Camara','Koné']
  },
  pt: {
    f: ['João','Diogo','Tiago','Rúben','Gonçalo','Rafael','Bernardo','Nuno','Pedro','André','Francisco','Miguel','Ricardo','Rui','Vítor','Duarte','Tomás','Martim','Afonso','Hélder'],
    s: ['Silva','Santos','Ferreira','Pereira','Oliveira','Costa','Rodrigues','Martins','Jesus','Sousa','Fernandes','Gonçalves','Gomes','Lopes','Marques','Alves','Ribeiro','Pinto','Carvalho','Teixeira','Moreira','Correia']
  },
  nl: {
    f: ['Daan','Sem','Lucas','Milan','Levi','Luuk','Bram','Jesse','Thijs','Stijn','Ruben','Tim','Joris','Sven','Niels','Jasper','Wout','Teun','Koen','Lars'],
    s: ['de Jong','Jansen','de Vries','van den Berg','van Dijk','Bakker','Janssen','Visser','Smit','Meijer','de Boer','Mulder','de Groot','Bos','Vos','Peters','Hendriks','van Leeuwen','Dekker','Brouwer']
  }
};

// Raízes inventadas para nomes de clubes gerados
const ROOTS = {
  br: ['Carcará','Sabiá','Tucano','Jaguar','Arara','Graúna','Bem-te-vi','Ipê','Jequitibá','Aurora','Alvorada','Cometa','Trovão','Farol','Sertanejo','Serrano','Ventania','Corisco','Bandeirante','Tropical','Planalto','Cerrado','Litoral','Pioneiro','Estrela','Primavera','Cardeal','Gavião','Quero-Quero','Jacaré','Tamanduá','Seriema','Boto','Mandacaru','Buriti','Caiçara'],
  es: ['Cóndor','Pampero','Ombú','Aurora','Horizonte','Lucero','Relámpago','Cardenal','Hornero','Puma','Ñandú','Colibrí','Quebracho','Algarrobo','Alameda','Faro','Estrella','Tropero','Jacarandá','Tucán','Vicuña','Zorzal','Ceibo','Yaguareté'],
  en: ['Harriers','Swifts','Pilgrims','Wanderers','Athletic','Rangers','Mariners','Rovers','Albion','Corinthian Swifts','Foresters','Saints'],
  sp: ['Faro','Lucero','Olivo','Alcázar','Ribera','Sierra','Brisa','Halcón','Lince','Oliva','Atalaya','Vega'],
  it: ['Aquila','Falco','Lupo','Grifone','Leone','Delfino','Stella','Fenice','Torre','Cometa','Orso','Gabbiano'],
  de: ['Falke','Adler','Wolf','Löwe','Stern','Blitz','Greif','Bär','Eiche','Komet','Fuchs','Turm'],
  fr: ['Phare','Étoile','Aigle','Lion','Faucon','Comète','Chêne','Cigogne','Mistral','Loup'],
  pt: ['Farol','Infante','Caravela','Gaivota','Navegador','Atalaia','Estrela','Andorinha','Moinho','Sobreiro'],
  nl: ['Valk','Leeuw','Ster','Molen','Adelaar','Storm','Zwaluw','Tulp','Meeuw','Dijk']
};
const PREF = {
  br: ['E.C.','A.A.','S.E.','C.A.','A.D.','S.C.','F.C.','G.E.','C.R.','A.E.'],
  es: ['Club Atlético','Club Deportivo','Club Sportivo','Unión','Defensores del','Juventud','Club Social'],
  en: ['North','South','East','West','Royal','Old'],
  sp: ['CD','CF','UD','SD','Atlético','Racing','Club'],
  it: ['AC','US','SS','FC','AS','Polisportiva'],
  de: ['SV','FC','TSV','SpVgg','VfL','SC'],
  fr: ['FC','AS','US','Stade','Olympique','RC'],
  pt: ['S.C.','F.C.','C.D.','G.D.','U.D.','A.C.'],
  nl: ['SC','FC','VV','SV','HSV','RKC']
};
const PATTERNS = ['liso', 'listras', 'horiz', 'faixa', 'metade', 'diagonal'];
const PALETTE = ['#d1121b', '#1d3f8c', '#0f6b3c', '#111111', '#ffffff', '#f4c300', '#7cc0ea', '#7a1f2b', '#5b2a86', '#e8731b', '#0f9b48', '#14213d', '#9b1b30', '#2a9d8f'];

// Países, divisões, cidades e clubes-semente [nome, cidade, cor1, cor2, padrão, reputação]
const COUNTRIES = [
  { id: 'BRA', name: 'Brasil', cont: 'SUL', lang: 'br', nat: 'br', wealth: 1, tiers: [['Liga Nacional Série A', 20], ['Liga Nacional Série B', 20], ['Liga Nacional Série C', 20], ['Liga Nacional Série D', 20]], move: 4,
    cities: ['Ribeirão Preto','Sorocaba','São José dos Campos','Piracicaba','Bauru','Marília','Presidente Prudente','Londrina','Maringá','Cascavel','Joinville','Blumenau','Criciúma','Pelotas','Santa Maria','Passo Fundo','Uberlândia','Juiz de Fora','Montes Claros','Ipatinga','Volta Redonda','Campos dos Goytacazes','Niterói','Nova Iguaçu','Vitória','Cariacica','Feira de Santana','Vitória da Conquista','Aracaju','Maceió','João Pessoa','Campina Grande','Natal','Mossoró','Teresina','São Luís','Imperatriz','Manaus','Porto Velho','Rio Branco','Macapá','Boa Vista','Palmas','Cuiabá','Rondonópolis','Campo Grande','Dourados','Brasília','Anápolis','Caruaru','Petrolina','Juazeiro do Norte','Sobral','Itabuna','Franca','Araraquara','Limeira','Novo Hamburgo','Ponta Grossa','Foz do Iguaçu','Santarém','Parnaíba'],
    seeds: [
      ['S.E. Vila Aurora', 'São Paulo', '#0b6b3a', '#ffffff', 'liso', 87],
      ['A.O. Paulistana', 'São Paulo', '#ffffff', '#111111', 'liso', 85],
      ['E.C. Planalto Paulista', 'São Paulo', '#ffffff', '#d71920', 'faixa', 82],
      ['C.A. Serra do Mar', 'Santos', '#ffffff', '#111111', 'liso', 76],
      ['C.R. Maré Alta', 'Rio de Janeiro', '#c8102e', '#111111', 'horiz', 88],
      ['Guanabara F.C.', 'Rio de Janeiro', '#7a1f2b', '#0e6b3a', 'listras', 76],
      ['A.C. Estrela do Mar', 'Rio de Janeiro', '#111111', '#ffffff', 'listras', 79],
      ['C.R. Navegantes', 'Rio de Janeiro', '#111111', '#ffffff', 'diagonal', 74],
      ['E.C. Celeste Mineiro', 'Belo Horizonte', '#1a3f9c', '#ffffff', 'liso', 80],
      ['C.A. Serra do Curral', 'Belo Horizonte', '#111111', '#ffffff', 'listras', 83],
      ['A.A. Coxilha Azul', 'Porto Alegre', '#1d8fd1', '#111111', 'listras', 80],
      ['S.C. Guaíba Rubro', 'Porto Alegre', '#d1121b', '#ffffff', 'liso', 80],
      ['C.A. Araucária', 'Curitiba', '#c8102e', '#111111', 'listras', 75],
      ['Pinhão F.C.', 'Curitiba', '#0f6b3c', '#ffffff', 'horiz', 64],
      ['E.C. Todos os Santos', 'Salvador', '#1d4fa3', '#d1121b', 'faixa', 73],
      ['S.C. Pelourinho', 'Salvador', '#d1121b', '#111111', 'listras', 63],
      ['C.R. Capibaribe', 'Recife', '#d1121b', '#111111', 'horiz', 64],
      ['C.N. Beberibe', 'Recife', '#d1121b', '#ffffff', 'listras', 55],
      ['E.C. Atlântico Cearense', 'Fortaleza', '#d1121b', '#1d4fa3', 'listras', 71],
      ['S.C. Iracema', 'Fortaleza', '#111111', '#ffffff', 'listras', 62],
      ['E.C. Serra Dourada', 'Goiânia', '#0f6b3c', '#ffffff', 'liso', 60],
      ['E.C. Interior Paulista', 'Bragança Paulista', '#ffffff', '#d1121b', 'liso', 71],
      ['E.C. Serra Gaúcha', 'Caxias do Sul', '#0f6b3c', '#ffffff', 'listras', 58],
      ['Ilha da Magia F.C.', 'Florianópolis', '#1d4fa3', '#ffffff', 'listras', 57],
      ['A.C. Oeste Catarinense', 'Chapecó', '#0f6b3c', '#ffffff', 'liso', 56],
      ['A.A. Campineira', 'Campinas', '#ffffff', '#111111', 'faixa', 55],
      ['F.C. Taquaral', 'Campinas', '#0f6b3c', '#ffffff', 'liso', 54],
      ['C.R. Marajoara', 'Belém', '#14213d', '#ffffff', 'liso', 55],
      ['S.C. Bicolor Paraense', 'Belém', '#4aa8e0', '#ffffff', 'listras', 56],
      ['A.C. Alagoano', 'Maceió', '#d1121b', '#ffffff', 'horiz', 53]
    ] },
  { id: 'ARG', name: 'Argentina', cont: 'SUL', lang: 'es', nat: 'es', wealth: 0.6, tiers: [['Liga Profesional Austral', 20], ['Primera Nacional Austral', 20]], move: 3,
    cities: ['Mendoza','Tucumán','Santa Fe','Mar del Plata','Salta','San Juan','Paraná','Bahía Blanca','Neuquén','Corrientes','Posadas','Jujuy','Río Cuarto','Rafaela','Junín','Tandil','Quilmes','Lomas de Zamora','San Luis','Santiago del Estero','Formosa','Catamarca','Viedma','Comodoro Rivadavia','Olavarría','Pergamino','Zárate','Mercedes'],
    seeds: [
      ['Deportivo Puerto Bajo', 'Buenos Aires', '#123d8c', '#f4c300', 'faixa', 86],
      ['Atlético Banda Roja', 'Buenos Aires', '#ffffff', '#d1121b', 'diagonal', 86],
      ['Club Celeste Avellaneda', 'Avellaneda', '#7cc0ea', '#ffffff', 'listras', 76],
      ['Atlético Sur Rojo', 'Avellaneda', '#d1121b', '#ffffff', 'liso', 75],
      ['Club Azulgrana Porteño', 'Buenos Aires', '#1d3f8c', '#c8102e', 'listras', 72],
      ['Atlético Diagonal Platense', 'La Plata', '#d1121b', '#ffffff', 'listras', 70],
      ['Club Bosque Platense', 'La Plata', '#ffffff', '#14213d', 'horiz', 62],
      ['Rosario Auriazul', 'Rosario', '#123d8c', '#f4c300', 'listras', 68],
      ['Club Rojinegro del Parque', 'Rosario', '#d1121b', '#111111', 'metade', 68],
      ['Club Oeste Porteño', 'Buenos Aires', '#ffffff', '#1d3f8c', 'faixa', 70],
      ['Córdoba Albiazul', 'Córdoba', '#14213d', '#ffffff', 'listras', 67],
      ['Atlético Alto Córdoba', 'Córdoba', '#7cc0ea', '#ffffff', 'liso', 62],
      ['Granate del Sur', 'Lanús', '#7a1f2b', '#ffffff', 'liso', 66],
      ['Club Globo Porteño', 'Buenos Aires', '#ffffff', '#d1121b', 'liso', 62],
      ['Atlético Juniors Porteño', 'Buenos Aires', '#d1121b', '#ffffff', 'liso', 63]
    ] },
  { id: 'URU', name: 'Uruguai', cont: 'SUL', lang: 'es', nat: 'es', wealth: 0.35, tiers: [['Liga Oriental', 12]], move: 0,
    cities: ['Paysandú','Salto','Rivera','Maldonado','Colonia','Florida','Durazno','Tacuarembó','Rocha','Minas','Melo','Artigas'],
    seeds: [['Atlético Aurinegro', 'Montevideo', '#f4c300', '#111111', 'listras', 76], ['Club Tricolor Oriental', 'Montevideo', '#ffffff', '#14213d', 'liso', 76], ['Club Violeta', 'Montevideo', '#5b2a86', '#ffffff', 'liso', 60], ['Club Franja', 'Montevideo', '#ffffff', '#111111', 'faixa', 58]] },
  { id: 'PAR', name: 'Paraguai', cont: 'SUL', lang: 'es', nat: 'es', wealth: 0.3, tiers: [['Liga Guaraní', 12]], move: 0,
    cities: ['Encarnación','Ciudad del Este','Luque','Villarrica','Concepción','Pedro Juan Caballero','Itauguá','San Lorenzo','Capiatá','Caaguazú','Coronel Oviedo','Pilar'],
    seeds: [['Club Decano Asunceno', 'Asunción', '#ffffff', '#111111', 'horiz', 72], ['Club Ciclón Paraguayo', 'Asunción', '#d1121b', '#1d3f8c', 'listras', 71], ['Club Asunción Negriblanco', 'Asunción', '#111111', '#ffffff', 'listras', 66]] },
  { id: 'CHI', name: 'Chile', cont: 'SUL', lang: 'es', nat: 'es', wealth: 0.35, tiers: [['Liga Andina', 14]], move: 0,
    cities: ['Valparaíso','Viña del Mar','Concepción','Temuco','Antofagasta','Iquique','La Serena','Rancagua','Talca','Puerto Montt','Calama','Osorno','Chillán','Arica'],
    seeds: [['Club Albo Popular', 'Santiago', '#ffffff', '#111111', 'liso', 74], ['Club Azul Santiaguino', 'Santiago', '#1d3f8c', '#d1121b', 'liso', 71], ['Club Cruzado Andino', 'Santiago', '#ffffff', '#1d4fa3', 'liso', 69]] },
  { id: 'COL', name: 'Colômbia', cont: 'SUL', lang: 'es', nat: 'es', wealth: 0.35, tiers: [['Liga Cafetera', 16]], move: 0,
    cities: ['Bucaramanga','Pereira','Manizales','Cartagena','Santa Marta','Cúcuta','Ibagué','Pasto','Tunja','Montería','Neiva','Villavicencio','Armenia','Popayán','Envigado','Valledupar'],
    seeds: [['Club Antioqueño Verde', 'Medellín', '#0f6b3c', '#ffffff', 'listras', 76], ['Club Embajador Azul', 'Bogotá', '#1d3f8c', '#ffffff', 'liso', 71], ['Club Diablo Caleño', 'Cali', '#d1121b', '#ffffff', 'liso', 71], ['Club Tiburón Caribe', 'Barranquilla', '#d1121b', '#ffffff', 'listras', 70]] },
  { id: 'PER', name: 'Peru', cont: 'SUL', lang: 'es', nat: 'es', wealth: 0.3, tiers: [['Liga Inca', 14]], move: 0,
    cities: ['Arequipa','Cusco','Trujillo','Chiclayo','Piura','Huancayo','Iquitos','Tacna','Puno','Cajamarca','Ica','Huánuco','Ayacucho','Chimbote'],
    seeds: [['Club Merengue Limeño', 'Lima', '#f3ead0', '#7a1f2b', 'liso', 69], ['Club Íntimo Blanquiazul', 'Lima', '#14213d', '#ffffff', 'listras', 69], ['Club Celeste Rimense', 'Lima', '#7cc0ea', '#ffffff', 'liso', 67]] },
  { id: 'EQU', name: 'Equador', cont: 'SUL', lang: 'es', nat: 'es', wealth: 0.3, tiers: [['Liga Equatorial', 14]], move: 0,
    cities: ['Cuenca','Ambato','Manta','Loja','Riobamba','Machala','Portoviejo','Ibarra','Esmeraldas','Latacunga','Babahoyo','Quevedo','Tulcán','Milagro'],
    seeds: [['Club Albo Quiteño', 'Quito', '#ffffff', '#d1121b', 'liso', 72], ['Club Torero Guayaco', 'Guayaquil', '#f4c300', '#111111', 'liso', 71], ['Club Eléctrico Azul', 'Guayaquil', '#1d3f8c', '#7cc0ea', 'listras', 67], ['Club Rayado del Valle', 'Sangolquí', '#111111', '#1d3f8c', 'listras', 72]] },
  { id: 'BOL', name: 'Bolívia', cont: 'SUL', lang: 'es', nat: 'es', wealth: 0.2, tiers: [['Liga Altiplano', 12]], move: 0,
    cities: ['Santa Cruz','Cochabamba','Sucre','Oruro','Potosí','Tarija','Trinidad','Cobija','Montero','Quillacollo','Yacuiba','Riberalta'],
    seeds: [['Club Celeste Paceño', 'La Paz', '#7cc0ea', '#ffffff', 'liso', 63], ['Club Tigre Paceño', 'La Paz', '#f4c300', '#111111', 'listras', 63]] },
  { id: 'VEN', name: 'Venezuela', cont: 'SUL', lang: 'es', nat: 'es', wealth: 0.2, tiers: [['Liga Caribe', 12]], move: 0,
    cities: ['Maracaibo','Valencia','Barquisimeto','Mérida','Maturín','Puerto La Cruz','Barinas','Cumaná','Maracay','Ciudad Guayana','Coro','Acarigua'],
    seeds: [['Club Rojo Caraqueño', 'Caracas', '#d1121b', '#ffffff', 'liso', 60], ['Club Táchira Aurinegro', 'San Cristóbal', '#f4c300', '#111111', 'listras', 58]] },
  // ---------------- Europa ----------------
  { id: 'ING', name: 'Inglaterra', cont: 'EUR', lang: 'en', nat: 'en', wealth: 4, tiers: [['Premier League Insular', 20]], move: 0,
    cities: ['Leeds','Sheffield','Bristol','Nottingham','Leicester','Coventry','Norwich','Ipswich','Brighton','Southampton','Portsmouth','Derby','Hull','Stoke','Wolverhampton','Bournemouth','Plymouth','Reading','Sunderland','Middlesbrough','Blackburn','Burnley'],
    seeds: [['Mersey Redbirds', 'Liverpool', '#c8102e', '#ffffff', 'liso', 91], ['Manchester Skyblues', 'Manchester', '#7cc0ea', '#ffffff', 'liso', 92], ['Stretford Athletic', 'Manchester', '#d1121b', '#ffffff', 'liso', 86], ['Islington Reds', 'London', '#d1121b', '#ffffff', 'metade', 90], ['Thames Blues', 'London', '#034694', '#ffffff', 'liso', 87], ['Seven Sisters FC', 'London', '#ffffff', '#14213d', 'liso', 84], ['Tyneside United', 'Newcastle', '#111111', '#ffffff', 'listras', 83], ['Midlands Claret', 'Birmingham', '#7a1f2b', '#7cc0ea', 'metade', 81]] },
  { id: 'ESP', name: 'Espanha', cont: 'EUR', lang: 'sp', nat: 'es', wealth: 3, tiers: [['Liga Ibérica', 20]], move: 0,
    cities: ['Zaragoza','Málaga','Murcia','Valladolid','Vigo','Oviedo','Gijón','Pamplona','Granada','Alicante','Cádiz','Almería','Santander','Córdoba','Huesca','Elche','Getafe','Leganés','Girona','Vitoria'],
    seeds: [['Real Ciudad Blanca', 'Madrid', '#ffffff', '#5b2a86', 'liso', 94], ['FC Ciutat Comtal', 'Barcelona', '#a50044', '#004d98', 'listras', 92], ['Atlético Manzanares', 'Madrid', '#d1121b', '#ffffff', 'listras', 88], ['Hispalis CF', 'Sevilla', '#ffffff', '#d1121b', 'liso', 80], ['Real Verdiblanco Sevillano', 'Sevilla', '#0f9b48', '#ffffff', 'listras', 79], ['Castellón Amarillo CF', 'Villarreal', '#f4e000', '#0f3d8a', 'liso', 79], ['Athletic Bizkaia Zuri-Gorri', 'Bilbao', '#d1121b', '#ffffff', 'listras', 81], ['Real Donostia', 'San Sebastián', '#1d4fa3', '#ffffff', 'listras', 80], ['Turia CF', 'Valencia', '#ffffff', '#111111', 'liso', 77]] },
  { id: 'ITA', name: 'Itália', cont: 'EUR', lang: 'it', nat: 'it', wealth: 2.6, tiers: [['Serie Peninsulare', 20]], move: 0,
    cities: ['Bologna','Genova','Verona','Udine','Cagliari','Lecce','Parma','Empoli','Sassuolo','Monza','Salerno','Bari','Palermo','Cremona','Como','Venezia','Pisa','Frosinone'],
    seeds: [['Augusta Taurinorum FC', 'Torino', '#ffffff', '#111111', 'listras', 90], ['Milano Rossonera', 'Milano', '#d1121b', '#111111', 'listras', 88], ['Milano Nerazzurra', 'Milano', '#1d4fa3', '#111111', 'listras', 90], ['Roma Giallorossa', 'Roma', '#8e1f2f', '#f0bc42', 'liso', 84], ['Roma Aquile Celesti', 'Roma', '#87d8f7', '#ffffff', 'liso', 83], ['Partenope Azzurri', 'Napoli', '#12a0d7', '#ffffff', 'liso', 87], ['Orobica Bergamo', 'Bergamo', '#1d4fa3', '#111111', 'listras', 85], ['Firenze Gigliata', 'Firenze', '#5b2a86', '#ffffff', 'liso', 80]] },
  { id: 'ALE', name: 'Alemanha', cont: 'EUR', lang: 'de', nat: 'de', wealth: 2.6, tiers: [['Bundesliga Germânica', 18]], move: 0,
    cities: ['Hamburg','Bremen','Köln','Hannover','Mainz','Freiburg','Augsburg','Wolfsburg','Bochum','Gelsenkirchen','Mönchengladbach','Hoffenheim','Berlin','Heidenheim','Kiel','Darmstadt'],
    seeds: [['FC Isar München', 'München', '#dc052d', '#ffffff', 'liso', 94], ['Ruhr Schwarzgelb', 'Dortmund', '#fde100', '#111111', 'liso', 87], ['TSV Rheinufer', 'Leverkusen', '#e32221', '#111111', 'liso', 86], ['SC Messestadt', 'Leipzig', '#ffffff', '#dd0741', 'liso', 84], ['Mainadler Frankfurt', 'Frankfurt', '#111111', '#e1000f', 'liso', 81], ['Schwaben Rot-Weiß', 'Stuttgart', '#ffffff', '#e32219', 'faixa', 80]] },
  { id: 'FRA', name: 'França', cont: 'EUR', lang: 'fr', nat: 'fr', wealth: 2, tiers: [['Ligue Hexagonale', 18]], move: 0,
    cities: ['Nantes','Rennes','Bordeaux','Toulouse','Nice','Montpellier','Strasbourg','Lens','Reims','Brest','Le Havre','Auxerre','Angers','Metz','Lorient','Saint-Étienne'],
    seeds: [['Paris Lumière FC', 'Paris', '#004170', '#da291c', 'faixa', 92], ['Massilia FC', 'Marseille', '#ffffff', '#2faee0', 'liso', 82], ['Lugdunum FC', 'Lyon', '#ffffff', '#1d4fa3', 'liso', 81], ['AS Rocher', 'Monaco', '#e51b22', '#ffffff', 'diagonal', 82], ['Flandres FC', 'Lille', '#e01e13', '#14213d', 'liso', 80]] },
  { id: 'POR', name: 'Portugal', cont: 'EUR', lang: 'pt', nat: 'pt', wealth: 1.4, tiers: [['Liga Lusitana', 18]], move: 0,
    cities: ['Coimbra','Funchal','Guimarães','Faro','Aveiro','Viseu','Leiria','Setúbal','Barcelos','Famalicão','Chaves','Arouca','Estoril','Vizela','Portimão','Tondela'],
    seeds: [['Lisboa Encarnada', 'Lisboa', '#e20e0e', '#ffffff', 'liso', 86], ['C.F. Verde Lisboeta', 'Lisboa', '#008057', '#ffffff', 'horiz', 85], ['Invicta F.C.', 'Porto', '#1d4fa3', '#ffffff', 'listras', 86], ['Augusta Bracara', 'Braga', '#d1121b', '#ffffff', 'liso', 78]] },
  { id: 'HOL', name: 'Holanda', cont: 'EUR', lang: 'nl', nat: 'nl', wealth: 1.4, tiers: [['Eredivisie Neerlandesa', 18]], move: 0,
    cities: ['Utrecht','Groningen','Heerenveen','Twente','Nijmegen','Arnhem','Zwolle','Breda','Tilburg','Sittard','Den Haag','Almelo','Waalwijk','Emmen'],
    seeds: [['AFC Amstel', 'Amsterdam', '#ffffff', '#d2122e', 'faixa', 85], ['Lichtstad Eindhoven', 'Eindhoven', '#ed1c24', '#ffffff', 'listras', 84], ['Maasstad Rotterdam', 'Rotterdam', '#d1121b', '#ffffff', 'metade', 84], ['FC Alkmaarders', 'Alkmaar', '#d1121b', '#ffffff', 'liso', 78]] }
];
