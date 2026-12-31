// One card per line: "Word: forbidden words". The first three are the most obvious ones: easy cards show only those.
// Words must be known by an 8-year-old and a 75-year-old alike: no brands of the moment, slang or tech.
const EASY = 3

const RAW = `
Perro: ladrar, mascota, hueso, gato, pasear
Gato: maullar, bigotes, ratón, perro, mascota
Elefante: trompa, grande, orejas, gris, África
Jirafa: cuello, largo, alta, manchas, África
León: rey, selva, melena, rugir, tigre
Vaca: leche, muu, campo, toro, carne
Gallina: huevo, gallo, pollito, plumas, corral
Caballo: montar, galopar, jinete, carrera, yegua
Pingüino: hielo, frío, blanco, negro, nadar
Tiburón: mar, dientes, aleta, peligroso, pez
Tortuga: lenta, caparazón, liebre, animal, verde
Mariposa: alas, volar, oruga, colores, flor
Abeja: miel, picar, flor, colmena, amarillo
Hormiga: pequeña, insecto, fila, hormiguero, trabajar
Araña: tela, patas, ocho, bicho, mosca
Mono: plátano, banana, árbol, gorila, selva
Conejo: zanahoria, orejas, saltar, blanco, Pascua
Cocodrilo: dientes, río, verde, boca, reptil
Ballena: mar, grande, agua, enorme, animal
Dinosaurio: extinguido, antiguo, huesos, enorme, animal
Mosquito: picar, verano, sangre, zumbido, insecto
Canguro: saltar, bolsa, Australia, bebé, cola
Pizza: queso, Italia, redonda, tomate, horno
Helado: frío, cucurucho, verano, chocolate, sabor
Chocolate: dulce, cacao, marrón, tableta, bombón
Pan: harina, horno, panadería, comer, miga
Queso: leche, ratón, amarillo, vaca, pizza
Huevo: gallina, yema, frito, cáscara, clara
Sopa: cuchara, caliente, plato, líquido, fideos
Limón: ácido, amarillo, fruta, jugo, árbol
Sandía: fruta, verano, roja, verde, semillas
Manzana: fruta, roja, árbol, Blancanieves, comer
Uvas: fruta, doce, vino, racimo, campanadas
Asado: carne, parrilla, fuego, domingo, Argentina
Empanada: masa, relleno, carne, horno, comer
Mate: yerba, bombilla, tomar, Argentina, termo
Dulce de leche: untar, marrón, alfajor, Argentina, azúcar
Tortilla: huevo, patata, papa, sartén, cebolla
Milanesa: carne, pan rallado, freír, huevo, puré
Torta de cumpleaños: velas, soplar, tarta, dulce, años
Caramelo: dulce, azúcar, chupar, niños, envoltorio
Palomitas: maíz, cine, pochoclo, sal, película
Café: taza, desayuno, negro, leche, despertar
Fútbol: pelota, gol, equipo, Messi, pie
Messi: fútbol, Argentina, gol, Barcelona, diez
Árbitro: silbato, tarjeta, partido, fútbol, falta
Básquet: pelota, aro, altos, canasta, botar
Tenis: raqueta, pelota, red, cancha, deporte
Piscina: agua, nadar, verano, pileta, bañarse
Bicicleta: ruedas, pedal, montar, casco, dos
Ajedrez: rey, reina, tablero, piezas, jaque
Escondite: esconderse, buscar, contar, jugar, encontrar
Globo: aire, inflar, fiesta, explotar, volar
Muñeca: jugar, juguete, niña, Barbie, vestir
Rompecabezas: piezas, puzle, armar, encajar, imagen
Cartas: baraja, jugar, naipes, truco, mazo
Columpio: parque, hamaca, balancearse, empujar, niños
Cometa: volar, viento, hilo, barrilete, cielo
Paraguas: lluvia, mojarse, agua, abrir, llover
Reloj: hora, tiempo, muñeca, agujas, minutos
Espejo: reflejo, mirarse, cristal, vidrio, baño
Tijeras: cortar, papel, pelo, filo, dedos
Llave: puerta, abrir, cerrar, cerradura, casa
Gafas: ver, ojos, lentes, anteojos, sol
Almohada: dormir, cama, cabeza, blanda, plumas
Cama: dormir, colchón, noche, sábanas, habitación
Nevera: frío, comida, cocina, heladera, congelador
Televisión: ver, pantalla, mando, película, mirar
Teléfono: llamar, hablar, móvil, celular, número
Libro: leer, páginas, hojas, historia, letras
Lápiz: escribir, dibujar, goma, punta, madera
Mochila: espalda, colegio, llevar, libros, escuela
Cepillo de dientes: boca, pasta, lavar, limpiar, baño
Jabón: lavar, manos, espuma, limpio, agua
Escoba: barrer, bruja, suelo, limpiar, polvo
Zapatos: pies, caminar, cordones, calzado, medias
Sombrero: cabeza, sol, gorra, ponerse, mago
Pijama: dormir, ropa, noche, cama, ponerse
Regalo: envolver, cumpleaños, sorpresa, Navidad, papel
Fotografía: cámara, imagen, sonreír, retrato, móvil
Guitarra: cuerdas, música, tocar, instrumento, cantar
Piano: teclas, música, tocar, negras, blancas
Tango: bailar, Argentina, Gardel, pareja, música
Avión: volar, piloto, aeropuerto, cielo, alas
Tren: vías, estación, vagón, viajar, rieles
Barco: mar, navegar, agua, capitán, vela
Coche: ruedas, conducir, auto, manejar, motor
Ascensor: subir, bajar, piso, botón, edificio
Semáforo: rojo, verde, calle, amarillo, coches
Playa: mar, arena, sol, verano, olas
Montaña: alta, subir, nieve, escalar, cima
Luna: noche, cielo, astronauta, redonda, sol
Sol: calor, amarillo, cielo, día, luna
Lluvia: agua, paraguas, nubes, mojar, tormenta
Nieve: frío, blanca, invierno, muñeco, esquiar
Arcoíris: colores, lluvia, siete, cielo, sol
Volcán: lava, montaña, erupción, fuego, explotar
Desierto: arena, calor, camello, seco, agua
Circo: payaso, carpa, malabares, trapecio, espectáculo
Escuela: aprender, maestra, niños, colegio, clase
Hospital: médico, enfermo, enfermera, ambulancia, curar
Cine: película, pantalla, palomitas, ver, entradas
Biblioteca: libros, silencio, leer, estantes, prestar
Supermercado: comprar, carrito, comida, tienda, caja
Castillo: rey, princesa, torre, caballero, piedra
Bombero: fuego, manguera, apagar, camión, incendio
Dentista: dientes, boca, muela, caries, doctor
Peluquero: pelo, cortar, tijeras, peinar, cabello
Astronauta: espacio, luna, cohete, traje, planeta
Pirata: barco, parche, tesoro, loro, mar
Mago: truco, varita, conejo, sombrero, magia
Payaso: circo, nariz, reír, roja, gracioso
Bruja: escoba, volar, mala, sombrero, hechizo
Fantasma: sábana, miedo, asustar, blanco, muerto
Princesa: castillo, príncipe, corona, vestido, reina
Superhéroe: poderes, capa, salvar, Batman, volar
Caperucita Roja: lobo, abuela, bosque, cuento, cesta
Pinocho: nariz, mentira, madera, crecer, Geppetto
Abuela: madre, nietos, mayor, abuelo, familia
Bebé: llorar, pañal, pequeño, chupete, nacer
Boda: casarse, novia, novio, anillo, iglesia
Vacaciones: descansar, viajar, verano, trabajo, playa
Siesta: dormir, tarde, descansar, comer, cama
Papá Noel: regalos, Navidad, barba, rojo, renos
Reyes Magos: regalos, camellos, tres, enero, Melchor
Árbol de Navidad: luces, bolas, estrella, adornos, pino
Fuegos artificiales: cielo, ruido, colores, explotar, noche
Brindis: copa, chocar, salud, beber, levantar
Año Nuevo: diciembre, enero, uvas, fiesta, doce
Amigo invisible: regalo, sorteo, secreto, Navidad, papelito
`

export type Card = { word: string; taboo: string[] }

export const CARDS: Card[] = RAW.trim().split('\n').map((line) => {
  const [word, taboo] = line.split(': ')
  return { word, taboo: taboo.split(', ') }
})

export const forbidden = (c: Card, easy: boolean) => (easy ? c.taboo.slice(0, EASY) : c.taboo)
