/**
 * CinePalto - Film Platformu Çekirdek Veri & Üyelik Sistemi
 * Veritabanı: IMDb Top 100 Listesi (Sadece 1080p ve altı)
 */

const DB_VERSION = 'imdb_top_100_v9';

function slugify(text) {
  return String(text || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's')
    .replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getMovieSlug(movie) {
  return movie.slug || slugify(movie.originalTitle || movie.title);
}

function getMovieUrl(movie) {
  const slug = getMovieSlug(movie);
  if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
    return `film.html?film=${encodeURIComponent(slug)}`;
  }
  return `/hakkinda/${encodeURIComponent(slug)}`;
}

function getWatchUrl(movie, langType = 'altyazi') {
  const slug = getMovieSlug(movie);
  const dil = encodeURIComponent(langType);
  if (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:') {
    return `izle.html?film=${encodeURIComponent(slug)}&dil=${dil}`;
  }
  return `/izle/${encodeURIComponent(slug)}?dil=${dil}`;
}

function formatDuration(dur) {
  const str = String(dur || '').trim();
  if (!str) return '';
  if (/\d+\s*s/i.test(str)) return str;
  const mins = parseInt(str.replace(/\D/g, ''), 10);
  if (isNaN(mins) || mins <= 0) return str;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}s ${m}dk`;
  if (h > 0) return `${h}s`;
  return `${m}dk`;
}

// [rank, title, originalTitle, year, duration, imdb, country, genres, director, lang]
const RAW_TOP_100 = [
  [1, "Esaretin Bedeli", "The Shawshank Redemption", 1994, "142 dk", 9.3, "ABD", ["Dram"], "Frank Darabont", "Türkçe Altyazı"],
  [2, "Baba", "The Godfather", 1972, "175 dk", 9.2, "ABD", ["Suç", "Dram"], "Francis Ford Coppola", "Türkçe Altyazı"],
  [3, "Kara Şövalye", "The Dark Knight", 2008, "152 dk", 9.0, "ABD", ["Aksiyon", "Suç", "Dram"], "Christopher Nolan", "Türkçe Altyazı"],
  [4, "Baba 2", "The Godfather Part II", 1974, "202 dk", 9.0, "ABD", ["Suç", "Dram"], "Francis Ford Coppola", "Türkçe Altyazı"],
  [5, "12 Öfkeli Adam", "12 Angry Men", 1957, "96 dk", 9.0, "ABD", ["Suç", "Dram"], "Sidney Lumet", "Türkçe Altyazı"],
  [6, "Schindler'in Listesi", "Schindler's List", 1993, "195 dk", 9.0, "ABD", ["Biyografi", "Dram", "Tarih"], "Steven Spielberg", "Türkçe Altyazı"],
  [7, "Yüzüklerin Efendisi: Kralın Dönüşü", "The Lord of the Rings: The Return of the King", 2003, "201 dk", 9.0, "Yeni Zelanda", ["Aksiyon", "Macera", "Dram", "Fantastik"], "Peter Jackson", "Türkçe Altyazı"],
  [8, "Ucuz Roman", "Pulp Fiction", 1994, "154 dk", 8.9, "ABD", ["Suç", "Dram"], "Quentin Tarantino", "Türkçe Altyazı"],
  [9, "Yüzüklerin Efendisi: Yüzük Kardeşliği", "The Lord of the Rings: The Fellowship of the Ring", 2001, "178 dk", 8.9, "Yeni Zelanda", ["Aksiyon", "Macera", "Dram", "Fantastik"], "Peter Jackson", "Türkçe Altyazı"],
  [10, "İyi, Kötü ve Çirkin", "Il buono, il brutto, il cattivo", 1966, "178 dk", 8.8, "İtalya", ["Macera", "Western"], "Sergio Leone", "Türkçe Altyazı"],
  [11, "Forrest Gump", "Forrest Gump", 1994, "142 dk", 8.8, "ABD", ["Dram", "Romantik"], "Robert Zemeckis", "Türkçe Altyazı"],
  [12, "Yüzüklerin Efendisi: İki Kule", "The Lord of the Rings: The Two Towers", 2002, "179 dk", 8.8, "Yeni Zelanda", ["Aksiyon", "Macera", "Dram", "Fantastik"], "Peter Jackson", "Türkçe Altyazı"],
  [13, "Dövüş Kulübü", "Fight Club", 1999, "139 dk", 8.8, "ABD", ["Dram"], "David Fincher", "Türkçe Altyazı"],
  [14, "Başlangıç", "Inception", 2010, "148 dk", 8.8, "ABD", ["Aksiyon", "Macera", "Bilim Kurgu"], "Christopher Nolan", "Türkçe Altyazı"],
  [15, "Yıldız Savaşları: İmparator", "Star Wars: Episode V - The Empire Strikes Back", 1980, "124 dk", 8.7, "ABD", ["Aksiyon", "Macera", "Fantastik"], "Irvin Kershner", "Türkçe Altyazı"],
  [16, "Matrix", "The Matrix", 1999, "136 dk", 8.7, "ABD", ["Aksiyon", "Bilim Kurgu"], "Lana & Lilly Wachowski", "Türkçe Altyazı"],
  [17, "Sıkı Dostlar", "Goodfellas", 1990, "145 dk", 8.7, "ABD", ["Biyografi", "Suç", "Dram"], "Martin Scorsese", "Türkçe Altyazı"],
  [18, "Guguk Kuşu", "One Flew Over the Cuckoo's Nest", 1975, "133 dk", 8.7, "ABD", ["Dram"], "Milos Forman", "Türkçe Altyazı"],
  [19, "Yıldızlararası", "Interstellar", 2014, "169 dk", 8.7, "ABD", ["Macera", "Dram", "Bilim Kurgu"], "Christopher Nolan", "Türkçe Altyazı"],
  [20, "Yedi", "Se7en", 1995, "127 dk", 8.6, "ABD", ["Suç", "Dram", "Gerilim"], "David Fincher", "Türkçe Altyazı"],
  [21, "Şahane Hayat", "It's a Wonderful Life", 1946, "130 dk", 8.6, "ABD", ["Dram", "Fantastik"], "Frank Capra", "Türkçe Altyazı"],
  [22, "Yedi Samuray", "Shichinin no samurai", 1954, "207 dk", 8.6, "Japonya", ["Aksiyon", "Dram"], "Akira Kurosawa", "Türkçe Altyazı"],
  [23, "Kuzuların Sessizliği", "The Silence of the Lambs", 1991, "118 dk", 8.6, "ABD", ["Suç", "Dram", "Gerilim"], "Jonathan Demme", "Türkçe Altyazı"],
  [24, "Er Ryan'ı Kurtarmak", "Saving Private Ryan", 1998, "169 dk", 8.6, "ABD", ["Dram", "Savaş"], "Steven Spielberg", "Türkçe Altyazı"],
  [25, "Tanrı Kent", "Cidade de Deus", 2002, "130 dk", 8.6, "Brezilya", ["Suç", "Dram"], "Fernando Meirelles", "Türkçe Altyazı"],
  [26, "Yeşil Yol", "The Green Mile", 1999, "189 dk", 8.6, "ABD", ["Suç", "Dram", "Fantastik"], "Frank Darabont", "Türkçe Altyazı"],
  [27, "Hayat Güzeldir", "La vita è bella", 1997, "116 dk", 8.6, "İtalya", ["Komedi", "Dram", "Romantik"], "Roberto Benigni", "Türkçe Altyazı"],
  [28, "Terminatör 2: Kıyamet Günü", "Terminator 2: Judgment Day", 1991, "137 dk", 8.6, "ABD", ["Aksiyon", "Bilim Kurgu"], "James Cameron", "Türkçe Altyazı"],
  [29, "Yıldız Savaşları: Yeni Bir Umut", "Star Wars: Episode IV - A New Hope", 1977, "121 dk", 8.6, "ABD", ["Aksiyon", "Macera", "Fantastik"], "George Lucas", "Türkçe Altyazı"],
  [30, "Geleceğe Dönüş", "Back to the Future", 1985, "116 dk", 8.5, "ABD", ["Macera", "Komedi", "Bilim Kurgu"], "Robert Zemeckis", "Türkçe Altyazı"],
  [31, "Ruhların Kaçışı", "Sen to Chihiro no kamikakushi", 2001, "125 dk", 8.6, "Japonya", ["Animasyon", "Macera", "Fantastik"], "Hayao Miyazaki", "Türkçe Altyazı"],
  [32, "Piyanist", "The Pianist", 2002, "150 dk", 8.5, "Polonya", ["Biyografi", "Dram", "Savaş"], "Roman Polanski", "Türkçe Altyazı"],
  [33, "Parazit", "Gisaengchung", 2019, "132 dk", 8.5, "Güney Kore", ["Dram", "Gerilim", "Komedi"], "Bong Joon Ho", "Türkçe Altyazı"],
  [34, "Sapık", "Psycho", 1960, "109 dk", 8.5, "ABD", ["Korku", "Gerilim"], "Alfred Hitchcock", "Türkçe Altyazı"],
  [35, "Gladyatör", "Gladiator", 2000, "155 dk", 8.5, "ABD", ["Aksiyon", "Macera", "Dram"], "Ridley Scott", "Türkçe Altyazı"],
  [36, "Aslan Kral", "The Lion King", 1994, "88 dk", 8.5, "ABD", ["Animasyon", "Macera", "Dram"], "Roger Allers", "Türkçe Altyazı"],
  [37, "Dune: Çöl Gezegeni Bölüm İki", "Dune: Part Two", 2024, "166 dk", 8.5, "ABD", ["Aksiyon", "Macera", "Bilim Kurgu", "Dram"], "Denis Villeneuve", "Türkçe Altyazı"],
  [38, "Örümcek-Adam: Örümcek Evrenine Geçiş", "Spider-Man: Across the Spider-Verse", 2023, "140 dk", 8.5, "ABD", ["Animasyon", "Aksiyon", "Macera"], "Joaquim Dos Santos", "Türkçe Altyazı"],
  [39, "Köstebek", "The Departed", 2006, "151 dk", 8.5, "ABD", ["Suç", "Dram", "Gerilim"], "Martin Scorsese", "Türkçe Altyazı"],
  [40, "Whiplash", "Whiplash", 2014, "106 dk", 8.5, "ABD", ["Dram", "Müzik"], "Damien Chazelle", "Türkçe Altyazı"],
  [41, "Prestij", "The Prestige", 2006, "130 dk", 8.5, "ABD", ["Dram", "Gizem", "Bilim Kurgu"], "Christopher Nolan", "Türkçe Altyazı"],
  [42, "Geçmişin Gölgesinde", "American History X", 1998, "119 dk", 8.5, "ABD", ["Suç", "Dram"], "Tony Kaye", "Türkçe Altyazı"],
  [43, "Sevginin Gücü", "Léon: The Professional", 1994, "110 dk", 8.5, "Fransa", ["Aksiyon", "Suç", "Dram"], "Luc Besson", "Türkçe Altyazı"],
  [44, "Harakiri", "Seppuku", 1962, "133 dk", 8.6, "Japonya", ["Aksiyon", "Dram", "Gizem"], "Masaki Kobayashi", "Türkçe Altyazı"],
  [45, "Olağan Şüpheliler", "The Usual Suspects", 1995, "106 dk", 8.5, "ABD", ["Suç", "Dram", "Gizem"], "Bryan Singer", "Türkçe Altyazı"],
  [46, "Kazablanka", "Casablanca", 1942, "102 dk", 8.5, "ABD", ["Dram", "Romantik", "Savaş"], "Michael Curtiz", "Türkçe Altyazı"],
  [47, "Can Dostum", "The Intouchables", 2011, "112 dk", 8.5, "Fransa", ["Biyografi", "Komedi", "Dram"], "Olivier Nakache", "Türkçe Altyazı"],
  [48, "Modern Zamanlar", "Modern Times", 1936, "87 dk", 8.5, "ABD", ["Komedi", "Dram"], "Charles Chaplin", "Türkçe Altyazı"],
  [49, "Ateşböceklerinin Mezarı", "Hotaru no haka", 1988, "89 dk", 8.5, "Japonya", ["Animasyon", "Dram", "Savaş"], "Isao Takahata", "Türkçe Altyazı"],
  [50, "Bir Zamanlar Batıda", "C'era una volta il West", 1968, "166 dk", 8.5, "İtalya", ["Western"], "Sergio Leone", "Türkçe Altyazı"],
  [51, "Arka Pencere", "Rear Window", 1954, "112 dk", 8.5, "ABD", ["Gizem", "Gerilim"], "Alfred Hitchcock", "Türkçe Altyazı"],
  [52, "Yaratık", "Alien", 1979, "117 dk", 8.5, "ABD", ["Korku", "Bilim Kurgu"], "Ridley Scott", "Türkçe Altyazı"],
  [53, "Şehir Işıkları", "City Lights", 1931, "87 dk", 8.5, "ABD", ["Komedi", "Dram", "Romantik"], "Charles Chaplin", "Türkçe Altyazı"],
  [54, "Cennet Sineması", "Nuovo Cinema Paradiso", 1988, "155 dk", 8.5, "İtalya", ["Dram", "Romantik"], "Giuseppe Tornatore", "Türkçe Altyazı"],
  [55, "Kıyamet", "Apocalypse Now", 1979, "147 dk", 8.4, "ABD", ["Dram", "Gizem", "Savaş"], "Francis Ford Coppola", "Türkçe Altyazı"],
  [56, "Akıl Defteri", "Memento", 2000, "113 dk", 8.4, "ABD", ["Gizem", "Gerilim"], "Christopher Nolan", "Türkçe Altyazı"],
  [57, "Kutsal Hazine Avcıları", "Raiders of the Lost Ark", 1981, "115 dk", 8.4, "ABD", ["Aksiyon", "Macera"], "Steven Spielberg", "Türkçe Altyazı"],
  [58, "Zincirsiz", "Django Unchained", 2012, "165 dk", 8.5, "ABD", ["Dram", "Western"], "Quentin Tarantino", "Türkçe Altyazı"],
  [59, "VOL-İ", "WALL·E", 2008, "98 dk", 8.4, "ABD", ["Animasyon", "Macera", "Bilim Kurgu"], "Andrew Stanton", "Türkçe Altyazı"],
  [60, "Başkalarının Hayatı", "Das Leben der Anderen", 2006, "137 dk", 8.4, "Almanya", ["Dram", "Gizem", "Gerilim"], "Florian Henckel", "Türkçe Altyazı"],
  [61, "Sunset Bulvarı", "Sunset Blvd.", 1950, "110 dk", 8.4, "ABD", ["Dram", "Kara Film"], "Billy Wilder", "Türkçe Altyazı"],
  [62, "Zafer Yolları", "Paths of Glory", 1957, "88 dk", 8.4, "ABD", ["Dram", "Savaş"], "Stanley Kubrick", "Türkçe Altyazı"],
  [63, "Yenilmezler: Sonsuzluk Savaşı", "Avengers: Infinity War", 2018, "149 dk", 8.4, "ABD", ["Aksiyon", "Macera", "Bilim Kurgu"], "Anthony & Joe Russo", "Türkçe Altyazı"],
  [64, "Örümcek-Adam: Örümcek Evreninde", "Spider-Man: Into the Spider-Verse", 2018, "117 dk", 8.4, "ABD", ["Animasyon", "Aksiyon", "Macera"], "Bob Persichetti", "Türkçe Altyazı"],
  [65, "Tanık", "Witness for the Prosecution", 1957, "116 dk", 8.4, "ABD", ["Suç", "Dram", "Gizem"], "Billy Wilder", "Türkçe Altyazı"],
  [66, "Cinnet", "The Shining", 1980, "146 dk", 8.4, "ABD", ["Dram", "Korku"], "Stanley Kubrick", "Türkçe Altyazı"],
  [67, "Büyük Diktatör", "The Great Dictator", 1940, "125 dk", 8.4, "ABD", ["Komedi", "Dram", "Savaş"], "Charles Chaplin", "Türkçe Altyazı"],
  [68, "Yaratık 2", "Aliens", 1986, "137 dk", 8.4, "ABD", ["Aksiyon", "Macera", "Bilim Kurgu"], "James Cameron", "Türkçe Altyazı"],
  [69, "Soysuzlar Çetesi", "Inglourious Basterds", 2009, "153 dk", 8.4, "ABD", ["Macera", "Dram", "Savaş"], "Quentin Tarantino", "Türkçe Altyazı"],
  [70, "Kara Şövalye Yükseliyor", "The Dark Knight Rises", 2012, "164 dk", 8.4, "ABD", ["Aksiyon", "Dram", "Gerilim"], "Christopher Nolan", "Türkçe Altyazı"],
  [71, "Amerikan Güzeli", "American Beauty", 1999, "122 dk", 8.3, "ABD", ["Dram"], "Sam Mendes", "Türkçe Altyazı"],
  [72, "İhtiyar Delikanlı", "Oldeuboi", 2003, "120 dk", 8.3, "Güney Kore", ["Aksiyon", "Dram", "Gizem"], "Park Chan-wook", "Türkçe Altyazı"],
  [73, "Coco", "Coco", 2017, "105 dk", 8.4, "ABD", ["Animasyon", "Macera", "Komedi"], "Lee Unkrich", "Türkçe Altyazı"],
  [74, "Amadeus", "Amadeus", 1984, "160 dk", 8.4, "ABD", ["Biyografi", "Dram", "Müzik"], "Milos Forman", "Türkçe Altyazı"],
  [75, "Oyuncak Hikayesi", "Toy Story", 1995, "81 dk", 8.3, "ABD", ["Animasyon", "Macera", "Komedi"], "John Lasseter", "Türkçe Altyazı"],
  [76, "Denizaltı", "Das Boot", 1981, "149 dk", 8.4, "Almanya", ["Dram", "Savaş"], "Wolfgang Petersen", "Türkçe Altyazı"],
  [77, "Cesur Yürek", "Braveheart", 1995, "178 dk", 8.3, "ABD", ["Biyografi", "Dram", "Tarih"], "Mel Gibson", "Türkçe Altyazı"],
  [78, "Yenilmezler: Endgame", "Avengers: Endgame", 2019, "181 dk", 8.4, "ABD", ["Aksiyon", "Macera", "Dram"], "Anthony & Joe Russo", "Türkçe Altyazı"],
  [79, "Joker", "Joker", 2019, "122 dk", 8.4, "ABD", ["Suç", "Dram", "Gerilim"], "Todd Phillips", "Türkçe Altyazı"],
  [80, "Prenses Mononoke", "Mononoke-hime", 1997, "134 dk", 8.3, "Japonya", ["Animasyon", "Aksiyon", "Macera"], "Hayao Miyazaki", "Türkçe Altyazı"],
  [81, "Can Dostum (Good Will Hunting)", "Good Will Hunting", 1997, "126 dk", 8.3, "ABD", ["Dram", "Romantik"], "Gus Van Sant", "Türkçe Altyazı"],
  [82, "Senin Adın", "Kimi no na wa.", 2016, "106 dk", 8.4, "Japonya", ["Animasyon", "Dram", "Fantastik"], "Makoto Shinkai", "Türkçe Altyazı"],
  [83, "Bir Zamanlar Amerika'da", "Once Upon a Time in America", 1984, "229 dk", 8.3, "ABD", ["Suç", "Dram"], "Sergio Leone", "Türkçe Altyazı"],
  [84, "3 Idiots", "3 Idiots", 2009, "170 dk", 8.4, "Hindistan", ["Komedi", "Dram"], "Rajkumar Hirani", "Türkçe Altyazı"],
  [85, "Yağmur Altında", "Singin' in the Rain", 1952, "103 dk", 8.3, "ABD", ["Komedi", "Müzik", "Romantik"], "Stanley Donen", "Türkçe Altyazı"],
  [86, "Yüksek ve Alçak", "Tengoku to jigoku", 1963, "143 dk", 8.4, "Japonya", ["Suç", "Dram", "Gizem"], "Akira Kurosawa", "Türkçe Altyazı"],
  [87, "Kapan", "Requiem for a Dream", 2000, "102 dk", 8.3, "ABD", ["Dram"], "Darren Aronofsky", "Türkçe Altyazı"],
  [88, "Oyuncak Hikayesi 3", "Toy Story 3", 2010, "103 dk", 8.3, "ABD", ["Animasyon", "Macera", "Komedi"], "Lee Unkrich", "Türkçe Altyazı"],
  [89, "Kapernaum", "Capharnaüm", 2018, "126 dk", 8.4, "Lübnan", ["Dram"], "Nadine Labaki", "Türkçe Altyazı"],
  [90, "Gel ve Gör", "Idi i smotri", 1985, "142 dk", 8.4, "SSCB", ["Dram", "Gerilim", "Savaş"], "Elem Klimov", "Türkçe Altyazı"],
  [91, "Sil Baştan", "Eternal Sunshine of the Spotless Mind", 2004, "108 dk", 8.3, "ABD", ["Dram", "Romantik", "Bilim Kurgu"], "Michel Gondry", "Türkçe Altyazı"],
  [92, "2001: Bir Uzay Destanı", "2001: A Space Odyssey", 1968, "149 dk", 8.3, "Birleşik Krallık", ["Macera", "Bilim Kurgu"], "Stanley Kubrick", "Türkçe Altyazı"],
  [93, "Av", "Jagten", 2012, "115 dk", 8.3, "Danimarka", ["Dram"], "Thomas Vinterberg", "Türkçe Altyazı"],
  [94, "Rezervuar Köpekleri", "Reservoir Dogs", 1992, "99 dk", 8.3, "ABD", ["Suç", "Gerilim"], "Quentin Tarantino", "Türkçe Altyazı"],
  [95, "İkiz Tepe / Ölümsüz Aşk (Vertigo)", "Vertigo", 1958, "128 dk", 8.3, "ABD", ["Gizem", "Romantik", "Gerilim"], "Alfred Hitchcock", "Türkçe Altyazı"],
  [96, "Arabistanlı Lawrence", "Lawrence of Arabia", 1962, "218 dk", 8.3, "Birleşik Krallık", ["Macera", "Biyografi", "Dram"], "David Lean", "Türkçe Altyazı"],
  [97, "Yurttaş Kane", "Citizen Kane", 1941, "119 dk", 8.3, "ABD", ["Dram", "Gizem"], "Orson Welles", "Türkçe Altyazı"],
  [98, "M - Bir Şehir Katilini Arıyor", "M - Eine Stadt sucht einen Mörder", 1931, "117 dk", 8.3, "Almanya", ["Suç", "Gizem", "Gerilim"], "Fritz Lang", "Türkçe Altyazı"],
  [99, "Yıldız Savaşları: Jedi'ın Dönüşü", "Star Wars: Episode VI - Return of the Jedi", 1983, "131 dk", 8.3, "ABD", ["Aksiyon", "Macera", "Fantastik"], "Richard Marquand", "Türkçe Altyazı"],
  [100, "Gizli Teşkilat", "North by Northwest", 1959, "136 dk", 8.3, "ABD", ["Aksiyon", "Macera", "Gizem"], "Alfred Hitchcock", "Türkçe Altyazı"]
];

const IMDB_POSTERS = {
    "78":  "https://m.media-amazon.com/images/M/MV5BMTc5MDE2ODcwNV5BMl5BanBnXkFtZTgwMzI2NzQ2NzM@._V1_UX500_.jpg",
    "10":  "https://m.media-amazon.com/images/M/MV5BMWM5ZjQxM2YtNDlmYi00ZDNhLWI4MWUtN2VkYjBlMTY1ZTkwXkEyXkFqcGc@._V1_UX500_.jpg",
    "63":  "https://m.media-amazon.com/images/M/MV5BMjMxNjY2MDU1OV5BMl5BanBnXkFtZTgwNzY1MTUwNTM@._V1_UX500_.jpg",
    "30":  "https://m.media-amazon.com/images/M/MV5BZmM3ZjE0NzctNjBiOC00MDZmLTgzMTUtNGVlOWFlOTNiZDJiXkEyXkFqcGc@._V1_UX500_.jpg",
    "87":  "https://m.media-amazon.com/images/M/MV5BN2ZlMjIzZjctYzA2My00ZWYyLWI4ZjctMGI2NWYyNzFiZjAwXkEyXkFqcGc@._V1_UX500_.jpg",
    "49":  "https://m.media-amazon.com/images/M/MV5BNTY5MmE2OGMtN2IxNC00MDY4LTkwMGEtZDUzOTYyNWE0ZTNjXkEyXkFqcGc@._V1_UX500_.jpg",
    "62":  "https://m.media-amazon.com/images/M/MV5BNmQ2NmI2ODYtMDQzNS00NzQyLTkzZjgtZmZlYTQ5MTc1OWU3XkEyXkFqcGc@._V1_UX500_.jpg",
    "22":  "https://m.media-amazon.com/images/M/MV5BZjliMWExOTMtZDQ3ZS00NWU3LWIyN2EtMjllNzk3ZTNlYzg4XkEyXkFqcGc@._V1_UX500_.jpg",
    "13":  "https://m.media-amazon.com/images/M/MV5BOTgyOGQ1NDItNGU3Ny00MjU3LTg2YWEtNmEyYjBiMjI1Y2M5XkEyXkFqcGc@._V1_UX500_.jpg",
    "47":  "https://m.media-amazon.com/images/M/MV5BMTYxNDA3MDQwNl5BMl5BanBnXkFtZTcwNTU4Mzc1Nw@@._V1_UX500_.jpg",
    "71":  "https://m.media-amazon.com/images/M/MV5BMDI1MDE0OTMtMmI2MS00Yjc2LTg2MTItMWExYTg5NzA1OGUzXkEyXkFqcGc@._V1_UX500_.jpg",
    "77":  "https://m.media-amazon.com/images/M/MV5BNGMxZDBhNGQtYTZlNi00N2UzLWI4NDEtNmUzNWM2NTdmZDA0XkEyXkFqcGc@._V1_UX500_.jpg",
    "73":  "https://m.media-amazon.com/images/M/MV5BMDIyM2E2NTAtMzlhNy00ZGUxLWI1NjgtZDY5MzhiMDc5NGU3XkEyXkFqcGc@._V1_UX500_.jpg",
    "91":  "https://m.media-amazon.com/images/M/MV5BMTY4NzcwODg3Nl5BMl5BanBnXkFtZTcwNTEwOTMyMw@@._V1_UX500_.jpg",
    "3":  "https://m.media-amazon.com/images/M/MV5BMTMxNTMwODM0NF5BMl5BanBnXkFtZTcwODAyMTk2Mw@@._V1_UX500_.jpg",
    "8":  "https://m.media-amazon.com/images/M/MV5BYTViYTE3ZGQtNDBlMC00ZTAyLTkyODMtZGRiZDg0MjA2YThkXkEyXkFqcGc@._V1_UX500_.jpg",
    "12":  "https://m.media-amazon.com/images/M/MV5BMGQxMDdiOWUtYjc1Ni00YzM1LWE2NjMtZTg3Y2JkMjEzMTJjXkEyXkFqcGc@._V1_UX500_.jpg",
    "65":  "https://m.media-amazon.com/images/M/MV5BNjRhNTQzMzQtMWViMi00ODQ1LTg0MTEtYWE4ZWZlYjM4YjJhXkEyXkFqcGc@._V1_UX500_.jpg",
    "40":  "https://m.media-amazon.com/images/M/MV5BMDFjOWFkYzktYzhhMC00NmYyLTkwY2EtYjViMDhmNzg0OGFkXkEyXkFqcGc@._V1_UX500_.jpg",
    "14":  "https://m.media-amazon.com/images/M/MV5BMjAxMzY3NjcxNF5BMl5BanBnXkFtZTcwNTI5OTM0Mw@@._V1_UX500_.jpg",
    "26":  "https://m.media-amazon.com/images/M/MV5BMTUxMzQyNjA5MF5BMl5BanBnXkFtZTYwOTU2NTY3._V1_UX500_.jpg",
    "17":  "https://m.media-amazon.com/images/M/MV5BN2E5NzI2ZGMtY2VjNi00YTRjLWI1MDUtZGY5OWU1MWJjZjRjXkEyXkFqcGc@._V1_UX500_.jpg",
    "28":  "https://m.media-amazon.com/images/M/MV5BNGMyMGNkMDUtMjc2Ni00NWFlLTgyODEtZTY2MzBiZTg0OWZiXkEyXkFqcGc@._V1_UX500_.jpg",
    "99":  "https://m.media-amazon.com/images/M/MV5BNWEwOTI0MmUtMGNmNy00ODViLTlkZDQtZTg1YmQ3MDgyNTUzXkEyXkFqcGc@._V1_UX500_.jpg",
    "76":  "https://m.media-amazon.com/images/M/MV5BNGU0MWZlMTUtM2Y3Ny00NGNmLWE5NmEtN2YxOWQzMGM3ZWYzXkEyXkFqcGc@._V1_UX500_.jpg",
    "36":  "https://m.media-amazon.com/images/M/MV5BZGRiZDZhZjItM2M3ZC00Y2IyLTk3Y2MtMWY5YjliNDFkZTJlXkEyXkFqcGc@._V1_UX500_.jpg",
    "4":  "https://m.media-amazon.com/images/M/MV5BMDIxMzBlZDktZjMxNy00ZGI4LTgxNDEtYWRlNzRjMjJmOGQ1XkEyXkFqcGc@._V1_UX500_.jpg",
    "50":  "https://m.media-amazon.com/images/M/MV5BZjYyNGY1MDEtN2I1MC00MGVhLTljZTYtODQ1NzQ0ODc2NzZlXkEyXkFqcGc@._V1_UX500_.jpg",
    "45":  "https://m.media-amazon.com/images/M/MV5BOTE5MDUxZDUtZWZmZC00NDVmLWFhOGQtNWI2YTc4NzY3MGQ0XkEyXkFqcGc@._V1_UX500_.jpg",
    "60":  "https://m.media-amazon.com/images/M/MV5BYjM1N2Q0YWEtN2E5MC00NDM3LTk2NTEtMTc1NTk5OTA5ZGIzXkEyXkFqcGc@._V1_UX500_.jpg",
    "38":  "https://m.media-amazon.com/images/M/MV5BNThiZjA3MjItZGY5Ni00ZmJhLWEwN2EtOTBlYTA4Y2E0M2ZmXkEyXkFqcGc@._V1_UX500_.jpg",
    "83":  "https://m.media-amazon.com/images/M/MV5BMDQ0ZTg2OGUtZjMyOC00M2M5LThkMmItZmM2MmUzMmIxMWJhXkEyXkFqcGc@._V1_UX500_.jpg",
    "85":  "https://m.media-amazon.com/images/M/MV5BMGQzZDFjZWUtZDU4ZS00ZjM3LTgyYmItYjA3YmIwYzRkZWY3XkEyXkFqcGc@._V1_UX500_.jpg",
    "96":  "https://m.media-amazon.com/images/M/MV5BYjY0YTQ1OTAtYjEyNy00NTQ4LThlMTQtM2QwYTVhYWFhNjU5XkEyXkFqcGc@._V1_UX500_.jpg",
    "82":  "https://m.media-amazon.com/images/M/MV5BMjI1ODZkYTgtYTY3Yy00ZTJkLWFkOTgtZDUyYWM4MzQwNjk0XkEyXkFqcGc@._V1_UX500_.jpg",
    "23":  "https://m.media-amazon.com/images/M/MV5BNDdhOGJhYzctYzYwZC00YmI2LWI0MjctYjg4ODdlMDExYjBlXkEyXkFqcGc@._V1_UX500_.jpg",
    "51":  "https://m.media-amazon.com/images/M/MV5BODZhOWI1ODgtMzdiOS00YjNkLTgwOGUtYmIyZDg5ZmQwMzQ1XkEyXkFqcGc@._V1_UX500_.jpg",
    "92":  "https://m.media-amazon.com/images/M/MV5BNjU0NDFkMTQtZWY5OS00MmZhLTg3Y2QtZmJhMzMzMWYyYjc2XkEyXkFqcGc@._V1_UX500_.jpg",
    "20":  "https://m.media-amazon.com/images/M/MV5BY2IzNzMxZjctZjUxZi00YzAxLTk3ZjMtODFjODdhMDU5NDM1XkEyXkFqcGc@._V1_UX500_.jpg",
    "59":  "https://m.media-amazon.com/images/M/MV5BMjExMTg5OTU0NF5BMl5BanBnXkFtZTcwMjMxMzMzMw@@._V1_UX500_.jpg",
    "86":  "https://m.media-amazon.com/images/M/MV5BMGJiNzllYjktODAzNS00OGUzLTlmY2MtMjA2ZTZhYTY1OTc4XkEyXkFqcGc@._V1_UX500_.jpg",
    "69":  "https://m.media-amazon.com/images/M/MV5BODZhMWJlNjYtNDExNC00MTIzLTllM2ItOGQ2NGVjNDQ3MzkzXkEyXkFqcGc@._V1_UX500_.jpg",
    "54":  "https://m.media-amazon.com/images/M/MV5BMTljNzc4YWEtYTZlMS00ODMyLWIwMTAtNWQxY2VkMDEwYTk5XkEyXkFqcGc@._V1_UX500_.jpg",
    "66":  "https://m.media-amazon.com/images/M/MV5BNmM5ZThhY2ItOGRjOS00NzZiLWEwYTItNDgyMjFkOTgxMmRiXkEyXkFqcGc@._V1_UX500_.jpg",
    "57":  "https://m.media-amazon.com/images/M/MV5BOGNhMjg2ZjgtYzk4Ni00MTViLTg1MmUtYzM2MDZiYjZlMmU3XkEyXkFqcGc@._V1_UX500_.jpg",
    "43":  "https://m.media-amazon.com/images/M/MV5BNGRkYTNhOWQtYmI0Ni00MjZhLWJmMzAtMTA2Mjg4NGNiNDU0XkEyXkFqcGc@._V1_UX500_.jpg",
    "95":  "https://m.media-amazon.com/images/M/MV5BNzEyZTUxMWItMGVhYy00Y2NlLTljYTMtYzBmMzI1YmUyMDBkXkEyXkFqcGc@._V1_UX500_.jpg",
    "80":  "https://m.media-amazon.com/images/M/MV5BZTcyN2Y0MDYtMGI1NC00MWQ1LWFhZGMtN2U4NTcxZGYyNjljXkEyXkFqcGc@._V1_UX500_.jpg",
    "35":  "https://m.media-amazon.com/images/M/MV5BYWQ4YmNjYjEtOWE1Zi00Y2U4LWI4NTAtMTU0MjkxNWQ1ZmJiXkEyXkFqcGc@._V1_UX500_.jpg",
    "41":  "https://m.media-amazon.com/images/M/MV5BZWU0NWZhYzMtZmNlYy00MjA1LTgyZWEtYmNjNzdjYmRkOTkzXkEyXkFqcGc@._V1_UX500_.jpg",
    "5":  "https://m.media-amazon.com/images/M/MV5BYjE4NzdmOTYtYjc5Yi00YzBiLWEzNDEtNTgxZGQ2MWVkN2NiXkEyXkFqcGc@._V1_UX500_.jpg",
    "34":  "https://m.media-amazon.com/images/M/MV5BYjZhMzFiZjItODA3ZC00MmRhLWIzMGYtMmVjOWUwYTA3MTRjXkEyXkFqcGc@._V1_UX500_.jpg",
    "6":  "https://m.media-amazon.com/images/M/MV5BNjM1ZDQxYWUtMzQyZS00MTE1LWJmZGYtNGUyNTdlYjM3ZmVmXkEyXkFqcGc@._V1_UX500_.jpg",
    "53":  "https://m.media-amazon.com/images/M/MV5BM2U4NjgzODUtODkyOC00YTE2LTlhNTItYzFlYmM1NTEzZDA2XkEyXkFqcGc@._V1_UX500_.jpg",
    "2":  "https://m.media-amazon.com/images/M/MV5BNGEwYjgwOGQtYjg5ZS00Njc1LTk2ZGEtM2QwZWQ2NjdhZTE5XkEyXkFqcGc@._V1_UX500_.jpg",
    "44":  "https://m.media-amazon.com/images/M/MV5BZThiZjU5ZDQtZDI4Mi00ZGYyLTkzOTktYmIzZTFlZTkxYzg5XkEyXkFqcGc@._V1_UX500_.jpg",
    "98":  "https://m.media-amazon.com/images/M/MV5BYWE0NDIxZTktMDg2Yi00NjA5LTlhMzMtZjViOTNkODhjNjZjXkEyXkFqcGc@._V1_UX500_.jpg",
    "72":  "https://m.media-amazon.com/images/M/MV5BMTAwNzNjYWItZmI0Ni00ZTcyLWIwNWMtZjlmNGMxZTEyYTJmXkEyXkFqcGc@._V1_UX500_.jpg",
    "11":  "https://m.media-amazon.com/images/M/MV5BNDYwNzVjMTItZmU5YS00YjQ5LTljYjgtMjY2NDVmYWMyNWFmXkEyXkFqcGc@._V1_UX500_.jpg",
    "70":  "https://m.media-amazon.com/images/M/MV5BMTk4ODQzNDY3Ml5BMl5BanBnXkFtZTcwODA0NTM4Nw@@._V1_UX500_.jpg",
    "68":  "https://m.media-amazon.com/images/M/MV5BN2ZiMmQ0YWItN2IwZS00Y2NhLWE0NzQtNGNiOGFjN2U4MWNmXkEyXkFqcGc@._V1_UX500_.jpg",
    "1":  "https://m.media-amazon.com/images/M/MV5BMDAyY2FhYjctNDc5OS00MDNlLThiMGUtY2UxYWVkNGY2ZjljXkEyXkFqcGc@._V1_UX500_.jpg",
    "58":  "https://m.media-amazon.com/images/M/MV5BMjIyNTQ5NjQ1OV5BMl5BanBnXkFtZTcwODg1MDU4OA@@._V1_UX500_.jpg",
    "55":  "https://m.media-amazon.com/images/M/MV5BZDhiMTljYjYtODc1Yy00MmEwLTg2OTYtYmE1YTRmNDE4MmEwXkEyXkFqcGc@._V1_UX500_.jpg",
    "33":  "https://m.media-amazon.com/images/M/MV5BYjk1Y2U4MjQtY2ZiNS00OWQyLWI3MmYtZWUwNmRjYWRiNWNhXkEyXkFqcGc@._V1_UX500_.jpg",
    "88":  "https://m.media-amazon.com/images/M/MV5BMTgxOTY4Mjc0MF5BMl5BanBnXkFtZTcwNTA4MDQyMw@@._V1_UX500_.jpg",
    "67":  "https://m.media-amazon.com/images/M/MV5BNDE3NmIzZjItMzNlMi00YWI0LWIzMTktMGRkMWE0ZDhiMmM5XkEyXkFqcGc@._V1_UX500_.jpg",
    "27":  "https://m.media-amazon.com/images/M/MV5BZTBhOGYzZjQtYzE0Mi00MGIwLWE0MWYtNzMxNTM2OTFkM2NjXkEyXkFqcGc@._V1_UX500_.jpg",
    "16":  "https://m.media-amazon.com/images/M/MV5BN2NmN2VhMTQtMDNiOS00NDlhLTliMjgtODE2ZTY0ODQyNDRhXkEyXkFqcGc@._V1_UX500_.jpg",
    "64":  "https://m.media-amazon.com/images/M/MV5BMjMwNDkxMTgzOF5BMl5BanBnXkFtZTgwNTkwNTQ3NjM@._V1_UX500_.jpg",
    "24":  "https://m.media-amazon.com/images/M/MV5BZGZhZGQ1ZWUtZTZjYS00MDJhLWFkYjctN2ZlYjE5NWYwZDM2XkEyXkFqcGc@._V1_UX500_.jpg",
    "19":  "https://m.media-amazon.com/images/M/MV5BYzdjMDAxZGItMjI2My00ODA1LTlkNzItOWFjMDU5ZDJlYWY3XkEyXkFqcGc@._V1_UX500_.jpg",
    "29":  "https://m.media-amazon.com/images/M/MV5BOGUwMDk0Y2MtNjBlNi00NmRiLTk2MWYtMGMyMDlhYmI4ZDBjXkEyXkFqcGc@._V1_UX500_.jpg",
    "61":  "https://m.media-amazon.com/images/M/MV5BMTU0NTkyNzYwMF5BMl5BanBnXkFtZTgwMDU0NDk5MTI@._V1_UX500_.jpg",
    "94":  "https://m.media-amazon.com/images/M/MV5BMmMzYjg4NDctYWY0Mi00OGViLWIzMTMtYWNlZGY5ZDJmYjk3XkEyXkFqcGc@._V1_UX500_.jpg",
    "97":  "https://m.media-amazon.com/images/M/MV5BYjk1ZDJlMmUtOWQ0Zi00MDM5LTk1OGYtODczNjFmMGYwZGVkXkEyXkFqcGc@._V1_UX500_.jpg",
    "9":  "https://m.media-amazon.com/images/M/MV5BNzIxMDQ2YTctNDY4MC00ZTRhLTk4ODQtMTVlOWY4NTdiYmMwXkEyXkFqcGc@._V1_UX500_.jpg",
    "74":  "https://m.media-amazon.com/images/M/MV5BMzc2MjM0NTMtOGY4NC00NzY1LWE2ODUtZjMzY2RhNGNkZDAyXkEyXkFqcGc@._V1_UX500_.jpg",
    "37":  "https://m.media-amazon.com/images/M/MV5BNTc0YmQxMjEtODI5MC00NjFiLTlkMWUtOGQ5NjFmYWUyZGJhXkEyXkFqcGc@._V1_UX500_.jpg",
    "7":  "https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX500_.jpg",
    "52":  "https://m.media-amazon.com/images/M/MV5BN2NhMDk2MmEtZDQzOC00MmY5LThhYzAtMDdjZGFjOGZjMjdjXkEyXkFqcGc@._V1_UX500_.jpg",
    "81":  "https://m.media-amazon.com/images/M/MV5BNDdjZGQ5YzEtNTc2My00Mjc0LWFlMTctYzkwMzZlNzdiZWYzXkEyXkFqcGc@._V1_UX500_.jpg",
    "39":  "https://m.media-amazon.com/images/M/MV5BMTI1MTY2OTIxNV5BMl5BanBnXkFtZTYwNjQ4NjY3._V1_UX500_.jpg",
    "48":  "https://m.media-amazon.com/images/M/MV5BODVkZGFhNGQtYjdiYi00Njc4LWFmYTItNTlmNzJjMTg1ZDc5XkEyXkFqcGc@._V1_UX500_.jpg",
    "93":  "https://m.media-amazon.com/images/M/MV5BMTg2NDg3ODg4NF5BMl5BanBnXkFtZTcwNzk3NTc3Nw@@._V1_UX500_.jpg",
    "90":  "https://m.media-amazon.com/images/M/MV5BNDlkZmVkZDAtZGFmMS00OWIzLWJkY2YtNWE5NjNhNjhiZGE3XkEyXkFqcGc@._V1_UX500_.jpg",
    "21":  "https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX500_.jpg",
    "56":  "https://m.media-amazon.com/images/M/MV5BMGQ3Y2Q4NjktN2E4Ny00Y2Q2LTliZDUtZTNiNjRhY2I0NGIyXkEyXkFqcGc@._V1_UX500_.jpg",
    "46":  "https://m.media-amazon.com/images/M/MV5BNWEzN2U1YTYtYTQyMS00NTVkLWE2NGQtZWFlMmM0MDNjMmRiXkEyXkFqcGc@._V1_UX500_.jpg",
    "75":  "https://m.media-amazon.com/images/M/MV5BZTA3OWVjOWItNjE1NS00NzZiLWE1MjgtZDZhMWI1ZTlkNzYwXkEyXkFqcGc@._V1_UX500_.jpg",
    "79":  "https://m.media-amazon.com/images/M/MV5BNzY3OWQ5NDktNWQ2OC00ZjdlLThkMmItMDhhNDk3NTFiZGU4XkEyXkFqcGc@._V1_UX500_.jpg",
    "84":  "https://m.media-amazon.com/images/M/MV5BNzc4ZWQ3NmYtODE0Ny00YTQ4LTlkZWItNTBkMGQ0MmUwMmJlXkEyXkFqcGc@._V1_UX500_.jpg",
    "32":  "https://m.media-amazon.com/images/M/MV5BMjEwNmEwYjgtNTk3ZC00NjljLTg5ZDctZTY3ZGQwZjRkZmQxXkEyXkFqcGc@._V1_UX500_.jpg",
    "89":  "https://m.media-amazon.com/images/M/MV5BYzEyMzQ1OTktZTljZi00OWQzLWE2ZmUtZjQyNzBjYjE1NTc0XkEyXkFqcGc@._V1_UX500_.jpg",
    "31":  "https://m.media-amazon.com/images/M/MV5BNTEyNmEwOWUtYzkyOC00ZTQ4LTllZmUtMjk0Y2YwOGUzYjRiXkEyXkFqcGc@._V1_UX500_.jpg",
    "15":  "https://m.media-amazon.com/images/M/MV5BMTkxNGFlNDktZmJkNC00MDdhLTg0MTEtZjZiYWI3MGE5NWIwXkEyXkFqcGc@._V1_UX500_.jpg",
    "25":  "https://m.media-amazon.com/images/M/MV5BYjY4NGI5OTUtY2ZlZS00Zjk4LTk5N2MtN2JmYWVjNGNmMGRlXkEyXkFqcGc@._V1_UX500_.jpg",
    "18":  "https://m.media-amazon.com/images/M/MV5BYjBkMjgzMzYtNzRiMS00NDc3LWE4YTUtZjYxYjZhNjNhYzhhXkEyXkFqcGc@._V1_UX500_.jpg",
    "42":  "https://m.media-amazon.com/images/M/MV5BMzhiOTQ0NDItOTg0Zi00OGVmLWE0OGEtMTI4NDM0NWMxZWU4XkEyXkFqcGc@._V1_UX500_.jpg",
    "100":  "https://m.media-amazon.com/images/M/MV5BZWIzODI2OGItMzM0Ny00OGRmLTlkNmItMDQxMTFmMTk3YmQwXkEyXkFqcGc@._V1_UX500_.jpg"
}
;

const IMDB_CAST_DATA = {"1":[{"name":"Tim Robbins","role":"Andy Dufresne"},{"name":"Morgan Freeman","role":"Ellis Boyd \"Red\" Redding"},{"name":"Bob Gunton","role":"Samuel Norton"},{"name":"William Sadler","role":"Heywood"},{"name":"Clancy Brown","role":"Byron Hadley"},{"name":"Gil Bellows","role":"Tommy Williams"},{"name":"James Whitmore","role":"Brooks Hatlen"}],"2":[{"name":"Marlon Brando","role":"Vito Corleone"},{"name":"Al Pacino","role":"Michael Corleone"},{"name":"James Caan","role":"Sonny Corleone"},{"name":"Richard Castellano","role":"Peter Clemenza"},{"name":"Robert Duvall","role":"Tom Hagen"},{"name":"Sterling Hayden","role":"Captain McCluskey"},{"name":"John Marley","role":"Jack Woltz"},{"name":"Richard Conte","role":"Emilio Barzini"},{"name":"Al Lettieri","role":"Virgil Sollozzo"},{"name":"Diane Keaton","role":"Kay Adams Corleone"}],"3":[{"name":"Christian Bale","role":"Bruce Wayne / Batman"},{"name":"Michael Caine","role":"Alfred Pennyworth"},{"name":"Heath Ledger","role":"the Joker"},{"name":"Gary Oldman","role":"James \"Jim\" Gordon"},{"name":"Aaron Eckhart","role":"Harvey Dent / Two-Face"},{"name":"Maggie Gyllenhaal","role":"Rachel Dawes"},{"name":"Morgan Freeman","role":"Lucius Fox"}],"4":[{"name":"Al Pacino","role":"Michael Corleone"},{"name":"Robert Duvall","role":"Tom Hagen"},{"name":"Diane Keaton","role":"Kay Adams Corleone"},{"name":"Robert De Niro","role":"Vito Corleone"},{"name":"Oreste Baldini","role":"young Vito Corleone"},{"name":"John Cazale","role":"Fredo Corleone"},{"name":"Talia Shire","role":"Connie Corleone"},{"name":"Lee Strasberg","role":"Hyman Roth"},{"name":"John Megna","role":"young Hyman Roth"},{"name":"Michael V. Gazzo","role":"Frank Pentangeli"}],"5":[{"name":"Martin Balsam","role":"Juror #1"},{"name":"John Fiedler","role":"Juror #2"},{"name":"Rudy Bond","role":""},{"name":"Joseph Sweeney","role":"Juror #9"},{"name":"Edward Binns","role":"Juror #6"},{"name":"E. G. Marshall","role":"Juror #4"},{"name":"Henry Fonda","role":"Juror #8"},{"name":"Lee J. Cobb","role":"Juror #3"},{"name":"Jack Klugman","role":"Juror #5"},{"name":"Walter Stocker","role":""}],"6":[{"name":"Liam Neeson","role":"Oskar Schindler"},{"name":"Ben Kingsley","role":"Itzhak Stern"},{"name":"Ralph Fiennes","role":"Amon Göth"},{"name":"Caroline Goodall","role":"Emilie Schindler"},{"name":"Jonathan Sagall","role":"Poldek Pfefferberg"},{"name":"Embeth Davidtz","role":"Helen Hirsch"},{"name":"Małgorzata Gebel","role":"Wiktoria Klonowska"},{"name":"Mark Ivanir","role":"Marcel Goldberg"},{"name":"Beatrice Macola","role":"Ingrid"},{"name":"Andrzej Seweryn","role":"Julian Scherner"}],"7":[{"name":"John Rhys-Davies","role":"Gimli"},{"name":"Miranda Otto","role":"Éowyn"},{"name":"John Noble","role":"Denethor"},{"name":"Ian McKellen","role":"Gandalf"},{"name":"Brad Dourif","role":"Gríma Wormtongue"},{"name":"Alan Howard","role":""},{"name":"Orlando Bloom","role":"Legolas"},{"name":"Andrew Lesnie","role":""},{"name":"Sarah McLeod","role":""},{"name":"Lawrence Makoare","role":"Witch-king of Angmar"}],"8":[{"name":"Tim Roth","role":"Ringo/\"Pumpkin\""},{"name":"Amanda Plummer","role":"Yolanda/\"Honey Bunny\""},{"name":"Maria de Medeiros","role":"Fabienne"},{"name":"Eric Stoltz","role":"Lance"},{"name":"Rosanna Arquette","role":"Jody"},{"name":"Christopher Walken","role":"Captain Koons"},{"name":"Bronagh Gallagher","role":"plays Jody\u0027s friend Trudi"},{"name":"Phil LaMarr","role":"portrays Marvin"},{"name":"Frank Whaley","role":"portrays Brett"},{"name":"Burr Steers","role":"appears as Roger"}],"9":[{"name":"Andy Serkis","role":"Gollum and Sméagol"},{"name":"Ian McKellen","role":"Gandalf the Grey"},{"name":"Kate Winslet","role":"Marigol"},{"name":"Jamie Dornan","role":"Strider"},{"name":"Leo Woodall","role":"Halvard"},{"name":"Lee Pace","role":"Thranduil"},{"name":"Elijah Wood","role":"Frodo Baggins"},{"name":"Anya Taylor-Joy","role":"Seren"},{"name":"Sam Heughan","role":"Berric"}],"10":[{"name":"Clint Eastwood","role":"\u0027Blondie\u0027"},{"name":"Lee Van Cleef","role":"\u0027Angel Eyes\u0027"},{"name":"Eli Wallach","role":"Tuco Benedicto Pacífico Juan María Ramírez"},{"name":"Aldo Giuffrè","role":"alcoholic Union Captain Clinton"},{"name":"Antonio Casas","role":"Stevens"},{"name":"Rada Rassimov","role":"María"},{"name":"Aldo Sambrell","role":"a member of Angel Eyes\u0027 gang"},{"name":"Enzo Petito","role":"the gun shop owner"},{"name":"Luigi Pistilli","role":"Father Pablo Ramírez, Tuco\u0027s brother"},{"name":"Livio Lorenzon","role":"Baker"}],"11":[{"name":"Tom Hanks","role":"Forrest Gump"},{"name":"Robin Wright","role":"Jenny Curran"},{"name":"Hanna R. Hall","role":"young Jenny Curran."},{"name":"Gary Sinise","role":"Lieutenant Dan Taylor"},{"name":"Mykelti Williamson","role":"Benjamin Buford \"Bubba\" Blue"},{"name":"Sally Field","role":"Mrs. Gump"},{"name":"Haley Joel Osment","role":"Forrest Gump Jr."},{"name":"Peter Dobson","role":"Elvis Presley"},{"name":"Dick Cavett","role":"himself"},{"name":"Sam Anderson","role":"Principal Hancock"}],"12":[{"name":"Viggo Mortensen","role":"Aragorn"},{"name":"Elijah Wood","role":"Frodo Baggins"},{"name":"Sean Astin","role":"Samwise Gamgee"},{"name":"Andy Serkis","role":"Gollum"},{"name":"Ian McKellen","role":"Gandalf the White"},{"name":"John Rhys-Davies","role":"Gimli"},{"name":"Orlando Bloom","role":"Legolas"},{"name":"Christopher Lee","role":"Saruman the White"},{"name":"Bernard Hill","role":"Théoden"},{"name":"Billy Boyd","role":"Peregrin Took"}],"13":[{"name":"Brad Pitt","role":"Tyler Durden"},{"name":"Edward Norton","role":"the unnamed narrator"},{"name":"Helena Bonham Carter","role":"Marla Singer"},{"name":"Meat Loaf Aday","role":"Robert \"Bob\" Paulsen"},{"name":"Jared Leto","role":"Angel Face"},{"name":"Holt McCallany","role":"the Mechanic"},{"name":"Zach Grenier","role":"Richard Chesler"},{"name":"Eion Bailey","role":"Ricky"},{"name":"Peter Iacangelo","role":"Lou, the owner of the bar where Fight Club meets"},{"name":"Thom Gossom Jr.","role":"Detective Stern"}],"14":[{"name":"Leonardo DiCaprio","role":"Dom Cobb"},{"name":"Ken Watanabe","role":"Saito"},{"name":"Joseph Gordon-Levitt","role":"Arthur"},{"name":"Marion Cotillard","role":"Mal"},{"name":"Elliot Page","role":"as Ariadne"},{"name":"Tom Hardy","role":"Eames"},{"name":"Cillian Murphy","role":"Robert Fischer"},{"name":"Tom Berenger","role":"Peter Browning"},{"name":"Michael Caine","role":"Stephen Miles, Cobb\u0027s mentor and father-in-law,"},{"name":"Dileep Rao","role":""}],"15":[{"name":"Mark Hamill","role":"Luke Skywalker"},{"name":"Harrison Ford","role":"Han Solo"},{"name":"Carrie Fisher","role":"Leia Organa"},{"name":"Billy Dee Williams","role":"Lando Calrissian"},{"name":"Anthony Daniels","role":": A humanoid protocol droid"},{"name":"David Prowse","role":"/ James Earl Jones"},{"name":"Peter Mayhew","role":"Chewbacca"},{"name":"Kenny Baker","role":"R2-D2"},{"name":"Frank Oz","role":"(puppeteer/voice) as Yoda: A diminutive"}],"16":[{"name":"Keanu Reeves","role":"Neo"},{"name":"Laurence Fishburne","role":"Morpheus"},{"name":"Carrie-Anne Moss","role":"Trinity"},{"name":"Hugo Weaving","role":"Agent Smith"},{"name":"Gloria Foster","role":"The Oracle"},{"name":"Joe Pantoliano","role":"Cypher"},{"name":"Marcus Chong","role":"Tank"},{"name":"Paul Goddard","role":"Agent Brown"},{"name":"Robert Taylor","role":"Agent Jones"},{"name":"Julian Arahanga","role":"Apoc"}],"17":[{"name":"Robert De Niro","role":"James \"Jimmy\" Conway"},{"name":"Ray Liotta","role":"Henry Hill"},{"name":"Joe Pesci","role":"Tommy DeVito"},{"name":"Lorraine Bracco","role":"Karen Hill"},{"name":"Paul Sorvino","role":"Paulie Cicero"},{"name":"Frank Sivero","role":"Frankie Carbone"},{"name":"Tony Darrow","role":"Sonny Bunz"},{"name":"Mike Starr","role":"Frenchy"},{"name":"Frank Vincent","role":"Billy Batts"},{"name":"Chuck Low","role":"Morris Kessler"}],"18":[{"name":"Jack Nicholson","role":"Randle Patrick \"R.P.\" McMurphy"},{"name":"Louise Fletcher","role":"Nurse Mildred Ratched"},{"name":"Will Sampson","role":"\"Chief\" Bromden"},{"name":"William Redfield","role":"Dale Harding"},{"name":"Brad Dourif","role":"Billy Bibbit"},{"name":"Sydney Lassick","role":"Charlie Cheswick"},{"name":"Christopher Lloyd","role":"Max Taber"},{"name":"Danny DeVito","role":"Martini"},{"name":"Dean Brooks","role":"Dr. John Spivey"},{"name":"William Duell","role":"Jim Sefelt"}],"19":[{"name":"Matthew McConaughey","role":"Joseph \"Coop\" Cooper"},{"name":"Anne Hathaway","role":"Dr. Amelia Brand"},{"name":"Jessica Chastain","role":"Murphy \"Murph\" Cooper"},{"name":"Ellen Burstyn","role":"elderly Murph"},{"name":"Mackenzie Foy","role":"10-year-old Murph"},{"name":"John Lithgow","role":"Donald, Cooper\u0027s father-in-law"},{"name":"Michael Caine","role":"Professor John Brand"},{"name":"Casey Affleck","role":"Tom Cooper"},{"name":"Timothée Chalamet","role":"15-year-old Tom"},{"name":"Wes Bentley","role":"Doyle"}],"20":[{"name":"Brad Pitt","role":"David Mills"},{"name":"Morgan Freeman","role":"William Somerset"},{"name":"Gwyneth Paltrow","role":"Tracy Mills"},{"name":"Richard Roundtree","role":"Martin Talbot"},{"name":"R. Lee Ermey","role":"the police captain"},{"name":"John C. McGinley","role":"California"},{"name":"Kevin Spacey","role":"John Doe"}],"21":[{"name":"James Stewart","role":"George Bailey"},{"name":"Donna Reed","role":"Mary Hatch Bailey"},{"name":"Lionel Barrymore","role":"Mr. Potter"},{"name":"Thomas Mitchell","role":"Uncle Billy"},{"name":"Henry Travers","role":"Clarence"},{"name":"Samuel S. Hinds","role":"Pa Bailey"},{"name":"Beulah Bondi","role":"Mrs. Bailey"},{"name":"Todd Karns","role":"Harry Bailey"},{"name":"Frank Faylen","role":"Ernie"},{"name":"Ward Bond","role":"Bert"}],"22":[{"name":"Toshirō Mifune","role":""},{"name":"Takashi Shimura","role":", a war-weary rōnin and the leader of the seven"},{"name":"Isao Kimura","role":""},{"name":"Daisuke Katō","role":", Kambei\u0027s old friend and former lieutenant"},{"name":"Seiji Miyaguchi","role":", a serious and skilled swordsman"},{"name":"Yoshio Inaba","role":", Kambei\u0027s second-in-command"},{"name":"Minoru Chiaki","role":", an amiable though less-skilled fighter"},{"name":"Yoshio Tsuchiya","role":", a proactive but rash villager"},{"name":"Bokuzen Hidari","role":", a timid villager"},{"name":"Yukiko Shimazaki","role":"Rikichi\u0027s wife"}],"23":[{"name":"Jodie Foster","role":"Clarice Starling"},{"name":"Anthony Hopkins","role":"Dr. Hannibal Lecter"},{"name":"Scott Glenn","role":"Jack Crawford"},{"name":"Ted Levine","role":"Jame \"Buffalo Bill\" Gumb"},{"name":"Anthony Heald","role":"Dr. Frederick Chilton"},{"name":"Brooke Smith","role":"Catherine Martin"},{"name":"Diane Baker","role":"U.S. Senator Ruth Martin"},{"name":"Kasi Lemmons","role":"Ardelia Mapp"},{"name":"Charles Napier","role":"Lt. Bill Boyle"},{"name":"Tracey Walter","role":"Lamar"}],"24":[{"name":"Tom Hanks","role":"John H. Miller"},{"name":"Edward Burns","role":"Richard Reiben"},{"name":"Tom Sizemore","role":"Mike Horvath"},{"name":"Jeremy Davies","role":"Timothy Upham"},{"name":"Vin Diesel","role":"Adrian Caparzo"},{"name":"Adam Goldberg","role":"Stanley \"Fish\" Mellish"},{"name":"Barry Pepper","role":"Daniel Jackson"},{"name":"Giovanni Ribisi","role":"Irwin Wade"},{"name":"Matt Damon","role":"James Francis Ryan"},{"name":"Dennis Farina","role":"Walter Anderson"}],"25":[{"name":"Renato de Souza","role":""},{"name":"Michel Gomes","role":""},{"name":"Olivia Araújo","role":""},{"name":"Graziella Moretto","role":""},{"name":"Alice Braga","role":""},{"name":"Dani Ornellas","role":""},{"name":"Gero Camilo","role":""},{"name":"Phellipe Haagensen","role":""},{"name":"Babu Santana","role":""},{"name":"Arlindo Lopes","role":""}],"26":[{"name":"Tom Hanks","role":"Paul Edgecomb"},{"name":"Dabbs Greer","role":"old Paul Edgecomb"},{"name":"David Morse","role":"Brutus \"Brutal\" Howell"},{"name":"Bonnie Hunt","role":"Jan Edgecomb"},{"name":"Michael Clarke Duncan","role":"John Coffey"},{"name":"James Cromwell","role":"Hal Moores"},{"name":"Michael Jeter","role":"Eduard \"Del\" Delacroix"},{"name":"Graham Greene","role":"Arlen Bitterbuck"},{"name":"Doug Hutchison","role":"Percy Wetmore"},{"name":"Sam Rockwell","role":"William \"Wild Bill\" Wharton"}],"27":[{"name":"Roberto Benigni","role":"Guido Orefice"},{"name":"Nicoletta Braschi","role":"Dora"},{"name":"Giorgio Cantarini","role":"Giosuè Orefice, Guido and Dora\u0027s son"},{"name":"Giustino Durano","role":"Uncle Eliseo"},{"name":"Horst Buchholz","role":"Doctor Lessing"},{"name":"Marisa Paredes","role":"(dubbed by ) as Dora\u0027s mother, a rich socialite"},{"name":"Lydia Alfonsi","role":"Guicciardini"},{"name":"Giuliana Lojodice","role":"the Headmistress"},{"name":"Raffaella Lebboroni","role":"Elena"},{"name":"Richard Sammel","role":""}],"28":[{"name":"Earl Boen","role":"Peter Silberman"},{"name":"Michael Biehn","role":"Kyle Reese"},{"name":"William Wisher Jr.","role":""},{"name":"S. Epatha Merkerson","role":""},{"name":"Cástulo Guerra","role":""},{"name":"Robert Patrick","role":"T-1000"},{"name":"Joe Morton","role":"Miles Dyson"},{"name":"Michael Edwards","role":"John Connor"},{"name":"Linda Hamilton","role":"Sarah Connor"},{"name":"Nikki Cox","role":""}],"29":[{"name":"Mark Hamill","role":"Luke Skywalker"},{"name":"Harrison Ford","role":"Han Solo"},{"name":"Carrie Fisher","role":"Princess Leia Organa"},{"name":"Peter Cushing","role":"Grand Moff Tarkin"},{"name":"Alec Guinness","role":""},{"name":"Anthony Daniels","role":""},{"name":"Kenny Baker","role":""},{"name":"Peter Mayhew","role":"Chewbacca"},{"name":"David Prowse","role":"/ James Earl Jones"}],"30":[{"name":"Michael J. Fox","role":"Marty McFly"},{"name":"Christopher Lloyd","role":"Emmett \"Doc\" Brown"},{"name":"Lea Thompson","role":"Lorraine Baines McFly"},{"name":"Crispin Glover","role":"George McFly"},{"name":"Thomas F. Wilson","role":"Biff Tannen"}],"31":[{"name":"Mari Natsuki","role":"Yubaba"},{"name":"Takehiko Ono","role":""},{"name":"Tatsuya Gashūin","role":""},{"name":"Ken Yasuda","role":""},{"name":"Yō Ōizumi","role":""},{"name":"Bunta Sugawara","role":""},{"name":"Takashi Naitō","role":""},{"name":"Rumi Hiiragi","role":"Chihiro Ogino"},{"name":"Tsunehiko Kamijō","role":""},{"name":"Yoomi Tamai","role":""}],"32":[{"name":"Adrien Brody","role":"Władysław Szpilman"},{"name":"Thomas Kretschmann","role":"Captain Wilm Hosenfeld"},{"name":"Frank Finlay","role":"Samuel Szpilman, Father"},{"name":"Maureen Lipman","role":"Edwarda Szpilman, Mother"},{"name":"Emilia Fox","role":"Dorota"},{"name":"Ed Stoppard","role":"Henryk Szpilman"},{"name":"Julia Rayner","role":"Regina Szpilman"},{"name":"Jessica Kate Meyer","role":"Halina Szpilman"},{"name":"Michał Żebrowski","role":"Jurek"},{"name":"Richard Ridings","role":"Mr. Lipa"}],"33":[{"name":"Song Kang-ho","role":"Kim Ki-taek"},{"name":"Lee Sun-kyun","role":"Park Dong-ik"},{"name":"Cho Yeo-jeong","role":"Choi Yeon-gyo"},{"name":"Choi Woo-shik","role":"Kim Ki-woo / \"Kevin\""},{"name":"Park So-dam","role":"Kim Ki-jung / \"Jessica\""},{"name":"Jang Hye-jin","role":"Chung-sook"},{"name":"Lee Jung-eun","role":"Gook Moon-gwang"},{"name":"Park Myung-hoon","role":"Oh Geun-sae"},{"name":"Jung Ji-so","role":"Park Da-hye"},{"name":"Jung Hyeon-jun","role":"Park Da-song"}],"34":[{"name":"Anthony Perkins","role":"Norman Bates"},{"name":"Vera Miles","role":"Lila Crane"},{"name":"John Gavin","role":"Sam Loomis"},{"name":"Martin Balsam","role":"Private Investigator Milton Arbogast"},{"name":"John McIntire","role":"Deputy Sheriff Al Chambers"},{"name":"Simon Oakland","role":"Dr. Richman"},{"name":"Frank Albertson","role":"Tom Cassidy"},{"name":"Pat Hitchcock","role":"Caroline"},{"name":"Vaughn Taylor","role":"George Lowery"},{"name":"Lurene Tuttle","role":"Mrs. Chambers"}],"35":[{"name":"Russell Crowe","role":"Maximus Decimus Meridius"},{"name":"Joaquin Phoenix","role":"Commodus"},{"name":"Connie Nielsen","role":"Lucilla"},{"name":"Oliver Reed","role":"Antonius Proximo"},{"name":"Derek Jacobi","role":"Senator Gracchus"},{"name":"Djimon Hounsou","role":"Juba"},{"name":"Richard Harris","role":"Marcus Aurelius"},{"name":"David Hemmings","role":"Cassius"},{"name":"David Schofield","role":"Senator Falco"},{"name":"John Shrapnel","role":"Senator Gaius"}],"36":[{"name":"Matthew Broderick","role":"Simba"},{"name":"Jonathan Taylor Thomas","role":"voiced young Simba"},{"name":"Jeremy Irons","role":"Scar"},{"name":"James Earl Jones","role":"Mufasa"},{"name":"Moira Kelly","role":"Nala"},{"name":"Nathan Lane","role":"Timon"},{"name":"Ernie Sabella","role":"Pumbaa"},{"name":"Robert Guillaume","role":"Rafiki"},{"name":"Rowan Atkinson","role":"Zazu"},{"name":"Madge Sinclair","role":"Sarabi"}],"37":[{"name":"Timothée Chalamet","role":"Paul Atreides"},{"name":"Zendaya","role":"Chani"},{"name":"Rebecca Ferguson","role":"Lady Jessica"},{"name":"Josh Brolin","role":"Gurney Halleck"},{"name":"Austin Butler","role":"Feyd-Rautha"},{"name":"Florence Pugh","role":"Princess Irulan"},{"name":"Dave Bautista","role":"Rabban"},{"name":"Christopher Walken","role":"Emperor Shaddam IV"},{"name":"Léa Seydoux","role":"Lady Margot Fenring"},{"name":"Souheila Yacoub","role":"Shishakli, a Fremen warrior and Chani\u0027s friend"}],"38":[{"name":"Shameik Moore","role":"Miles Morales / Spider-Man"},{"name":"Hailee Steinfeld","role":"Gwen Stacy / Spider-Gwen"},{"name":"Brian Tyree Henry","role":"Jefferson Morales"},{"name":"Lauren Vélez","role":"Rio Morales"},{"name":"Jake Johnson","role":"Peter B. Parker / Spider-Man"},{"name":"Jason Schwartzman","role":"Dr. Johnathon Ohnn / The Spot"},{"name":"Karan Soni","role":"Pavitr Prabhakar / Spider-Man India"},{"name":"John Mulaney","role":"Peter Porker / Spider-Ham"},{"name":"Kimiko Glenn","role":"Peni Parker / SP//dr"},{"name":"Daniel Kaluuya","role":"Hobie Brown / Spider-Punk"}],"39":[{"name":"Leonardo DiCaprio","role":"Trooper William \"Billy\" Costigan Jr."},{"name":"Matt Damon","role":"Staff Sergeant Colin Sullivan"},{"name":"Jack Nicholson","role":"Francis \"Frank\" Costello"},{"name":"Mark Wahlberg","role":"Staff Sergeant Sean Dignam"},{"name":"Martin Sheen","role":"Captain Oliver \"Charlie\" Queenan"},{"name":"Ray Winstone","role":"Arnold \"Frenchie\" French"},{"name":"Vera Farmiga","role":"Dr. Madolyn Madden"},{"name":"Alec Baldwin","role":"Captain George Ellerby"},{"name":"Anthony Anderson","role":"Trooper Brown"},{"name":"Kevin Corrigan","role":"Sean Costigan"}],"40":[{"name":"Miles Teller","role":"Andrew Neiman"},{"name":"J. K. Simmons","role":"Terence Fletcher, Andrew\u0027s jazz instructor"},{"name":"Paul Reiser","role":"Jim Neiman, Andrew\u0027s father"},{"name":"Melissa Benoist","role":"Nicole, Andrew\u0027s girlfriend"},{"name":"Austin Stowell","role":"Ryan Connolly"},{"name":"Chris Mulkey","role":"Frank Neiman, Andrew\u0027s uncle and Jim\u0027s brother"},{"name":"Damon Gupton","role":"Mr. Kramer, Andrew\u0027s first instructor"},{"name":"Michael D. Cohen","role":"Stagehand Overbrook"}],"41":[{"name":"Hugh Jackman","role":"Robert \"The Great Danton\" Angier / Lord Caldlow"},{"name":"Christian Bale","role":""},{"name":"Michael Caine","role":"John Cutter, the stage engineer"},{"name":"Scarlett Johansson","role":"Olivia Wenscombe"},{"name":"Piper Perabo","role":"Julia McCullough"},{"name":"Rebecca Hall","role":"Sarah Borden"},{"name":"David Bowie","role":"Nikola Tesla"},{"name":"Andy Serkis","role":"Mr. Alley"},{"name":"Ricky Jay","role":"Milton the Magician"},{"name":"Roger Rees","role":"Owens, a solicitor working for Lord Caldlow."}],"42":[{"name":"Edward Norton","role":"Derek Vinyard, a former neo-Nazi"},{"name":"Edward Furlong","role":"Danny Vinyard, Derek\u0027s younger brother"},{"name":"Beverly D\u0027Angelo","role":"Doris Vinyard, Derek\u0027s mother"},{"name":"Jennifer Lien","role":"Davina Vinyard, Derek\u0027s younger sister"},{"name":"Ethan Suplee","role":"Seth Ryan"},{"name":"Fairuza Balk","role":"Stacey"},{"name":"Avery Brooks","role":"Dr. Bob Sweeney"},{"name":"Elliott Gould","role":"Murray"},{"name":"Stacy Keach","role":"Cameron Alexander"},{"name":"William Russ","role":"Dennis Vinyard"}],"43":[{"name":"Jean Reno","role":"Léon"},{"name":"Natalie Portman","role":"Mathilda Lando"},{"name":"Gary Oldman","role":"Norman Stansfield"},{"name":"Danny Aiello","role":"Tony"},{"name":"Michael Badalucco","role":"Mr. Lando, Mathilda\u0027s father"},{"name":"Ellen Greene","role":"Margie Lando, Mathilda\u0027s stepmother"},{"name":"Peter Appel","role":"Malky"},{"name":"Adam Busch","role":"Manolo"},{"name":"Joseph Malerba","role":"Stairway Swat"},{"name":"Maïwenn","role":"The Blond Babe"}],"44":[{"name":"Tatsuya Nakadai","role":""},{"name":"Rentarō Mikuni","role":""},{"name":"Akira Ishihama","role":""},{"name":"Shima Iwashita","role":""},{"name":"Tetsurō Tamba","role":""},{"name":"Ichirō Nakatani","role":""},{"name":"Kei Satō","role":""},{"name":"Yoshio Inaba","role":""}],"45":[{"name":"Kevin Spacey","role":"Roger \"Verbal\" Kint/Keyser Söze"},{"name":"Gabriel Byrne","role":"Dean Keaton"},{"name":"Chazz Palminteri","role":"Agent Dave Kujan"},{"name":"Stephen Baldwin","role":"McManus"},{"name":"Benicio del Toro","role":"Fenster"},{"name":"Kevin Pollak","role":"Todd Hockney"},{"name":"Pete Postlethwaite","role":"Kobayashi"},{"name":"Suzy Amis","role":"Edie Finneran, Keaton\u0027s attorney and girlfriend"},{"name":"Giancarlo Esposito","role":"FBI Agent Jack Baer"},{"name":"Dan Hedaya","role":"Sergeant Jeff Rabin"}],"46":[{"name":"Humphrey Bogart","role":"Rick Blaine"},{"name":"Ingrid Bergman","role":""},{"name":"Paul Henreid","role":"Victor Laszlo. Henreid"},{"name":"Claude Rains","role":"Captain Louis Renault"},{"name":"Conrad Veidt","role":""},{"name":"Sydney Greenstreet","role":"Signor Ferrari"},{"name":"Peter Lorre","role":"Signor Ugarte"},{"name":"Curt Bois","role":"the pickpocket"},{"name":"Leonid Kinskey","role":"Sascha"},{"name":"Madeleine Lebeau","role":"Yvonne"}],"47":[{"name":"François Cluzet","role":"Philippe"},{"name":"Omar Sy","role":"Bakary \"Driss\" Bassari"},{"name":"Audrey Fleurot","role":"Magalie"},{"name":"Anne Le Ny","role":"Yvonne"},{"name":"Clotilde Mollet","role":"Marcelle"},{"name":"Alba Gaïa Bellugi","role":"Elisa"},{"name":"Joséphine de Meaux","role":"Nathalie Lecomte"},{"name":"Émilie Caen","role":"Gallerist"}],"48":[{"name":"Charlie Chaplin","role":"a factory worker"},{"name":"Paulette Goddard","role":"Ellen Peterson \"The Gamin\""},{"name":"Henry Bergman","role":"the Café proprietor"},{"name":"Stanley \"Tiny\" Sandford","role":"Big Bill"},{"name":"Chester Conklin","role":"a Mechanic"},{"name":"Al Ernest Garcia","role":"the President of the Electro Steel Corp."},{"name":"Stanley Blystone","role":"Gamin\u0027s father"},{"name":"Richard Alexander","role":"the prison cellmate"},{"name":"Cecil Reynolds","role":"the Minister"},{"name":"Mira McKinney","role":"the Minister\u0027s wife"}],"49":[{"name":"Ayano Shiraishi","role":""},{"name":"Yoshiko Shinohara","role":""},{"name":"Dan Green","role":""},{"name":"Shannon Conley","role":""},{"name":"Crispin Freeman","role":""},{"name":"Akemi Yamaguchi","role":""},{"name":"Corinne Orr","role":""},{"name":"Tsutomu Tatsumi","role":""},{"name":"Tadashi Nakamura","role":""},{"name":"J. Robert Spencer","role":""}],"50":[{"name":"Claudia Cardinale","role":"Jill McBain"},{"name":"Henry Fonda","role":"Frank"},{"name":"Jason Robards","role":"Manuel \"Cheyenne\" Gutiérrez"},{"name":"Charles Bronson","role":"\"Harmonica\""},{"name":"Gabriele Ferzetti","role":"Mr. Morton"},{"name":"Paolo Stoppa","role":"Sam, the Coachman"},{"name":"Keenan Wynn","role":"the Sheriff of Flagstone"},{"name":"Frank Wolff","role":"Brett McBain"},{"name":"Lionel Stander","role":"the barman"},{"name":"Woody Strode","role":"Stony, first gunman"}],"51":[{"name":"James Stewart","role":"L. B. \"Jeff\" Jefferies, a photojournalist"},{"name":"Grace Kelly","role":"Lisa Fremont, a model"},{"name":"Wendell Corey","role":"Lt. Thomas \"Tom\" J. Doyle, an NYPD detective"},{"name":"Thelma Ritter","role":"Stella, a nurse"},{"name":"Raymond Burr","role":"Lars Thorwald"},{"name":"Judith Evelyn","role":"\"Miss Lonely-Hearts\""},{"name":"Ross Bagdasarian","role":"the songwriter"},{"name":"Georgine Darcy","role":"\"Miss Torso\""},{"name":"Sara Berner","role":""},{"name":"Jesslyn Fax","role":"\"Miss Hearing Aid\", the sculptress"}],"52":[{"name":"Tom Skerritt","role":"Dallas"},{"name":"Sigourney Weaver","role":"Ripley"},{"name":"Veronica Cartwright","role":"Lambert"},{"name":"Harry Dean Stanton","role":"Brett"},{"name":"John Hurt","role":"Kane"},{"name":"Ian Holm","role":"Ash"},{"name":"Yaphet Kotto","role":"Parker, the chief engineer."},{"name":"Bolaji Badejo","role":"the alien. Badejo"},{"name":"Helen Horton","role":"the voice of Mother, the Nostromo computer."}],"53":[{"name":"Virginia Cherrill","role":"the blind girl"},{"name":"Florence Lee","role":"her grandmother"},{"name":"Harry Myers","role":"the eccentric millionaire"},{"name":"Al Ernest Garcia","role":"his butler"},{"name":"Hank Mann","role":"the prizefighter"},{"name":"Charlie Chaplin","role":"The Tramp"},{"name":"Robert Parrish","role":"a newsboy"},{"name":"Henry Bergman","role":""},{"name":"Eddie Baker","role":"a boxing match referee"},{"name":"Albert Austin","role":"a street sweeper and a burglar"}],"54":[{"name":"Philippe Noiret","role":"Alfredo"},{"name":"Salvatore Cascio","role":"child Salvatore Di Vita"},{"name":"Marco Leonardi","role":"teenage Salvatore"},{"name":"Jacques Perrin","role":"adult Salvatore"},{"name":"Antonella Attili","role":"Maria Di Vita"},{"name":"Pupella Maggio","role":"old Maria"},{"name":"Agnese Nano","role":"Elena Mendola"},{"name":"Brigitte Fossey","role":"adult Elena"},{"name":"Enzo Cannavale","role":"Spaccafico"},{"name":"Isa Danieli","role":"Anna"}],"55":[{"name":"Marlon Brando","role":"Colonel Walter Kurtz"},{"name":"Robert Duvall","role":"Lieutenant Colonel William \"Bill\" Kilgore"},{"name":"Martin Sheen","role":"U.S. Army Captain Benjamin L. Willard"},{"name":"Albert Hall","role":""},{"name":"Frederic Forrest","role":"Engineman 3rd Class Jay \"Chef\" Hicks"},{"name":"Sam Bottoms","role":"Gunner\u0027s Mate 3rd Class Lance B. Johnson"},{"name":"Laurence Fishburne","role":""},{"name":"Dennis Hopper","role":"an American photojournalist"},{"name":"G. D. Spradlin","role":"Lieutenant General R. Corman"},{"name":"Harrison Ford","role":"Colonel G. Lucas"}],"56":[{"name":"Guy Pearce","role":"Leonard Shelby"},{"name":"Carrie-Anne Moss","role":"Natalie"},{"name":"Joe Pantoliano","role":"John Edward \"Teddy\" Gammell"},{"name":"Mark Boone Junior","role":"Burt"},{"name":"Jorja Fox","role":"Catherine Shelby"},{"name":"Stephen Tobolowsky","role":"Sammy Jankis"},{"name":"Harriet Sansom Harris","role":"Mrs. Jankis"},{"name":"Thomas Lennon","role":"Doctor"},{"name":"Callum Keith Rennie","role":"Dodd"},{"name":"Marianne Muellerleile","role":"Tattooist"}],"57":[{"name":"Harrison Ford","role":"Indiana Jones"},{"name":"Karen Allen","role":"Marion Ravenwood"},{"name":"Paul Freeman","role":"René Belloq"},{"name":"Ronald Lacey","role":"Major Arnold Toht"},{"name":"John Rhys-Davies","role":"Sallah"},{"name":"Denholm Elliott","role":"Marcus Brody"}],"58":[{"name":"Jamie Foxx","role":"Django Freeman"},{"name":"Christoph Waltz","role":"Dr. King Schultz"},{"name":"Leonardo DiCaprio","role":"\"Monsieur\" Calvin J. Candie"},{"name":"Kerry Washington","role":"\"Hildi\" von Shaft"},{"name":"Samuel L. Jackson","role":"Stephen"},{"name":"Walton Goggins","role":"Billy Crash"},{"name":"Dennis Christopher","role":"Leonide \"Leo\" Moguy"},{"name":"James Remar","role":"Butch Pooch / Ace Speck"},{"name":"David Steen","role":"Mr. Stonecipher"},{"name":"Dana Gourrier","role":"Cora"}],"59":[{"name":"Ben Burtt","role":":"},{"name":"WALL-E","role":"(Waste Allocation Load Lifter: Earth-class)"},{"name":"Elissa Knight","role":"EVE"},{"name":"Jeff Garlin","role":"Captain B. McCrea"},{"name":"MacInTalk","role":""},{"name":"John Ratzenberger","role":"and Kathy Najimy as John and Mary"},{"name":"Sigourney Weaver","role":"the Axioms computer. Stanton joked to Weaver"},{"name":"Fred Willard","role":"Shelby Forthright"},{"name":"Michael Crawford","role":""}],"60":[{"name":"Ulrich Mühe","role":"Hauptmann Gerd Wiesler"},{"name":"Sebastian Koch","role":"Georg Dreyman"},{"name":"Martina Gedeck","role":"Christa-Maria Sieland"},{"name":"Ulrich Tukur","role":"Oberstleutnant Anton Grubitz"},{"name":"Thomas Thieme","role":"Minister Bruno Hempf"},{"name":"Hans-Uwe Bauer","role":"Paul Hauser"},{"name":"Volkmar Kleinert","role":"Albert Jerska"},{"name":"Matthias Brenner","role":"Karl Wallner"},{"name":"Herbert Knaup","role":"Gregor Hessenstein, Der Spiegel-journalist"},{"name":"Charly Hübner","role":"Udo Leveh, Wiesler\u0027s night shift"}],"61":[{"name":"William Holden","role":"Joe Gillis"},{"name":"Gloria Swanson","role":"Norma Desmond"},{"name":"Erich von Stroheim","role":"Max von Mayerling"},{"name":"Nancy Olson","role":"Betty Schaefer"},{"name":"Fred Clark","role":"Sheldrake, film producer"},{"name":"Lloyd Gough","role":"Morino, Joe\u0027s agent"},{"name":"Jack Webb","role":"Artie Green"},{"name":"Franklyn Farnum","role":"undertaker"},{"name":"Larry J. Blake","role":"finance man #1"},{"name":"Jack Warden","role":"New Year\u0027s Eve party guest"}],"62":[{"name":"Kirk Douglas","role":"Colonel Dax"},{"name":"Ralph Meeker","role":"Corporal Philippe Paris, 701st Infantry Regiment"},{"name":"Adolphe Menjou","role":"Major General Georges Broulard, corps commander"},{"name":"George Macready","role":"Brigadier General Paul Mireau"},{"name":"Wayne Morris","role":"Lieutenant Roget"},{"name":"Richard Anderson","role":"Major Saint-Auban, Mireau\u0027s aide de camp"},{"name":"Joe Turkel","role":"Private Pierre Arnaud, 701st Infantry Regiment"},{"name":"Christiane Harlan","role":"German singer"},{"name":"Jerry Hausner","role":"café proprietor"},{"name":"Peter Capell","role":"president of the court martial"}],"63":[{"name":"Robert Downey Jr.","role":"Tony Stark / Iron Man"},{"name":"Chris Hemsworth","role":"Thor"},{"name":"Mark Ruffalo","role":"Bruce Banner / Hulk"},{"name":"Chris Evans","role":"Steve Rogers / Captain America"},{"name":"Scarlett Johansson","role":"Natasha Romanoff / Black Widow"},{"name":"Benedict Cumberbatch","role":"\u003c!--Inclusion of \"Dr.\" per discussion on Talk"},{"name":"Don Cheadle","role":"James \"Rhodey\" Rhodes / War Machine"},{"name":"Tom Holland","role":"Peter Parker / Spider-Man"},{"name":"Chadwick Boseman","role":"T\u0027Challa / Black Panther"},{"name":"Paul Bettany","role":"Vision"}],"64":[{"name":"Shameik Moore","role":"Miles Morales / Spider-Man"},{"name":"Hailee Steinfeld","role":"Gwen Stacy / Spider-Gwen"},{"name":"Brian Tyree Henry","role":"Jefferson Morales"},{"name":"Lauren Vélez","role":"Rio Morales"},{"name":"Jake Johnson","role":"Peter B. Parker / Spider-Man"},{"name":"Jason Schwartzman","role":"Dr. Johnathon Ohnn / The Spot"},{"name":"Karan Soni","role":"Pavitr Prabhakar / Spider-Man India"},{"name":"John Mulaney","role":"Peter Porker / Spider-Ham"},{"name":"Kimiko Glenn","role":"Peni Parker / SP//dr"},{"name":"Daniel Kaluuya","role":"Hobie Brown / Spider-Punk"}],"65":[{"name":"Tyrone Power","role":"Leonard Vole, the accused"},{"name":"Marlene Dietrich","role":"Christine Vole/Helm, the accused\u0027s wife"},{"name":"Charles Laughton","role":"Sir Wilfrid Robarts Q.C."},{"name":"Elsa Lanchester","role":"Miss Plimsoll, Sir Wilfrid\u0027s private nurse"},{"name":"Una O\u0027Connor","role":"Janet McKenzie"},{"name":"John Williams","role":"Mr. Brogan-Moore"},{"name":"Henry Daniell","role":"Mr. Mayhew"},{"name":"Torin Thatcher","role":"Mr. Myers Q.C., the Crown prosecutor"},{"name":"Philip Tonge","role":"Chief Inspector Hearne, the arresting officer"},{"name":"Ian Wolfe","role":"H. A. Carter"}],"66":[{"name":"Jack Nicholson","role":"Jack Torrance"},{"name":"Shelley Duvall","role":"Wendy Torrance, Jack\u0027s wife"},{"name":"Danny Lloyd","role":"Danny \"Doc\" Torrance, Jack and Wendy\u0027s son"},{"name":"Scatman Crothers","role":"Dick Hallorann"},{"name":"Barry Nelson","role":"Stuart Ullman"},{"name":"Philip Stone","role":"Delbert Grady"},{"name":"Joe Turkel","role":"Lloyd"},{"name":"Anne Jackson","role":"Doctor"},{"name":"Tony Burton","role":"Larry Durkin"},{"name":"Barry Dennen","role":"Bill Watson"}],"67":[{"name":"Jack Oakie","role":"Benzino Napaloni, the Diggaditchie of Bacteria"},{"name":"Reginald Gardiner","role":"Commander Schultz"},{"name":"Henry Daniell","role":"Garbitsch"},{"name":"Billy Gilbert","role":"Herring"},{"name":"Grace Hayle","role":"Madame Napaloni"},{"name":"Carter DeHaven","role":"Spook, the Bacterian ambassador."},{"name":"Charlie Chaplin","role":"a Jewish barber"},{"name":"Paulette Goddard","role":"Hannah"},{"name":"Maurice Moscovich","role":"Mr. Jaeckel"},{"name":"Emma Dunn","role":"Mrs. Jaeckel"}],"68":[{"name":"Sigourney Weaver","role":"Ellen Ripley"},{"name":"Michael Biehn","role":"Dwayne Hicks"},{"name":"Paul Reiser","role":"Carter J. Burke"},{"name":"Lance Henriksen","role":"Bishop"},{"name":"Bill Paxton","role":"Hudson"},{"name":"William Hope","role":"Gorman"},{"name":"Ricco Ross","role":"Frost"},{"name":"Al Matthews","role":"Apone"}],"69":[{"name":"Brad Pitt","role":"Lieutenant"},{"name":"Mélanie Laurent","role":", a 23-year-old"},{"name":"Christoph Waltz","role":"Standartenführer Hans Landa"},{"name":"Eli Roth","role":"Sergeant"},{"name":"Michael Fassbender","role":"Lieutenant Archie Hicox"},{"name":"Diane Kruger","role":"Bridget von Hammersmark"},{"name":"Daniel Brühl","role":"Fredrick Zoller"},{"name":"Til Schweiger","role":"Sergeant Hugo Stiglitz"},{"name":"B. J. Novak","role":"Smithson \"Little Man\" Utivich"},{"name":"Gedeon Burkhard","role":"Corporal Wilhelm Wicki"}],"70":[{"name":"Christian Bale","role":"Bruce Wayne / Batman"},{"name":"Michael Caine","role":"Alfred Pennyworth"},{"name":"Gary Oldman","role":"James \"Jim\" Gordon"},{"name":"Anne Hathaway","role":"Selina Kyle / The Cat"},{"name":"Tom Hardy","role":"Bane"},{"name":"Marion Cotillard","role":"Miranda Tate / Talia al Ghul"},{"name":"Joey King","role":"young Talia al Ghul"},{"name":"Joseph Gordon-Levitt","role":"John Blake"},{"name":"Morgan Freeman","role":"Lucius Fox"},{"name":"Matthew Modine","role":"Peter Foley"}],"71":[{"name":"Kevin Spacey","role":"Lester Burnham"},{"name":"Annette Bening","role":"Carolyn Burnham"},{"name":"Thora Birch","role":"Jane Burnham"},{"name":"Wes Bentley","role":"Ricky Fitts"},{"name":"Mena Suvari","role":"Angela Hayes"},{"name":"Peter Gallagher","role":"Buddy Kane"},{"name":"Allison Janney","role":"Barbara Fitts"},{"name":"Chris Cooper","role":"Col. Frank Fitts"},{"name":"Scott Bakula","role":"Jim Olmeyer"},{"name":"Sam Robards","role":"Jim Berkley"}],"72":[{"name":"Choi Min-sik","role":"Oh Dae-su"},{"name":"Yoo Ji-tae","role":"Lee Woo-jin"},{"name":"Yoo Yeon-seok","role":"young Woo-jin."},{"name":"Kang Hye-jung","role":"Mi-do, Dae-su\u0027s love interest."},{"name":"Kim Byeong-ok","role":"Mr. Han, Woo-jin\u0027s bodyguard."},{"name":"Yoon Jin-seo","role":"Lee Soo-ah, Woo-jin\u0027s sister."},{"name":"Oh Dal-su","role":"Mr. Park Cheol-woong"},{"name":"Oh Kwang-rok","role":"Suicidal man."}],"73":[{"name":"Anthony Gonzalez","role":"Miguel, a 12-year-old aspiring musician."},{"name":"Gael García Bernal","role":"Héctor"},{"name":"Benjamin Bratt","role":"Ernesto de la Cruz"},{"name":"Alanna Ubach","role":"Mamá Imelda"},{"name":"Renée Victor","role":"Abuelita Elena"},{"name":"Ana Ofelia Murguía","role":"Mamá Coco"},{"name":"Edward James Olmos","role":"Chicharrón"},{"name":"Alfonso Arau","role":"Papá Julio"},{"name":"Selene Luna","role":"Tía Rosita, Miguel\u0027s late aunt."},{"name":"Herbert Sigüenza","role":"Tíos Oscar and Felipe"}],"74":[{"name":"F. Murray Abraham","role":"Antonio Salieri"},{"name":"Tom Hulce","role":"Wolfgang Amadeus Mozart"},{"name":"Miroslav Sekera","role":"young Mozart"},{"name":"Elizabeth Berridge","role":"Constanze Mozart"},{"name":"Roy Dotrice","role":"Leopold Mozart"},{"name":"Simon Callow","role":"Emanuel Schikaneder"},{"name":"Christine Ebersole","role":"Caterina Cavalieri"},{"name":"Jeffrey Jones","role":"Emperor Joseph II"},{"name":"Charles Kay","role":"Count Orsini-Rosenberg"},{"name":"Kenneth McMillan","role":"Michael Schlumberg"}],"75":[{"name":"Tom Hanks","role":"Woody, a cowboy doll and Andy\u0027s favorite toy"},{"name":"Tim Allen","role":"Buzz Lightyear, a Space Ranger action figure"},{"name":"Don Rickles","role":"Mr. Potato Head, a cynical Mr. Potato Head toy"},{"name":"Jim Varney","role":"Slinky Dog, a dachshund slinky toy"},{"name":"Wallace Shawn","role":"Rex, a nervous Tyrannosaurus figurine"},{"name":"John Ratzenberger","role":"Hamm, a smart-talking piggy bank"},{"name":"Annie Potts","role":"Bo Peep, a porcelain shepherdess doll"},{"name":"John Morris","role":"Andy Davis"},{"name":"Erik von Detten","role":"Sid Phillips"},{"name":"Laurie Metcalf","role":"Mrs. Davis, Andy\u0027s mother"}],"76":[{"name":"Jürgen Prochnow","role":"(abbr. \"\""},{"name":"Herbert Grönemeyer","role":"(Ensign) Werner"},{"name":"Klaus Wennemann","role":"chief engineer"},{"name":"Hubertus Bengsch","role":"first watch officer"},{"name":"Martin Semmelrogge","role":"second watch officer"},{"name":"Bernd Tauber","role":""},{"name":"Erwin Leder","role":"(\"Chief Mechanic\") Johann"},{"name":"Martin May","role":""},{"name":"Heinz Hoenig","role":"(Petty Officer) Hinrich: The radioman"},{"name":"Uwe Ochsenknecht","role":""}],"77":[{"name":"Mel Gibson","role":"William Wallace"},{"name":"Sophie Marceau","role":"Isabelle"},{"name":"Patrick McGoohan","role":"Longshanks"},{"name":"Catherine McCormack","role":"Murron MacClannough"},{"name":"Angus McFadyen","role":"Robert the Bruce"},{"name":"Brendan Gleeson","role":"Hamish"},{"name":"David O\u0027Hara","role":"Stephen"},{"name":"Ian Bannen","role":"Robert the Bruce\u0027s father"},{"name":"James Cosmo","role":"Campbell"},{"name":"Brian Cox","role":"Argyle Wallace"}],"78":[{"name":"Chris Evans","role":"Steve Rogers"},{"name":"Hayley Atwell","role":"Peggy Carter"},{"name":"Tom Hiddleston","role":"Loki"},{"name":"Mark Ruffalo","role":"Bruce Banner"},{"name":"Robert Downey Jr.","role":"Victor von Doom / Doctor Doom"},{"name":"Tara Strong","role":"the voice of Miss Minutes"},{"name":"Owen Wilson","role":"Mobius M. Mobius"},{"name":"Ke Huy Quan","role":"Ouroboros \"O.B.\""},{"name":"Eugene Cordero","role":"Casey"}],"79":[{"name":"Joaquin Phoenix","role":"Arthur Fleck / Joker"},{"name":"Robert De Niro","role":"Maurice \"Murray\" Franklin"},{"name":"Zazie Beetz","role":"Sophie Dumond"},{"name":"Frances Conroy","role":"Penny Fleck"},{"name":"Hannah Gross","role":"young Penny."},{"name":"Brett Cullen","role":"Thomas Wayne"},{"name":"Douglas Hodge","role":"Alfred Pennyworth"},{"name":"Dante Pereira-Olson","role":"Bruce Wayne, Thomas\u0027s and Martha\u0027s son."},{"name":"Glenn Fleshler","role":"and Leigh Gill as Randall and Gary"},{"name":"Bill Camp","role":""}],"80":[{"name":"Masahiko Nishimura","role":"Kohroku"},{"name":"Mitsuko Mori","role":""},{"name":"Kaoru Kobayashi","role":""},{"name":"Yūko Tanaka","role":"Lady Eboshi"},{"name":"Yōji Matsuda","role":"Ashitaka"},{"name":"Hisaya Morishige","role":""},{"name":"Yuriko Ishida","role":"San"},{"name":"Tsunehiko Kamijō","role":""},{"name":"Sumi Shimamoto","role":""},{"name":"Takako Fuji","role":""}],"81":[{"name":"Matt Damon","role":"Will Hunting"},{"name":"Robin Williams","role":"Dr. Sean Maguire"},{"name":"Ben Affleck","role":"Chuckie Sullivan"},{"name":"Stellan Skarsgård","role":"Professor Gerald Lambeau"},{"name":"Minnie Driver","role":"Skylar"}],"82":[{"name":"Mone Kamishiraishi","role":"Mitsuha Miyamizu"},{"name":"Kaito Ishikawa","role":""},{"name":"Masaki Terasoma","role":""},{"name":"Kana Hanazawa","role":""},{"name":"Masami Nagasawa","role":""},{"name":"Aoi Yūki","role":""},{"name":"Ryūnosuke Kamiki","role":"Taki Tachibana"},{"name":"Nobunaga Shimazaki","role":""},{"name":"Alice Orsat","role":"Mitsuha Miyamizu"},{"name":"Sayaka Ohara","role":""}],"83":[{"name":"Robert De Niro","role":"David \"Noodles\" Aaronson"},{"name":"Scott Tiler","role":"young Noodles"},{"name":"James Woods","role":"Maximilian \"Max\" Bercovicz"},{"name":"Rusty Jacobs","role":"young Max and David Bailey"},{"name":"Elizabeth McGovern","role":"Deborah Gelly"},{"name":"Jennifer Connelly","role":"young Deborah"},{"name":"Joe Pesci","role":"Frankie Minaldi"},{"name":"Burt Young","role":"Joe Minaldi"},{"name":"Tuesday Weld","role":"Carol"},{"name":"Treat Williams","role":"Jimmy Conway O\u0027Donnell"}],"84":[{"name":"Aamir Khan","role":"Phunsukh Wangdu"},{"name":"R. Madhavan","role":"Farhan Qureshi, friend of Rancho and Raju"},{"name":"Sharman Joshi","role":"Raju Rastogi, friend of Farhan and Rancho"},{"name":"Boman Irani","role":"Dr. Viru \"Virus\" Sahastrabuddhe"},{"name":"Kareena Kapoor","role":"Pia Sahastrabuddhe"},{"name":"Omi Vaidya","role":"Chatur \"Silencer\" Ramalingam, an NRI student"},{"name":"Mona Singh","role":"Mona Sahastrabuddhe"},{"name":"Ali Fazal","role":"Joy Lobo"},{"name":"Rahul Kumar","role":"Manmohan a.k.a. \"Millimetre\""},{"name":"Dushyant Wagh","role":"a grown-up Manmohan a.k.a. \"Centimetre\""}],"85":[{"name":"Gene Kelly","role":"Donald \"Don\" Lockwood"},{"name":"Donald O\u0027Connor","role":"Cosmo Brown"},{"name":"Debbie Reynolds","role":"Kathy Selden"},{"name":"Jean Hagen","role":""},{"name":"Millard Mitchell","role":""},{"name":"Cyd Charisse","role":""},{"name":"Douglas Fowley","role":"Roscoe Dexter"},{"name":"Rita Moreno","role":"Zelda Zanders"},{"name":"Dawn Addams","role":"\"Teresa\""},{"name":"Madge Blake","role":"Dora Bailey"}],"86":[{"name":"Toshirō Mifune","role":""},{"name":"Tatsuya Nakadai","role":", the chief investigator in the kidnapping case."},{"name":"Kyōko Kagawa","role":""},{"name":"Tatsuya Mihashi","role":", Gondō\u0027s secretary."},{"name":"Isao Kimura","role":""},{"name":"Takeshi Katō","role":""},{"name":"Tsutomu Yamazaki","role":""},{"name":"Takashi Shimura","role":"the Chief of the Investigation Section"},{"name":"Susumu Fujita","role":"Manager of Investigations"},{"name":"Yoshio Tsuchiya","role":""}],"87":[{"name":"Ellen Burstyn","role":"Sara Goldfarb"},{"name":"Jared Leto","role":"Harry Goldfarb"},{"name":"Jennifer Connelly","role":"Marion Silver"},{"name":"Marlon Wayans","role":"Tyrone C. Love"},{"name":"Christopher McDonald","role":"Tappy Tibbons"},{"name":"Mark Margolis","role":"Mr. Rabinowitz"},{"name":"Louise Lasser","role":"Ada"},{"name":"Marcia Jean Kurtz","role":"Rae"},{"name":"Suzanne Shepherd","role":"Mrs. Scarlini"},{"name":"Sean Gullette","role":"Arnold, Marion\u0027s psychiatrist"}],"88":[{"name":"Tom Hanks","role":"Woody"},{"name":"Tim Allen","role":"Buzz Lightyear"},{"name":"Joan Cusack","role":"Jessie"},{"name":"Don Rickles","role":"Mr. Potato Head"},{"name":"Wallace Shawn","role":"Rex"},{"name":"John Ratzenberger","role":"Hamm"},{"name":"Estelle Harris","role":"Mrs. Potato Head"},{"name":"Ned Beatty","role":"Lots-o\u0027-Huggin\u0027 Bear/\"Lotso\""},{"name":"Michael Keaton","role":"Ken, a flamboyant Ken doll in league with Lotso."},{"name":"Jodi Benson","role":"Barbie"}],"89":[{"name":"Zain Al Rafeea","role":"Zain El Hajj"},{"name":"Nadine Labaki","role":"Nadine, Zain\u0027s lawyer"}],"90":[{"name":"Aleksei Kravchenko","role":"Flyora/Florian Gaishun"},{"name":"Liubomiras Laucevičius","role":"Kosach"}],"91":[{"name":"Jim Carrey","role":"Joel Barish"},{"name":"Kate Winslet","role":"Clementine Kruczynski"},{"name":"Kirsten Dunst","role":"Mary Svevo"},{"name":"Mark Ruffalo","role":"Stan Fink"},{"name":"Tom Wilkinson","role":"Dr. Howard Mierzwiak"},{"name":"Elijah Wood","role":"Patrick Wertz"},{"name":"Jane Adams","role":"Carrie Eakin"},{"name":"David Cross","role":"Rob Eakin"},{"name":"Thomas Jay Ryan","role":"Frank"},{"name":"Deirdre O\u0027Connell","role":"Hollis Mierzwiak"}],"92":[{"name":"Keir Dullea","role":"Dr David Bowman"},{"name":"Gary Lockwood","role":"Dr Frank Poole"},{"name":"William Sylvester","role":"Dr Heywood Floyd"},{"name":"Daniel Richter","role":"Moonwatcher, the chief man-ape"},{"name":"Leonard Rossiter","role":"Dr Andrei Smyslov"},{"name":"Margaret Tyzack","role":"Elena"},{"name":"Robert Beatty","role":"Dr Ralph Halvorsen"},{"name":"Sean Sullivan","role":"Dr Roy Michaels"},{"name":"Douglas Rain","role":"the voice of HAL 9000"},{"name":"Penny Brahms","role":"stewardess"}],"93":[{"name":"Mads Mikkelsen","role":"Lucas"},{"name":"Thomas Bo Larsen","role":"Theo"},{"name":"Annika Wedderkopp","role":"Klara, Theo and Agnes\u0027 daughter"},{"name":"Susse Wold","role":"Grethe, Lucas\u0027 boss"},{"name":"Anne Louise Hassing","role":"Agnes, Theo\u0027s wife and Klara\u0027s mother"},{"name":"Lars Ranthe","role":"Bruun, Lucas\u0027 friend, Marcus\u0027 godfather"},{"name":"Alexandra Rapaport","role":"Nadja, Lucas\u0027 girlfriend"},{"name":"Sebastian Bull Sarning","role":"Torsten"},{"name":"Bjarne Henriksen","role":"Ole"}],"94":[{"name":"Harvey Keitel","role":"Larry Dimick \"Mr. White\""},{"name":"Tim Roth","role":"Freddy Newendyke \"Mr. Orange\""},{"name":"Michael Madsen","role":"Vic Vega \"Mr. Blonde\""},{"name":"Chris Penn","role":"\"Nice Guy\" Eddie Cabot"},{"name":"Steve Buscemi","role":"\"Mr. Pink\""},{"name":"Lawrence Tierney","role":"Joe Cabot"},{"name":"Randy Brooks","role":"Detective Jim Holdaway"},{"name":"Kirk Baltz","role":"Officer Marvin Nash"},{"name":"Edward Bunker","role":"\"Mr. Blue\""},{"name":"Quentin Tarantino","role":"\"Mr. Brown\""}],"95":[{"name":"James Stewart","role":"John \"Scottie\" Ferguson"},{"name":"Kim Novak","role":"Judy Barton / Madeleine Elster"},{"name":"Tom Helmore","role":"Gavin Elster"},{"name":"Barbara Bel Geddes","role":"Marjorie \"Midge\" Wood"},{"name":"Henry Jones","role":"the coroner"},{"name":"Raymond Bailey","role":"Scottie\u0027s doctor"},{"name":"Ellen Corby","role":"the manager of the McKittrick Hotel"},{"name":"Konstantin Shayne","role":"bookstore owner Pop Leibel"},{"name":"Lee Patrick","role":"the car owner mistaken for Madeleine"}],"96":[{"name":"Peter O\u0027Toole","role":""},{"name":"Alec Guinness","role":"Prince Faisal"},{"name":"Anthony Quinn","role":"Auda Abu Tayi. Quinn got very much into his role"},{"name":"Jack Hawkins","role":""},{"name":"Omar Sharif","role":""},{"name":"José Ferrer","role":""},{"name":"Anthony Quayle","role":"Colonel Harry Brighton. Quayle"},{"name":"Arthur Kennedy","role":""},{"name":"Donald Wolfit","role":""},{"name":"I. S. Johar","role":""}],"97":[{"name":"Joseph Cotten","role":"Jedediah Leland"},{"name":"Dorothy Comingore","role":"Susan Alexander Kane"},{"name":"Agnes Moorehead","role":"Mary Kane, Kane\u0027s mother."},{"name":"Ruth Warrick","role":"Emily Monroe Norton Kane, Kane\u0027s first wife."},{"name":"Ray Collins","role":"Jim W. Gettys"},{"name":"Erskine Sanford","role":"Herbert Carter"},{"name":"Everett Sloane","role":"Mr. Bernstein"},{"name":"William Alland","role":"Jerry Thompson"},{"name":"Paul Stewart","role":"Raymond, Kane\u0027s butler."},{"name":"George Coulouris","role":"Walter Parks Thatcher"}],"98":[{"name":"Peter Lorre","role":""},{"name":"Otto Wernicke","role":""},{"name":"Gustaf Gründgens","role":""},{"name":"Inge Landgut","role":"Elsie Beckmann"},{"name":"Theodor Loos","role":"Inspector Groeber"},{"name":"Friedrich Gnaß","role":"Franz, the burglar"},{"name":"Fritz Odemar","role":"Falschspieler"},{"name":"Paul Kemp","role":"Taschendieb"},{"name":"Theo Lingen","role":"Bauernfänger"},{"name":"Georg John","role":"blind balloon-seller"}],"99":[{"name":"Mark Hamill","role":"Luke Skywalker"},{"name":"Harrison Ford","role":"Han Solo"},{"name":"Carrie Fisher","role":"Leia Organa"},{"name":"Billy Dee Williams","role":"Lando Calrissian"},{"name":"Anthony Daniels","role":"C-3PO"},{"name":"Peter Mayhew","role":"Chewbacca"},{"name":"Kenny Baker","role":""},{"name":"R2-D2","role":"An astromech droid"},{"name":"Paploo","role":"An Ewok who aids the Rebels on Endor"},{"name":"Ian McDiarmid","role":"the Emperor"}],"100":[{"name":"Cary Grant","role":"Roger Thornhill"},{"name":"Eva Marie Saint","role":"Eve Kendall"},{"name":"James Mason","role":"Phillip Vandamm"},{"name":"Jessie Royce Landis","role":"Clara Thornhill"},{"name":"Leo G. Carroll","role":"The Professor"},{"name":"Josephine Hutchinson","role":"\"Mrs. Townsend\""},{"name":"Philip Ober","role":"Lester Townsend"},{"name":"Martin Landau","role":"Leonard"},{"name":"Adam Williams","role":"Valerian"},{"name":"Edward Platt","role":"Victor Larrabee"}]};
const ACTOR_PHOTOS = {"Jim Cummings":"https://m.media-amazon.com/images/M/MV5BZWYyYjg3ODItODAyNC00MWFkLTliOWYtYTNmZDI3M2M4MDEwXkEyXkFqcGc@._V1_CR1190,58,3333,5000_.jpg","Catherine McCormack":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/33/Catherine_McCormack_in_Midnight_Man_2008.jpg/330px-Catherine_McCormack_in_Midnight_Man_2008.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","John McIntire":"https://m.media-amazon.com/images/M/MV5BMDU3NTJkMTYtYTA3Ny00ZThkLWI0YzctYzZiNTlmNmIyYjdiXkEyXkFqcGc@._V1_UX220_.jpg","Jamie Foxx":"https://m.media-amazon.com/images/M/MV5BMTkyNjY1NDg3NF5BMl5BanBnXkFtZTgwNjA2MTg0MzE@._V1_UX220_.jpg","Brian Tochi":"https://m.media-amazon.com/images/M/MV5BNzgyZTFhNTctNDA5ZS00ZGExLWEyYmYtNDA5MjFlZWI0NjAyXkEyXkFqcGc@._V1_UX220_.jpg","Isao Yamagata":"https://m.media-amazon.com/images/M/MV5BMjRhNzg3ODEtNGFlNS00MjY3LWEzMmMtZDAzMTdhYmUzZWFiXkEyXkFqcGc@._V1_UX220_.jpg","Louise Fletcher":"https://m.media-amazon.com/images/M/MV5BMTIzOTcwNzYzMl5BMl5BanBnXkFtZTYwMjQ3MTI0._V1_UX220_.jpg","William Russ":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Gail_Brown_William_Russ_Another_World_1977.JPG/330px-Gail_Brown_William_Russ_Another_World_1977.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Sammi Rotibi":"https://m.media-amazon.com/images/M/MV5BZTk3ZjU0ODgtNmE5MC00ZTVkLThjZjItN2M2NjNhZjUzNDQ0XkEyXkFqcGc@._V1_CR240,0,649,974_.jpg","Katarzyna Bargiełowska":"https://m.media-amazon.com/images/M/MV5BMmJiYTQ4ODMtN2U0NC00NTIzLTk4NDctODJkZmFhMDYzOGIwXkEyXkFqcGc@._V1_UX220_.jpg","Stephen Hibbert":"https://m.media-amazon.com/images/M/MV5BOWExMzk1N2MtODhlNS00ZjQyLWE5YjktZTQzNDRlOTVjMDBiXkEyXkFqcGc@._V1_UX220_.jpg","Lionel Stander":"https://m.media-amazon.com/images/M/MV5BMTQ4NDQ3NDA4OV5BMl5BanBnXkFtZTcwMjQ2NzkxOA@@._V1_UX220_.jpg","Eric Stoltz":"https://m.media-amazon.com/images/M/MV5BMTc1Njc5MjQyOF5BMl5BanBnXkFtZTYwNzQzNzgz._V1_UX220_.jpg","Frank Braña":"https://m.media-amazon.com/images/M/MV5BNDU2ZWQ3MGItMGU2ZS00MjRiLWExYWItMWU1ODUyMjU1MzQ4XkEyXkFqcGc@._V1_UX220_.jpg","Michael Keaton":"https://m.media-amazon.com/images/M/MV5BMTRlODM4M2QtOTUxMy00Y2NhLTk0ZWMtZGFjYWM2MTdmMzA0XkEyXkFqcGc@._V1_UX220_.jpg","Scott William Winters":"https://m.media-amazon.com/images/M/MV5BZTNhZDRjOTgtODc3YS00MzEzLTljNzMtNzNmZWQ5ZTI0ODBlXkEyXkFqcGc@._V1_UX220_.jpg","Christopher McDonald":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Christopher_McDonald_2011_Shankbone_%28cropped%29.JPG/330px-Christopher_McDonald_2011_Shankbone_%28cropped%29.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jim Piddock":"https://m.media-amazon.com/images/M/MV5BYTIwNTQ4MTMtOTE3NC00YWYxLTg5M2ItYzk3MmU3NDU3YzhmXkEyXkFqcGc@._V1_CR0,0,3301,4952_.jpg","Casey Siemaszko":"https://m.media-amazon.com/images/M/MV5BMjQ1MTAxNzIyOF5BMl5BanBnXkFtZTcwMDA2ODczMQ@@._V1_UX220_.jpg","Ricky Jay":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Ricky_Jay_by_David_Shankbone.jpg/330px-Ricky_Jay_by_David_Shankbone.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Yōji Matsuda":"https://m.media-amazon.com/images/M/MV5BNjAxZjNmNTUtYTE4Mi00MGYxLTliMzctYmMzNzZjNDVmMGRiXkEyXkFqcGc@._V1_UX220_.jpg","Johnny Otto":"https://m.media-amazon.com/images/M/MV5BMTc4ODU1ODU3OF5BMl5BanBnXkFtZTgwMDIyOTQwMzE@._V1_UX220_.jpg","Sally Dworsky":"","Tyrone Power":"https://m.media-amazon.com/images/M/MV5BZWVhNGVkMmYtMzcyZS00YzRlLTllZDItNDgzMDM4ODc3MjJhXkEyXkFqcGc@._V1_UX220_.jpg","Piotr Siejka":"https://m.media-amazon.com/images/M/MV5BYzAzMjc1YmItNjY4OC00MzZmLWI1NzgtNjBjOTVmOTNkMTBjXkEyXkFqcGc@._V1_UX220_.jpg","Alison Folland":"https://m.media-amazon.com/images/M/MV5BMzM0NTQ4OTgtMDIwYS00NmQ1LTgxNzctNTI4OWMzYzdiZDc5XkEyXkFqcGc@._V1_UX220_.jpg","Bonnie Hunt":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Bonnie_Hunt_in_2010.jpg/330px-Bonnie_Hunt_in_2010.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Conrad Veidt":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/97/Conrad_Veidt_1941.jpg/330px-Conrad_Veidt_1941.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","April Grace":"https://m.media-amazon.com/images/M/MV5BNzg0N2M2ODEtNTA0Ni00ZjNiLTliNDUtYThhZWE4ZjA0MWQ4XkEyXkFqcGc@._V1_CR105,72,2253,3379_.jpg","Chris Cooper":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Peter Greene":"https://m.media-amazon.com/images/M/MV5BMjA0MzE3NTQwN15BMl5BanBnXkFtZTYwMDM3Mzgy._V1_UX220_.jpg","Liam Neeson":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Dennis Hopper":"https://m.media-amazon.com/images/M/MV5BMTMwNTQ5Nzg0OF5BMl5BanBnXkFtZTcwMDE2MDE4Mg@@._V1_UX220_.jpg","Bert Freed":"https://m.media-amazon.com/images/M/MV5BMjI4NTE2NjA5OF5BMl5BanBnXkFtZTcwNjM5MTYxOA@@._V1_UX220_.jpg","Benicio del Toro":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Benicio_del_Toro-7624.jpg/330px-Benicio_del_Toro-7624.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jason Schwartzman":"https://m.media-amazon.com/images/M/MV5BNTIwZDg3NjctNTJiOC00YjgzLThmOTAtNmQxYTY0N2ZkODNiXkEyXkFqcGc@._V1_UX220_.jpg","Tony Hale":"https://m.media-amazon.com/images/M/MV5BOWIxOTc1NDMtMTExNC00YjgwLTg1ZjctMDEzMzRjODdjNTRmXkEyXkFqcGc@._V1_UX220_.jpg","Marlon Wayans":"https://m.media-amazon.com/images/M/MV5BNDU4OTdjMTAtY2VkNC00ZDg5LWI2N2MtNzQ4NzdkNmM0YmUwXkEyXkFqcGc@._V1_UX220_.jpg","Hubertus Hartmann":"","Stacy Keach":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Stacy_Keach_%22Murder_Me%2C_Murder_You%22_%281983_Columbia_Pictures_Television_press_photo%29.jpg/330px-Stacy_Keach_%22Murder_Me%2C_Murder_You%22_%281983_Columbia_Pictures_Television_press_photo%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","James Cromwell":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cb/James_Cromwell_2010.jpg/330px-James_Cromwell_2010.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Veronica Cartwright":"https://m.media-amazon.com/images/M/MV5BOTg2NDE0MDkyOV5BMl5BanBnXkFtZTgwMDI1MzUyMDI@._V1_UX220_.jpg","Ruth Warrick":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/RUTHWarrick.jpg/330px-RUTHWarrick.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Carrie Fisher":"https://m.media-amazon.com/images/M/MV5BMjM3MjI4NTI4MV5BMl5BanBnXkFtZTgwNzgyMzQyNDM@._V1_UX220_.jpg","Gary Lockwood":"https://m.media-amazon.com/images/M/MV5BOTdmYzY4MDItNjM5OS00NTJlLWJkMjktZTYwYzBhMTU0ZWFmXkEyXkFqcGc@._V1_UX220_.jpg","Ralf Richter":"https://m.media-amazon.com/images/M/MV5BMDNhMWQxNGUtMmFhYS00YmFmLThkNGYtYzZjZjRmYmRhMDdmXkEyXkFqcGc@._V1_UX220_.jpg","Fabio Testi":"https://m.media-amazon.com/images/M/MV5BMjE3NjgwMjc5Ml5BMl5BanBnXkFtZTcwMzc0NDMxOA@@._V1_UX220_.jpg","Gregory Nicotero":"https://m.media-amazon.com/images/M/MV5BMTM0ODc5MzEwOF5BMl5BanBnXkFtZTYwNTkwNjYz._V1_UX220_.jpg","Carter DeHaven":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a5/Actor_Carter_DeHaven_%28SAYRE_23538%29.jpg/330px-Actor_Carter_DeHaven_%28SAYRE_23538%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","John Bach":"https://m.media-amazon.com/images/M/MV5BMTg1Mjg2MzM0OV5BMl5BanBnXkFtZTcwMDQ2NzMwOA@@._V1_UX220_.jpg","George Plimpton":"https://m.media-amazon.com/images/M/MV5BMTU2MzUzNjM4OV5BMl5BanBnXkFtZTcwNjk1NjYxOA@@._V1_UX220_.jpg","Eion Bailey":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/70/Eion_Bailey_2012.jpg/330px-Eion_Bailey_2012.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Yoshio Kosugi":"https://m.media-amazon.com/images/M/MV5BOGY2YjE0YmQtN2VhZS00YzkwLTk5MmEtNzdlZmVhNzZiMGUyXkEyXkFqcGc@._V1_UX220_.jpg","Mykelti Williamson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Mykelti_Williamson_%2831627443022%29.jpg/330px-Mykelti_Williamson_%2831627443022%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Piper Perabo":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Piper_Perabo_at_2025_Toronto_International_Film_Festival_4.jpg/330px-Piper_Perabo_at_2025_Toronto_International_Film_Festival_4.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Joe Pesci":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Millard Mitchell":"https://m.media-amazon.com/images/M/MV5BNTE1Njk3NDAwOF5BMl5BanBnXkFtZTcwNzMxNDMxOA@@._V1_UX220_.jpg","Torben Meyer":"https://m.media-amazon.com/images/M/MV5BNTVhYmQ0YTktNzRhZC00ZjdkLWI1ZmYtMjgzNjVjNjZlMThjXkEyXkFqcGc@._V1_UX220_.jpg","Denholm Elliott":"https://m.media-amazon.com/images/M/MV5BMTY2ODQ3NDc5Nl5BMl5BanBnXkFtZTcwNDAwMjg5Nw@@._V1_UX220_.jpg","Kavita Patil":"https://m.media-amazon.com/images/M/MV5BMTk1ODYzNjkwM15BMl5BanBnXkFtZTcwNTA5MzczMQ@@._V1_UX220_.jpg","Jack Purvis":"https://m.media-amazon.com/images/M/MV5BMTM3OTkwNjk0NF5BMl5BanBnXkFtZTcwNjQzNTk0OA@@._V1_UX220_.jpg","Renée Victor":"https://m.media-amazon.com/images/M/MV5BZWNhMDI3MjUtYThmMC00OGM0LThhYjgtZjIyNDkxOGVmYjgwXkEyXkFqcGc@._V1_UX220_.jpg","Guy Pearce":"https://m.media-amazon.com/images/M/MV5BMTgyNzc2NzY3Nl5BMl5BanBnXkFtZTgwNTMzMzAwMjE@._V1_UX220_.jpg","Charles Napier":"https://m.media-amazon.com/images/M/MV5BMTMyODc4NjY0OF5BMl5BanBnXkFtZTcwNzk1NTg4Ng@@._V1_UX220_.jpg","Debbie Reynolds":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Debbie_Reynolds_by_Beerman_Parry%2C_1954.jpg/330px-Debbie_Reynolds_by_Beerman_Parry%2C_1954.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Franco Nero":"https://m.media-amazon.com/images/M/MV5BYThiY2I5ZWQtYmM5Ni00OGRlLTk3NDYtYWZiOWIzOTUwMzVjXkEyXkFqcGc@._V1_UX220_.jpg","Matthew Berry":"https://m.media-amazon.com/images/M/MV5BMmRiY2Y3NTAtMjdhMC00MWRjLTliMDUtMmZjMjI4MzI5ZGYyXkEyXkFqcGc@._V1_UX220_.jpg","Gina Mastrogiacomo":"https://m.media-amazon.com/images/M/MV5BMTgwNDI5Mjc2OV5BMl5BanBnXkFtZTcwMjQwODkyMQ@@._V1_UX220_.jpg","Stan Lee":"https://m.media-amazon.com/images/M/MV5BMTk3NDE3Njc5M15BMl5BanBnXkFtZTYwOTY5Nzc1._V1_UX220_.jpg","Jennifer Lien":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Orson Welles":"https://m.media-amazon.com/images/M/MV5BNTZmNzM4YTItMzMzMC00NjgwLTkyYTgtNTNiOTFiNWEyMzIyXkEyXkFqcGc@._V1_UX220_.jpg","Minnie Driver":"https://m.media-amazon.com/images/M/MV5BMTg3NDA2NjkxMV5BMl5BanBnXkFtZTcwMjA0NzcwNA@@._V1_UX220_.jpg","Graziella Moretto":"","Clint Eastwood":"https://m.media-amazon.com/images/M/MV5BMTg3MDc0MjY0OV5BMl5BanBnXkFtZTcwNzU1MDAxOA@@._V1_UX220_.jpg","Miles Teller":"https://m.media-amazon.com/images/M/MV5BNWI3YWY1NWQtNDVhMy00ZWE1LWI2MzUtOTczNTg5MTllZmNjXkEyXkFqcGc@._V1_UX220_.jpg","John Rand":"https://m.media-amazon.com/images/M/MV5BMTQxOTc1MzQ3Nl5BMl5BanBnXkFtZTYwMTMzNDk3._V1_UX220_.jpg","Lorenzo Robledo":"https://m.media-amazon.com/images/M/MV5BMTg3MjkwNDc1Ml5BMl5BanBnXkFtZTcwODczMDMzMQ@@._V1_UX220_.jpg","Ned Beatty":"https://upload.wikimedia.org/wikipedia/commons/8/80/Ned_Beatty_at_the_1990_Annual_Emmy_Awards_cropped.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Aldo Sambrell":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ed/Aldo_Sambrell_in_Navajo_Joe%2C_1966_01.jpg/330px-Aldo_Sambrell_in_Navajo_Joe%2C_1966_01.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","R2-D2":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Parents_of_Earth%2C_are_your_children_fully_immunized_%284647268251%29_%28cropped%29_auto_color_%28cropped_to_R2-D2%29.jpg/330px-Parents_of_Earth%2C_are_your_children_fully_immunized_%284647268251%29_%28cropped%29_auto_color_%28cropped_to_R2-D2%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Maja Ostaszewska":"https://m.media-amazon.com/images/M/MV5BZjQ1MDE0NTItOWMzMi00MTFkLTk1MjYtOWU5YjM1MTU4MWIxXkEyXkFqcGc@._V1_UX220_.jpg","Raffaella Lebboroni":"","Timothy Carey":"https://m.media-amazon.com/images/M/MV5BMTUxMTgyMzk1Nl5BMl5BanBnXkFtZTcwOTkwNDQzMQ@@._V1_UX220_.jpg","Gerard McSorley":"https://m.media-amazon.com/images/M/MV5BMTIxODQ2ODc0NF5BMl5BanBnXkFtZTcwMzA3NDIzMQ@@._V1_UX220_.jpg","Sydney Greenstreet":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/Wolfe-Greenstreet-1950.jpg/330px-Wolfe-Greenstreet-1950.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Alfiero Falomi":"","Samuel S. Hinds":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3f/Samuel_S_Hinds_in_Grand_Central_Murder_trailer.jpg/330px-Samuel_S_Hinds_in_Grand_Central_Murder_trailer.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Leon Belasco":"https://m.media-amazon.com/images/M/MV5BZWM0ZDdhYzEtNWE2OS00MTYyLTkyY2QtMzZlYmFhOGVlOTUwXkEyXkFqcGc@._V1_UX220_.jpg","Elliot Page":"https://m.media-amazon.com/images/M/MV5BZmM3ZjE2M2QtYzljOC00ZTI4LWFhNTItOWVhNTkzM2JhOTE3XkEyXkFqcGc@._V1_UX220_.jpg","William Schallert":"https://m.media-amazon.com/images/M/MV5BMTE5ODQzMTYxOF5BMl5BanBnXkFtZTYwMTc0MDI0._V1_UX220_.jpg","Christoph Waltz":"https://m.media-amazon.com/images/M/MV5BMTM4MDk3OTYxOF5BMl5BanBnXkFtZTcwMDk5OTUwOQ@@._V1_UX220_.jpg","John Gavin":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/63/John_Gavin_Destry_1964.JPG/330px-John_Gavin_Destry_1964.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Daniel Engstrup":"https://m.media-amazon.com/images/M/MV5BMTU4MTU0ODA0Nl5BMl5BanBnXkFtZTgwNTk1Njk3MjE@._V1_UX220_.jpg","John Sharian":"https://m.media-amazon.com/images/M/MV5BMjE4OTA4MjMxMV5BMl5BanBnXkFtZTYwMTY2Nzk2._V1_UX220_.jpg","William Sylvester":"https://m.media-amazon.com/images/M/MV5BOGI5YzExYjctM2M1My00OTlkLThjODYtMTE2OGExZmE1NDZmXkEyXkFqcGc@._V1_UX220_.jpg","R. Madhavan":"https://m.media-amazon.com/images/M/MV5BODBiZWU2N2UtZjNlOS00NzFmLWI5OWQtMDY0MzhhYzNkYTZjXkEyXkFqcGc@._V1_CR199,1,679,1019_.jpg","Hugo Weaving":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d1/Hugo_Weaving_2014.jpg/330px-Hugo_Weaving_2014.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jeremy Slate":"https://m.media-amazon.com/images/M/MV5BOGRlZDIxMGMtYWUzMi00MTdkLWE0YWYtNTU3NGVmYTQyODQ1XkEyXkFqcGc@._V1_UX220_.jpg","Isao Kimura":"https://m.media-amazon.com/images/M/MV5BMGEyNDIyMjUtMmM1My00MGY0LTkzYWQtZGFiNzI1MDFlNjAyXkEyXkFqcGc@._V1_UX220_.jpg","Michelle Ruff":"https://m.media-amazon.com/images/M/MV5BMTgxNjcwZTMtZDQ1NC00YjkwLTk0OTYtN2Q3NTk2MzA1NTMyXkEyXkFqcGc@._V1_UX220_.jpg","Ellen Pompeo":"https://m.media-amazon.com/images/M/MV5BMTI4NDc2NjA0OV5BMl5BanBnXkFtZTcwNTI1NDg1MQ@@._V1_UX220_.jpg","Jonathan Sagall":"https://m.media-amazon.com/images/M/MV5BNmQ4NTQ0YzEtYjA5Zi00YTY5LWJmMTctZjI5MTc4YWJjZjM3XkEyXkFqcGc@._V1_UX220_.jpg","Sofia Coppola":"https://m.media-amazon.com/images/M/MV5BMTcxODIwMDMzOF5BMl5BanBnXkFtZTgwMDE5MTU0MDE@._V1_UX220_.jpg","S. Z. Sakall":"https://m.media-amazon.com/images/M/MV5BMTA5MjU0NTczMTleQTJeQWpwZ15BbWU3MDUxOTQ2MDg@._V1_UX220_.jpg","Ian McKellen":"https://m.media-amazon.com/images/M/MV5BMTQ2MjgyNjk3MV5BMl5BanBnXkFtZTcwNTA3NTY5Mg@@._V1_UX220_.jpg","Leonardo DiCaprio":"https://m.media-amazon.com/images/M/MV5BMjI0MTg3MzI0M15BMl5BanBnXkFtZTcwMzQyODU2Mw@@._V1_UX220_.jpg","Andrew Lesnie":"https://m.media-amazon.com/images/M/MV5BMTI4NjI4MjQ5M15BMl5BanBnXkFtZTYwNTIxOTA0._V1_UX220_.jpg","Linda Hamilton":"https://m.media-amazon.com/images/M/MV5BZTI1MmRmYmMtYTZiMy00NGFkLThkMGEtNjgyYjFhMzE2NjUzXkEyXkFqcGc@._V1_UX220_.jpg","Peter McKenzie":"https://m.media-amazon.com/images/M/MV5BMjU0NTk3OTEwM15BMl5BanBnXkFtZTYwMTY4OTky._V1_UX220_.jpg","Anne Le Ny":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Anne_Le_Ny_2016.jpg/330px-Anne_Le_Ny_2016.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Eddie Dunn":"https://m.media-amazon.com/images/M/MV5BZWRkNTkyZTAtMDljZS00MDk5LTgzNDYtMTcyZmQ2ZjAwY2JlXkEyXkFqcGc@._V1_UX220_.jpg","Ed Stoppard":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Ed_Stoppard_in_Blackwood_2013.jpg/330px-Ed_Stoppard_in_Blackwood_2013.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Arlindo Lopes":"https://m.media-amazon.com/images/M/MV5BMTYwNTQ1NzQ5Nl5BMl5BanBnXkFtZTcwNDMyODgwMw@@._V1_UX220_.jpg","Jack Hawkins":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Jack_Hawkins_Allan_Warren.jpg/330px-Jack_Hawkins_Allan_Warren.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ichirō Nakatani":"","Tom Hulce":"https://m.media-amazon.com/images/M/MV5BMTM0ODY0MTE0NF5BMl5BanBnXkFtZTcwOTQwNTIzOA@@._V1_UX220_.jpg","Michael Berryman":"https://m.media-amazon.com/images/M/MV5BMTc0OTA0MTAwM15BMl5BanBnXkFtZTcwOTQ3MDQ4NA@@._V1_UX220_.jpg","Jerry Hausner":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Jerry_Hausner_in_The_Bigamist.jpg/330px-Jerry_Hausner_in_The_Bigamist.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Sam Robards":"https://m.media-amazon.com/images/M/MV5BMTUyNjg3MzgwN15BMl5BanBnXkFtZTcwODU2NjA2NQ@@._V1_UX220_.jpg","Abe Vigoda":"https://m.media-amazon.com/images/M/MV5BMjE1MDk5NzMyN15BMl5BanBnXkFtZTYwMjA4Mjg1._V1_UX220_.jpg","Granville Redmond":"","Barry Del Sherman":"","James Mason":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/James_Mason_Studio_Publicity.jpg/330px-James_Mason_Studio_Publicity.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Tom Hardy":"https://m.media-amazon.com/images/M/MV5BMTQ3ODEyNjA4Nl5BMl5BanBnXkFtZTgwMTE4ODMyMjE@._V1_UX220_.jpg","Christopher Neame":"https://m.media-amazon.com/images/M/MV5BMjIzMTUwOTM5OF5BMl5BanBnXkFtZTgwMzg5MDY1MTE@._V1_UX220_.jpg","Thomas F. Wilson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Tom_Wilson_photo_by_Josh_Alder.jpg/330px-Tom_Wilson_photo_by_Josh_Alder.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Lee Pace":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Lee_Pace_at_Foundations_Season_3_press_day.jpg/330px-Lee_Pace_at_Foundations_Season_3_press_day.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Barry Nelson":"https://m.media-amazon.com/images/M/MV5BMTU2NjU1NzM2NV5BMl5BanBnXkFtZTcwMjM3NTMxOA@@._V1_UX220_.jpg","Toshirō Mifune":"https://m.media-amazon.com/images/M/MV5BMTM3NzE2MzEyNF5BMl5BanBnXkFtZTcwNzA5MTU4Mw@@._V1_UX220_.jpg","Cloris Leachman":"https://m.media-amazon.com/images/M/MV5BMTEwNTM4NjI4NzleQTJeQWpwZ15BbWU2MDkxMTg0NQ@@._V1_UX220_.jpg","Pete Postlethwaite":"https://upload.wikimedia.org/wikipedia/commons/a/a0/Pete_Postlethwaite_cropped.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Rumi Hiiragi":"https://m.media-amazon.com/images/M/MV5BOTE2ZTYxNjgtNGM0MC00ZmUxLTkwOGMtNTY4ZTFjNTg3MWE5XkEyXkFqcGc@._V1_UX220_.jpg","Jonas Karlsson":"https://m.media-amazon.com/images/M/MV5BMTYxMjQ3MDY0MF5BMl5BanBnXkFtZTcwNjM3MTk1MQ@@._V1_UX220_.jpg","Gig Young":"https://m.media-amazon.com/images/M/MV5BMjIwNjgwNzA5MV5BMl5BanBnXkFtZTcwMTA4MjgxOA@@._V1_UX220_.jpg","Andy Serkis":"https://m.media-amazon.com/images/M/MV5BMDU0MTUyMzktMDA3Yy00ZDhkLTkwMWEtOWQ3MzQwYmY3ZWI0XkEyXkFqcGc@._V1_UX220_.jpg","Clancy Brown":"https://m.media-amazon.com/images/M/MV5BMTUxODY3NjAzMF5BMl5BanBnXkFtZTcwMTQ5MjYwNg@@._V1_UX220_.jpg","Tom Skerritt":"https://m.media-amazon.com/images/M/MV5BNzY3Mjk5MTMyMl5BMl5BanBnXkFtZTYwMjUxMTc1._V1_UX220_.jpg","Alice Orsat":"","Sonny Bupp":"https://m.media-amazon.com/images/M/MV5BYzg0YmRjM2UtYmQyMy00MTk3LTg1ODctMDJmMmEwZWQxNmQ1XkEyXkFqcGc@._V1_UX220_.jpg","Bokuzen Hidari":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/de/Bokuzen_Hidari.jpg/330px-Bokuzen_Hidari.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Oh Kwang-rok":"https://m.media-amazon.com/images/M/MV5BN2QyYTg1MDQtNDFjMy00OGNhLWI1NGItYjJhNTI5YmRlZWY2XkEyXkFqcGc@._V1_UX220_.jpg","Kate Winslet":"https://m.media-amazon.com/images/M/MV5BODgzMzM2NTE0Ml5BMl5BanBnXkFtZTcwMTcyMTkyOQ@@._V1_UX220_.jpg","Beverly D\u0027Angelo":"https://m.media-amazon.com/images/M/MV5BMDg3MWRmYWEtMzRiYi00YTNiLWFjZWMtZWU5MzhhMDczZTMxXkEyXkFqcGc@._V1_UX220_.jpg","Olga Mironova":"https://m.media-amazon.com/images/M/MV5BMjAyMjg3MzY0MF5BMl5BanBnXkFtZTgwNDM4MTI2MTE@._V1_UX220_.jpg","Corey Johnson":"https://m.media-amazon.com/images/M/MV5BOTMxOWYyODItM2NlOC00M2U0LWI4YWQtODg1MmM0MTIxZmIwXkEyXkFqcGc@._V1_UX220_.jpg","John Carrafa":"https://m.media-amazon.com/images/M/MV5BNzVkZDhlNDctNDFiNC00ZThkLWE4N2MtZDBmNzQ0YWYxOTNjXkEyXkFqcGc@._V1_UX220_.jpg","Jay Benedict":"https://m.media-amazon.com/images/M/MV5BMTg0NzkyMTIyM15BMl5BanBnXkFtZTgwMDk3NDQ5ODE@._V1_UX220_.jpg","Axel Prahl":"","Thomas Ravn":"https://m.media-amazon.com/images/M/MV5BYWZiZWNkMTktYzVhMi00MjU0LWE0YWItNGE3ODQ1ZmE0NDE4XkEyXkFqcGc@._V1_UX220_.jpg","Jake Johnson":"https://m.media-amazon.com/images/M/MV5BMjExMzc5NDM0Nl5BMl5BanBnXkFtZTcwOTU3MDU3OA@@._V1_UX220_.jpg","Denis Lawson":"https://m.media-amazon.com/images/M/MV5BMTQyMDE3NjA0OF5BMl5BanBnXkFtZTcwNDY0MTUwOA@@._V1_UX220_.jpg","Enzo Cannavale":"https://m.media-amazon.com/images/M/MV5BMTRlMWFkMWMtYTYyOS00ZTk1LTk0ZjMtNTIyY2E2MTkzYTY5XkEyXkFqcGc@._V1_UX220_.jpg","Orlando Bloom":"https://m.media-amazon.com/images/M/MV5BMjE1MDkxMjQ3NV5BMl5BanBnXkFtZTcwMzQ3Mjc4MQ@@._V1_UX220_.jpg","Mark Boone Junior":"https://m.media-amazon.com/images/M/MV5BN2Q3YzI5ZjgtNzY1Mi00MDhkLTlhNjAtYTMyN2RkNDE2NTM2XkEyXkFqcGc@._V1_CR351,0,1365,2048_.jpg","Giorgio Cantarini":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/Giorgio_Cantarini_2023.png/330px-Giorgio_Cantarini_2023.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ian Bannen":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Ian_Bannen_1966.jpg/330px-Ian_Bannen_1966.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Michael Edwards":"https://m.media-amazon.com/images/M/MV5BZWZlYWNmY2YtYzI2Ny00NjVmLTlhMTgtYTc3NmRjZmMwODYwXkEyXkFqcGc@._V1_CR723,572,3333,5000_.jpg","Walton Goggins":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9e/Walton_Goggins.jpg/330px-Walton_Goggins.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jesslyn Fax":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Jesslyn_Fax_%22Many_Happy_Returns%22_%281964_CBS_press_photo%29.JPG/330px-Jesslyn_Fax_%22Many_Happy_Returns%22_%281964_CBS_press_photo%29.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Harrison Young":"https://m.media-amazon.com/images/M/MV5BMTA0MzYyZmYtYTUxZS00MDMxLTk5M2MtNjBkY2M5ZWRlZTdjXkEyXkFqcGc@._V1_UX220_.jpg","Masami Nagasawa":"https://m.media-amazon.com/images/M/MV5BMGI3Y2RlOTItMWUyZi00MzMzLWE1OWItZjE1MDI3MmM1M2NjXkEyXkFqcGc@._V1_CR2625,755,3333,5000_.jpg","Bruce Hopkins":"https://m.media-amazon.com/images/M/MV5BNjVlZjFmNjYtMzAxZC00NjUyLWEzNTAtOTRkY2JlNWJiNmQxXkEyXkFqcGc@._V1_UX220_.jpg","Cobie Smulders":"https://m.media-amazon.com/images/M/MV5BYmUxZTcyM2MtM2IyZi00NjVkLTk1ZGQtMzdkZjZmMjMxNDg4XkEyXkFqcGc@._V1_UX220_.jpg","Ricco Ross":"https://m.media-amazon.com/images/M/MV5BMzAxMmQ4Y2ItYzllZS00MDcwLThhMTYtOTA4NjQwMmQ3YmU1XkEyXkFqcGc@._V1_UX220_.jpg","Vera Farmiga":"https://m.media-amazon.com/images/M/MV5BMjIwNTU3NDUyMl5BMl5BanBnXkFtZTgwODEwODg5NDE@._V1_UX220_.jpg","Marion Cotillard":"https://m.media-amazon.com/images/M/MV5BMTQxNTEzNTkwNF5BMl5BanBnXkFtZTcwNzQ2NDIwOQ@@._V1_UX220_.jpg","Martin Semmelrogge":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b8/2011-12-15_Martin_Semmelrogge_kleines_Theater_Bonn-Bad_Godesberg_by_Monika_Spiess_%28cropped%29.JPG/330px-2011-12-15_Martin_Semmelrogge_kleines_Theater_Bonn-Bad_Godesberg_by_Monika_Spiess_%28cropped%29.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Nestor Carbonell":"https://m.media-amazon.com/images/M/MV5BZDNlYjMyNWUtZDI3Ni00N2Q3LTkyOGUtMzhhZTAxZDIxYjNlXkEyXkFqcGc@._V1_UX220_.jpg","Samm Levine":"https://m.media-amazon.com/images/M/MV5BZTlmNzFkMWItMzQ0NC00MWZlLTliN2QtZTI0OWM2YWZlOGM5XkEyXkFqcGc@._V1_UX220_.jpg","Jung Ji-so":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/27/Jung_Ji-so_2023_Seoul_Fashion_Week.png/330px-Jung_Ji-so_2023_Seoul_Fashion_Week.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Patrick McGoohan":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/McGoohanAllnightlongcrop1.png/330px-McGoohanAllnightlongcrop1.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Virginia Cherrill":"https://m.media-amazon.com/images/M/MV5BYzM1ZmUyZjAtYzBhNi00ZjZiLWEyNzUtM2U0MTE5Njc4YTEzXkEyXkFqcGc@._V1_UX220_.jpg","John Frederick":"https://m.media-amazon.com/images/M/MV5BMTU5MDNlNzYtMDBkNS00M2ExLTgzNGQtZWQ3ZTQzY2VmNTBjXkEyXkFqcGc@._V1_UX220_.jpg","Inge Landgut":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d2/Inge_Landgut_ZL.jpg/330px-Inge_Landgut_ZL.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Alanna Ubach":"https://m.media-amazon.com/images/M/MV5BZGUwNjIzMmYtNGYyYi00ODFmLThjNDctN2U3YzRhNzA3NTczXkEyXkFqcGc@._V1_UX220_.jpg","Hayley Atwell":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/Hayley_Atwell_2025_%28crop%29.jpg/330px-Hayley_Atwell_2025_%28crop%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Sydney Lassick":"https://m.media-amazon.com/images/M/MV5BMTg2ODY2OTkwM15BMl5BanBnXkFtZTcwODI3MzYxOA@@._V1_UX220_.jpg","Meat Loaf":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Meatloaf_1971_%28cropped%29.JPG/330px-Meatloaf_1971_%28cropped%29.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Rada Rassimov":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/39/Rada_Rassimov.jpg/330px-Rada_Rassimov.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Mal Whyte":"https://m.media-amazon.com/images/M/MV5BNjkwMTMzY2MtMDI0MS00YWZkLTliNDEtZDBkZjczMDUxNGYzXkEyXkFqcGc@._V1_CR0,0,1023,1535_.jpg","Lee Seung-sin":"https://m.media-amazon.com/images/M/MV5BZTM1OTQwNjItNzAyZS00NzBlLWExNmYtYTNkNWE0YmI0YTVkXkEyXkFqcGc@._V1_UX220_.jpg","Frank Marlowe":"https://m.media-amazon.com/images/M/MV5BNmZkMzA5ODEtZDllNy00ZTZhLWFkN2EtYTVmYTk4ZjZmMjEzXkEyXkFqcGc@._V1_UX220_.jpg","Julie Gregg":"https://m.media-amazon.com/images/M/MV5BNDIyODY0NTE4NV5BMl5BanBnXkFtZTgwNTM0NTg1MDI@._V1_UX220_.jpg","Joseph Williams":"https://m.media-amazon.com/images/M/MV5BNzk0NWQ4NGQtM2M4ZC00NGI5LWE1YTMtMTQ5NjM5NGY2YWY4XkEyXkFqcGc@._V1_UX220_.jpg","Leo G. Carroll":"https://m.media-amazon.com/images/M/MV5BMzA3MzE0NDE3MF5BMl5BanBnXkFtZTcwNzA2MjYwOA@@._V1_UX220_.jpg","Albert Hörrmann":"https://m.media-amazon.com/images/M/MV5BMjA2NzIyMTQ0MV5BMl5BanBnXkFtZTcwMTAwOTQzOA@@._V1_UX220_.jpg","Richard Roundtree":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/Richard_Roundtree_1973.JPG/330px-Richard_Roundtree_1973.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Andy Samberg":"https://m.media-amazon.com/images/M/MV5BNDg3NDk3ODI0Ml5BMl5BanBnXkFtZTgwOTE3MTE4NTM@._V1_UX220_.jpg","Burt Young":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Burt-Young.jpg/330px-Burt-Young.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Brooke Smith":"https://m.media-amazon.com/images/M/MV5BMjA1ODM3MjgyMF5BMl5BanBnXkFtZTgwMjQ4OTIxNDE@._V1_UX220_.jpg","Tom Wilkinson":"https://m.media-amazon.com/images/M/MV5BMTcxNzc0NzQyN15BMl5BanBnXkFtZTcwNjI1NDA2MQ@@._V1_UX220_.jpg","Thelma Ritter":"https://m.media-amazon.com/images/M/MV5BYzkxMjgxNWUtZDQxZC00NDcyLWI3MDEtYzhiZTdmN2I0M2M2XkEyXkFqcGc@._V1_UX220_.jpg","Sumi Shimamoto":"https://m.media-amazon.com/images/M/MV5BOGZkOGY4OTAtZDMwNy00ZDI1LTlkZmYtMzFkZjk3NmI0OWFhXkEyXkFqcGc@._V1_UX220_.jpg","Ana Ofelia Murguía":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Ana_Ofelia_Mungu%C3%ADa.jpg/330px-Ana_Ofelia_Mungu%C3%ADa.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Richard Castellano":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/The_Super_cast_1972_%28cropped%29.JPG/330px-The_Super_cast_1972_%28cropped%29.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Eugene Cordero":"https://m.media-amazon.com/images/M/MV5BOWVlMzQ4OWMtMGJhMy00MzdjLTg2NWEtZDUxNDE1Mjg4YmZmXkEyXkFqcGc@._V1_UX220_.jpg","Zendaya":"https://m.media-amazon.com/images/M/MV5BZjM5N2U3MzQtZWU5My00YzE0LThmZTgtYjE1NDJjNmIzZmIxXkEyXkFqcGc@._V1_UX220_.jpg","Sam Rockwell":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Sam_Rockwell-3953.jpg/330px-Sam_Rockwell-3953.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Dabbs Greer":"https://m.media-amazon.com/images/M/MV5BMTY0Mjk5MzIzNF5BMl5BanBnXkFtZTcwODIzMjYxOA@@._V1_UX220_.jpg","Karan Soni":"https://m.media-amazon.com/images/M/MV5BMTg0NjQ1MTU1MF5BMl5BanBnXkFtZTgwNTAyMzc1MDE@._V1_UX220_.jpg","Roger Rees":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Roger_Rees.jpg/330px-Roger_Rees.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Sophie Marceau":"https://m.media-amazon.com/images/M/MV5BMTc5NjA5OTk4Ml5BMl5BanBnXkFtZTYwNzkyNzYz._V1_UX220_.jpg","Charles Laughton":"https://m.media-amazon.com/images/M/MV5BZWI2NWEzOTgtMjQyMi00ZWRhLWI3NjEtZThkNTQ5NjAxN2U5XkEyXkFqcGc@._V1_UX220_.jpg","Bess Flowers":"https://m.media-amazon.com/images/M/MV5BNDNiODNhODAtZjdjYy00YjRkLTgyMGEtOWNiYmJhMDJlYzNlXkEyXkFqcGc@._V1_UX220_.jpg","Ajay Naidu":"https://m.media-amazon.com/images/M/MV5BMTY5NjU0NTU5OV5BMl5BanBnXkFtZTYwMTU4MzA2._V1_UX220_.jpg","James Whitmore":"https://m.media-amazon.com/images/M/MV5BYjcxNTU0MTYtYjgwNi00ZjIxLTljYWUtMzY4OGRkZjUyNzRhXkEyXkFqcGc@._V1_UX220_.jpg","Song Sokze":"","Anthony Quinn":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Anthony_Quinn_around_the_1960s.jpg/330px-Anthony_Quinn_around_the_1960s.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Blake Clark":"https://m.media-amazon.com/images/M/MV5BNjY2NTc4NDcyOF5BMl5BanBnXkFtZTcwMDc2MjcyOA@@._V1_UX220_.jpg","Anne Lambton":"https://m.media-amazon.com/images/M/MV5BMjA2ODM1OTY1N15BMl5BanBnXkFtZTcwNjMyODgwMw@@._V1_UX220_.jpg","Talia Shire":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Talia_Shire_1977.jpg/330px-Talia_Shire_1977.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Shima Iwashita":"https://m.media-amazon.com/images/M/MV5BYzU2OGRiZGMtMzExOC00ZTQ5LWJiMDctMjYyMTZlYTQ1ZTMzXkEyXkFqcGc@._V1_UX220_.jpg","Christian Berkel":"https://m.media-amazon.com/images/M/MV5BMTc2MDIzOTcwMV5BMl5BanBnXkFtZTcwNzkwNzAyMg@@._V1_UX220_.jpg","Philip Ober":"https://m.media-amazon.com/images/M/MV5BNjAwOTMzNzcwOF5BMl5BanBnXkFtZTcwNDg2ODMxOA@@._V1_UX220_.jpg","Nadine Labaki":"https://m.media-amazon.com/images/M/MV5BMTk2NDgxMTQyMV5BMl5BanBnXkFtZTgwNTk3MTA3NTE@._V1_UX220_.jpg","Román Ariznavarreta":"","Melissa Prophet":"https://m.media-amazon.com/images/M/MV5BMDNiZTVhZTktNTYyMi00NGZlLWE2NTEtODVhOTY2ODMzN2QyXkEyXkFqcGc@._V1_UX220_.jpg","Hans Michael Rehberg":"https://m.media-amazon.com/images/M/MV5BZjIzMmNiNWEtNzRlMi00YzA2LWE0MTMtMWE5MDQ3OTA0ZjlhXkEyXkFqcGc@._V1_UX220_.jpg","William Alland":"https://m.media-amazon.com/images/M/MV5BMTM0OTQ2NjE5M15BMl5BanBnXkFtZTcwNjk3MTc4Mw@@._V1_UX220_.jpg","Ezra Buzzington":"https://m.media-amazon.com/images/M/MV5BMTE4NzI4NDYtMmY3YS00ZGM2LWE5ZGQtY2M2MmViOTY3YzFiXkEyXkFqcGc@._V1_UX220_.jpg","Ian Holm":"","Gamil Ratib":"https://m.media-amazon.com/images/M/MV5BOTQxMTRlNjktMzUxZS00YjA1LWIzNjYtZWE1YWQzZjEwNTFiXkEyXkFqcGc@._V1_UX220_.jpg","Samia Shoaib":"https://m.media-amazon.com/images/M/MV5BMTY4ODYxNTgtY2RmMS00Mzg0LThjZWYtODgzZjgyM2YwMjc5XkEyXkFqcGc@._V1_UX220_.jpg","Haruo Nakajima":"https://m.media-amazon.com/images/M/MV5BMjE1NzE2NDg0MV5BMl5BanBnXkFtZTgwNTAyMjc0MDE@._V1_UX220_.jpg","Léa Seydoux":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/L%C3%A9a_Seydoux_-_ALPHAGANG_-_TIFF_2026.jpg/330px-L%C3%A9a_Seydoux_-_ALPHAGANG_-_TIFF_2026.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Olivia Araújo":"https://m.media-amazon.com/images/M/MV5BM2E0MDdiOWMtM2MwZS00ZmFhLTk1YzItNjYzZGQ4ZjM4ZDAwXkEyXkFqcGc@._V1_UX220_.jpg","Keanu Reeves":"https://m.media-amazon.com/images/M/MV5BNDEzOTdhNDUtY2EyMy00YTNmLWE5MjItZmRjMmQzYTRlMGRkXkEyXkFqcGc@._V1_UX220_.jpg","Scatman Crothers":"https://m.media-amazon.com/images/M/MV5BMjEzNDY4OTU5N15BMl5BanBnXkFtZTcwNDU0MjYwOA@@._V1_UX220_.jpg","Martin Sheen":"https://m.media-amazon.com/images/M/MV5BOTM1MTA5MTY0MV5BMl5BanBnXkFtZTcwMTQ4OTUzMg@@._V1_UX220_.jpg","Laurence Fishburne":"https://m.media-amazon.com/images/M/MV5BMTc0NjczNDc1MV5BMl5BanBnXkFtZTYwMDU0Mjg1._V1_UX220_.jpg","Ralph Fiennes":"https://m.media-amazon.com/images/M/MV5BMzc5MjE1NDgyN15BMl5BanBnXkFtZTcwNzg2ODgwNA@@._V1_UX220_.jpg","Gary Grubbs":"https://m.media-amazon.com/images/M/MV5BZjY1N2ZkYjQtNjI2ZC00MGQ5LWJmNjEtNGVjOTM0NWM2MmU3XkEyXkFqcGc@._V1_UX220_.jpg","Craig Parker":"https://m.media-amazon.com/images/M/MV5BMTkxMDg2NzA2NF5BMl5BanBnXkFtZTcwNjk2ODIyOA@@._V1_UX220_.jpg","Ato Essandoh":"https://m.media-amazon.com/images/M/MV5BNzJhMTQ5MzItYTM3Mi00ODU3LWI5ZTctMDYxN2FkMDUzYTg4XkEyXkFqcGc@._V1_UX220_.jpg","Annette Bening":"https://m.media-amazon.com/images/M/MV5BZjkzMmEwNDItZDViZC00ODM4LWE3ZWUtODM2OGQxMjhjZmFhXkEyXkFqcGc@._V1_UX220_.jpg","Max Martini":"https://m.media-amazon.com/images/M/MV5BYjQ4MGFlNTQtMWQ3Yi00ZmJhLWIwMjQtYThmMWQ1NmQxNjIxXkEyXkFqcGc@._V1_CR4,1,1483,2224_.jpg","George Buck Flower":"https://m.media-amazon.com/images/M/MV5BMjcyNTU0MDI5NF5BMl5BanBnXkFtZTcwOTI1MzYyMQ@@._V1_UX220_.jpg","Dani Ornellas":"","Robert Riettii":"https://m.media-amazon.com/images/M/MV5BZDIwYWRmZjktY2UzNS00OTg5LTg4ZjItNzg2ZDYyZTEzZjFkXkEyXkFqcGc@._V1_UX220_.jpg","Jeremy Irons":"https://m.media-amazon.com/images/M/MV5BMTY5Mzg2NDY5OV5BMl5BanBnXkFtZTcwMDQwNzA0Mg@@._V1_UX220_.jpg","Corinne Orr":"https://m.media-amazon.com/images/M/MV5BMDUyMzJiMmYtZGE2Mi00MWI0LWI5NTItNjFkM2EzNzZiZjZlXkEyXkFqcGc@._V1_UX220_.jpg","Tiny Sandford":"https://m.media-amazon.com/images/M/MV5BNGJmNmExMDQtNTJhOS00ODk1LWFmODUtNTQxY2ZjNzY3MTk3XkEyXkFqcGc@._V1_UX220_.jpg","Cary Grant":"https://m.media-amazon.com/images/M/MV5BNjYwZjAwNjAtMmI4NC00MTg1LTk1MTktZTQwOGEyMDk1N2IzXkEyXkFqcGc@._V1_UX220_.jpg","Sebastian Shaw":"https://m.media-amazon.com/images/M/MV5BMTA3NTExMzQ3NzdeQTJeQWpwZ15BbWU4MDQwNzA2MjUx._V1_UX220_.jpg","Claude-Oliver Rudolph":"https://m.media-amazon.com/images/M/MV5BZjYwMjZhNzQtZWNiYy00NTZmLWI3MDctODc0MWY0NWYxYzc5XkEyXkFqcGc@._V1_UX220_.jpg","Karen Allen":"https://m.media-amazon.com/images/M/MV5BMTg2NjgyMjQwMF5BMl5BanBnXkFtZTcwNzkwMjE3MQ@@._V1_UX220_.jpg","Parikshit Sahni":"https://m.media-amazon.com/images/M/MV5BMjdmYjIxZTAtNTdiYi00YjQ2LTkwMTgtZmFhM2NhYTZmNzM2XkEyXkFqcGc@._V1_UX220_.jpg","Ernie Fosselius":"https://m.media-amazon.com/images/M/MV5BMGQxZmM2N2ItZTZiZi00ZTU1LTk2YTctOWI5YTkxYWMyNDQxXkEyXkFqcGc@._V1_UX220_.jpg","Joaquin Phoenix":"https://m.media-amazon.com/images/M/MV5BYjFjNGYzYjEtNGE0Ny00M2IyLTk5ZmYtODE3ZGFkMzVjYmNmXkEyXkFqcGc@._V1_UX220_.jpg","Livio Lorenzon":"","Lauren Vélez":"https://m.media-amazon.com/images/M/MV5BODQxNjE3OTUwN15BMl5BanBnXkFtZTcwODE4NTk4OQ@@._V1_UX220_.jpg","Ernie Hudson":"https://m.media-amazon.com/images/M/MV5BZjg1YmI3ZDMtOGI3Yy00YjgwLTgxYmQtMWYxOGFkYTFiZWY1XkEyXkFqcGc@._V1_UX220_.jpg","John Morris":"https://m.media-amazon.com/images/M/MV5BY2IxOTI2ODItNWZhMS00MzZhLWFhMzEtNmM2OGQxZWRlYzBmXkEyXkFqcGc@._V1_UX220_.jpg","Ben Warheit":"https://m.media-amazon.com/images/M/MV5BYWY3OTZiZTktYTZhZi00NzY5LThkYjYtNGZmYmZlZDY3MDlkXkEyXkFqcGc@._V1_UX220_.jpg","Cynthia Dale Scott":"https://m.media-amazon.com/images/M/MV5BMTk0MjgxODEzNV5BMl5BanBnXkFtZTcwNjUwMzkxOA@@._V1_UX220_.jpg","John Shrapnel":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/af/John_Shrapnel.jpg/330px-John_Shrapnel.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Eddie Hargitay":"https://m.media-amazon.com/images/M/MV5BOWVjMWJkYWYtYzNiOC00MmFkLTgxOGItYThjOTI3NTM5MDhlXkEyXkFqcGc@._V1_UX220_.jpg","Bob Harks":"https://m.media-amazon.com/images/M/MV5BNmI5ZDM4NzItODcxNC00NTgwLTgyMmEtZjhkNDc3ODg5ZjVlXkEyXkFqcGc@._V1_UX220_.jpg","Brad Pitt":"https://m.media-amazon.com/images/M/MV5BMjA1MjE2MTQ2MV5BMl5BanBnXkFtZTcwMjE5MDY0Nw@@._V1_UX220_.jpg","Anthony Hopkins":"https://m.media-amazon.com/images/M/MV5BMTg5ODk1NTc5Ml5BMl5BanBnXkFtZTYwMjAwOTI4._V1_UX220_.jpg","Sigourney Weaver":"https://m.media-amazon.com/images/M/MV5BMTk1MTcyNTE3OV5BMl5BanBnXkFtZTcwMTA0MTMyMw@@._V1_UX220_.jpg","Al Pacino":"https://m.media-amazon.com/images/M/MV5BMTQzMzg1ODAyNl5BMl5BanBnXkFtZTYwMjAxODQ1._V1_UX220_.jpg","Hubertus Bengsch":"","Donald Fullilove":"https://m.media-amazon.com/images/M/MV5BZDdmNzEzMzgtNTA2MC00NTVlLWFiNmMtNjNlZjFhOWNkMmU1XkEyXkFqcGc@._V1_UX220_.jpg","Adolphe Menjou":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/Adolphe_Menjou_1938.jpg/330px-Adolphe_Menjou_1938.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Maia Brewton":"https://m.media-amazon.com/images/M/MV5BMTg0NjQyMzgzNV5BMl5BanBnXkFtZTcwODk0NDAwOA@@._V1_UX220_.jpg","Humphrey Bogart":"https://m.media-amazon.com/images/M/MV5BYjA0YmRkMTAtYTU0ZC00MTU5LTlmYjgtOTdkMDU4Y2M0OTU1XkEyXkFqcGc@._V1_UX220_.jpg","Miranda Otto":"https://m.media-amazon.com/images/M/MV5BMjAzNTMyMzEzM15BMl5BanBnXkFtZTgwMDk3MjM1OTE@._V1_UX220_.jpg","Connie Nielsen":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2c/Connie_Nielsen_by_Gage_Skidmore.jpg/330px-Connie_Nielsen_by_Gage_Skidmore.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Larry Rapp":"https://m.media-amazon.com/images/M/MV5BYmRlYzE1OTctZWVhYi00MmEzLTg1ZmItZWRjMTFiMDg2MGU0XkEyXkFqcGc@._V1_UX220_.jpg","Yuriko Ishida":"https://m.media-amazon.com/images/M/MV5BNjQ2OGMzOWUtN2U2ZS00ZWJlLWJjMzctNTBiNDc0YWRiM2NhXkEyXkFqcGc@._V1_UX220_.jpg","Wolf Kahler":"https://m.media-amazon.com/images/M/MV5BZmNjODcyNzktNjc1Mi00OGVjLTliNjQtMjM4NGRhNzA1MTZjXkEyXkFqcGc@._V1_UX220_.jpg","Émilie Caen":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8c/%C3%89milie_Caen_Gaumont_Toulouse_2014.jpg/330px-%C3%89milie_Caen_Gaumont_Toulouse_2014.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Mena Suvari":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/Mena_Suvari_at_the_2024_Toronto_International_Film_Festival_%28cropped_II%29.jpg/330px-Mena_Suvari_at_the_2024_Toronto_International_Film_Festival_%28cropped_II%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Amanda Plummer":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Amanda_Plummer_%282018%29_%28cropped%29.jpg/330px-Amanda_Plummer_%282018%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jack Cheatham":"https://m.media-amazon.com/images/M/MV5BOTFjOWY2ZjYtYmFiMi00N2U0LTk0OWItNGMyYjQ0ZjRkYmMyXkEyXkFqcGc@._V1_UX220_.jpg","Glen Powell":"https://m.media-amazon.com/images/M/MV5BZjVmMGRiNmUtODVlNC00ODU4LWJlMGQtNzBkZDg4MDM4NGI2XkEyXkFqcGc@._V1_UX220_.jpg","Ellen Burstyn":"https://m.media-amazon.com/images/M/MV5BMTU4MjYxMDc3MF5BMl5BanBnXkFtZTYwNzU3MDIz._V1_UX220_.jpg","Stephen Tobolowsky":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Stephen_tobolowsky_2012.jpg/330px-Stephen_tobolowsky_2012.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Danny DeVito":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/88/Danny_DeVito_cropped_and_edited_for_brightness.jpg/330px-Danny_DeVito_cropped_and_edited_for_brightness.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Helena Bonham Carter":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/MerchantIvoryCurzMayfair201124_%2816_of_28%29_%2854154554145%29_%28cropped%29.jpg/330px-MerchantIvoryCurzMayfair201124_%2816_of_28%29_%2854154554145%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Thomas Lennon":"https://m.media-amazon.com/images/M/MV5BN2FiOGMwODgtNWQ3Yy00MTYyLWE2YTAtYjI0MWQ5NjliY2NkXkEyXkFqcGc@._V1_CR165,1,1489,2233_.jpg","Dennis Farina":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/75/Dennis_Farina.jpg/330px-Dennis_Farina.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Yôji Matsuda":"https://m.media-amazon.com/images/M/MV5BNjAxZjNmNTUtYTE4Mi00MGYxLTliMzctYmMzNzZjNDVmMGRiXkEyXkFqcGc@._V1_UX220_.jpg","Issa Rae":"https://m.media-amazon.com/images/M/MV5BMTUyODI3MDg1OF5BMl5BanBnXkFtZTgwMjc5NTc5MDI@._V1_UX220_.jpg","Louise Lasser":"https://m.media-amazon.com/images/M/MV5BZmNlNTUwMjMtOTQ1Zi00MDBhLTg2ZjYtZDIzYTZhMDBkODkyXkEyXkFqcGc@._V1_UX220_.jpg","Michel Gomes":"https://m.media-amazon.com/images/M/MV5BODZkMTI3ZjctMGJiMi00NDc5LWJiMmUtOTdiMGEwMjMwMDAyXkEyXkFqcGc@._V1_UX220_.jpg","Wallace Shawn":"https://m.media-amazon.com/images/M/MV5BMTc3MDYzMDQ1OF5BMl5BanBnXkFtZTcwMDQ3OTc1MQ@@._V1_UX220_.jpg","Zoë Kravitz":"https://m.media-amazon.com/images/M/MV5BNmY5MDJjNGYtN2JiNy00YjM1LTgxOTItZWE0YmQ3YmExMGNjXkEyXkFqcGc@._V1_UX220_.jpg","Charles Bronson":"https://m.media-amazon.com/images/M/MV5BYWVjNDExMTgtMGE2OS00ZWNiLWIwNjYtMmI1ZDYwMTg1OWE2XkEyXkFqcGc@._V1_UX220_.jpg","Franklyn Farnum":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Franklyn_Farnum_1.jpg/330px-Franklyn_Farnum_1.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Zoë Bell":"https://m.media-amazon.com/images/M/MV5BODdmYTZiN2YtNDVhNy00YzdmLTk4MDItYWEwZjIwMGY0MjRkXkEyXkFqcGc@._V1_UX220_.jpg","Charles Sullivan":"https://m.media-amazon.com/images/M/MV5BMGQxMWQ3YjktNTkxOS00YjIyLWEzZTMtNTAyODAzY2JkMzlkXkEyXkFqcGc@._V1_UX220_.jpg","Adam Levy":"https://m.media-amazon.com/images/M/MV5BNTkyNjk4MTM0NF5BMl5BanBnXkFtZTcwNTA4MTQ5Mw@@._V1_UX220_.jpg","Michael Caine":"https://m.media-amazon.com/images/M/MV5BMjAwNzIwNTQ4Ml5BMl5BanBnXkFtZTYwMzE1MTUz._V1_UX220_.jpg","Lars Ranthe":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Lars_Ranthe.jpg/330px-Lars_Ranthe.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Akemi Yamaguchi":"","Lawrence Bender":"https://m.media-amazon.com/images/M/MV5BMjA3OTQzNjMwN15BMl5BanBnXkFtZTcwMTE3NjQxMw@@._V1_UX220_.jpg","Richard S. Castellano":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/The_Super_cast_1972_%28cropped%29.JPG/330px-The_Super_cast_1972_%28cropped%29.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Susumu Fujita":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Susumu_Fujita_1947_IMG_20200830_0002.jpg/330px-Susumu_Fujita_1947_IMG_20200830_0002.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Michael Kemmerling":"","Jeremy Bulloch":"https://m.media-amazon.com/images/M/MV5BZGMwZTc4YWQtZDE1OC00NzcyLWFiYjQtZTBjNGUzNDRhYzE0XkEyXkFqcGc@._V1_UX220_.jpg","Joseph Sweeney":"https://m.media-amazon.com/images/M/MV5BOTI0YWRkZjAtODlhOS00NmY4LWI2NDEtMjcwMWUwM2NjNGZlXkEyXkFqcGc@._V1_UX220_.jpg","Bernd Tauber":"https://m.media-amazon.com/images/M/MV5BMjI0NTM4NDEwM15BMl5BanBnXkFtZTcwMTYxMTkzNQ@@._V1_UX220_.jpg","Mark Jones":"https://m.media-amazon.com/images/M/MV5BYzBlNGE1OGEtNzQ5NC00N2QxLWI0NDQtODdlMWVkNGVjMzhjXkEyXkFqcGc@._V1_UX220_.jpg","Lee Sun-kyun":"https://m.media-amazon.com/images/M/MV5BNGQxYmRlZjctMWFjYi00MDA5LWE1ZjAtNjlmY2ZjY2U4YzE4XkEyXkFqcGc@._V1_UX220_.jpg","Shelagh Fraser":"https://m.media-amazon.com/images/M/MV5BOTE2MDIyZGEtNTEwOC00ZmUxLWFmYjMtNDRjMjA2YzE5YTUyXkEyXkFqcGc@._V1_UX220_.jpg","Gabriel Byrne":"https://m.media-amazon.com/images/M/MV5BN2E4NmE3N2EtZDY2MC00ZTc4LWI5ODQtYTYyNTdiZmU4ZjQzXkEyXkFqcGc@._V1_UX220_.jpg","William Wisher Jr.":"https://m.media-amazon.com/images/M/MV5BMTg2MzY2MDU1OF5BMl5BanBnXkFtZTYwNzAxMzI1._V1_UX220_.jpg","Rowan Atkinson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a2/Rowan_Atkinson%2C_2011.jpg/330px-Rowan_Atkinson%2C_2011.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Haley Joel Osment":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/Haley_Joel_Osment_TIFF_2014.jpg/330px-Haley_Joel_Osment_TIFF_2014.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Kirk Baltz":"https://m.media-amazon.com/images/M/MV5BNmY4ZDFjZjctYTM1MS00ZmVhLTg2MDYtODM0NmI1ZTZmY2JlXkEyXkFqcGc@._V1_UX220_.jpg","Kevin Pollak":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/KevinPollakMar08.jpg/330px-KevinPollakMar08.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Georgia Backus":"https://m.media-amazon.com/images/M/MV5BNTc1OTQ2NDctZmQ5OS00NzU1LWE4M2ItZGU0MmY0Nzk4ODZkXkEyXkFqcGc@._V1_UX220_.jpg","Michał Żebrowski":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/14/Micha%C5%82_Zebrowski.jpg/330px-Micha%C5%82_Zebrowski.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Hisaya Morishige":"","David Morse":"https://m.media-amazon.com/images/M/MV5BMTgwNjUzOTE1N15BMl5BanBnXkFtZTYwNTU4NDQ0._V1_UX220_.jpg","Sayaka Ohara":"https://m.media-amazon.com/images/M/MV5BMjkwNGNkZWMtOTg5Mi00OWQ1LWI2MzQtYmEzYjZmN2UxNjkxXkEyXkFqcGc@._V1_UX220_.jpg","Annika Wedderkopp":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/66/Slottsfjellfestivalen_2025_-_Annika_%284%29_%28cropped%29.jpg/330px-Slottsfjellfestivalen_2025_-_Annika_%284%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Robert Paterson":"","Shameik Moore":"https://m.media-amazon.com/images/M/MV5BMjAwNDU2OTc5M15BMl5BanBnXkFtZTgwOTk0ODMyNDE@._V1_UX220_.jpg","Alba Gaïa Bellugi":"https://m.media-amazon.com/images/M/MV5BMjY2MmQzYzUtNjFkOS00YzY4LWE0ZjYtOWVkOWNkYTZhMjFhXkEyXkFqcGc@._V1_UX220_.jpg","Minoru Chiaki":"https://m.media-amazon.com/images/M/MV5BMzI3MThhNjctNGM4MS00NzEzLTg2ZTktZjY1NjRjN2ZiYjY5XkEyXkFqcGc@._V1_UX220_.jpg","Jeremy Davies":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/48/Jeremydavies.jpg/330px-Jeremydavies.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ke Huy Quan":"https://m.media-amazon.com/images/M/MV5BODk2YjYxNGUtNGE2OC00MzIyLTg3OWItOTM3YjJiMTQ4NzM0XkEyXkFqcGc@._V1_CR1253,318,1141,1712_.jpg","Ving Rhames":"https://m.media-amazon.com/images/M/MV5BMTMwMTgyMzc4MV5BMl5BanBnXkFtZTYwNjE5Mjk1._V1_UX220_.jpg","Lee J. Cobb":"https://m.media-amazon.com/images/M/MV5BNDc3MTM0MDQyMF5BMl5BanBnXkFtZTYwMTczMTg2._V1_UX220_.jpg","Martin Balsam":"https://m.media-amazon.com/images/M/MV5BMTQwOTE4MjMxM15BMl5BanBnXkFtZTcwMDc5MDg5Nw@@._V1_UX220_.jpg","Fairuza Balk":"https://m.media-amazon.com/images/M/MV5BMTQzMTcxMzcwN15BMl5BanBnXkFtZTYwNjIwMjc1._V1_UX220_.jpg","Yoo Ji-tae":"https://m.media-amazon.com/images/M/MV5BYTE2ZGQzYTMtZGU3MS00OWRjLWEwMjctMDMzNTRiYTU3MjQ5XkEyXkFqcGc@._V1_UX220_.jpg","Yuji Okumoto":"https://m.media-amazon.com/images/M/MV5BNzQzMWIxYTMtY2MxNy00ZTU4LTg2NmMtMjU5ODc2YTU4NDFkXkEyXkFqcGc@._V1_CR137,31,267,401_.jpg","Derek Jacobi":"https://m.media-amazon.com/images/M/MV5BMjIzMDkwNzI2OF5BMl5BanBnXkFtZTcwMDkxODgwMw@@._V1_UX220_.jpg","Rachel Singer":"https://m.media-amazon.com/images/M/MV5BYmQ0ZGUwOTUtM2IzYS00ZGM3LThiNjAtNDQ1OGY1NzZiMzg0XkEyXkFqcGc@._V1_UX220_.jpg","Konstantin Shayne":"https://m.media-amazon.com/images/M/MV5BZjc4Yjg3MmQtYmI3OC00MjY2LTg4ZGQtZjY5N2JmNTI1MzhjXkEyXkFqcGc@._V1_UX220_.jpg","Peter O\u0027Toole":"https://m.media-amazon.com/images/M/MV5BMjA0MDYyNzczN15BMl5BanBnXkFtZTYwNjMzNjMz._V1_UX220_.jpg","Virginia Gregg":"https://m.media-amazon.com/images/M/MV5BMTEyNjA1NjgwMDJeQTJeQWpwZ15BbWU3MDIwNTU4MTg@._V1_UX220_.jpg","Frank Hagney":"https://m.media-amazon.com/images/M/MV5BOTE3NGNjYjYtNjJkMS00ZjRkLTk1ZWUtMjZkYWFjYzlkMDA1XkEyXkFqcGc@._V1_UX220_.jpg","Cho Yeo-jeong":"https://m.media-amazon.com/images/M/MV5BZDdlNGIyZTktNTFmYS00ODgwLWEwM2UtZTM3ODJjMjQ0N2ZlXkEyXkFqcGc@._V1_UX220_.jpg","Jérôme Pauwels":"","Tatsuya Nakadai":"https://m.media-amazon.com/images/M/MV5BMTM5MzYwNDA3NV5BMl5BanBnXkFtZTcwNDExMTMwNw@@._V1_UX220_.jpg","Michael J. Fox":"https://m.media-amazon.com/images/M/MV5BMTcwNzM0MjE4NF5BMl5BanBnXkFtZTcwMDkxMzEwMw@@._V1_UX220_.jpg","Marla English":"https://m.media-amazon.com/images/M/MV5BMWZhMjY0YzktOTA2Yy00YjhmLThkOWEtYWY3OTk0NzI1NWRhXkEyXkFqcGc@._V1_UX220_.jpg","John Cho":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Lawrence Makoare":"https://m.media-amazon.com/images/M/MV5BMTM2MzQ5MjA2NF5BMl5BanBnXkFtZTcwNjI5NTIxOA@@._V1_UX220_.jpg","Joseph Cotten":"https://m.media-amazon.com/images/M/MV5BMjA2MGMyZTQtNGQ3OC00YmJmLWE3NjQtNmM5M2NmN2I1YTIyXkEyXkFqcGc@._V1_UX220_.jpg","Paul Henreid":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9b/Portrait_of_Paul_Henreid.jpg/330px-Portrait_of_Paul_Henreid.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jürgen Prochnow":"https://m.media-amazon.com/images/M/MV5BMTgyNzQ3NDk4OF5BMl5BanBnXkFtZTYwMDgxMjA3._V1_UX220_.jpg","Peter Mayhew":"https://m.media-amazon.com/images/M/MV5BNjg1NDUzMzM3NF5BMl5BanBnXkFtZTcwMDg4NTczMQ@@._V1_UX220_.jpg","Roger Corman":"https://m.media-amazon.com/images/M/MV5BMjU3NjM1MjE0OF5BMl5BanBnXkFtZTcwOTY1Njk5Mg@@._V1_UX220_.jpg","Tony Lip":"https://m.media-amazon.com/images/M/MV5BNzQ2NTkwMjYtYjgzMS00ZDA1LWEwOTAtODZkZjU1YWU5NTQ1XkEyXkFqcGc@._V1_UX220_.jpg","Colleen Camp":"https://m.media-amazon.com/images/M/MV5BMTc4NzM2NTgyNV5BMl5BanBnXkFtZTcwNTMxNzcyMQ@@._V1_UX220_.jpg","Bruno Ziener":"","Lukas Haas":"https://m.media-amazon.com/images/M/MV5BN2U1YzExY2MtNWVjMy00YTRmLTk5MjctNWYyYTYxMjRhOTFkXkEyXkFqcGc@._V1_UX220_.jpg","Martin Landau":"https://m.media-amazon.com/images/M/MV5BMTI0MzkxNzg0OF5BMl5BanBnXkFtZTcwNDUzOTc5MQ@@._V1_UX220_.jpg","Tatsuya Mihashi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5e/Tatsuya_Mihashi_1954_Scan10007_160913_%28FFT_filtered_version%29.jpg/330px-Tatsuya_Mihashi_1954_Scan10007_160913_%28FFT_filtered_version%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Paula Malcomson":"https://m.media-amazon.com/images/M/MV5BNjhhN2FkOWYtZThmMi00YzI1LTg1NmEtZDdkMjkyMDU4OTI5XkEyXkFqcGc@._V1_UX220_.jpg","Frances Conroy":"https://m.media-amazon.com/images/M/MV5BMTM4OTIzMTg5MF5BMl5BanBnXkFtZTYwNjA5OTIz._V1_UX220_.jpg","Enzo Petito":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/Made_in_Italy_%28film%29.png/330px-Made_in_Italy_%28film%29.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Walter Stocker":"","Janet Leigh":"https://m.media-amazon.com/images/M/MV5BNmQ0Yzc1NjEtNGRmZi00YmJiLWI1MzAtMmNlNDJlYTU3MTJkXkEyXkFqcGc@._V1_UX220_.jpg","Dawn Addams":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8b/Alan_Young_Dawn_Addams_1953.JPG/330px-Alan_Young_Dawn_Addams_1953.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Richard Alexander":"https://m.media-amazon.com/images/M/MV5BMTg4Yzc3MDctZjI2Yy00YTQwLWEzNTItODBiOTc0MjJhMzE3XkEyXkFqcGc@._V1_UX220_.jpg","Paul Calderón":"https://m.media-amazon.com/images/M/MV5BN2RkNjhkNWQtMjQxOS00NWNmLThiZTgtYWZmMjZkZmVjMjFkXkEyXkFqcGc@._V1_UX220_.jpg","Ronald Lacey":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Ronald_Lacey.jpg/330px-Ronald_Lacey.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Keenan Wynn":"https://m.media-amazon.com/images/M/MV5BZjgxMDk3YTctYjJiMy00MTQ1LWE0ZmItMDIzMmRhNDYxZTVlXkEyXkFqcGc@._V1_UX220_.jpg","Shelley Duvall":"https://m.media-amazon.com/images/M/MV5BNjE4MTY1Mzk0N15BMl5BanBnXkFtZTgwOTQzNDE2MDE@._V1_UX220_.jpg","Joaquín Cosío":"","Torin Thatcher":"https://m.media-amazon.com/images/M/MV5BMjgzMjc0MjMtMzU3YS00MzQwLTkzMGItMzJiYTZjYzUyZmE1XkEyXkFqcGc@._V1_UX220_.jpg","Gabriele Ferzetti":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/MICS13040898A.jpg/330px-MICS13040898A.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Christine Seabrook":"https://m.media-amazon.com/images/M/MV5BYTczODNlNTctOTU1ZC00MmFjLWI0ZDItODczOTNmMWEzY2RhXkEyXkFqcGc@._V1_UX220_.jpg","Graham Greene":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3e/Graham_Greene_angol_%C3%ADr%C3%B3%2C_1975_Fortepan_84697.jpg/330px-Graham_Greene_angol_%C3%ADr%C3%B3%2C_1975_Fortepan_84697.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Uma Thurman":"https://m.media-amazon.com/images/M/MV5BMjMxNzk1MTQyMl5BMl5BanBnXkFtZTgwMDIzMDEyMTE@._V1_UX220_.jpg","Don Stroud":"https://m.media-amazon.com/images/M/MV5BMTM5MjUzMjI4OF5BMl5BanBnXkFtZTcwOTMzMDMyOA@@._V1_UX220_.jpg","Andrew Kevin Walker":"https://m.media-amazon.com/images/M/MV5BYTYzNDBlZDYtZWU2NS00OTAzLWIxZTQtYWQyZjlmMjE2OWM5XkEyXkFqcGc@._V1_UX220_.jpg","Robert Gustafsson":"https://m.media-amazon.com/images/M/MV5BNTc4YTM0OGUtZDJkNi00NGFkLThiYWMtZmZhZWNkYjJlYWU0XkEyXkFqcGc@._V1_UX220_.jpg","Marlon Brando":"https://m.media-amazon.com/images/M/MV5BMTg3MDYyMDE5OF5BMl5BanBnXkFtZTcwNjgyNTEzNA@@._V1_UX220_.jpg","Lee Strasberg":"https://thumb.wikimedia.org/wikipedia/en/thumb/f/f9/Lee_Strasberg-1976.jpg/330px-Lee_Strasberg-1976.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Park So-dam":"https://m.media-amazon.com/images/M/MV5BNzE2ZTM1ZGUtOWM5ZC00ZDU5LWExOTUtM2E5ZGVjNDI4OWQ2XkEyXkFqcGc@._V1_UX220_.jpg","Takashi Naitō":"","Christian Bale":"https://m.media-amazon.com/images/M/MV5BMTkxMzk4MjQ4MF5BMl5BanBnXkFtZTcwMzExODQxOA@@._V1_UX220_.jpg","James Remar":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c7/JamesRemar-byPhilipRomano.jpg/330px-JamesRemar-byPhilipRomano.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Thomas Jay Ryan":"https://m.media-amazon.com/images/M/MV5BMzAzYWYzYzUtMTRkZi00OWU2LTgwMzUtY2QzZmU0ZWIxNDg5XkEyXkFqcGc@._V1_CR1239,80,3333,5000_.jpg","Brigitte Fossey":"https://m.media-amazon.com/images/M/MV5BMTc0NTgwMzU3MV5BMl5BanBnXkFtZTcwNzE5MDEwOQ@@._V1_UX220_.jpg","Sam Heughan":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Sam_Heughan_by_Gage_Skidmore_2.jpg/330px-Sam_Heughan_by_Gage_Skidmore_2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Isa Danieli":"https://m.media-amazon.com/images/M/MV5BMzZiNzNiYjktNGNiNC00Mzc4LWFiNTYtYjJhZjliZGM0ZTQ4XkEyXkFqcGc@._V1_CR2297,297,3112,4668_.jpg","Norbert Weisser":"https://m.media-amazon.com/images/M/MV5BOTQ2ODQ4MWUtZjQ5ZC00Yzc3LWExMDAtZmMwYWE5NzE4Zjc1XkEyXkFqcGc@._V1_UX220_.jpg","Robin Wright":"https://m.media-amazon.com/images/M/MV5BMTU0NTc4MzEyOV5BMl5BanBnXkFtZTcwODY0ODkzMQ@@._V1_UX220_.jpg","Richard Dillane":"https://m.media-amazon.com/images/M/MV5BMGQzMzg0ZTctNGNiOS00N2JiLThmODgtODBmNjBhZjczNDdmXkEyXkFqcGc@._V1_CR62,0,2829,4243_.jpg","Frank Medrano":"https://m.media-amazon.com/images/M/MV5BMTgzMTczOTg2MV5BMl5BanBnXkFtZTYwMTIwNzky._V1_UX220_.jpg","Arsène Jiroyan":"https://m.media-amazon.com/images/M/MV5BODVkNjFjMGMtOWFmZi00ZmJiLTk0NzYtMjZhMzY4YzQ4NWU2XkEyXkFqcGc@._V1_UX220_.jpg","Stanley Andrews":"https://m.media-amazon.com/images/M/MV5BYzI0MDc0NWYtMDRkZi00MzBjLWIzMjktYTkxY2FlN2YwNTg1XkEyXkFqcGc@._V1_UX220_.jpg","Henry Travers":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/HenryTraversTheBellsofSaintMarysTrailerScreenshot1945.jpg/330px-HenryTraversTheBellsofSaintMarysTrailerScreenshot1945.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Edward LeSaint":"https://m.media-amazon.com/images/M/MV5BMzIzOTBkZTAtMGRlZC00NzA5LWI5MDQtMTU4YTRjM2UyMjFiXkEyXkFqcGc@._V1_UX220_.jpg","Mark Hamill":"https://m.media-amazon.com/images/M/MV5BMjZjY2I2NmYtMTMxMC00OTYwLWI0M2UtZWNkYzMyOGNlNmY4XkEyXkFqcGc@._V1_UX220_.jpg","Chester Conklin":"https://m.media-amazon.com/images/M/MV5BMTQ0MjgzMzAyMV5BMl5BanBnXkFtZTgwODczNjMwNDE@._V1_UX220_.jpg","David Oyelowo":"https://m.media-amazon.com/images/M/MV5BMTM2ZTIzMDYtYzM1OS00MTNjLThhODYtN2YyODE2YzhkYmE5XkEyXkFqcGc@._V1_PT13.0_CR349,188,662,993_.jpg","Mitsuko Mori":"https://m.media-amazon.com/images/M/MV5BMDc2NWVjODQtOGRhMS00NGE1LWJhOGEtMzIzODViMjE2ZGY0XkEyXkFqcGc@._V1_UX220_.jpg","Sarah McLeod":"https://m.media-amazon.com/images/M/MV5BNDE4MDY4OWYtMmQ0ZC00MDc2LTljOTUtOGQ2MDllZGZlNzYzXkEyXkFqcGc@._V1_UX220_.jpg","Ludwig Stössel":"https://m.media-amazon.com/images/M/MV5BYzQxMWViNmMtM2I0Yy00NDFjLWI0ZjYtMjUxOTNlMzYxMDFiXkEyXkFqcGc@._V1_UX220_.jpg","Michael Crawford":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/ce/Michael_Crawford_2025_%28cropped%29.jpg/330px-Michael_Crawford_2025_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jonathan Taylor Thomas":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Nathan George":"https://m.media-amazon.com/images/M/MV5BZDQ2NmRhMGQtOWFjMi00YjdlLWJmZWItYmUwOGJkY2UwYThiXkEyXkFqcGc@._V1_UX220_.jpg","Harvey Keitel":"https://m.media-amazon.com/images/M/MV5BMTcxMDcxMjgxOV5BMl5BanBnXkFtZTcwODc2NTk2MQ@@._V1_UX220_.jpg","Jack Oakie":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/eb/Jack_Oakie_IMG_2702.jpg/330px-Jack_Oakie_IMG_2702.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jean Reno":"https://m.media-amazon.com/images/M/MV5BMTgzNjA1MjY2M15BMl5BanBnXkFtZTYwMjgzOTk0._V1_UX220_.jpg","Kim Byeong-ok":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/%EA%B9%80%EB%B3%91%EC%98%A5_Kim_Byeong-ok_20161208.png/330px-%EA%B9%80%EB%B3%91%EC%98%A5_Kim_Byeong-ok_20161208.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Frank Albertson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cf/Frank_Albertson_in_Fury_%281936%29_trailer.jpg/330px-Frank_Albertson_in_Fury_%281936%29_trailer.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Radka Fidlerová":"","Austin Butler":"https://m.media-amazon.com/images/M/MV5BYWI2MTc5YmUtMDgyOC00ZjE5LTg5MWYtMTYzNDRlOWI4OTAyXkEyXkFqcGc@._V1_UX220_.jpg","Elsa Lanchester":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/da/Elsa_Lanchester.jpg/330px-Elsa_Lanchester.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Sean Bean":"https://m.media-amazon.com/images/M/MV5BMTkzMzc4MDk5OF5BMl5BanBnXkFtZTcwODg3MjUxNw@@._V1_UX220_.jpg","Eli Wallach":"https://m.media-amazon.com/images/M/MV5BNDcwZDdiZWEtMGYxYS00MjI0LTgwNjctMWVkODZiZGE1ZDdjXkEyXkFqcGc@._V1_UX220_.jpg","John Ashley":"https://m.media-amazon.com/images/M/MV5BNDE5ODAzZDYtYTBkMS00MTExLWI2MmYtNjRlNmEzZmIyZDYxXkEyXkFqcGc@._V1_UX220_.jpg","James Stewart":"https://m.media-amazon.com/images/M/MV5BMjIwNzMzODY0NV5BMl5BanBnXkFtZTcwMDk3NDQyOA@@._V1_UX220_.jpg","Bill Camp":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Bill_Camp_%2851526%29_%28cropped%29.jpg/330px-Bill_Camp_%2851526%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","F. Murray Abraham":"https://m.media-amazon.com/images/M/MV5BYjUxMDFjMTUtNGJjYy00ZGFhLWEyZGYtZTg1NjdjMWU0NmY4XkEyXkFqcGc@._V1_UX220_.jpg","Glenn Wrage":"https://m.media-amazon.com/images/M/MV5BZmVmMjgyNTItZTYyNS00ZDFiLThkMDUtMmJiNmU5ZmQ4ZmQxXkEyXkFqcGc@._V1_UX220_.jpg","Fred Willard":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/FredWillardApr08.jpg/330px-FredWillardApr08.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Roy Dotrice":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b6/Roy_Dotrice.jpg/330px-Roy_Dotrice.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Shinpei Takagi":"https://m.media-amazon.com/images/M/MV5BYzVjMzcyZjktMDQ0Ny00ZWRhLThiYWYtYWU3ZWYxN2RlNGEzXkEyXkFqcGc@._V1_UX220_.jpg","Bob Gunton":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/74/Bob_Gunton%2C_1963_senior_photo.jpg/330px-Bob_Gunton%2C_1963_senior_photo.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jake Garber":"https://m.media-amazon.com/images/M/MV5BNTMxOWM4ZGYtNDI1MS00ZTc3LThiNzQtNWRmZDc0Zjc5OGIzXkEyXkFqcGc@._V1_UX220_.jpg","Beulah Bondi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Beulah_Bondi_Wagon_Train_1961.JPG/330px-Beulah_Bondi_Wagon_Train_1961.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","William Sadler":"https://m.media-amazon.com/images/M/MV5BMTA1NjU3NDg1MTheQTJeQWpwZ15BbWU2MDI4OTcxMw@@._V1_UX220_.jpg","Danny Aiello":"https://m.media-amazon.com/images/M/MV5BNTMxMjYzNzk5Nl5BMl5BanBnXkFtZTcwNzU4NDgwMw@@._V1_UX220_.jpg","Charlotte Rampling":"https://m.media-amazon.com/images/M/MV5BMTU0MTgyMjIzMF5BMl5BanBnXkFtZTcwOTc3NTA0Nw@@._V1_UX220_.jpg","Gil Bellows":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/21/GilBellows08TIFF.jpg/330px-GilBellows08TIFF.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Tom Holland":"https://m.media-amazon.com/images/M/MV5BYzU3NWRhMjgtNmNmMS00YjQ1LWIyYzgtYzdkYjRjNWEzM2E3XkEyXkFqcGc@._V1_UX220_.jpg","Gertrude Astor":"https://m.media-amazon.com/images/M/MV5BYzcxYzNjYTItNDc5OC00Y2QwLTgzYTMtY2E1ZDUzOGM0MzU5XkEyXkFqcGc@._V1_UX220_.jpg","Elliott Gould":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3b/Elliott_Gould_-_1986.jpg/330px-Elliott_Gould_-_1986.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Anthony Anderson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f4/AnthonyAnderson-byPhilipRomano.jpg/330px-AnthonyAnderson-byPhilipRomano.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Sebastian Koch":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Sebastian_Koch_at_82nd_Venice_International_Film_Festival-1_%28cropped%29.jpg/330px-Sebastian_Koch_at_82nd_Venice_International_Film_Festival-1_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Paul Faßnacht":"https://m.media-amazon.com/images/M/MV5BZWY2NzM3YjQtNGYyZC00MDNjLWI5ZGQtNzA1MjdjOGExM2EzXkEyXkFqcGc@._V1_UX220_.jpg","Kaito Ishikawa":"https://m.media-amazon.com/images/M/MV5BMTZjYTM1MzQtZThlOC00YTFmLWE0NzUtMzgyYTg4YmUwMDU1XkEyXkFqcGc@._V1_UX220_.jpg","Vincent Riotta":"https://m.media-amazon.com/images/M/MV5BNTljNzEzMmYtYTZhYi00MWYwLWFmMmYtOTgzMTI2YTQ4M2EwXkEyXkFqcGc@._V1_UX220_.jpg","Callum Keith Rennie":"https://m.media-amazon.com/images/M/MV5BZDhiNWJjYWQtYzg0OC00MzQ5LTgxMWEtZmEyZWYxNWM3NjJlXkEyXkFqcGc@._V1_UX220_.jpg","Leo White":"https://m.media-amazon.com/images/M/MV5BZGRkNWVhNTgtMGU3Zi00ODQwLWI5OWYtOTNiMjIzZjQyY2IyXkEyXkFqcGc@._V1_UX220_.jpg","Jorja Fox":"https://m.media-amazon.com/images/M/MV5BNWE1ZTFmZmMtYjQ1Yy00YmQ0LTliMTgtODYwZmEzNjJiYTEzXkEyXkFqcGc@._V1_UX220_.jpg","Dick Stilwell":"https://m.media-amazon.com/images/M/MV5BNWI3OTJlMTQtNWE5NC00ZTA4LTg2OTYtMDNmYzllYmJkOTdjXkEyXkFqcGc@._V1_UX220_.jpg","Omar Sy":"https://m.media-amazon.com/images/M/MV5BMjI2MjE3MDQ3NV5BMl5BanBnXkFtZTcwOTY0NzU0Nw@@._V1_UX220_.jpg","Tereza Herz Pokorná":"https://m.media-amazon.com/images/M/MV5BZWMwNWJiZjQtMGQyYS00MzM3LWIzZTYtNzRjMGYwNGE0YTQ5XkEyXkFqcGc@._V1_UX220_.jpg","Michelle Clunie":"https://m.media-amazon.com/images/M/MV5BOWVlMzczYmQtN2UxMi00MmI2LWE3ZmUtODVhYjU2OTY5ODI2XkEyXkFqcGc@._V1_UX220_.jpg","Laurie Metcalf":"https://m.media-amazon.com/images/M/MV5BMTc1NDA1NDA5N15BMl5BanBnXkFtZTcwODAyNTU3MQ@@._V1_UX220_.jpg","Michael Cohen":"https://m.media-amazon.com/images/M/MV5BZjgxZTYxZjgtMjY3Yy00OTZkLTljNDctYTkwMjk4MTM5MTdkXkEyXkFqcGc@._V1_UX220_.jpg","Kent Broadhurst":"https://m.media-amazon.com/images/M/MV5BYmQxZDFkNTgtMTgyMC00NGFjLWE5OGMtZWQ2MWIwNjI1MTZjXkEyXkFqcGc@._V1_UX220_.jpg","Hildegard Schroedter":"https://m.media-amazon.com/images/M/MV5BMmVlYWI1OGQtNDBiNS00NzEwLWI5ODEtMjZhYWI2YzY1NzFkXkEyXkFqcGc@._V1_CR517,279,3333,5000_.jpg","Mark Rolston":"https://m.media-amazon.com/images/M/MV5BYmUzNTBkNzgtNTE4NS00ZDAzLWI2MWYtYjM4NjA1ZmMyZGRmXkEyXkFqcGc@._V1_UX220_.jpg","Matt Winston":"https://m.media-amazon.com/images/M/MV5BODQwMTEwMzc1OF5BMl5BanBnXkFtZTgwNzUyMDkwMDE@._V1_UX220_.jpg","Estelle Harris":"https://m.media-amazon.com/images/M/MV5BNTM0NTY2MzI0Nl5BMl5BanBnXkFtZTcwOTMzMzIzMw@@._V1_UX220_.jpg","Akira Ishihama":"https://m.media-amazon.com/images/M/MV5BMTAyODRmZTEtMTlmOC00NjI3LWJhOGQtMjU2NTI3NTk2YzBmXkEyXkFqcGc@._V1_UX220_.jpg","Larry J. Blake":"https://m.media-amazon.com/images/M/MV5BZmE1NzVmYzYtMTQ3Zi00OWRjLTgwNDQtNWI3YzQ5MmY0NWZjXkEyXkFqcGc@._V1_UX220_.jpg","Fred Graham":"https://m.media-amazon.com/images/M/MV5BY2NlYjllYWYtNjZiNS00YjA4LTgzZmItYThiYTdkOGZiM2Q0XkEyXkFqcGc@._V1_UX220_.jpg","Kerry Washington":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/KerryWashington-byPhilipRomano.jpg/330px-KerryWashington-byPhilipRomano.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Mike Jolly":"","Jeff Hephner":"https://m.media-amazon.com/images/M/MV5BYjk5ZDIyMTAtZWY5ZS00MjJhLWE1NGYtYTY5NTUyMWZkZTk0XkEyXkFqcGc@._V1_UX220_.jpg","Scott Bakula":"https://m.media-amazon.com/images/M/MV5BNDM1NDkzOTE0MF5BMl5BanBnXkFtZTYwMzA0OTY1._V1_UX220_.jpg","Rudolf Blümner":"","Romano Puppo":"https://m.media-amazon.com/images/M/MV5BMzIwMjY1MmMtNGI5ZS00ZGViLThkNmUtZDczOGNiNGJmZmNmXkEyXkFqcGc@._V1_UX220_.jpg","Kin Sugai":"https://m.media-amazon.com/images/M/MV5BMDIxMmUzMjEtNDRkMy00ZjQxLTlmOTMtYjk5NTQ4ZTZiYWU5XkEyXkFqcGc@._V1_UX220_.jpg","Marianne Muellerleile":"https://m.media-amazon.com/images/M/MV5BZTdiZDUyYzUtNDVmZi00ZWI5LTgxMjUtZDhmMTM2NDUwNGQyXkEyXkFqcGc@._V1_UX220_.jpg","Larry Holden":"https://m.media-amazon.com/images/M/MV5BMTQ0OTU0NTY3OV5BMl5BanBnXkFtZTgwOTMxOTEzMjE@._V1_UX220_.jpg","Reginald Gardiner":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/98/Reginald_Gardiner_in_Sweethearts_trailer.jpg/330px-Reginald_Gardiner_in_Sweethearts_trailer.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Stanley Blystone":"https://m.media-amazon.com/images/M/MV5BMGM5ZWJlYTItYzRlYS00ZGZhLTgzZTAtOWQ3YzI4NmI3MThhXkEyXkFqcGc@._V1_UX220_.jpg","Margaret Tyzack":"https://m.media-amazon.com/images/M/MV5BMjI0NTAzMzkzOV5BMl5BanBnXkFtZTcwMDMwNjIyMw@@._V1_UX220_.jpg","Christiane Kubrick":"https://m.media-amazon.com/images/M/MV5BMjE0MDQ2MDk0OV5BMl5BanBnXkFtZTcwNjEyODAzMw@@._V1_UX220_.jpg","Yūko Tanaka":"https://m.media-amazon.com/images/M/MV5BN2NiOTI1ZTMtZDY0YS00YWZkLWJjZWItNTk0OGZmMjVkMDg2XkEyXkFqcGc@._V1_UX220_.jpg","Norma Varden":"https://m.media-amazon.com/images/M/MV5BMTUyNTExNTI4N15BMl5BanBnXkFtZTcwNTk0MzAyOA@@._V1_UX220_.jpg","J.K. Simmons":"https://m.media-amazon.com/images/M/MV5BMzg2NTI5NzQ1MV5BMl5BanBnXkFtZTgwNjI1NDEwMDI@._V1_UX220_.jpg","Yoshiko Shinohara":"https://m.media-amazon.com/images/M/MV5BM2Y5MDU0MDMtMjg2My00YjZkLWFmZDgtZTc5ZTcxMzJlZTMyXkEyXkFqcGc@._V1_UX220_.jpg","John Noble":"https://m.media-amazon.com/images/M/MV5BNzA2OTg5MDE2Ml5BMl5BanBnXkFtZTgwMzI0MTAwNzE@._V1_UX220_.jpg","Masahiko Nishimura":"https://m.media-amazon.com/images/M/MV5BM2QwNDFlYWItOGFmMy00ZmUyLTkzNGItNjIyZWZhNmFkYWE3XkEyXkFqcGc@._V1_UX220_.jpg","Jack Warden":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d7/Jack_Warden.jpg/330px-Jack_Warden.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Burr Steers":"https://m.media-amazon.com/images/M/MV5BMjEwMjYyNjEwN15BMl5BanBnXkFtZTcwMTI1Nzc2Mw@@._V1_UX220_.jpg","Kirk Douglas":"https://m.media-amazon.com/images/M/MV5BNDgzZTFlMGEtZjYwMy00MjJiLWE4MGQtNmUyODAxZGE0NDE1XkEyXkFqcGc@._V1_UX220_.jpg","Clotilde Mollet":"","Bill Paxton":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Bill_Paxton_by_Gage_Skidmore.jpg/330px-Bill_Paxton_by_Gage_Skidmore.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","John Fiedler":"https://m.media-amazon.com/images/M/MV5BMTc1Njg3NDg1OF5BMl5BanBnXkFtZTcwMjY2MTYxOA@@._V1_UX220_.jpg","Pat Roach":"https://m.media-amazon.com/images/M/MV5BZGI2MjU4NDItYmMyNi00MDgxLTg3NjUtZDFlNTZjYThiMjk0XkEyXkFqcGc@._V1_UX220_.jpg","Javier Bardem":"https://m.media-amazon.com/images/M/MV5BMTY1NTc4NTYzMF5BMl5BanBnXkFtZTcwNDIwOTY1NA@@._V1_UX220_.jpg","Alfred Hitchcock":"https://m.media-amazon.com/images/M/MV5BMjNjZDM0NGUtZmE0Yy00MTI3LThkNTYtODVlZTUzM2M4Yjk5XkEyXkFqcGc@._V1_UX220_.jpg","Andrew Scott":"https://m.media-amazon.com/images/M/MV5BMTQ5MjI2NTc1Ml5BMl5BanBnXkFtZTcwMzM5NjY4Nw@@._V1_UX220_.jpg","Thomas Vinterberg":"https://m.media-amazon.com/images/M/MV5BMTAzNzE4OTAwMTdeQTJeQWpwZ15BbWU2MDEwNjMyNQ@@._V1_UX220_.jpg","Christopher Walken":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f8/Christopher_Walken_2018.jpg/330px-Christopher_Walken_2018.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Viggo Mortensen":"https://m.media-amazon.com/images/M/MV5BNDQzOTg4NzA2Nl5BMl5BanBnXkFtZTcwMzkwNjkxMg@@._V1_UX220_.jpg","Michael Madsen":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Michael_Madsen_by_Gage_Skidmore.jpg/330px-Michael_Madsen_by_Gage_Skidmore.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Marco Leonardi":"https://m.media-amazon.com/images/M/MV5BMjAyNjcxODg3N15BMl5BanBnXkFtZTcwMTg2NzIwNw@@._V1_UX220_.jpg","Fernando Sancho":"https://m.media-amazon.com/images/M/MV5BMDI5ZmJkZDQtYWEwZS00OGNiLTgxNjQtY2VlMjk2MzYzNmM5XkEyXkFqcGc@._V1_UX220_.jpg","Rosanna Arquette":"https://m.media-amazon.com/images/M/MV5BNTI0MjYxMzQ0OF5BMl5BanBnXkFtZTcwMTk0OTE3NQ@@._V1_UX220_.jpg","William Holden":"https://m.media-amazon.com/images/M/MV5BODczZTljZWItNjVhMi00Zjg4LWFlYzMtMWM5MzAxNWFmMjc3XkEyXkFqcGc@._V1_UX220_.jpg","Will Hare":"https://m.media-amazon.com/images/M/MV5BMDgyZjU0OTktN2U3Ny00YmNjLWFmNTYtZWYxMDg5OTBiN2M4XkEyXkFqcGc@._V1_UX220_.jpg","Gedeon Burkhard":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c9/GedeonB.jpg/330px-GedeonB.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Eddie Baker":"https://m.media-amazon.com/images/M/MV5BMzUwNDEzZTctMTE4OC00MTU1LWE4NTUtOTEyOWNmYjMwOGQwXkEyXkFqcGc@._V1_UX220_.jpg","Nobunaga Shimazaki":"https://m.media-amazon.com/images/M/MV5BNmRiOWYwMzYtNGQ5Yi00YjhiLWI0OGItM2NiMDNiMDIzMTUxXkEyXkFqcGc@._V1_UX220_.jpg","Mackenzie Foy":"https://m.media-amazon.com/images/M/MV5BZTczM2FhOTEtOTE4OS00OWM2LTgwMjktNGRlN2NkODI0M2YwXkEyXkFqcGc@._V1_UX220_.jpg","Wendell Corey":"https://m.media-amazon.com/images/M/MV5BMTgwODk5NjE1MF5BMl5BanBnXkFtZTcwMjY3MDgwOA@@._V1_UX220_.jpg","Endre Hules":"https://m.media-amazon.com/images/M/MV5BM2RjODZiZjUtODQzNi00Njk3LWFlZjUtNDhiOWVhNzQ5ZGM3XkEyXkFqcGc@._V1_UX220_.jpg","Cecil Reynolds":"https://upload.wikimedia.org/wikipedia/commons/9/99/Cecil_Reynolds.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Shannon Conley":"https://m.media-amazon.com/images/M/MV5BYzQ2NjQyZTktZmM4Ni00MzNmLWI0NTMtODQzNmQwYzI1YWYwXkEyXkFqcGc@._V1_UX220_.jpg","Rolf Saxon":"https://m.media-amazon.com/images/M/MV5BYzMyNWJlMDAtZWE5ZC00N2ViLTkzZDItNjAyZGQ3NGIyNjJiXkEyXkFqcGc@._V1_UX220_.jpg","Gitta Schweighöfer":"https://m.media-amazon.com/images/M/MV5BYTFjNjcwOWItNDBhOC00NjA1LThjNDEtMjI4NWNjZmEyNjk2XkEyXkFqcGc@._V1_UX220_.jpg","John Mulaney":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/John_Mulaney_visits_Tinker_Air_Force_Base_%288%29_%28cropped%29.jpg/330px-John_Mulaney_visits_Tinker_Air_Force_Base_%288%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Lance Henriksen":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/59/Lance_Henriksen_%2854467154226%29.jpg/330px-Lance_Henriksen_%2854467154226%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Phellipe Haagensen":"","Embeth Davidtz":"https://m.media-amazon.com/images/M/MV5BMTcyNTUyOTU5OV5BMl5BanBnXkFtZTcwMjE5MjQ1Nw@@._V1_UX220_.jpg","Lee Jung-eun":"https://m.media-amazon.com/images/M/MV5BYzI5NjExNWUtMmZjNS00YTMzLWJmZDQtY2MzZTg5ZGEzNzE1XkEyXkFqcGc@._V1_UX220_.jpg","Tsutomu Tatsumi":"","Giancarlo Esposito":"https://m.media-amazon.com/images/M/MV5BMjEyODM1NjI0OF5BMl5BanBnXkFtZTcwMTE0OTA1Mg@@._V1_UX220_.jpg","Whoopi Goldberg":"https://m.media-amazon.com/images/M/MV5BMjE4ODgzNjQwOV5BMl5BanBnXkFtZTYwNzczNzc0._V1_UX220_.jpg","Quentin Tarantino":"https://m.media-amazon.com/images/M/MV5BMTgyMjI3ODA3Nl5BMl5BanBnXkFtZTcwNzY2MDYxOQ@@._V1_UX220_.jpg","Charles Bennett":"https://m.media-amazon.com/images/M/MV5BZjVjMDI3NDctZmE4OS00ZjUzLWI3MTItMmZmYjQyNzRmYmUyXkEyXkFqcGc@._V1_UX220_.jpg","Tadashi Nakamura":"https://m.media-amazon.com/images/M/MV5BMmQ2MmM4OWQtNDNjOS00ZDg4LWI0ZTctYWRmYzc0MGRmZjk5XkEyXkFqcGc@._V1_UX220_.jpg","Joan Cusack":"https://m.media-amazon.com/images/M/MV5BMTMzMTAxMjQzMV5BMl5BanBnXkFtZTYwMzU1OTE1._V1_UX220_.jpg","Carl Ciarfalio":"https://m.media-amazon.com/images/M/MV5BNDM4NTQ4MjM4MV5BMl5BanBnXkFtZTYwNjczOTYy._V1_UX220_.jpg","Nicola Di Pinto":"https://m.media-amazon.com/images/M/MV5BODUxOTUwODgyMF5BMl5BanBnXkFtZTgwNjQ2MTk2NjE@._V1_UX220_.jpg","Chao-Li Chi":"https://m.media-amazon.com/images/M/MV5BMTkxNDY2NDEyNV5BMl5BanBnXkFtZTcwMjI5MDYxOA@@._V1_UX220_.jpg","Jeff Garlin":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Jeff_Garlin_2024_Curb_Your_Enthusiasm_premiere_%28cropped%29.png/330px-Jeff_Garlin_2024_Curb_Your_Enthusiasm_premiere_%28cropped%29.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Don Fellows":"https://m.media-amazon.com/images/M/MV5BNzIxY2M3ZmEtYzNiNC00YzIyLTk0ZmYtMzNkNGQ1ZmNhMGM4XkEyXkFqcGc@._V1_UX220_.jpg","Alexandre Rodrigues":"https://m.media-amazon.com/images/M/MV5BMTc5MzkzNzk5MV5BMl5BanBnXkFtZTcwMjc4MTE5Ng@@._V1_UX220_.jpg","Belinda McClory":"https://m.media-amazon.com/images/M/MV5BNTcwMDU4MjY3MV5BMl5BanBnXkFtZTgwNjkyNjAxMDI@._V1_UX220_.jpg","Heath Ledger":"https://m.media-amazon.com/images/M/MV5BMTI2NTY0NzA4MF5BMl5BanBnXkFtZTYwMjE1MDE0._V1_UX220_.jpg","Frank Faylen":"https://m.media-amazon.com/images/M/MV5BOWY1MjhkMGQtODQ0Yi00ZTU4LTlkZmYtYWU3MWU2MjBiNzc5XkEyXkFqcGc@._V1_UX220_.jpg","Gus Schilling":"https://m.media-amazon.com/images/M/MV5BYTY4NGVhZjUtNDhmNS00ODVhLTgyNTktM2YxY2FhNjk0Y2QzXkEyXkFqcGc@._V1_UX220_.jpg","Sarah Jayne Dunn":"https://m.media-amazon.com/images/M/MV5BNmRlNjgwMjEtNWQ5Ni00OTI1LTkyNDgtNWRlODYyZGQ0MWU4XkEyXkFqcGc@._V1_UX220_.jpg","Chuck Low":"https://m.media-amazon.com/images/M/MV5BMTUxMzc1ODg0MV5BMl5BanBnXkFtZTgwMTU4NzQ3MzI@._V1_UX220_.jpg","Tracey Walter":"https://m.media-amazon.com/images/M/MV5BOTQ4NGE4MDAtZmJjYS00ZGJkLWIyZTEtYjMyYmU4MDk3OTYwXkEyXkFqcGc@._V1_UX220_.jpg","Jared Leto":"https://m.media-amazon.com/images/M/MV5BMTczMjUwNDUzMF5BMl5BanBnXkFtZTgwNDA4OTAzMTE@._V1_UX220_.jpg","Tommy Lafitte":"","Peter Schiff":"https://m.media-amazon.com/images/M/MV5BNzIxZWVhMmEtYzgzYS00Y2Q2LTkwMjktYmUwNjFiMGNiZjRmXkEyXkFqcGc@._V1_UX220_.jpg","H. B. Warner":"https://m.media-amazon.com/images/M/MV5BMTM1Mjc2NjgwMl5BMl5BanBnXkFtZTcwNTM4NDYwOA@@._V1_UX220_.jpg","Dick Cavett":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/DickCavettApr10.jpg/330px-DickCavettApr10.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Madge Blake":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/32/Madge_Blake_%22The_Joey_Bishop_Show%22_%281961_NBC_press_photo%29.jpg/330px-Madge_Blake_%22The_Joey_Bishop_Show%22_%281961_NBC_press_photo%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Robert Downey Jr.":"https://m.media-amazon.com/images/M/MV5BNzg1MTUyNDYxOF5BMl5BanBnXkFtZTgwNTQ4MTE2MjE@._V1_UX220_.jpg","Edward James Olmos":"https://m.media-amazon.com/images/M/MV5BMjEzODQzODQ4OF5BMl5BanBnXkFtZTcwMDczMTkxNw@@._V1_UX220_.jpg","Olaf Lubaszenko":"https://m.media-amazon.com/images/M/MV5BNzBiYTVjOTEtNzMyMS00NDk3LTgyZGMtZjFlNDQ2OTlkMmQyXkEyXkFqcGc@._V1_UX220_.jpg","Kevin Will":"https://m.media-amazon.com/images/M/MV5BYTdhZWM2NWEtZjA5Zi00NWNmLTllMWYtNTE2MzY5YzJjZWZiXkEyXkFqcGc@._V1_UX220_.jpg","Amber Smith":"https://m.media-amazon.com/images/M/MV5BMTkwMjA1NTYyNV5BMl5BanBnXkFtZTYwODA0NTM1._V1_UX220_.jpg","Leonid Kinskey":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Leonid_Kinskey_in_Broadway_Limited.jpg/330px-Leonid_Kinskey_in_Broadway_Limited.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Bunta Sugawara":"https://m.media-amazon.com/images/M/MV5BY2EwYzcwYzEtNzU1ZS00NWRkLWI1MTEtN2Y0NDczMWRkN2FlXkEyXkFqcGc@._V1_UX220_.jpg","Leopoldo Trieste":"https://m.media-amazon.com/images/M/MV5BNjAzMDJhZTItNzI4YS00MTk3LThhMGYtNzRlN2FlMGNkMTkwXkEyXkFqcGc@._V1_UX220_.jpg","Tom Hiddleston":"https://m.media-amazon.com/images/M/MV5BYTU0NjUyMjktNTBkNS00ZWFjLTgyZmUtZjVhMmU1YTVkOTM2XkEyXkFqcGc@._V1_UX220_.jpg","Antonio Molino Rojo":"https://m.media-amazon.com/images/M/MV5BZjFmOTQ5NWUtNTE4ZS00MDVlLWJiNDQtNDM3ZDk2NDljOTg4XkEyXkFqcGc@._V1_UX220_.jpg","Fred Malatesta":"https://m.media-amazon.com/images/M/MV5BYjU4Zjc2ZDItNThlYy00YjdmLWExOWYtNzhkYTRhMjNjMWMzXkEyXkFqcGc@._V1_UX220_.jpg","Leo Gullotta":"https://m.media-amazon.com/images/M/MV5BZmI5ZWYzNWUtNjE2YS00ZGYxLThjMTEtOGFiNWY4OGY2YTc5XkEyXkFqcGc@._V1_UX220_.jpg","Vik Sahay":"https://m.media-amazon.com/images/M/MV5BMTgyODc3NTkyNV5BMl5BanBnXkFtZTcwMTg4NDQwOA@@._V1_UX220_.jpg","Sterling Hayden":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Sterling_Hayden_1953_Alt_Edit.jpg/330px-Sterling_Hayden_1953_Alt_Edit.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Emilia Fox":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Emilia_Fox_at_BAFTAs_2026_04.jpg/330px-Emilia_Fox_at_BAFTAs_2026_04.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Sven-Ole Thorsen":"https://m.media-amazon.com/images/M/MV5BMTU4MTI2OTg5OF5BMl5BanBnXkFtZTcwMzYyOTUwOA@@._V1_UX220_.jpg","Simon Oakland":"https://m.media-amazon.com/images/M/MV5BMjI2Mjc5NjIwM15BMl5BanBnXkFtZTcwMjg3NDYxOA@@._V1_UX220_.jpg","Suzy Amis Cameron":"https://upload.wikimedia.org/wikipedia/commons/2/2d/Suzy_sec_photo_2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Brett Cullen":"https://m.media-amazon.com/images/M/MV5BMTI0NzI0MzU1M15BMl5BanBnXkFtZTcwMjM0Mjg3MQ@@._V1_UX220_.jpg","Anthony Higgins":"https://m.media-amazon.com/images/M/MV5BNWY4M2ExY2EtZmYyOS00NzBiLTllNzUtYmU5YzM0OGZjYzhiXkEyXkFqcGc@._V1_UX220_.jpg","James Badge Dale":"https://m.media-amazon.com/images/M/MV5BOGMzODU2ZTYtZmUxMi00NDVmLTlmYzktMjhlYzQ4ODdhZTM0XkEyXkFqcGc@._V1_UX220_.jpg","Al Ernest Garcia":"https://m.media-amazon.com/images/M/MV5BMzQ3NDAxMDMtNjJjOS00NTI2LTk5ZGMtYmMxODUzNjZlNDg3XkEyXkFqcGc@._V1_UX220_.jpg","Peter Mullan":"https://m.media-amazon.com/images/M/MV5BN2VkNmM4OWItOTQ5NC00NGRkLWIwODUtMWU5MjMzMTc4MDc4XkEyXkFqcGc@._V1_UX220_.jpg","Nathan Lane":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/NathanLane2018_%28cropped%29.jpg/330px-NathanLane2018_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Harry Myers":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Harry_C._Myers%2C_film_actor_%28SAYRE_7703%29.jpg/330px-Harry_C._Myers%2C_film_actor_%28SAYRE_7703%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Dan Butler":"https://m.media-amazon.com/images/M/MV5BMjNmNzI0ZDQtNjNjNy00YzNhLWFkOGMtZjUxZmQzMWQ3NjY5XkEyXkFqcGc@._V1_UX220_.jpg","Claudia Cardinale":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0d/Claudia_Cardinale_%281960_hq%29.jpg/330px-Claudia_Cardinale_%281960_hq%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Kenneth Kendall":"https://m.media-amazon.com/images/M/MV5BN2VmMGY1OGYtYzhlNi00NjFlLTgzNmItY2I4OTI4ODBjYmRmXkEyXkFqcGc@._V1_UX220_.jpg","Mark Wahlberg":"https://m.media-amazon.com/images/M/MV5BMTU0MTQ4OTMyMV5BMl5BanBnXkFtZTcwMTQxOTY1NA@@._V1_UX220_.jpg","Christopher Lee":"https://m.media-amazon.com/images/M/MV5BMTMzMjU5NDA0NV5BMl5BanBnXkFtZTYwMTUwMzI0._V1_UX220_.jpg","Jeff Bennett":"https://m.media-amazon.com/images/M/MV5BMTQzNTQwMjU2Ml5BMl5BanBnXkFtZTcwNDQwMzgxOA@@._V1_UX220_.jpg","Jarosław Kopaczewski":"https://m.media-amazon.com/images/M/MV5BODU1MTQ5MDctOGM0MC00ODFmLWIzZTAtMGFlZGY5NWQwMDZlXkEyXkFqcGc@._V1_UX220_.jpg","Suzy Amis":"https://upload.wikimedia.org/wikipedia/commons/2/2d/Suzy_sec_photo_2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","John Marley":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/aa/John_Marley_%281968%2C_Faces%29.jpg/330px-John_Marley_%281968%2C_Faces%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Dylan Baker":"https://m.media-amazon.com/images/M/MV5BNTY1MzAwNTk5NV5BMl5BanBnXkFtZTYwMzkwMjY1._V1_UX220_.jpg","Alfonso Freeman":"https://m.media-amazon.com/images/M/MV5BYzMyNjg4MzAtOGEwZi00ODg1LWJjM2QtZTcwNmFkMGQ2ZjUwXkEyXkFqcGc@._V1_UX220_.jpg","Ulrich Mühe":"https://m.media-amazon.com/images/M/MV5BMTcwNzQ0OTAxOV5BMl5BanBnXkFtZTcwNDcyODczMQ@@._V1_UX220_.jpg","Donald O\u0027Connor":"https://m.media-amazon.com/images/M/MV5BZDY2Y2RmOGUtNWFiOC00NDBmLTkzN2ItMTBiZTgxMjQxOWY3XkEyXkFqcGc@._V1_UX220_.jpg","Barbara Bel Geddes":"https://m.media-amazon.com/images/M/MV5BMTIzOTg1OTg5Nl5BMl5BanBnXkFtZTcwOTYyMDEzMQ@@._V1_UX220_.jpg","Marlene Dietrich":"https://m.media-amazon.com/images/M/MV5BMDQyNTBhNjMtODVkNS00Njk0LTg3MmYtODQ1MzQzYzcxZDI0XkEyXkFqcGc@._V1_UX220_.jpg","Carl Lundstedt":"https://m.media-amazon.com/images/M/MV5BNTg2YzFlYjgtN2M4NC00M2U1LWFiN2UtZTA3Zjc4ZTQ4ODQ1XkEyXkFqcGc@._V1_UX220_.jpg","Sergio Bustric":"https://m.media-amazon.com/images/M/MV5BMTg2MTJiMjMtOTA5ZS00ZTE1LTk3ZmEtZDJjODQzZTZiZGMxXkEyXkFqcGc@._V1_UX220_.jpg","Dennis Christopher":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Dennis_Christopher_%40_the_Flanvention.jpg/330px-Dennis_Christopher_%40_the_Flanvention.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Gael García Bernal":"https://m.media-amazon.com/images/M/MV5BMTkzNjg4NzMwNF5BMl5BanBnXkFtZTYwMjExNjQ0._V1_UX220_.jpg","Robert Patrick":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Lily Tomlin":"https://m.media-amazon.com/images/M/MV5BMTYwNjc5NzA2NV5BMl5BanBnXkFtZTcwNjk1MTk3Mw@@._V1_UX220_.jpg","Richard LeParmentier":"https://m.media-amazon.com/images/M/MV5BMTUwNjk5NzYwOV5BMl5BanBnXkFtZTcwNTMwNzkzOQ@@._V1_UX220_.jpg","Ned Glass":"https://m.media-amazon.com/images/M/MV5BMTgyNzkzMzg3OF5BMl5BanBnXkFtZTcwNTIyMjYxOA@@._V1_UX220_.jpg","Yoomi Tamai":"","Timothée Chalamet":"https://m.media-amazon.com/images/M/MV5BZTIyZWY4ZjktOGJiZi00NGFkLTllMjctZjJjMmNiMjIxOTY2XkEyXkFqcGc@._V1_UX220_.jpg","James Earl Jones":"https://m.media-amazon.com/images/M/MV5BMTcwNTg1MzMwM15BMl5BanBnXkFtZTcwNTQyMDgyMg@@._V1_UX220_.jpg","Jim Norton":"https://m.media-amazon.com/images/M/MV5BMjIzNzE3NzE1OF5BMl5BanBnXkFtZTcwNDczODMxOA@@._V1_UX220_.jpg","Tsunehiko Kamijō":"","Lloyd Gough":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/Lloyd_Gough_%22The_Green_Hornet%22_%281966_ABC_press_photo%29.JPG/330px-Lloyd_Gough_%22The_Green_Hornet%22_%281966_ABC_press_photo%29.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ben Affleck":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Ben_Affleck_at_83rd_Venice_International_Film_Festival-1_%28cropped%29.jpg/330px-Ben_Affleck_at_83rd_Venice_International_Film_Festival-1_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jack Klugman":"https://m.media-amazon.com/images/M/MV5BMTkwMDIzOTg0N15BMl5BanBnXkFtZTYwODg0NDE2._V1_UX220_.jpg","Stellan Skarsgård":"https://m.media-amazon.com/images/M/MV5BNTA5MmNiNzMtOTQ1MC00ZDc5LTg3NzItNTZjNWY1MjI2MGM3XkEyXkFqcGc@._V1_UX220_.jpg","Yordanos Shifera":"","Glenn Fleshler":"https://m.media-amazon.com/images/M/MV5BODY1NGQ5YjQtY2JkMS00YTI1LWJjYzYtYzhkMWZiYTJmZmZkXkEyXkFqcGc@._V1_UX220_.jpg","Al Matthews":"https://m.media-amazon.com/images/M/MV5BZjBhODlmMmItNzcwMC00OTc2LWFhNjEtNmEyZWM4MzRiODNkXkEyXkFqcGc@._V1_UX220_.jpg","Marisa Paredes":"https://m.media-amazon.com/images/M/MV5BMTgyMzY1NzU3OF5BMl5BanBnXkFtZTcwMTY2Nzg0NA@@._V1_UX220_.jpg","Daniel Brühl":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/36/MJK_68238_Daniel_Br%C3%BChl_%28Berlinale_2020%29.jpg/330px-MJK_68238_Daniel_Br%C3%BChl_%28Berlinale_2020%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Robert Clarke":"https://m.media-amazon.com/images/M/MV5BNjAxNGU4MTktNzY3Zi00M2VlLTk2NjYtMzViNmU4OWJkMjI4XkEyXkFqcGc@._V1_UX220_.jpg","Edward Furlong":"https://m.media-amazon.com/images/M/MV5BMTI1MzgxODkyMl5BMl5BanBnXkFtZTcwNTc1NDIzMQ@@._V1_UX220_.jpg","Casey Affleck":"https://m.media-amazon.com/images/M/MV5BNmYyNDkyY2EtMTc3ZS00MmIxLWFmYTAtOTlhOTk5M2UzOWZhXkEyXkFqcGc@._V1_UX220_.jpg","Robert Shayne":"https://m.media-amazon.com/images/M/MV5BMjA5MTk1ODg2OV5BMl5BanBnXkFtZTgwNTg5NzUyMjE@._V1_UX220_.jpg","Michael Jeter":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Martina Gedeck":"https://m.media-amazon.com/images/M/MV5BMTQ2MjY3MDYwNV5BMl5BanBnXkFtZTcwMTQ0MjAxNA@@._V1_UX220_.jpg","Billy Gilbert":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/25/Billy_Gilbert_1954.JPG/330px-Billy_Gilbert_1954.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Lydia Alfonsi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6e/Lydia_Alfonsi%2C_ca._1962.jpg/330px-Lydia_Alfonsi%2C_ca._1962.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Edward Bunker":"https://upload.wikimedia.org/wikipedia/commons/f/f5/Edward_Bunker.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Seiji Miyaguchi":"https://m.media-amazon.com/images/M/MV5BNjg3MDFlZmMtYTNhMi00NDIxLTkxMTItNmU1ZmY2MmY3MmJjXkEyXkFqcGc@._V1_UX220_.jpg","Adam Busch":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/WFTH_1_GEEK_N_CHEESE_CONVENTIONS_PANEL_ADAM_BUSCH_LUGULU_%284%29.jpg/330px-WFTH_1_GEEK_N_CHEESE_CONVENTIONS_PANEL_ADAM_BUSCH_LUGULU_%284%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Charlie Sheen":"https://m.media-amazon.com/images/M/MV5BMTIyNDQ5Nzk2OF5BMl5BanBnXkFtZTcwODU4MTU5MQ@@._V1_UX220_.jpg","Christopher Lloyd":"https://m.media-amazon.com/images/M/MV5BZDM3MjdhZjktMGEyMi00NDRmLThhNjUtNGU3MGE1ZDk3MmI0XkEyXkFqcGc@._V1_UX220_.jpg","Holt McCallany":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3d/HoltMcCallany-byPhilipRomano.jpg/330px-HoltMcCallany-byPhilipRomano.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Josephine Hutchinson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/ba/Hutchinson_1934.jpg/330px-Hutchinson_1934.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ross Bagdasarian":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bb/Ross_Bagdasarian_1972.jpg/330px-Ross_Bagdasarian_1972.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ray Winstone":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/47/Ray_Winstone_2014.jpg/330px-Ray_Winstone_2014.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ben Kingsley":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/Ben_Kingsley_by_Gage_Skidmore.jpg/330px-Ben_Kingsley_by_Gage_Skidmore.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Paul Freeman":"https://m.media-amazon.com/images/M/MV5BMjA4Mzc2NjU2N15BMl5BanBnXkFtZTcwNzYzMDAxMw@@._V1_UX220_.jpg","Anya Taylor-Joy":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Anya_Taylor-Joy_at_the_2025_Toronto_International_Film_Festival._07_%28cropped%29.jpg/330px-Anya_Taylor-Joy_at_the_2025_Toronto_International_Film_Festival._07_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Vaughn Taylor":"https://m.media-amazon.com/images/M/MV5BMTQwMjQzNTUxMl5BMl5BanBnXkFtZTcwNzc5ODkxOA@@._V1_UX220_.jpg","Alec Baldwin":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Alec_Baldwin_Taxi_Driver_Tribeca_Festival_2026-26.jpg/330px-Alec_Baldwin_Taxi_Driver_Tribeca_Festival_2026-26.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Kirsten Dunst":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d0/Kirsten_Dunst_Cannes_2016.jpg/330px-Kirsten_Dunst_Cannes_2016.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Fritz Odemar":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/46/Odemar_fritz.png/330px-Odemar_fritz.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Klaus Wennemann":"","Vincent van Ommen":"","Claude Rains":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Claude_Rains_by_Elmer_Fryer.jpg/330px-Claude_Rains_by_Elmer_Fryer.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Matthew Broderick":"https://m.media-amazon.com/images/M/MV5BODQ0ZDUwYTktNzEyYi00MjAyLTkzN2ItZGE1NGIzYzIwMmVhXkEyXkFqcGc@._V1_UX220_.jpg","Gustaf Gründgens":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Bundesarchiv_Bild_183-S01144%2C_Berlin%2C_Gustav_Gr%C3%BCndgens_als_%27Hamlet%27.jpg/330px-Bundesarchiv_Bild_183-S01144%2C_Berlin%2C_Gustav_Gr%C3%BCndgens_als_%27Hamlet%27.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Omar Sharif":"https://m.media-amazon.com/images/M/MV5BMTU0ODg3MjM0OF5BMl5BanBnXkFtZTYwNTM2MDU0._V1_UX220_.jpg","Christopher McQuarrie":"https://m.media-amazon.com/images/M/MV5BMzQyMzg1NjUxN15BMl5BanBnXkFtZTgwNDAyMjAwMDE@._V1_UX220_.jpg","Sharman Joshi":"https://m.media-amazon.com/images/M/MV5BZWZiOWE2NjYtMDI3Ny00NzEyLTlmYTgtM2M5ZDFjYTQxYTA2XkEyXkFqcGc@._V1_UX220_.jpg","Kimiko Glenn":"https://m.media-amazon.com/images/M/MV5BMWRiY2YxOGQtYTg0ZC00NTU3LThmYmYtMjdmNjhmNjIzMzc3XkEyXkFqcGc@._V1_UX220_.jpg","Stuart Rudin":"https://m.media-amazon.com/images/M/MV5BMmJiOWJiODUtZGQxZi00YjAzLWIxZjctNWQ1N2JjYmI3Y2ZlXkEyXkFqcGc@._V1_UX220_.jpg","Peter Rappenglück":"https://m.media-amazon.com/images/M/MV5BN2ViYzYzZmEtODdkMi00NzgzLWI2MDYtOGJiMTRmYTM4OGEyXkEyXkFqcGc@._V1_UX220_.jpg","Adrien Brody":"https://m.media-amazon.com/images/M/MV5BMjI3ODkxMjU3OF5BMl5BanBnXkFtZTgwMTk2Njk3MTE@._V1_UX220_.jpg","Choi Woo-shik":"https://m.media-amazon.com/images/M/MV5BOGJhMDkyNjctMGM3MS00MDIzLWIxNTQtODIzYzI0MTQxZTljXkEyXkFqcGc@._V1_UX220_.jpg","Paul Bettany":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/PaulBettany-byPhilipRomano.jpg/330px-PaulBettany-byPhilipRomano.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","José Ferrer":"https://m.media-amazon.com/images/M/MV5BMjlmZGJhZDQtN2M4MS00NTUwLTk1ZWEtYWFkYTNmOTgyMjY1XkEyXkFqcGc@._V1_UX220_.jpg","Yutaka Sada":"https://m.media-amazon.com/images/M/MV5BYjA0YmQ3OWEtMjk2Yi00NTA2LWI5NTItNTQ4NWE4MDQxZTBkXkEyXkFqcGc@._V1_UX220_.jpg","Debbie Lee Carrington":"https://m.media-amazon.com/images/M/MV5BMTcxMDYzODIwMV5BMl5BanBnXkFtZTcwMjgyOTczMQ@@._V1_UX220_.jpg","Woody Strode":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/La_mala_ordina_Strode_%28cropped%29.jpg/330px-La_mala_ordina_Strode_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Cate Blanchett":"https://m.media-amazon.com/images/M/MV5BMTc1MDI0MDg1NV5BMl5BanBnXkFtZTgwMDM3OTAzMTE@._V1_UX220_.jpg","Bolaji Badejo":"https://m.media-amazon.com/images/M/MV5BNzc3NTY1NzY2MV5BMl5BanBnXkFtZTcwMjEzMjcxOA@@._V1_UX220_.jpg","Danny Lloyd":"https://m.media-amazon.com/images/M/MV5BYWQ1MzhlOTctZDBiMi00NWMzLWFkN2ItMDg0MDg4NzE3NWI4XkEyXkFqcGc@._V1_UX220_.jpg","Lori Alan":"https://m.media-amazon.com/images/M/MV5BMjk4ODUwZmQtNTJkOS00YzIzLWJlYzItMDhjNjJiODFmNDRlXkEyXkFqcGc@._V1_UX220_.jpg","Benedict Cumberbatch":"https://m.media-amazon.com/images/M/MV5BMjE0MDkzMDQwOF5BMl5BanBnXkFtZTgwOTE1Mjg1MzE@._V1_UX220_.jpg","Christian Ameri":"","Cillian Murphy":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Thomas Rafslund Ravn":"https://m.media-amazon.com/images/M/MV5BYWZiZWNkMTktYzVhMi00MjU0LWE0YWItNGE3ODQ1ZmE0NDE4XkEyXkFqcGc@._V1_UX220_.jpg","Martin May":"https://m.media-amazon.com/images/M/MV5BNWUwYWRlN2YtNzFlZS00MmIzLTg3NzYtMGRlZWE5YmU4ZDIxXkEyXkFqcGc@._V1_UX220_.jpg","James Keane":"https://m.media-amazon.com/images/M/MV5BMTM0MTcwNzYyN15BMl5BanBnXkFtZTcwOTY3NzEzMQ@@._V1_UX220_.jpg","Maïwenn":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Ma%C3%AFwenn_Cannes_2011_2_%28cropped%29.jpg/330px-Ma%C3%AFwenn_Cannes_2011_2_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Tom Helmore":"https://m.media-amazon.com/images/M/MV5BMTc3NDkzMTAxN15BMl5BanBnXkFtZTcwMjIzNDYxOA@@._V1_UX220_.jpg","Jamie Dornan":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Jamie_Dornan_January_2013.jpg/330px-Jamie_Dornan_January_2013.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Michael Culver":"https://m.media-amazon.com/images/M/MV5BMTQxOTAwMDQwNF5BMl5BanBnXkFtZTgwODQyNTM0MjE@._V1_UX220_.jpg","Fred Aldrich":"https://m.media-amazon.com/images/M/MV5BYzEzNDk2ZGMtZWIxZS00MWE0LTlmZWEtZjIyZjdmZjY3YjRiXkEyXkFqcGc@._V1_UX220_.jpg","Christiane Harlan":"https://m.media-amazon.com/images/M/MV5BMjE0MDQ2MDk0OV5BMl5BanBnXkFtZTcwNjEyODAzMw@@._V1_UX220_.jpg","B. J. Novak":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/BJNovak-byPhilipRomano.jpg/330px-BJNovak-byPhilipRomano.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","G. D. Spradlin":"https://m.media-amazon.com/images/M/MV5BNzJlNWJmN2QtYjJiNC00ZmZhLTkwODYtMTFkYTNjMWQzOThiXkEyXkFqcGc@._V1_UX220_.jpg","Hailee Steinfeld":"https://m.media-amazon.com/images/M/MV5BYjg0MjA4OGEtMTc1ZS00ZmJhLTgyYjItMTY4YjI0NjVjNjllXkEyXkFqcGc@._V1_UX220_.jpg","Frank Oz":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/26/2024-03-08_SXSW-2024_comedy-directors_1.jpg/330px-2024-03-08_SXSW-2024_comedy-directors_1.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Bastian Trost":"https://m.media-amazon.com/images/M/MV5BMTIxMTIzNjU5Ml5BMl5BanBnXkFtZTYwMzI0Njgy._V1_UX220_.jpg","Barbara Bryne":"https://m.media-amazon.com/images/M/MV5BMTc1NzM0OTQwMV5BMl5BanBnXkFtZTYwMDI5OTE3._V1_UX220_.jpg","Jean Harlow":"https://m.media-amazon.com/images/M/MV5BZTA0NzQ4YmItNWM3Ny00Yzc5LWI1YTctZWQxMTExMjI0ZDJjXkEyXkFqcGc@._V1_UX220_.jpg","Gerry Robert Byrne":"https://m.media-amazon.com/images/M/MV5BZTBkNDljYzYtNTIxYS00NDk2LTg1OGUtZjBmZWViMmRhOTUwXkEyXkFqcGc@._V1_UX220_.jpg","John Bartha":"https://m.media-amazon.com/images/M/MV5BNmFmZDlkNjItYjNmMi00NjYzLWFiZDAtZWRiMjdkYmIyMDg4XkEyXkFqcGc@._V1_UX220_.jpg","Erwin Leder":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/57/Erwin_Leder_2012.jpg/330px-Erwin_Leder_2012.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Vivian Kubrick":"","Jodi Benson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/17/Jodi_Benson_GalaxyCon_Nashville_052026-3.jpg/330px-Jodi_Benson_GalaxyCon_Nashville_052026-3.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Kana Hanazawa":"https://m.media-amazon.com/images/M/MV5BNjNhZDA4OTMtOGVlYi00MDA5LWI5N2EtYzhhODU1OTRhNWE0XkEyXkFqcGc@._V1_UX220_.jpg","Eli Roth":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ec/Eli_Roth_Photo_Op_Nightmare_Weekend_Chicago_2025.jpg/330px-Eli_Roth_Photo_Op_Nightmare_Weekend_Chicago_2025.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Kathleen Freeman":"https://m.media-amazon.com/images/M/MV5BMTk5NDM1NTQ1MV5BMl5BanBnXkFtZTcwNTEzMzkwOA@@._V1_UX220_.jpg","Tatsuya Gashūin":"https://m.media-amazon.com/images/M/MV5BYTQ5ZjY5NmUtZjczZS00OWQxLWE4NjktZjU2MmZjMzlmNThlXkEyXkFqcGc@._V1_UX220_.jpg","Everett Sloane":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c3/Everett_Sloane_%2221st_Precint%22_%281953_CBS_Radio_press_photo%29.JPG/330px-Everett_Sloane_%2221st_Precint%22_%281953_CBS_Radio_press_photo%29.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Frank Sivero":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Frank_Sivero_in_2021.jpg/330px-Frank_Sivero_in_2021.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Austin Stowell":"https://m.media-amazon.com/images/M/MV5BZmUyYTI0MzktNDAxNy00NDRkLWEzNjQtNjI4ZTM1YTI4MjIwXkEyXkFqcGc@._V1_UX220_.jpg","Harry C. Myers":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/Harry_C._Myers%2C_film_actor_%28SAYRE_7703%29.jpg/330px-Harry_C._Myers%2C_film_actor_%28SAYRE_7703%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","James Woods":"https://m.media-amazon.com/images/M/MV5BMTM3NTEzNjI5NV5BMl5BanBnXkFtZTcwNjQzOTkwNA@@._V1_UX220_.jpg","Josh Brolin":"https://m.media-amazon.com/images/M/MV5BMTQ1MzYyMjQ0Nl5BMl5BanBnXkFtZTcwMTA0ODkyMg@@._V1_UX220_.jpg","Tetsurō Tamba":"https://m.media-amazon.com/images/M/MV5BNjVkY2QwOGMtZDVhNC00MDE5LWI2NTktNzFkNjdlMWI5Yjc0XkEyXkFqcGc@._V1_UX220_.jpg","Peter Gallagher":"https://m.media-amazon.com/images/M/MV5BMTY3MzMzNTc0OF5BMl5BanBnXkFtZTcwMTAyNzg0OA@@._V1_UX220_.jpg","Lee Van Cleef":"https://m.media-amazon.com/images/M/MV5BMTY0ODU1NjY5N15BMl5BanBnXkFtZTcwNTI0NzEyMw@@._V1_UX220_.jpg","Edward Binns":"https://m.media-amazon.com/images/M/MV5BNzAwODU2Njk2Ml5BMl5BanBnXkFtZTcwMjkxODUxOA@@._V1_UX220_.jpg","Robert Duvall":"https://m.media-amazon.com/images/M/MV5BMjk1MjA2Mjc2MF5BMl5BanBnXkFtZTcwOTE4MTUwMg@@._V1_UX220_.jpg","Frederic Forrest":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e0/Frederic_Forrest_21_Jump_Street_%281987_Fox_Press_Photo%29_%28cropped%29.jpg/330px-Frederic_Forrest_21_Jump_Street_%281987_Fox_Press_Photo%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Günther Hadank":"https://m.media-amazon.com/images/M/MV5BYmY4Yjk1NTQtMjU0My00MmQ1LThjMjUtZGY2NmIzZDMxMWNlXkEyXkFqcGc@._V1_UX220_.jpg","Brendan Gleeson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/BansheesBFI131022_%2811_of_22%29_%2852448245670%29_%28Brendan_Gleeson%29.jpg/330px-BansheesBFI131022_%2811_of_22%29_%2852448245670%29_%28Brendan_Gleeson%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Isiah Whitlock Jr.":"https://m.media-amazon.com/images/M/MV5BMTczMTQ0MjI3NV5BMl5BanBnXkFtZTgwMTU0MjQ1ODE@._V1_UX220_.jpg","Owen Wilson":"https://m.media-amazon.com/images/M/MV5BMTgwMzQ4ODYxMV5BMl5BanBnXkFtZTcwNDAwMTc2NQ@@._V1_UX220_.jpg","Maria Peszek":"https://m.media-amazon.com/images/M/MV5BZmRkYjE2NjYtOGRhYS00YzVhLWIzOTMtZDVjNTUxZjY2OGUzXkEyXkFqcGc@._V1_UX220_.jpg","Obba Babatundé":"https://m.media-amazon.com/images/M/MV5BMTkxMDQ0NDg5NV5BMl5BanBnXkFtZTYwMTQ2NDEz._V1_UX220_.jpg","Crispin Glover":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b3/Crispin_Glover_cropped_2010.jpg/330px-Crispin_Glover_cropped_2010.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Philippe Noiret":"https://m.media-amazon.com/images/M/MV5BMTU2MzE2OTE0N15BMl5BanBnXkFtZTcwNTg2NzIwNw@@._V1_UX220_.jpg","Mews Small":"https://m.media-amazon.com/images/M/MV5BMTIwYThhNzktMGQxYS00YjJhLTg4YzEtNzRiNGEzYTMzNjFlXkEyXkFqcGc@._V1_UX220_.jpg","Mari Natsuki":"https://m.media-amazon.com/images/M/MV5BMzdjNzY5ODUtN2JlNC00N2E3LWE0NDQtMGNmNmQ0MGUyODU5XkEyXkFqcGc@._V1_UX220_.jpg","Michael Biehn":"https://m.media-amazon.com/images/M/MV5BODBkMzQwZmUtN2QxNS00YmExLThhNTYtMzIzNTA4NDBjYzliXkEyXkFqcGc@._V1_UX220_.jpg","Peter Maloney":"https://m.media-amazon.com/images/M/MV5BMTY0NDg1MTI1NV5BMl5BanBnXkFtZTcwMDQ1ODQzOA@@._V1_UX220_.jpg","Erich von Stroheim":"https://m.media-amazon.com/images/M/MV5BYWM4ZjQ2ZWMtNzM1Ni00NDkyLThjOWQtYzJlMzUxZTc2M2RjXkEyXkFqcGc@._V1_UX220_.jpg","Madhavan":"https://m.media-amazon.com/images/M/MV5BODBiZWU2N2UtZjNlOS00NzFmLWI5OWQtMDY0MzhhYzNkYTZjXkEyXkFqcGc@._V1_CR199,1,679,1019_.jpg","Kamatari Fujiwara":"https://m.media-amazon.com/images/M/MV5BNDYwN2FjMjYtMjMyNy00ZjhiLWI0NGYtYzEwMjA4YTczYTMyXkEyXkFqcGc@._V1_UX220_.jpg","Boman Irani":"https://m.media-amazon.com/images/M/MV5BM2NhNWMzNDAtYzdhMS00ZDE5LWIyNGItMTkzYWI5YjhjMzZjXkEyXkFqcGc@._V1_UX220_.jpg","Phil LaMarr":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7f/Phil_LaMarr_at_Los_Angeles_Comic_Con_2026-4.jpg/330px-Phil_LaMarr_at_Los_Angeles_Comic_Con_2026-4.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Tano Cimarosa":"https://m.media-amazon.com/images/M/MV5BMDA2YWE0MWQtNDViZC00YzViLTgwZDctNGRjYjJmNTIzMjBhXkEyXkFqcGc@._V1_UX220_.jpg","Sergio Leone":"https://m.media-amazon.com/images/M/MV5BMTk4Njk5MzY3MV5BMl5BanBnXkFtZTcwMTEyMzE0NA@@._V1_UX220_.jpg","Alex McCrindle":"https://m.media-amazon.com/images/M/MV5BNTEwNzA4MjItZDkyNi00MWQyLWFjZTYtYTVlZTc3MjE2MThiXkEyXkFqcGc@._V1_UX220_.jpg","Kevin Spacey":"https://m.media-amazon.com/images/M/MV5BMTY1NzMyODc3Nl5BMl5BanBnXkFtZTgwNzE2MzA1NDM@._V1_UX220_.jpg","Rebecca Ferguson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e3/Rebecca_Ferguson_A_House_of_Dynamite-67_%28cropped2%29.jpg/330px-Rebecca_Ferguson_A_House_of_Dynamite-67_%28cropped2%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Scarlett Johansson":"https://m.media-amazon.com/images/M/MV5BMTM3OTUwMDYwNl5BMl5BanBnXkFtZTcwNTUyNzc3Nw@@._V1_UX220_.jpg","Chris Isaak":"https://m.media-amazon.com/images/M/MV5BMTI3OTM2ODE2M15BMl5BanBnXkFtZTYwNjc4NDYz._V1_UX220_.jpg","Alan Howard":"https://m.media-amazon.com/images/M/MV5BMTQyMDYwNzY3OF5BMl5BanBnXkFtZTcwMDYxMTUwOA@@._V1_UX220_.jpg","Park Myung-hoon":"https://m.media-amazon.com/images/M/MV5BOTYyY2JjY2UtZDUzNy00YjEyLWExYmItOTFkNTczY2JjOTQxXkEyXkFqcGc@._V1_UX220_.jpg","Leo Woodall":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Leo_Woodall_2024_Emmys_05_%28cropped%29.png/330px-Leo_Woodall_2024_Emmys_05_%28cropped%29.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Helen Horton":"https://upload.wikimedia.org/wikipedia/en/d/dc/Helen_Horton_in_Superman_III_1983.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Frank Moran":"https://m.media-amazon.com/images/M/MV5BYTJkZTY1NTgtYTU4Ni00ZWFhLWIzNDUtZDMxOWEwMzJmYWNlXkEyXkFqcGc@._V1_UX220_.jpg","Paul Maximilian Schüller":"","Robert De Niro":"https://m.media-amazon.com/images/M/MV5BMjAwNDU3MzcyOV5BMl5BanBnXkFtZTcwMjc0MTIxMw@@._V1_UX220_.jpg","Ulrich Tukur":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Grimmepreis_2015_027.jpg/330px-Grimmepreis_2015_027.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Avery Brooks":"https://m.media-amazon.com/images/M/MV5BMTI3ODIyNDI3M15BMl5BanBnXkFtZTYwNjQ3MTcz._V1_UX220_.jpg","Hank Mann":"https://m.media-amazon.com/images/M/MV5BNTY4OGYwZDktMzIwNi00ZTA0LWI0MGYtZTY4MmJhMjlkNDExXkEyXkFqcGc@._V1_UX220_.jpg","David O\u0027Hara":"https://m.media-amazon.com/images/M/MV5BMjEwMzY5MTgyMV5BMl5BanBnXkFtZTYwODE0Njk2._V1_UX220_.jpg","Bernard Hill":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8f/Bernard_Hill2_%28cropped%29.jpg/330px-Bernard_Hill2_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","John Rhys-Davies":"https://m.media-amazon.com/images/M/MV5BMjMwNDY3NjQxMF5BMl5BanBnXkFtZTcwMDc3NTYyOQ@@._V1_UX220_.jpg","Thomas Morris":"https://m.media-amazon.com/images/M/MV5BYzBhMjgzNTQtNTdjYS00MGMxLTlmYzUtZjAxOGI2MjZjMzM3XkEyXkFqcGc@._V1_CR0,0,1999,2999_.jpg","George Coulouris":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Citizen-Kane-Coulouris2.jpg/330px-Citizen-Kane-Coulouris2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Dave Bautista":"https://m.media-amazon.com/images/M/MV5BZjYyZTc3MzEtZTk0OC00NWNlLWJmOTMtYjFmOGY1YjZlNjI5XkEyXkFqcGc@._V1_UX220_.jpg","Peter Cushing":"https://m.media-amazon.com/images/M/MV5BNzQ1NWViYTItY2Q1NC00MzU5LWJkMWYtYzBjMWQyOTQ4ODQyXkEyXkFqcGc@._V1_UX220_.jpg","Peter Brocco":"https://m.media-amazon.com/images/M/MV5BMzJhYTIxMDgtMTk5NS00ZDA1LTk4NzMtNDQ0MmNhYTk0NDdkXkEyXkFqcGc@._V1_UX220_.jpg","Scotty Leavenworth":"https://m.media-amazon.com/images/M/MV5BODMxMzA4OTg0M15BMl5BanBnXkFtZTcwMTAxODgyMQ@@._V1_UX220_.jpg","Heinz Hoenig":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Heinz_Hoenig_-_Pressekonferenz_Hamburg_Harley_Days_2018_03.jpg/330px-Heinz_Hoenig_-_Pressekonferenz_Hamburg_Harley_Days_2018_03.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Harry Dean Stanton":"https://m.media-amazon.com/images/M/MV5BMTkyMDYyMTQ2Ml5BMl5BanBnXkFtZTYwMjU2NjE0._V1_UX220_.jpg","R. Lee Ermey":"https://m.media-amazon.com/images/M/MV5BMTA4Mzg5MjgzODleQTJeQWpwZ15BbWU3MDY4MDA5MDM@._V1_UX220_.jpg","Earl Boen":"https://m.media-amazon.com/images/M/MV5BMTczMTE4MTQzOV5BMl5BanBnXkFtZTcwMTUyODUxOA@@._V1_UX220_.jpg","Bert Moorhouse":"https://m.media-amazon.com/images/M/MV5BYTFhZDRkMTItYmUwOS00YmFhLWJjMjctMjFjNzk4NmExMWY2XkEyXkFqcGc@._V1_UX220_.jpg","Jim Varney":"https://m.media-amazon.com/images/M/MV5BZTQ5MDdjMDAtNTU4YS00OWI3LWFlNDItYjk2ZTZhYTc2OGRiXkEyXkFqcGc@._V1_UX220_.jpg","Yoshio Inaba":"https://m.media-amazon.com/images/M/MV5BZGY3YTRmYjktNzA5MS00MjM2LWFhYjctZTE5MmMwN2Y5MTk4XkEyXkFqcGc@._V1_UX220_.jpg","Elijah Wood":"https://m.media-amazon.com/images/M/MV5BMTM0NDIxMzQ5OF5BMl5BanBnXkFtZTcwNzAyNTA4Nw@@._V1_UX220_.jpg","Andrzej Seweryn":"https://m.media-amazon.com/images/M/MV5BZDE2NGIwM2MtODdkNS00MTY3LWFkZDUtYzcwNWI4YzYyNzZkXkEyXkFqcGc@._V1_UX220_.jpg","Charlie Chaplin":"https://m.media-amazon.com/images/M/MV5BNDcwMDc0ODAzOF5BMl5BanBnXkFtZTgwNTY2OTI1MDE@._V1_UX220_.jpg","Lea Thompson":"https://m.media-amazon.com/images/M/MV5BNTgwNDE2MTY2MV5BMl5BanBnXkFtZTgwMzQxMDc2MjI@._V1_UX220_.jpg","Sean Astin":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Sean_Astin_Dragon_Con_September_4_2026_2386.jpg/330px-Sean_Astin_Dragon_Con_September_4_2026_2386.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Georgine Darcy":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Georgine_Darcy_1960.JPG/330px-Georgine_Darcy_1960.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Marton Csokas":"https://m.media-amazon.com/images/M/MV5BMjQxOTcyNDEyMV5BMl5BanBnXkFtZTgwMjMzMzYyNTE@._V1_UX220_.jpg","Zain Al Rafeea":"https://m.media-amazon.com/images/M/MV5BOGNhMTI0ZjUtMmQxNC00YzBiLWE3MmMtYjVhMThhN2Y5OTEyXkEyXkFqcGc@._V1_UX220_.jpg","Alfred Molina":"https://m.media-amazon.com/images/M/MV5BMTEwNTgzNzgxNzNeQTJeQWpwZ15BbWU3MDQ5NzU1NjM@._V1_UX220_.jpg","Hawthorne James":"https://m.media-amazon.com/images/M/MV5BMTk1MzE4MjI4MF5BMl5BanBnXkFtZTcwNjkzMzExOA@@._V1_UX220_.jpg","Melissa Benoist":"https://m.media-amazon.com/images/M/MV5BNzkxMjVmMGUtMDYwZi00MmVjLWFhMGEtYjNiNjA1MjkwYzc5XkEyXkFqcGc@._V1_UX220_.jpg","Lorraine Bracco":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/79/Lorraine_Bracco.jpg/330px-Lorraine_Bracco.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","John Lithgow":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/52/John_Lithgow_at_Met_Opera_Opening_in_2008.jpg/330px-John_Lithgow_at_Met_Opera_Opening_in_2008.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Sally Field":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/62/Sally_Field_-_Grauman%27s_Egyptian_Theatre_-_Norma_Rae.jpg/330px-Sally_Field_-_Grauman%27s_Egyptian_Theatre_-_Norma_Rae.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Rentarō Mikuni":"https://m.media-amazon.com/images/M/MV5BZjBkNTkxMjgtOGMwNS00ODhkLWFlZDEtYmEwOTkzNzBiZWY5XkEyXkFqcGc@._V1_UX220_.jpg","Ralf Moeller":"https://m.media-amazon.com/images/M/MV5BZTI0NWFmODQtNjc5Ni00NDI0LWEwNmUtNTUxNmFlYjczMjI4XkEyXkFqcGc@._V1_UX220_.jpg","Angela Jones":"https://m.media-amazon.com/images/M/MV5BMTIzNTkzNjEzOV5BMl5BanBnXkFtZTYwNjE5MjY2._V1_UX220_.jpg","Silvie Laguna":"https://m.media-amazon.com/images/M/MV5BNzMzNTgzOTcxM15BMl5BanBnXkFtZTgwOTAyMDEyNzM@._V1_UX220_.jpg","Tara Strong":"https://m.media-amazon.com/images/M/MV5BNDk1MTUxYjQtYzNiMC00NmNhLTlhOTUtZDUzYzU0ZjU5YTcxXkEyXkFqcGc@._V1_UX220_.jpg","Richard Foronjy":"https://m.media-amazon.com/images/M/MV5BNjIwZjJjY2MtYmIyMC00M2E4LWE5ZjgtZTc0ZGRhMjk4OWZlXkEyXkFqcGc@._V1_UX220_.jpg","Renato de Souza":"https://m.media-amazon.com/images/M/MV5BY2VlMjdmY2QtMzhlMy00Y2I0LWIxNDEtOWU0ZjgxYzY5NjIzXkEyXkFqcGc@._V1_UX220_.jpg","Chris Mulkey":"https://m.media-amazon.com/images/M/MV5BZWRhYTk2ZjktZWJkMy00OGYxLTgxYjktYjk2NTk0MzA4OTBiXkEyXkFqcGc@._V1_PT2.0_CR77,26,457,686_.jpg","Tom Hanks":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Alfonso Arau":"https://m.media-amazon.com/images/M/MV5BNjQ4ODg0OTY0OF5BMl5BanBnXkFtZTcwNjA1MzMzMQ@@._V1_UX220_.jpg","Larry Brandenburg":"https://m.media-amazon.com/images/M/MV5BNTJjZGIyN2YtZjk5OC00MGY3LWE0ZmItNTY0YTgyZmFlMDg5XkEyXkFqcGc@._V1_UX220_.jpg","Cyril Ring":"https://m.media-amazon.com/images/M/MV5BNzY4MmIzOTctMjFmYS00MmIyLWI4YmEtNTVmMjQwMzI0MTBhXkEyXkFqcGc@._V1_UX220_.jpg","Billy Boyd":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Gary Oldman":"https://m.media-amazon.com/images/M/MV5BMTc3NTM4MzQ5MV5BMl5BanBnXkFtZTcwOTE4MDczNw@@._V1_UX220_.jpg","Georges Renavent":"https://m.media-amazon.com/images/M/MV5BNDZmNzQ2ZjktZjljZi00NDhkLWIxNmMtOGJjMzQ3NTgxNjEwXkEyXkFqcGc@._V1_UX220_.jpg","Cyril Shaps":"https://m.media-amazon.com/images/M/MV5BOWRlZDFiZmUtNTc0My00MjkyLWFmZjgtOTk5MTdiNDIwYTRjXkEyXkFqcGc@._V1_UX220_.jpg","Douglas Rain":"https://m.media-amazon.com/images/M/MV5BOGRlNDUxNDAtY2YwMS00N2YyLTk4OGEtZGZjZDJjMzg3Y2NhXkEyXkFqcGc@._V1_UX220_.jpg","Uri Gavriel":"https://m.media-amazon.com/images/M/MV5BYzczYTlmNDYtN2Q5ZS00ZWQ5LWI2NzctOWNjMmJiYWI5MTA3XkEyXkFqcGc@._V1_UX220_.jpg","Tommy Flanagan":"https://m.media-amazon.com/images/M/MV5BY2ZiMDQ4ZWUtZDgzNi00YTViLTlmMWQtYjBkMDdiM2M3NTQ0XkEyXkFqcGc@._V1_UX220_.jpg","Paul Goddard":"https://m.media-amazon.com/images/M/MV5BMTc1MTIyMTI5OV5BMl5BanBnXkFtZTcwMTc4OTkwOA@@._V1_UX220_.jpg","Alice Braga":"https://m.media-amazon.com/images/M/MV5BMWUwZmQ2MDktNThkOS00YjI1LWJmZjktNDgyNzdiNWE3OWQxXkEyXkFqcGc@._V1_UX220_.jpg","Oliver Stritzel":"https://m.media-amazon.com/images/M/MV5BN2Q3YmM5ZDUtMmM0NC00NmRkLTkxZmYtZGYyZTMxMzA4NjRmXkEyXkFqcGc@._V1_UX220_.jpg","Eddie Powell":"https://m.media-amazon.com/images/M/MV5BNDRlYzc4NTMtZDZmNS00ODNiLTgzMjItMTNkMjBjZjAyYWJjXkEyXkFqcGc@._V1_UX220_.jpg","Ellen Corby":"https://m.media-amazon.com/images/M/MV5BNjIxMTE0NzE3MF5BMl5BanBnXkFtZTcwNTMzNTQwOA@@._V1_UX220_.jpg","Yordanos Shiferaw":"","Luigi Pistilli":"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/3a/Luigi_Pistilli_1972_%28cropped%29.png/330px-Luigi_Pistilli_1972_%28cropped%29.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Mads Mikkelsen":"https://m.media-amazon.com/images/M/MV5BMTcyMTU5MzgxMF5BMl5BanBnXkFtZTYwMDI0NjI1._V1_UX220_.jpg","Cyril Mendy":"","Ryūnosuke Kamiki":"https://m.media-amazon.com/images/M/MV5BMTNlYTgwMmItM2EzOC00OTQwLTk3MzktZGQwYTFhODZiZmUwXkEyXkFqcGc@._V1_UX220_.jpg","Jason Weaver":"https://m.media-amazon.com/images/M/MV5BNDY3OTgzODMxN15BMl5BanBnXkFtZTgwNjc2MjI2NjE@._V1_UX220_.jpg","Gloria DeHaven":"https://m.media-amazon.com/images/M/MV5BNWZjNGFkOWQtYjNmYy00M2Y5LTllZDEtMGJkNzJmNjA4YjYxXkEyXkFqcGc@._V1_UX220_.jpg","Harmony Korine":"https://m.media-amazon.com/images/M/MV5BMTQ1MTcxMzA0OV5BMl5BanBnXkFtZTcwOTI3MjQyOQ@@._V1_UX220_.jpg","Claudia Wells":"https://m.media-amazon.com/images/M/MV5BMTcxMjM2NTI4NV5BMl5BanBnXkFtZTYwMTg5Mjky._V1_UX220_.jpg","Anthony Daniels":"https://m.media-amazon.com/images/M/MV5BMzg3MzU2NTUxMF5BMl5BanBnXkFtZTcwMTE1NjI4NA@@._V1_UX220_.jpg","Don Cheadle":"https://m.media-amazon.com/images/M/MV5BNDMxNDM3MzY5N15BMl5BanBnXkFtZTcwMjkzOTY4MQ@@._V1_UX220_.jpg","Linus Roache":"https://m.media-amazon.com/images/M/MV5BMTQ4Njc5MTk3NV5BMl5BanBnXkFtZTgwNDg3OTIxMjE@._V1_UX220_.jpg","Benjamin Bratt":"https://m.media-amazon.com/images/M/MV5BNzNhOWFhOWQtZDdmMS00ZDIwLThhYjQtZWUzODE5ZWQ4ZjA2XkEyXkFqcGc@._V1_CR63,66,866,1299_.jpg","Chris Hemsworth":"https://m.media-amazon.com/images/M/MV5BOTU2MTI0NTIyNV5BMl5BanBnXkFtZTcwMTA4Nzc3OA@@._V1_UX220_.jpg","Michael Clarke Duncan":"https://m.media-amazon.com/images/M/MV5BMTI3NDY2ODk5OV5BMl5BanBnXkFtZTYwMjQ0NzE0._V1_UX220_.jpg","Dan Hedaya":"https://m.media-amazon.com/images/M/MV5BMjE0MzQ3MjY3Nl5BMl5BanBnXkFtZTYwNTA4MzE0._V1_UX220_.jpg","Barry Dennen":"https://m.media-amazon.com/images/M/MV5BNTM5NDgyNTcyN15BMl5BanBnXkFtZTcwODU4MzgwOA@@._V1_UX220_.jpg","Anders Jansson":"https://m.media-amazon.com/images/M/MV5BMmZiMzk4YmYtNzhhYS00NzdhLWJmOGMtODI3OGZkMGZhM2NjXkEyXkFqcGc@._V1_UX220_.jpg","Matthew Modine":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Matthew_Modine_Welcome_to_the_Barracks_%285%29_%28cropped%29.jpg/330px-Matthew_Modine_Welcome_to_the_Barracks_%285%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Richard Leaf":"https://m.media-amazon.com/images/M/MV5BNzczMDYyMDc5MV5BMl5BanBnXkFtZTcwNjEyOTExOA@@._V1_UX220_.jpg","Richard Conte":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/RICHARDConte.jpg/330px-RICHARDConte.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Richard Bright":"https://m.media-amazon.com/images/M/MV5BZTkzMzcxZjktODg1Zi00N2I3LWEzODMtNjA5MWI0YjY0YmNlXkEyXkFqcGc@._V1_UX220_.jpg","Hayden Christensen":"https://m.media-amazon.com/images/M/MV5BNDI3ZGEzMWUtMzgzMC00ZDIxLTgzYzEtZTM5YjczMTdkNmQzXkEyXkFqcGc@._V1_UX220_.jpg","Duilio Marzio":"https://m.media-amazon.com/images/M/MV5BZjMwYmNjMGYtZDFmNC00YTUxLTkwOGYtZjQ4NmE5YjgzYTJiXkEyXkFqcGc@._V1_UX220_.jpg","Rafael Hernández":"https://m.media-amazon.com/images/M/MV5BNDA4NWYyMTAtZDBiYi00OWI3LWI4MzktYjRkNjVkNmI3Mzg1XkEyXkFqcGc@._V1_UX220_.jpg","Barry Pepper":"https://upload.wikimedia.org/wikipedia/commons/7/77/Barry_Pepper.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Marianna Hill":"https://m.media-amazon.com/images/M/MV5BZDU3NTJkOTgtMTMwMi00YjUzLWJmY2YtYjM4MTY1ODgwYjZiXkEyXkFqcGc@._V1_UX220_.jpg","Vera Miles":"https://m.media-amazon.com/images/M/MV5BM2E3YmIyYTUtYTliMC00MWUwLWJiNGQtYmM4N2RlODFmMzhiXkEyXkFqcGc@._V1_UX220_.jpg","Oreste Baldini":"https://m.media-amazon.com/images/M/MV5BMjI2OTMzMTA2NF5BMl5BanBnXkFtZTgwNDg3NjIwMjE@._V1_UX220_.jpg","Simon Callow":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Simon_Callow.jpg/330px-Simon_Callow.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Brian Tyree Henry":"https://m.media-amazon.com/images/M/MV5BODhjMzM0YjktMzc4Ni00MWI0LWExZjgtMmYyMjEzOTE1MWU4XkEyXkFqcGc@._V1_UX220_.jpg","Jason Robards":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d9/Jason_Robards_1956_Obie_Awards_%28cropped%29.jpg/330px-Jason_Robards_1956_Obie_Awards_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Aaron Eckhart":"https://m.media-amazon.com/images/M/MV5BMTc4MTAyNzMzNF5BMl5BanBnXkFtZTcwMzQ5MzQzMg@@._V1_UX220_.jpg","Djimon Hounsou":"https://m.media-amazon.com/images/M/MV5BMjQ2NTM4MzI4M15BMl5BanBnXkFtZTcwOTkxMjcxNA@@._V1_UX220_.jpg","Douglas Fowley":"https://m.media-amazon.com/images/M/MV5BNTEyYzAwZTgtNDczMC00NjQ0LWE1MDctYTVhMjliNWIxOTIyXkEyXkFqcGc@._V1_UX220_.jpg","Tuesday Weld":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5c/Tuesday_Weld_circa_1960.JPG/330px-Tuesday_Weld_circa_1960.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Peter Iacangelo":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/96/Peter_Iacangelo.jpg/330px-Peter_Iacangelo.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Antonio Ruiz Escaño":"","Yukiko Shimazaki":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2b/Shimazaki_Yukiko.JPG/330px-Shimazaki_Yukiko.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Souheila Yacoub":"https://m.media-amazon.com/images/M/MV5BZjZmZDJiMzAtOTY4MS00ZDg4LTk4NDctNTYzMzg1NDJiODRhXkEyXkFqcGc@._V1_UX220_.jpg","Edward Burns":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/90/Edward_Burns_at_the_2024_Toronto_International_Film_Festival_%28cropped%29.jpg/330px-Edward_Burns_at_the_2024_Toronto_International_Film_Festival_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jane Adams":"https://m.media-amazon.com/images/M/MV5BMjI0Njc0NDA2OV5BMl5BanBnXkFtZTgwMTAyMzM0NzE@._V1_UX220_.jpg","Tim Roth":"https://m.media-amazon.com/images/M/MV5BMjA5NTA3MDQyOV5BMl5BanBnXkFtZTcwODM4NDE3Mw@@._V1_UX220_.jpg","Gloria Swanson":"https://m.media-amazon.com/images/M/MV5BYzgxZDg5ZjctYWQyMi00YWQyLTgyMmMtYzk3NzMwZDFhZTlmXkEyXkFqcGc@._V1_UX220_.jpg","Tom Mason":"https://m.media-amazon.com/images/M/MV5BNTI2YmJiOWEtNDJlMS00NzNlLWFhOTgtMTIyYzNlMWM1Nzk5XkEyXkFqcGc@._V1_UX220_.jpg","Song Kang-ho":"https://m.media-amazon.com/images/M/MV5BYmI2OTQwMmItMDI5OS00OGQxLWIyZGUtNThlNjRjODkwMTI1XkEyXkFqcGc@._V1_UX220_.jpg","Sean Sullivan":"https://m.media-amazon.com/images/M/MV5BMTE0YTEyMjUtYzc4Ni00MjlhLWIzZDMtZjRlMDQwNDc4MzNjXkEyXkFqcGc@._V1_UX220_.jpg","Ward Bond":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/77/Ward_Bond_Wagon_Train_%28cropped%29.jpg/330px-Ward_Bond_Wagon_Train_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Maurizio Arena":"https://m.media-amazon.com/images/M/MV5BYWYzODliODgtYjZmMS00OTViLThhODgtOGRjMzIxOTgwYmYyXkEyXkFqcGc@._V1_UX220_.jpg","Keir Dullea":"https://m.media-amazon.com/images/M/MV5BMzFjZmUwNTgtYWQwYy00ZTUzLWE4MTEtZTQ1ZDVmZDNhZmFkXkEyXkFqcGc@._V1_UX220_.jpg","Emma Dunn":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/29/Stage_actress_Emma_Dunn_%28SAYRE_23805%29.jpg/330px-Stage_actress_Emma_Dunn_%28SAYRE_23805%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Diane Baker":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d5/Diane_Baker_%282023%29.jpg/330px-Diane_Baker_%282023%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jiří Vančura":"https://m.media-amazon.com/images/M/MV5BMGE2MDg0YjYtNzkwMy00NjExLTk1OTItOWVkMWUyYTAyOWZhXkEyXkFqcGc@._V1_UX220_.jpg","David Cross":"https://m.media-amazon.com/images/M/MV5BMTMzMzgwOTI1N15BMl5BanBnXkFtZTcwNTg5ODk2Mw@@._V1_UX220_.jpg","Philip Stone":"https://m.media-amazon.com/images/M/MV5BZDU4YTk5MjktZDY4Yi00NDA3LWE3MWItN2M1MThlOGY2YjIzXkEyXkFqcGc@._V1_UX220_.jpg","Richard Anderson":"https://m.media-amazon.com/images/M/MV5BZTZiYzUwYjUtOTY3Ni00ODAzLWE1MWItNDE4Yjc5MTgzZjJlXkEyXkFqcGc@._V1_UX220_.jpg","Werner Daehn":"https://m.media-amazon.com/images/M/MV5BNWUwYTAxZjktZTI4Ny00NTRlLWI0ZWMtMGZiZWEzZDViMTYyXkEyXkFqcGc@._V1_UX220_.jpg","Bob Stephenson":"https://m.media-amazon.com/images/M/MV5BMTI3OTI1MDk0OF5BMl5BanBnXkFtZTcwMjUzMzY3Mg@@._V1_UX220_.jpg","James Caan":"https://thumb.wikimedia.org/wikipedia/en/thumb/8/85/James_Caan_-_1972.jpg/330px-James_Caan_-_1972.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Nancy Olson":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/82/Nancy_Olson_in_Battle_Cry.JPG/330px-Nancy_Olson_in_Battle_Cry.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","S. Epatha Merkerson":"https://m.media-amazon.com/images/M/MV5BMTcwNTE0NjU4MF5BMl5BanBnXkFtZTcwNzI4MTM1NQ@@._V1_UX220_.jpg","Chiffonye Cobb":"","William Redfield":"https://m.media-amazon.com/images/M/MV5BM2QyN2VkYTQtMWIzMy00MmQ5LWE0YzMtZDUxMTQyOWJjZjE0XkEyXkFqcGc@._V1_UX220_.jpg","Ritchie Coster":"https://m.media-amazon.com/images/M/MV5BMTMxMjE2MTU5M15BMl5BanBnXkFtZTYwNTM2ODM0._V1_UX220_.jpg","Guy Torry":"https://m.media-amazon.com/images/M/MV5BMjE4NzU4MjEwN15BMl5BanBnXkFtZTYwMjg4NjA0._V1_UX220_.jpg","Miyu Irino":"https://m.media-amazon.com/images/M/MV5BOTVmNDU2MjYtMjhmNS00NjQ0LWJkZGItZjdlYjZlN2YzYWRhXkEyXkFqcGc@._V1_UX220_.jpg","Erskine Sanford":"https://m.media-amazon.com/images/M/MV5BMTU0Mjc1ZjMtZDkxNC00ZmVjLTgyMzktMjg5M2FiYzg2NTk1XkEyXkFqcGc@._V1_UX220_.jpg","Daniel J. Gillooly":"https://m.media-amazon.com/images/M/MV5BMTUwMTExOTkxM15BMl5BanBnXkFtZTgwODQ1NjEyNjE@._V1_UX220_.jpg","Anne Hathaway":"https://m.media-amazon.com/images/M/MV5BYWQ5MzViNjUtODdmMi00MjYxLTg0OTItM2NkOTg1YzFjYjMxXkEyXkFqcGc@._V1_CR427,126,1366,2049_.jpg","Babu Santana":"","Akiji Kobayashi":"https://m.media-amazon.com/images/M/MV5BMTg0NjI1MTY0OF5BMl5BanBnXkFtZTgwMTgwNjU2MjE@._V1_UX220_.jpg","Eve Brent":"https://m.media-amazon.com/images/M/MV5BMTgzNzEwMDc5MV5BMl5BanBnXkFtZTcwNDc0NjgyMQ@@._V1_UX220_.jpg","Ann Gillis":"https://m.media-amazon.com/images/M/MV5BOTFlNjFkZTEtYzJhYi00ODA4LThiY2EtYjcxODk5NTJkYjdmXkEyXkFqcGc@._V1_UX220_.jpg","Leonard Rossiter":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/51/Leonard_Rossiter.jpg/330px-Leonard_Rossiter.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Saturno Cerra":"https://m.media-amazon.com/images/M/MV5BYzgzY2I0ODUtMTZmZi00NTZhLTlmODQtNTIxMDEzODBjZDBkXkEyXkFqcGc@._V1_UX220_.jpg","Nicoletta Braschi":"https://m.media-amazon.com/images/M/MV5BMTcyMjUxNzMzOF5BMl5BanBnXkFtZTYwMzM1NDM3._V1_UX220_.jpg","Chadwick Boseman":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Chadwick_Boseman_by_Gage_Skidmore_July_2017_%28cropped%29.jpg/330px-Chadwick_Boseman_by_Gage_Skidmore_July_2017_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jan Rabson":"https://m.media-amazon.com/images/M/MV5BOTJhNDRmZWYtNWVhYS00MmNmLWE1MzQtYWZiOTMyNjIzNzU2XkEyXkFqcGc@._V1_UX220_.jpg","Jang Hye-jin":"https://m.media-amazon.com/images/M/MV5BMzNjMTI2NTMtNmI3MS00ZTE1LTk5NTctZTgyZmZmZGQxOGE2XkEyXkFqcGc@._V1_UX220_.jpg","Aoi Yūki":"","Susse Wold":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d3/Susse_Wold_2015_%28cropped%29.jpg/330px-Susse_Wold_2015_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Mona Singh":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Chazz Palminteri":"https://m.media-amazon.com/images/M/MV5BMjExNjU4NTUzOV5BMl5BanBnXkFtZTgwMTY3MDMzMTE@._V1_UX220_.jpg","Gary Sinise":"https://m.media-amazon.com/images/M/MV5BMzE4NzcyMzU3OV5BMl5BanBnXkFtZTYwOTM2NDE2._V1_UX220_.jpg","Zach Grenier":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Zach_Grenier_%2839631017494%29_%28cropped%29.jpg/330px-Zach_Grenier_%2839631017494%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Matt Damon":"https://m.media-amazon.com/images/M/MV5BMTM0NzYzNDgxMl5BMl5BanBnXkFtZTcwMDg2MTMyMw@@._V1_UX220_.jpg","François Cluzet":"https://m.media-amazon.com/images/M/MV5BMTkyNjcyNjE0Nl5BMl5BanBnXkFtZTcwMTY5NTc1NA@@._V1_UX220_.jpg","Albert Austin":"https://m.media-amazon.com/images/M/MV5BOTRkYjA2MjYtMzNkOC00MTlhLWIxN2QtYzMwM2FjMjBlYTExXkEyXkFqcGc@._V1_UX220_.jpg","Ethan Suplee":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0a/Ethan_Suplee_cropped.jpg/330px-Ethan_Suplee_cropped.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Nick Vallelonga":"https://m.media-amazon.com/images/M/MV5BYzIzNjY5OGItMGYzNS00OTc5LTkwNzAtMDkyMzBlN2VlNDcwXkEyXkFqcGc@._V1_UX220_.jpg","Paul Reiser":"https://m.media-amazon.com/images/M/MV5BMTQ1MjUwMjI4M15BMl5BanBnXkFtZTcwNzc0NTg3NA@@._V1_UX220_.jpg","Harriet Sansom Harris":"https://m.media-amazon.com/images/M/MV5BZjkxNzQ5NDUtYmNhMS00ZWVjLWFiZTgtZjAyN2M3MTJlYjA2XkEyXkFqcGc@._V1_UX220_.jpg","Jude Ciccolella":"https://m.media-amazon.com/images/M/MV5BYTFkYzlhMGQtZjYzYy00YmY0LTg3N2MtMDcwMTU0MzFjYjA0XkEyXkFqcGc@._V1_UX220_.jpg","Peter Capell":"https://m.media-amazon.com/images/M/MV5BODlhMDY0M2MtZWNiMC00MjA5LWJlNmEtMmM2YmI1NmFkZmQ0XkEyXkFqcGc@._V1_UX220_.jpg","Anna Vocino":"https://m.media-amazon.com/images/M/MV5BNjA5ZDU3M2EtNmI5ZS00NTAyLTlhZWUtM2Y2MmRiYjFlNjMwXkEyXkFqcGc@._V1_CR223,1,749,1123_.jpg","Maria de Medeiros":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/08/Maria_de_Medeiros_at_2025_Cannes_Photocall_1.jpg/330px-Maria_de_Medeiros_at_2025_Cannes_Photocall_1.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ellinor Vanderveer":"https://m.media-amazon.com/images/M/MV5BYjgwYThhZDctMmU5ZS00YTEzLTk1OTktYWE3N2MxNTYyZjYxXkEyXkFqcGc@._V1_UX220_.jpg","Josef Dahmen":"https://m.media-amazon.com/images/M/MV5BMWYwOTEwNDItZTZlZS00YTcwLThkYzUtMGIwY2MzOWFkZDQzXkEyXkFqcGc@._V1_UX220_.jpg","Harrison Ford":"https://m.media-amazon.com/images/M/MV5BMTY4Mjg0NjIxOV5BMl5BanBnXkFtZTcwMTM2NTI3MQ@@._V1_UX220_.jpg","Tim Robbins":"https://m.media-amazon.com/images/M/MV5BMTI1OTYxNzAxOF5BMl5BanBnXkFtZTYwNTE5ODI4._V1_UX220_.jpg","Ali Fazal":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ad/Ali_Fazal_graces_the_World_Premiere_of_%E2%80%98Victoria_and_Abdul%E2%80%99.jpg/330px-Ali_Fazal_graces_the_World_Premiere_of_%E2%80%98Victoria_and_Abdul%E2%80%99.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Dorothy Comingore":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ae/Dorothy-Comingore-1941.jpg/330px-Dorothy-Comingore-1941.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","William H. O\u0027Brien":"https://m.media-amazon.com/images/M/MV5BZWJlOTdhMjAtYjA2NS00NzMxLWE5NWUtNzYzNWUyMDNjNzE1XkEyXkFqcGc@._V1_UX220_.jpg","Pat Hitchcock":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Maurice Moscovich":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a7/1925_Archibald_Longstaff_Moscovitch.jpg/330px-1925_Archibald_Longstaff_Moscovitch.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Michael Fassbender":"https://m.media-amazon.com/images/M/MV5BMTk0NjM2MTE5M15BMl5BanBnXkFtZTcwODIxMzcyNw@@._V1_UX220_.jpg","Olga Merediz":"https://m.media-amazon.com/images/M/MV5BNmU4MWQxMGMtNWM1Ni00YWRkLTg5YTQtMmI4ZDNkOGM4ZTg2XkEyXkFqcGc@._V1_UX220_.jpg","Vin Diesel":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/83/Vin_Diesel_by_Gage_Skidmore_2.jpg/330px-Vin_Diesel_by_Gage_Skidmore_2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Joey King":"https://m.media-amazon.com/images/M/MV5BMzU2ZDIxMWItOGY1NS00NTAyLWE5NTctMTNiNTExOTA1MzRjXkEyXkFqcGc@._V1_CR1596,132,774,1160_.jpg","Gloria Foster":"https://m.media-amazon.com/images/M/MV5BMTQxNjY0NjY5M15BMl5BanBnXkFtZTcwNzU3MjkwOA@@._V1_UX220_.jpg","Topher Grace":"https://m.media-amazon.com/images/M/MV5BMTc0MjM4OTg0Nl5BMl5BanBnXkFtZTcwNzQ1MDE3Nw@@._V1_UX220_.jpg","Natalie Portman":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f9/NataliePortman.jpg/330px-NataliePortman.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ian Mune":"","Mira McKinney":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a9/Mira_McKinney_in_Heart_of_the_Rockies_%281951%29.jpg/330px-Mira_McKinney_in_Heart_of_the_Rockies_%281951%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Nikki Cox":"https://m.media-amazon.com/images/M/MV5BMTQyMDE3Nzk3N15BMl5BanBnXkFtZTYwOTUzMzM1._V1_UX220_.jpg","Adam Goldberg":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/02/Adam_Goldberg_%28cropped%29.jpg/330px-Adam_Goldberg_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ada Nicodemou":"https://m.media-amazon.com/images/M/MV5BNDc1ODEyOTAxM15BMl5BanBnXkFtZTcwOTI1NTUwOA@@._V1_UX220_.jpg","Wes Bentley":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/01/Wes_Bentley_The_Hunger_Games_premiere.jpg/330px-Wes_Bentley_The_Hunger_Games_premiere.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Lee Mi-mi":"https://m.media-amazon.com/images/M/MV5BNTdlYjExOTktZjU3OS00NTY0LWJhNWUtZGNmNTI0MDdjZjRkXkEyXkFqcGc@._V1_UX220_.jpg","Maureen Lipman":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Maureen_Lipman_from_GylesDamesPalladium050323_%2866_of_74%29_%2852728570090%29.jpg/330px-Maureen_Lipman_from_GylesDamesPalladium050323_%2866_of_74%29_%2852728570090%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Herbert Grönemeyer":"https://m.media-amazon.com/images/M/MV5BMjcxNzgyOTk5Nl5BMl5BanBnXkFtZTcwNDE4MDkxNA@@._V1_UX220_.jpg","Jennie Silfverhjelm":"","Jeremy Ball":"","Thora Birch":"https://upload.wikimedia.org/wikipedia/commons/3/38/Thora_Birch_-_Autograph.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Madge Sinclair":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bc/Madge_Sinclair_in_Boesman_and_Lena.jpg/330px-Madge_Sinclair_in_Boesman_and_Lena.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Otto Wernicke":"https://m.media-amazon.com/images/M/MV5BMjEwMDQ4MTgzMl5BMl5BanBnXkFtZTgwNzIzNzExMzE@._V1_UX220_.jpg","William Forsythe":"https://m.media-amazon.com/images/M/MV5BMTk4MTkxMTMwM15BMl5BanBnXkFtZTYwNzkyNDMz._V1_UX220_.jpg","Emil Sitka":"https://m.media-amazon.com/images/M/MV5BZjVlYzM4ZDMtZTk4ZS00NzBhLTgwYzgtZWM0Njc4ODA0ZmI3XkEyXkFqcGc@._V1_UX220_.jpg","Laura Williams":"https://m.media-amazon.com/images/M/MV5BODExMTY0ZjEtMmFkMy00NTYzLThhZWUtYWNiYWM4OTlmMjA1XkEyXkFqcGc@._V1_UX220_.jpg","Florence Pugh":"https://m.media-amazon.com/images/M/MV5BZmIxMTFkZTctYzhkZi00MmQ4LThhYzEtMmQwMGZjNzA5MDg0XkEyXkFqcGc@._V1_UX220_.jpg","Albert Hall":"https://m.media-amazon.com/images/M/MV5BMTgwOTY2Mjk3OF5BMl5BanBnXkFtZTYwNzYxMjgy._V1_UX220_.jpg","Anne Jackson":"https://m.media-amazon.com/images/M/MV5BMTg0Njg5MTEzOV5BMl5BanBnXkFtZTcwNDQ5NDE5Mw@@._V1_UX220_.jpg","John Ratzenberger":"https://m.media-amazon.com/images/M/MV5BZjg1MGJhMmEtZjNkMy00NDA2LWE5ZjgtZGY1OThjNDQyYWQ0XkEyXkFqcGc@._V1_UX220_.jpg","Darren Aronofsky":"https://m.media-amazon.com/images/M/MV5BMTI1NTQ0NjU3MF5BMl5BanBnXkFtZTcwOTQ0MTUyMg@@._V1_UX220_.jpg","Eijirō Tōno":"","Jean-Hugues Anglade":"https://m.media-amazon.com/images/M/MV5BMTczMDYwNDI3MF5BMl5BanBnXkFtZTcwOTE1MzM4OA@@._V1_UX220_.jpg","Yoon Jin-seo":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/40/Yoon_Jin-seo_at_the_Sunday_Punch_premiere_106.jpg/330px-Yoon_Jin-seo_at_the_Sunday_Punch_premiere_106.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Christopher Masterson":"https://m.media-amazon.com/images/M/MV5BNzYwOTgwNjk5Ml5BMl5BanBnXkFtZTcwNzI2NTAyMg@@._V1_UX220_.jpg","Masao Mishima":"https://m.media-amazon.com/images/M/MV5BYWNkZjJhNDgtNjIxZS00MWRkLWEzZjQtZTBiOTI4N2YwZTliXkEyXkFqcGc@._V1_UX220_.jpg","Ingrid Bergman":"https://m.media-amazon.com/images/M/MV5BMjQyMTYxODQzMF5BMl5BanBnXkFtZTgwMDA1MTI2NDM@._V1_UX220_.jpg","Treat Williams":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/55/Treat_Williams.jpg/330px-Treat_Williams.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Michael Badalucco":"https://m.media-amazon.com/images/M/MV5BY2IyOWU1YTEtNjk0OS00ZDgwLWI5YjAtM2ZlNTg2MDY5OGFjXkEyXkFqcGc@._V1_UX220_.jpg","Dick Miller":"https://m.media-amazon.com/images/M/MV5BMjAzNTkyMzY1NV5BMl5BanBnXkFtZTgwMDc1OTAzNzM@._V1_UX220_.jpg","William Hootkins":"https://m.media-amazon.com/images/M/MV5BMTk0MjkzOTE1M15BMl5BanBnXkFtZTYwOTY2OTgy._V1_UX220_.jpg","Steve Buscemi":"https://m.media-amazon.com/images/M/MV5BODc0NTU3NDA4M15BMl5BanBnXkFtZTcwNDkxNzQxNA@@._V1_UX220_.jpg","Otto Waldis":"https://m.media-amazon.com/images/M/MV5BOWIwZWVhZmEtYzQ5Mi00NmJhLTk4YjktNWM0NDljY2VjNzkzXkEyXkFqcGc@._V1_UX220_.jpg","Til Schweiger":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/2022_Til_Schweiger_%28cropped%29.jpg/330px-2022_Til_Schweiger_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Daniel Kaluuya":"https://m.media-amazon.com/images/M/MV5BOTk1MzgzOTg5OV5BMl5BanBnXkFtZTcwNDQ4NjMxOA@@._V1_UX220_.jpg","Vittorio Storaro":"https://m.media-amazon.com/images/M/MV5BMTU3NDkxMjEyNl5BMl5BanBnXkFtZTYwMDk2NjEz._V1_UX220_.jpg","Hannes Hellmann":"https://m.media-amazon.com/images/M/MV5BMTU4MTU0ODA0Nl5BMl5BanBnXkFtZTgwNTk1Njk3MjE@._V1_UX220_.jpg","Fred Clark":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Randy Pearlstein":"","Mélanie Laurent":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/20/MKr378512_M%C3%A9lanie_Laurent_%28Qui_brille_au_combat%2C_Cannes_2025%29.jpg/330px-MKr378512_M%C3%A9lanie_Laurent_%28Qui_brille_au_combat%2C_Cannes_2025%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","George Macready":"https://m.media-amazon.com/images/M/MV5BMjA4OTQ1MzAyN15BMl5BanBnXkFtZTcwOTc3NTIxOA@@._V1_UX220_.jpg","Roman Coppola":"https://m.media-amazon.com/images/M/MV5BMTU2OTE2MDkzOF5BMl5BanBnXkFtZTYwOTgyMDgz._V1_UX220_.jpg","Grace Hayle":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/68/VINTAGE_Grace_Hayle_CHARACTER_ACTRESS_%2740s_Publicity_Portrait.jpg/330px-VINTAGE_Grace_Hayle_CHARACTER_ACTRESS_%2740s_Publicity_Portrait.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Thomas Winkel Ravn":"","Richard Harris":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9d/Richard_Harris_1985_%281%29.jpg/330px-Richard_Harris_1985_%281%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Philip Van Zandt":"https://m.media-amazon.com/images/M/MV5BYTI5M2IyNTMtMDE0NC00MzRlLTliMGMtNzc5MzkzYjI4ZDlmXkEyXkFqcGc@._V1_UX220_.jpg","Tutte Lemkow":"https://m.media-amazon.com/images/M/MV5BMTEwMDczNTY5MjReQTJeQWpwZ15BbWU3MDU0Mzc2MzQ@._V1_UX220_.jpg","Raymond Burr":"https://m.media-amazon.com/images/M/MV5BN2Q3NDIzMGUtZmRkZi00MWIwLTg2MjgtNTAxZjI1NWRlNWI5XkEyXkFqcGc@._V1_UX220_.jpg","Lionel Barrymore":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/22/Lionel_Barrymore_2.jpg/330px-Lionel_Barrymore_2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Rowan Witt":"https://m.media-amazon.com/images/M/MV5BYmRjMGFlYmItNjZiMy00Yzg1LWEyYzUtMmJmODJjYjcwYWFmXkEyXkFqcGc@._V1_CR167,74,844,1266_.jpg","John McConnell":"https://m.media-amazon.com/images/M/MV5BMTYwMTc0MjQwNF5BMl5BanBnXkFtZTgwNTc5NTIyNjM@._V1_UX220_.jpg","Ludger Pistor":"https://m.media-amazon.com/images/M/MV5BODk1ZmUzNGMtYzMxOS00NmUxLTkyZDEtNTEzMWZhZmJlNTU0XkEyXkFqcGc@._V1_CR19,1,1014,1521_.jpg","Ted Levine":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Ted_Levine_%281%29.jpg/330px-Ted_Levine_%281%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Daisuke Katō":"https://m.media-amazon.com/images/M/MV5BMzc3OWVjM2UtMTI2ZC00NzkyLTgxYTUtOWRiNTAzMDY5YmVhXkEyXkFqcGc@._V1_UX220_.jpg","Matthew McConaughey":"https://m.media-amazon.com/images/M/MV5BMTg0MDc3ODUwOV5BMl5BanBnXkFtZTcwMTk2NjY4Nw@@._V1_UX220_.jpg","Jeffrey DeMunn":"https://m.media-amazon.com/images/M/MV5BMTQ0Mjc3NDA1OV5BMl5BanBnXkFtZTcwMTg3MDEyOA@@._V1_UX220_.jpg","Ellen Widmann":"","John Davidson":"https://m.media-amazon.com/images/M/MV5BMTgzMDc4NDI5MF5BMl5BanBnXkFtZTcwODgzMzgwOA@@._V1_UX220_.jpg","Erich Redman":"https://m.media-amazon.com/images/M/MV5BOTY4ZTBmMWYtMDAwYS00OGU1LWE5MGMtZTUwMTVlNjRhZDFmXkEyXkFqcGc@._V1_UX220_.jpg","Ilse Fürstenberg":"","Mae Clarke":"https://m.media-amazon.com/images/M/MV5BOTcxZTYwMTUtNDYxNS00Y2E0LTg1ZTEtZWE2OTRmMDY2ZWNhXkEyXkFqcGc@._V1_UX220_.jpg","Caroline Goodall":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1d/Actress_Caroline_Goodall_copyright_Linda_Wake_Garza.jpg/330px-Actress_Caroline_Goodall_copyright_Linda_Wake_Garza.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Julian Glover":"https://m.media-amazon.com/images/M/MV5BMjA4MDg3MjA2NV5BMl5BanBnXkFtZTcwNjAxNzczNA@@._V1_UX220_.jpg","Johan Rabaeus":"https://m.media-amazon.com/images/M/MV5BYjUwYWRhYjEtMjdjMS00OTc1LWIxOTktNGUzZWFjN2RkYzQ4XkEyXkFqcGc@._V1_UX220_.jpg","Ken Watanabe":"https://m.media-amazon.com/images/M/MV5BMTQzMTUzNjc4Nl5BMl5BanBnXkFtZTcwMTUyODU2Mw@@._V1_UX220_.jpg","Popeck":"","Diane Keaton":"https://m.media-amazon.com/images/M/MV5BMTY5NDI5OTEyOF5BMl5BanBnXkFtZTgwMzU4NDI1NzM@._V1_UX220_.jpg","Yaphet Kotto":"https://m.media-amazon.com/images/M/MV5BMTM1NzU1NTQwOF5BMl5BanBnXkFtZTcwMzI4OTgwMw@@._V1_UX220_.jpg","Deirdre O\u0027Connell":"https://m.media-amazon.com/images/M/MV5BMTk0ODQ1NDI0Nl5BMl5BanBnXkFtZTcwMTQxMTQyOA@@._V1_UX220_.jpg","Anthony Quayle":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e5/Anthony_Quayle-publicity.jpg/330px-Anthony_Quayle-publicity.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Shane Rimmer":"https://m.media-amazon.com/images/M/MV5BMTkyMDMwNjUxM15BMl5BanBnXkFtZTcwMTM1MDcxOA@@._V1_UX220_.jpg","Robin Williams":"https://m.media-amazon.com/images/M/MV5BNTYzMjc2Mjg4MF5BMl5BanBnXkFtZTcwODc1OTQwNw@@._V1_UX220_.jpg","Rita Cadillac":"https://m.media-amazon.com/images/M/MV5BMTI0NDYwNTQ0Ml5BMl5BanBnXkFtZTYwOTU2ODg2._V1_UX220_.jpg","Annie Potts":"https://m.media-amazon.com/images/M/MV5BMjA0NjkyMDIzMF5BMl5BanBnXkFtZTcwNjc2NTUyMQ@@._V1_UX220_.jpg","Lee Dae-yeon":"https://m.media-amazon.com/images/M/MV5BYTM2MTZhYzAtODE4OS00ODJkLWI1Y2ItY2Y1MGI5ZGQ0NTJiXkEyXkFqcGc@._V1_UX220_.jpg","Kofi Siriboe":"https://m.media-amazon.com/images/M/MV5BMjQyNzIzNDIwMF5BMl5BanBnXkFtZTgwODIzOTQ4NjE@._V1_UX220_.jpg","Colette Hiller":"https://m.media-amazon.com/images/M/MV5BMTExMjE2ODE4MDJeQTJeQWpwZ15BbWU2MDQwNTQ2Nw@@._V1_UX220_.jpg","Leland Orser":"https://m.media-amazon.com/images/M/MV5BMTc4MzU2NTUyNl5BMl5BanBnXkFtZTgwMzk5ODAzNzM@._V1_UX220_.jpg","Aleksei Kravchenko":"https://m.media-amazon.com/images/M/MV5BMjIyODk0OTIzMF5BMl5BanBnXkFtZTgwNTM4MTI2MTE@._V1_UX220_.jpg","Mike Starr":"https://m.media-amazon.com/images/M/MV5BMTQ0MTg2OTY0NF5BMl5BanBnXkFtZTgwNjAzODA1NTE@._V1_UX220_.jpg","Clive Revill":"https://m.media-amazon.com/images/M/MV5BMTM0ODEwODI0N15BMl5BanBnXkFtZTcwNDMwODYxOA@@._V1_UX220_.jpg","Milan Karpíšek":"https://m.media-amazon.com/images/M/MV5BMDdlNWI2YjMtZjQ4ZS00Y2U2LWE3YmMtZmYyZWY4NTkyMDg2XkEyXkFqcGc@._V1_UX220_.jpg","Morgan Freeman":"https://m.media-amazon.com/images/M/MV5BNzExODU5YjktYmJlZC00YzllLWE0MWEtZTBlYmZkMGM0MTExXkEyXkFqcGc@._V1_UX220_.jpg","Morgane Polanski":"https://m.media-amazon.com/images/M/MV5BMjU2NzEyMzg1NV5BMl5BanBnXkFtZTgwMDk2NTc1MzE@._V1_UX220_.jpg","Simonetta Stefanelli":"https://m.media-amazon.com/images/M/MV5BMTQ2NjYxNzYxMl5BMl5BanBnXkFtZTcwMDA4NzkxOA@@._V1_UX220_.jpg","Amber Tamblyn":"https://m.media-amazon.com/images/M/MV5BMjhiZjIyZmItMjAzOS00MmI1LWI4ODktZDQ3MzExYWVjM2I0XkEyXkFqcGc@._V1_UX220_.jpg","John Williams":"https://upload.wikimedia.org/wikipedia/commons/a/a4/John_Williams_2024.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","J. K. Simmons":"https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5b/JK_Simmons_at_the_2024_Toronto_International_Film_Festival_%28cropped%29.jpg/330px-JK_Simmons_at_the_2024_Toronto_International_Film_Festival_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Donald Wolfit":"https://m.media-amazon.com/images/M/MV5BMjAyNDgwNjYzNV5BMl5BanBnXkFtZTcwNzE2NzcwOA@@._V1_UX220_.jpg","Pupella Maggio":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f3/Pupella_Maggio_-_fotografia_di_Augusto_De_Luca.jpg/330px-Pupella_Maggio_-_fotografia_di_Augusto_De_Luca.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Lloyd Ingraham":"https://m.media-amazon.com/images/M/MV5BNTBkM2ZhZTMtZjM3Yy00NTU0LTk1ODAtOTY3NTFlYmEzNmNiXkEyXkFqcGc@._V1_UX220_.jpg","Grace Kelly":"https://m.media-amazon.com/images/M/MV5BMGU3YzE0YWUtYzlkMy00MmNmLThjM2UtNTEzY2RmNmM5NjU1XkEyXkFqcGc@._V1_UX220_.jpg","Almira Sessions":"https://m.media-amazon.com/images/M/MV5BMWJjMzlhNmYtZGYyOC00NTE5LWI0NzctZmQ5NWYzMjU4YWQ2XkEyXkFqcGc@._V1_UX220_.jpg","Courtney Gains":"https://m.media-amazon.com/images/M/MV5BMTYwMjEwOTI5OV5BMl5BanBnXkFtZTgwOTQ0OTkyMzI@._V1_UX220_.jpg","Movies and shows to celebrate the holiday season":"","Joi Lansing":"https://m.media-amazon.com/images/M/MV5BMTk0ODkxMTI2M15BMl5BanBnXkFtZTcwNzg1ODExOA@@._V1_UX220_.jpg","Gero Camilo":"https://m.media-amazon.com/images/M/MV5BMTUyOTk5NzYxN15BMl5BanBnXkFtZTgwNjMxMTA1ODE@._V1_UX220_.jpg","Leandro Firmino":"https://m.media-amazon.com/images/M/MV5BMTQ5MjM3ODIyM15BMl5BanBnXkFtZTcwNTMzNDY3Mw@@._V1_UX220_.jpg","Giuliana Lojodice":"","Kevin Corrigan":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Kevin_Corrigan_2017.jpg/330px-Kevin_Corrigan_2017.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Park Jae-woong":"https://m.media-amazon.com/images/M/MV5BYjljNjBlNmEtOTQwNS00N2E1LWI1NzYtYTE5YWU4YWEyM2JjXkEyXkFqcGc@._V1_UX220_.jpg","Paul Sorvino":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/94/Paul_Sorvino_Shankbone_2010_NYC.jpg/330px-Paul_Sorvino_Shankbone_2010_NYC.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Patricia Clarkson":"https://m.media-amazon.com/images/M/MV5BMTgyMjI2MjY1NV5BMl5BanBnXkFtZTcwODUyNjkxMw@@._V1_UX220_.jpg","Randy Brooks":"https://m.media-amazon.com/images/M/MV5BMzQ0NDgwNTI4M15BMl5BanBnXkFtZTcwNzAwNDEwOA@@._V1_UX220_.jpg","Alexandra Rapaport":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Alexandra_Rapaport_2015-12-08_001_%28cropped%29.jpg/330px-Alexandra_Rapaport_2015-12-08_001_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Russell Crowe":"https://m.media-amazon.com/images/M/MV5BMTQyMTExNTMxOF5BMl5BanBnXkFtZTcwNDg1NzkzNw@@._V1_UX220_.jpg","Lurene Tuttle":"https://m.media-amazon.com/images/M/MV5BMjAxNzcyMzkzMV5BMl5BanBnXkFtZTcwOTE4OTQzOA@@._V1_UX220_.jpg","Tip Tipping":"https://m.media-amazon.com/images/M/MV5BZDgxOWY1ZmYtODE1ZS00Y2Q0LWE4YmMtMzcxMjkyMWM3NjY3XkEyXkFqcGc@._V1_UX220_.jpg","Paolo Stoppa":"https://m.media-amazon.com/images/M/MV5BODQzMjY2ZDItNDM2NC00NWNhLTgyZDgtNzMwZmMwYTc2ZWQxXkEyXkFqcGc@._V1_UX220_.jpg","Henry Jones":"https://m.media-amazon.com/images/M/MV5BMTU4MDE4Mjk5NF5BMl5BanBnXkFtZTcwMTY3MjYxOA@@._V1_UX220_.jpg","Scott Glenn":"https://m.media-amazon.com/images/M/MV5BMTU3NzAwMzE1OF5BMl5BanBnXkFtZTYwMjkzOTY0._V1_UX220_.jpg","Frank O\u0027Connor":"https://m.media-amazon.com/images/M/MV5BNTdkODk2NGUtMzQ4Yy00ZTBhLWE5MmEtZDU1ZjAwOGQ2Njc0XkEyXkFqcGc@._V1_UX220_.jpg","Doug Hutchison":"https://m.media-amazon.com/images/M/MV5BMTc0NzkwNTY1N15BMl5BanBnXkFtZTcwOTkzNDcwMg@@._V1_UX220_.jpg","Paul McCrane":"https://m.media-amazon.com/images/M/MV5BMTI2Mjc1NzExN15BMl5BanBnXkFtZTYwNjUzMzQz._V1_UX220_.jpg","Amer El-Erwadi":"https://m.media-amazon.com/images/M/MV5BN2JiZGMzMjItMjcwYi00YWYzLWExZDYtZDZmMjM1ZmJlZDIwXkEyXkFqcGc@._V1_UX220_.jpg","Agnes Moorehead":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Agnes_Moorehead%2C_1951.jpg/330px-Agnes_Moorehead%2C_1951.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Francis Compton":"https://m.media-amazon.com/images/M/MV5BOWQzMzBiNTItYzZkNi00OTBjLTgxNDAtMDc0YmNiZDZiMzVhXkEyXkFqcGc@._V1_UX220_.jpg","Sachio Sakai":"","Giannina Facio":"https://m.media-amazon.com/images/M/MV5BMTU4OTE3OTg3MF5BMl5BanBnXkFtZTYwMzU4Mzcz._V1_UX220_.jpg","Øyvind Hagen-Traberg":"","David Bailie":"https://m.media-amazon.com/images/M/MV5BYjk2MjQ5ODQtNTlmOS00NDZlLWEzZjItMWY5OGYyOTdhZTBhXkEyXkFqcGc@._V1_UX220_.jpg","Arnold Schwarzenegger":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Cástulo Guerra":"https://m.media-amazon.com/images/M/MV5BMjE5NTUxNzc2MV5BMl5BanBnXkFtZTcwNTQzODEzMQ@@._V1_UX220_.jpg","Erik von Detten":"https://m.media-amazon.com/images/M/MV5BMjAzMzMxOTgxMl5BMl5BanBnXkFtZTcwOTUzMjkyMQ@@._V1_UX220_.jpg","Michael Sheard":"https://m.media-amazon.com/images/M/MV5BMTAxNTUwODk5MjVeQTJeQWpwZ15BbWU3MDEyNzM5MTg@._V1_UX220_.jpg","Jock Stein":"https://m.media-amazon.com/images/M/MV5BNGQ1ZmNlYzctNzcxZC00MDQ2LWE3YTAtNTE1ZDEzODk1MTVhXkEyXkFqcGc@._V1_UX220_.jpg","Charles Scorsese":"https://m.media-amazon.com/images/M/MV5BMTcyNDA4Nzk3N15BMl5BanBnXkFtZTcwNDYzMjMxMw@@._V1_UX220_.jpg","Henry Fonda":"https://m.media-amazon.com/images/M/MV5BOTEwNjQ2ODQ4Nl5BMl5BanBnXkFtZTYwMzEwMTM2._V1_UX220_.jpg","Julie Dreyfus":"https://m.media-amazon.com/images/M/MV5BMTc0ODg5MTUwMF5BMl5BanBnXkFtZTYwOTc5MDU1._V1_UX220_.jpg","Tony Burton":"https://m.media-amazon.com/images/M/MV5BMTEwMDY1NTEzNjJeQTJeQWpwZ15BbWU3MDY0MTA0MDg@._V1_UX220_.jpg","Robert Taylor":"https://m.media-amazon.com/images/M/MV5BMTQyMzU3YjQtOTIzYS00MWUwLTkxNDItMjUyNjRiOThkZDIyXkEyXkFqcGc@._V1_UX220_.jpg","Eva Marie Saint":"https://m.media-amazon.com/images/M/MV5BYWE4ZDMyN2UtNjdlMC00YzcyLWIxMTItMmVjYjFlNWFkY2UyXkEyXkFqcGc@._V1_UX220_.jpg","Don Rickles":"https://m.media-amazon.com/images/M/MV5BMTY0NTk1NzY1M15BMl5BanBnXkFtZTcwNjk4NDMwNA@@._V1_UX220_.jpg","Grégoire Oestermann":"https://m.media-amazon.com/images/M/MV5BNTYxZmU5ZjItOTgwMi00MzE0LTgwMWMtNjU3ODY0MjM5ZmZlXkEyXkFqcGc@._V1_UX220_.jpg","Jim Carrey":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Jennifer Connelly":"https://m.media-amazon.com/images/M/MV5BNGMwYmU3MTAtYjcyOC00NGMzLTgzYzItMTc4YzQwNzNhYjRmXkEyXkFqcGc@._V1_UX220_.jpg","Joel McCrary":"https://m.media-amazon.com/images/M/MV5BNTY0MjgyMzgtY2U2OS00NDM2LTk4NTktMzI5OWFjZTc4NDNlXkEyXkFqcGc@._V1_UX220_.jpg","Joe Morton":"https://m.media-amazon.com/images/M/MV5BMTQ1MjYwMTQ2MF5BMl5BanBnXkFtZTgwNzI4MTA0NDE@._V1_UX220_.jpg","Sean Lawlor":"https://m.media-amazon.com/images/M/MV5BMjE5MTM4NTQ3OF5BMl5BanBnXkFtZTcwMTI3MzYyMQ@@._V1_UX220_.jpg","David Lee Smith":"https://m.media-amazon.com/images/M/MV5BMTc1MDQwODYwNF5BMl5BanBnXkFtZTcwMDU4NzAzMQ@@._V1_UX220_.jpg","Amerigo Fontani":"https://m.media-amazon.com/images/M/MV5BMjM1ODMzMTgwMV5BMl5BanBnXkFtZTgwNjkzODUzNzE@._V1_UX220_.jpg","Richmond Arquette":"https://m.media-amazon.com/images/M/MV5BMjM1NDgxOTQwM15BMl5BanBnXkFtZTgwNzEyNjg4MDE@._V1_UX220_.jpg","Babs Olusanmokun":"https://m.media-amazon.com/images/M/MV5BM2YwNDk5NmUtNzM0NS00NDc0LTkxMmEtMGU4NGFiMmE2ZDU4XkEyXkFqcGc@._V1_CR25,4,421,631_.jpg","Edward Platt":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Edward_Platt_in_The_Rebel_Set_%281959%29.jpg/330px-Edward_Platt_in_The_Rebel_Set_%281959%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Rudy Bond":"https://m.media-amazon.com/images/M/MV5BZDNlZWQzOTQtZTAxNy00NjUxLWIzN2MtMDVlN2RlMzNlYzY0XkEyXkFqcGc@._V1_UX220_.jpg","Marcel Dalio":"https://m.media-amazon.com/images/M/MV5BMjIyODk3OTIyOF5BMl5BanBnXkFtZTcwNDMwMjgwOA@@._V1_UX220_.jpg","Ellen Greene":"https://m.media-amazon.com/images/M/MV5BODdhYTNhNDQtZDM2My00MjkwLWJlNTItZjNhNzYyMGJjM2U1XkEyXkFqcGc@._V1_UX220_.jpg","Sam Anderson":"https://upload.wikimedia.org/wikipedia/commons/f/fb/Sam_Anderson_cropped2.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Giustino Durano":"","Maggie Gyllenhaal":"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b5/Maggie_Gyllenhaal_at_the_83rd_Venice_International_Film_Festival.jpg/330px-Maggie_Gyllenhaal_at_the_83rd_Venice_International_Film_Festival.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Conrado San Martín":"https://m.media-amazon.com/images/M/MV5BMWJmMDkwZDctNGYyYy00ZjZlLWE0MmQtZDVjYzhlNDNjM2YyXkEyXkFqcGc@._V1_UX220_.jpg","Ernie Sabella":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/80/Ernie_Sabella.jpg/330px-Ernie_Sabella.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Theodor Loos":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Theodor_Loos_1920_by_Alexander_Binder.jpg/330px-Theodor_Loos_1920_by_Alexander_Binder.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Curt Bois":"https://upload.wikimedia.org/wikipedia/commons/a/a8/Curt_Bois_im_Schiller-Theater_-_cropped.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Hannah Gross":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/49/Hannah_Gross_in_Little_Cabbage.jpg/330px-Hannah_Gross_in_Little_Cabbage.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Anthony Perkins":"https://m.media-amazon.com/images/M/MV5BZDkzNjU1OGUtMzFkYi00Yjg4LWIxMDYtYWQyNDY0N2UxNTYzXkEyXkFqcGc@._V1_UX220_.jpg","Ken Yasuda":"https://m.media-amazon.com/images/M/MV5BMjAxMDA2NDA5OF5BMl5BanBnXkFtZTgwNzA0NDE2MjE@._V1_UX220_.jpg","Hugh Jackman":"https://m.media-amazon.com/images/M/MV5BNDExMzIzNjk3Nl5BMl5BanBnXkFtZTcwOTE4NDU5OA@@._V1_UX220_.jpg","Jodie Foster":"https://m.media-amazon.com/images/M/MV5BMTM3MjgyOTQwNF5BMl5BanBnXkFtZTcwMDczMzEwNA@@._V1_UX220_.jpg","Mahershala Ali":"https://m.media-amazon.com/images/M/MV5BMzBhZTM4ZTMtYzYwMi00ZGQwLTljNDEtZTVlNjYwYTZiODEzXkEyXkFqcGc@._V1_UX220_.jpg","Helena Cihelníková":"","Max Kasch":"https://m.media-amazon.com/images/M/MV5BMTczMjcyNDY1OV5BMl5BanBnXkFtZTYwNTUxNzY3._V1_UX220_.jpg","Frank Puglia":"https://m.media-amazon.com/images/M/MV5BNjAxNmNlZGUtMDZiZi00NzZjLWI1ZDgtNmRkMGQ0YTYwZTJlXkEyXkFqcGc@._V1_UX220_.jpg","Tsutomu Yamazaki":"https://m.media-amazon.com/images/M/MV5BOWQ2OWMyZjktY2UwZi00Njg2LThlZDEtODI5YWQxZjAxNzNkXkEyXkFqcGc@._V1_UX220_.jpg","Arndt Schwering-Sohnrey":"https://m.media-amazon.com/images/M/MV5BMTUwNjY4MTQ3NV5BMl5BanBnXkFtZTcwNDA0OTY3Mg@@._V1_UX220_.jpg","François Bureloup":"","Garrick Hagon":"https://m.media-amazon.com/images/M/MV5BMjA4Njk1ODY5OF5BMl5BanBnXkFtZTgwODcxNzAzMTE@._V1_UX220_.jpg","Tim Allen":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Jack Thibeau":"https://m.media-amazon.com/images/M/MV5BZWI3NTY2YzktNTdlMC00NGE5LWIzMjgtZWMzNzhhZDRmM2Q1XkEyXkFqcGc@._V1_UX220_.jpg","Jean Hagen":"https://m.media-amazon.com/images/M/MV5BMjA5MjMwMjQxNV5BMl5BanBnXkFtZTcwMjY2MzYwOA@@._V1_UX220_.jpg","Thomas Bo Larsen":"https://m.media-amazon.com/images/M/MV5BMTYyODM1NjAxMV5BMl5BanBnXkFtZTcwMzkwNTM4Nw@@._V1_UX220_.jpg","Carrie Louise Putrello":"","Ron Perkins":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Seán McGinley":"https://m.media-amazon.com/images/M/MV5BNjJjYjlhZTktMzk4MC00ZGYyLWEyMTYtODUwMzJiNjg2ZTllXkEyXkFqcGc@._V1_CR782,63,699,1049_.jpg","John C. McGinley":"https://m.media-amazon.com/images/M/MV5BNjJjYjlhZTktMzk4MC00ZGYyLWEyMTYtODUwMzJiNjg2ZTllXkEyXkFqcGc@._V1_CR782,63,699,1049_.jpg","Mark Matheisen":"https://m.media-amazon.com/images/M/MV5BYzQyZTg0M2YtNzBmNS00ZDEyLWJlNzQtNDBmMWM1ZDE3NjVmXkEyXkFqcGc@._V1_UX220_.jpg","Ian McDiarmid":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1f/Ian_McDiarmid_Photo_Op_GalaxyCon_Richmond_2024.jpg/330px-Ian_McDiarmid_Photo_Op_GalaxyCon_Richmond_2024.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Henry Daniell":"https://m.media-amazon.com/images/M/MV5BMTYxNDk5NzQ1OF5BMl5BanBnXkFtZTcwNTg5MjgwOA@@._V1_UX220_.jpg","Cecil R. Reynolds":"https://upload.wikimedia.org/wikipedia/commons/9/99/Cecil_Reynolds.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Alec Guinness":"https://m.media-amazon.com/images/M/MV5BMTUyMjgzMjczOF5BMl5BanBnXkFtZTgwNzcyMzQyNDM@._V1_UX220_.jpg","Aldo Giuffrè":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/d8/AldoGiuffre.jpg/330px-AldoGiuffre.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Billy Zane":"https://m.media-amazon.com/images/M/MV5BMTI5NzA2NTE0NF5BMl5BanBnXkFtZTcwNzAxMTUxMw@@._V1_UX220_.jpg","Zora Kerova":"https://m.media-amazon.com/images/M/MV5BMjM1OGY4ZmMtODM2Ni00YWE1LThmY2UtMWQ1NzQwZTJlMTQ4XkEyXkFqcGc@._V1_UX220_.jpg","Stephen Baldwin":"https://m.media-amazon.com/images/M/MV5BMTIyOTA4OTc5MF5BMl5BanBnXkFtZTcwOTQ3ODE5MQ@@._V1_UX220_.jpg","Ben Burtt":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fb/Ben_Burtt_Celebration_Europe_II.jpg/330px-Ben_Burtt_Celebration_Europe_II.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Kyōko Kagawa":"https://m.media-amazon.com/images/M/MV5BMjUwZWNlYWEtY2JjZS00MzdhLWJlNTgtNjkzMTFkYmM2NjA1XkEyXkFqcGc@._V1_UX220_.jpg","George Lynn":"https://m.media-amazon.com/images/M/MV5BNTIzNjMyOTU0Nl5BMl5BanBnXkFtZTYwNTEwMjky._V1_UX220_.jpg","Ian Wolfe":"","Vito Scotti":"https://m.media-amazon.com/images/M/MV5BMTY4MzMwOTU3Ml5BMl5BanBnXkFtZTcwNTE0MzkxOA@@._V1_UX220_.jpg","David Steen":"https://m.media-amazon.com/images/M/MV5BYmVlOTUyOGQtMTU4NC00ZGQ2LWIzY2UtOGUxNTRhMjQ1YTEyXkEyXkFqcGc@._V1_UX220_.jpg","Bill Murdoch":"https://m.media-amazon.com/images/M/MV5BMTg5MDgyMTAzMV5BMl5BanBnXkFtZTcwMjMyOTQzMQ@@._V1_UX220_.jpg","Edward Norton":"https://m.media-amazon.com/images/M/MV5BMTYwNjQ5MTI1NF5BMl5BanBnXkFtZTcwMzU5MTI2Mw@@._V1_UX220_.jpg","Choi Min-sik":"https://m.media-amazon.com/images/M/MV5BYTFjZDU0MzUtZTg4Ny00YmQ5LTk0NmYtZDFhYjliNzUyMjFlXkEyXkFqcGc@._V1_UX220_.jpg","Mel Gibson":"https://m.media-amazon.com/images/M/MV5BNTUzOTMwNTM0OV5BMl5BanBnXkFtZTcwNDQwMTUxMw@@._V1_UX220_.jpg","Keiko Tsushima":"https://m.media-amazon.com/images/M/MV5BZGYxNzc5NmUtNjA5Ny00YmZkLTkyNTctMTRhZjEzOGIwZGE4XkEyXkFqcGc@._V1_UX220_.jpg","Jodi Bianca Wise":"https://m.media-amazon.com/images/M/MV5BZGZhODU3ODYtMThmMC00MGI3LTg0ZTAtZjZiYTY0NjE1OWMzXkEyXkFqcGc@._V1_CR140,1,1985,2978_.jpg","Daniel Kash":"https://m.media-amazon.com/images/M/MV5BNTE0NGIzNzEtMWJjNC00ZDFjLWJjOTItMDBhMjc4YWI5MzA1XkEyXkFqcGc@._V1_CR600,1,2399,3599_.jpg","Peter Jackson":"https://m.media-amazon.com/images/M/MV5BNTk2MzA0ZDAtMTI0Yy00NzU2LTgyYmUtMDRlOGFmYjM3NzJhXkEyXkFqcGc@._V1_UX220_.jpg","Liubomiras Laucevičius":"https://m.media-amazon.com/images/M/MV5BZmRmZDFjZGEtZjliOC00NjNjLTlhMmEtNmFkZDM0MjM5ZjJiXkEyXkFqcGc@._V1_UX220_.jpg","Ronan Vibert":"https://m.media-amazon.com/images/M/MV5BNjg5MTQ4MGMtMjNhOS00N2M3LWIxYTQtNmQ5MTNlMGZjZjE0XkEyXkFqcGc@._V1_UX220_.jpg","Ray Liotta":"https://m.media-amazon.com/images/M/MV5BMTU3NzM5MjUwMF5BMl5BanBnXkFtZTYwNDM2NDky._V1_UX220_.jpg","Audrey Fleurot":"https://m.media-amazon.com/images/M/MV5BMTYzNjA3ODAyOF5BMl5BanBnXkFtZTcwMTMwMDYxNw@@._V1_UX220_.jpg","Amandla Stenberg":"https://m.media-amazon.com/images/M/MV5BOWEwZDNiNjAtMjJkZi00MmMzLTgxNGQtOTVjOWVlNzc4NzEyXkEyXkFqcGc@._V1_UX220_.jpg","Ralph Meeker":"https://m.media-amazon.com/images/M/MV5BNDUyMTg5MjA2MF5BMl5BanBnXkFtZTcwNzUxMjMxOA@@._V1_UX220_.jpg","Nathan Fillion":"https://m.media-amazon.com/images/M/MV5BYmNjNzQ3NTAtNjgzOS00MjI4LTk5ZmMtMWU2MDAwN2U3N2YxXkEyXkFqcGc@._V1_UX220_.jpg","Joe Pantoliano":"https://m.media-amazon.com/images/M/MV5BNWI1ZmMyZTgtYWVlNy00YWFmLTkyYWEtOWQ2Njc4OGRlZTdmXkEyXkFqcGc@._V1_UX220_.jpg","Zazie Beetz":"https://m.media-amazon.com/images/M/MV5BMDdlNjNkZTAtNWQ0Ny00ZDdiLWJlM2EtYzYxMjMyY2U2MjgxXkEyXkFqcGc@._V1_CR119,0,666,999_.jpg","Martin Boserup":"","Daniel Sunjata":"https://m.media-amazon.com/images/M/MV5BN2ZmYTA2MWYtNThmNS00YmIwLTliN2YtZmE3NDVmNzE0YzA0XkEyXkFqcGc@._V1_UX220_.jpg","Bruce Cohen":"https://m.media-amazon.com/images/M/MV5BMjk2NjIwMjE1OF5BMl5BanBnXkFtZTgwMTAyMDA3MTE@._V1_UX220_.jpg","Raymond Bailey":"https://m.media-amazon.com/images/M/MV5BMTQzNzYyOTI1OV5BMl5BanBnXkFtZTcwOTQ1NTUxOA@@._V1_UX220_.jpg","Omid Djalili":"https://m.media-amazon.com/images/M/MV5BNTM1NDQyOGEtZTY4Ni00OTIzLTgwNGEtNTI3YzZlZWQwMzdkXkEyXkFqcGc@._V1_UX220_.jpg","Richard Schiff":"https://m.media-amazon.com/images/M/MV5BMTM0MDE5MzIwNF5BMl5BanBnXkFtZTYwNjgzMDI0._V1_UX220_.jpg","Charly Hübner":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Charly_Huebner_2015-02-17_%28cropped%29.jpg/330px-Charly_Huebner_2015-02-17_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Morgana King":"https://m.media-amazon.com/images/M/MV5BODg5OTAxNDQzMl5BMl5BanBnXkFtZTgwOTM3ODIxNjM@._V1_UX220_.jpg","Jason Marin":"https://m.media-amazon.com/images/M/MV5BY2JjOGRkZjItNzZkOS00YTdjLWE3ZGEtOGQ0ZjYxYTMyY2U0XkEyXkFqcGc@._V1_UX220_.jpg","Elizabeth McGovern":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1b/Elizabeth_McGovern_at_September_2025_Downton_Abbey_The_Grand_Finale_Premiere_in_New_York_%28cropped%29.jpg/330px-Elizabeth_McGovern_at_September_2025_Downton_Abbey_The_Grand_Finale_Premiere_in_New_York_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Ji Dae-han":"https://m.media-amazon.com/images/M/MV5BYWFkYWE0N2YtOWZkMy00MmJkLWFiNjMtY2NjOWZiYmRjNTkxXkEyXkFqcGc@._V1_UX220_.jpg","Jaime Camil":"https://m.media-amazon.com/images/M/MV5BMjA0OTM1MjA1M15BMl5BanBnXkFtZTcwMzc0MzY1Mw@@._V1_UX220_.jpg","James B. Harris":"https://m.media-amazon.com/images/M/MV5BZmM4YjgzNTgtZjc5Yy00NTJhLTg2YTgtYzVlOTU0MDdiNDIzXkEyXkFqcGc@._V1_UX220_.jpg","Allison Janney":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Robert Harper":"https://m.media-amazon.com/images/M/MV5BMjEwNDgzODE0Ml5BMl5BanBnXkFtZTcwMjUwMzcyMQ@@._V1_UX220_.jpg","Paul Stewart":"https://m.media-amazon.com/images/M/MV5BMTgwMjUyMjU5OV5BMl5BanBnXkFtZTcwMjM5NDYwOA@@._V1_UX220_.jpg","Paulette Goddard":"https://m.media-amazon.com/images/M/MV5BY2NlNGYyODUtZGJiZi00YmUxLTlhM2MtYjI3NjgzZDZhNGJhXkEyXkFqcGc@._V1_UX220_.jpg","Ray Walker":"https://m.media-amazon.com/images/M/MV5BYTVlMGJlM2YtYWJlOC00MWI3LTllZmYtYWYzNGE3NGMyOTAzXkEyXkFqcGc@._V1_UX220_.jpg","Oliver Reed":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/05/Oliver_Reed_1968_recropped.jpg/330px-Oliver_Reed_1968_recropped.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","John Cazale":"https://m.media-amazon.com/images/M/MV5BMTUzMTM1MjI5NV5BMl5BanBnXkFtZTcwMTM5NTM1Mw@@._V1_UX220_.jpg","Jeffrey Jones":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Jeffrey_Jones.jpg/330px-Jeffrey_Jones.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Rita Moreno":"https://m.media-amazon.com/images/M/MV5BMTkyMzI4ODExM15BMl5BanBnXkFtZTcwNjkzNDEzNw@@._V1_UX220_.jpg","Billy Dee Williams":"https://m.media-amazon.com/images/M/MV5BNDI4MDQ2NTUzNV5BMl5BanBnXkFtZTYwNjA4NzUz._V1_UX220_.jpg","Creighton Hale":"https://m.media-amazon.com/images/M/MV5BZTdlYzU3MjktZmYzNi00NzJkLWI1ZWMtZjA0MjVhMmQ1NmMzXkEyXkFqcGc@._V1_UX220_.jpg","Dana Gourrier":"https://m.media-amazon.com/images/M/MV5BNDQwOTk4NjI5MV5BMl5BanBnXkFtZTgwODY2NzIyNzE@._V1_UX220_.jpg","J. Robert Spencer":"https://m.media-amazon.com/images/M/MV5BZTllY2NmZmItNjlmMC00ZTZkLWE4NDYtZTgxOGViM2I0MmI4XkEyXkFqcGc@._V1_UX220_.jpg","Joe Turkel":"https://m.media-amazon.com/images/M/MV5BMTM0Njk5MTk4Ml5BMl5BanBnXkFtZTcwODk4NDIwNA@@._V1_UX220_.jpg","Jakob Højlev Jørgensen":"https://m.media-amazon.com/images/M/MV5BNTE3ZWZiZmQtOTVmZi00MmMzLTgzYzYtYTk1MGI5NDI0YjRlXkEyXkFqcGc@._V1_UX220_.jpg","Robert Wahlberg":"https://m.media-amazon.com/images/M/MV5BMTU0MTQ4OTMyMV5BMl5BanBnXkFtZTcwMTQxOTY1NA@@._V1_UX220_.jpg","Antonella Attili":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c4/Antonella_Attili.jpg/330px-Antonella_Attili.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","David Prowse":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/David_Prowse_2013.jpg/330px-David_Prowse_2013.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Richard Frank":"https://m.media-amazon.com/images/M/MV5BMTI1NTM4ODA0OV5BMl5BanBnXkFtZTYwODMxMjQ0._V1_UX220_.jpg","Uwe Ochsenknecht":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/42/MJK_32960_Uwe_Ochsenknecht_%28Medienboard-Party_2019%29.jpg/330px-MJK_32960_Uwe_Ochsenknecht_%28Medienboard-Party_2019%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Lawrence Tierney":"https://m.media-amazon.com/images/M/MV5BMTgxNDI2MDY3NF5BMl5BanBnXkFtZTcwOTM1NzQyOA@@._V1_UX220_.jpg","Kang Hye-jung":"https://upload.wikimedia.org/wikipedia/commons/8/8a/Kang_Hye-jung_%282012%2C_cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Kei Satō":"https://m.media-amazon.com/images/M/MV5BNDZkMzlmOWItOWQ3Zi00ODcwLWFlMDQtYzk1YTU0NmRmNWRjXkEyXkFqcGc@._V1_UX220_.jpg","Frank Vincent":"https://m.media-amazon.com/images/M/MV5BMTQ4ODM3ODA3N15BMl5BanBnXkFtZTYwNzg1ODQ1._V1_UX220_.jpg","Omi Vaidya":"https://m.media-amazon.com/images/M/MV5BNjE2MjYzMjg0NV5BMl5BanBnXkFtZTcwMTYwNzMxOA@@._V1_UX220_.jpg","Robert Parrish":"https://m.media-amazon.com/images/M/MV5BNDYwYWQxZGQtZmExMC00MjYzLWI0MDEtZGMwYzE5NGY1N2U2XkEyXkFqcGc@._V1_UX220_.jpg","Sean Gullette":"https://m.media-amazon.com/images/M/MV5BMDM4YWQ0ZTUtNmZhNC00OGUwLWI5NmQtOTU0NTBiMDg1NDcyXkEyXkFqcGc@._V1_CR158,98,2025,3038_.jpg","Harry Northup":"https://m.media-amazon.com/images/M/MV5BMTIzNTE1ODQ5MV5BMl5BanBnXkFtZTcwMTcwNzMzMQ@@._V1_UX220_.jpg","David Hemmings":"https://thumb.wikimedia.org/wikipedia/commons/thumb/2/2f/Profondo_rosso_%281975%29_David_Hemmings_%282%29_%28cropped%29.png/330px-Profondo_rosso_%281975%29_David_Hemmings_%282%29_%28cropped%29.png?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","James Harvey Ward":"https://m.media-amazon.com/images/M/MV5BZWRkYzdhMTMtNjA2ZC00ZWJlLTk1MDItYzcyNGQ3MWUwM2I0XkEyXkFqcGc@._V1_UX220_.jpg","Lake Bell":"https://m.media-amazon.com/images/M/MV5BZGRiMjk4MGQtNWMyNS00MTMzLTg1M2MtNjFhOWMxM2IyM2ZlXkEyXkFqcGc@._V1_UX220_.jpg","Pat Flaherty":"https://m.media-amazon.com/images/M/MV5BMTcwMjY2NjY0NV5BMl5BanBnXkFtZTYwODQzMzky._V1_UX220_.jpg","Kaoru Kobayashi":"https://m.media-amazon.com/images/M/MV5BMjA0MTI2MzQ1Ml5BMl5BanBnXkFtZTcwODcxMTA3Nw@@._V1_UX220_.jpg","Judith Evelyn":"https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0b/Judith_Evelyn_%281941%29.jpg/330px-Judith_Evelyn_%281941%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Dan Green":"https://m.media-amazon.com/images/M/MV5BZWFmNmQ1MzktZmUzMC00YWUxLTlkNDYtMTkwYTAzNjVmMTE1XkEyXkFqcGc@._V1_UX220_.jpg","Thomas Thieme":"","Julian Arahanga":"https://m.media-amazon.com/images/M/MV5BZDA0MjQ4MTgtN2M0My00YTVmLTgxODYtMzg0ZjIwZjE1OTNkXkEyXkFqcGc@._V1_CR1,3,1063,1595_.jpg","Joseph Gordon-Levitt":"https://m.media-amazon.com/images/M/MV5BMTY3NTk0NDI3Ml5BMl5BanBnXkFtZTgwNDA3NjY0MjE@._V1_UX220_.jpg","Roberto Benigni":"https://m.media-amazon.com/images/M/MV5BMTUwMzI1Nzg5NF5BMl5BanBnXkFtZTYwODU5NjYz._V1_UX220_.jpg","Cheech Marin":"https://m.media-amazon.com/images/M/MV5BMTQyODU1ODEzOF5BMl5BanBnXkFtZTYwMzkwODY1._V1_UX220_.jpg","Edison Chen":"https://m.media-amazon.com/images/M/MV5BMTI4ODA3ODkwOV5BMl5BanBnXkFtZTcwNTUzODIzMQ@@._V1_UX220_.jpg","Masaki Terasoma":"","Bryan Callen":"https://m.media-amazon.com/images/M/MV5BNzQzNWUyYmEtNDZmNC00NGZlLTliZDgtYjhkZWZmOTY0MjUyXkEyXkFqcGc@._V1_UX220_.jpg","Emily Hahn":"https://m.media-amazon.com/images/M/MV5BMzYyYTdhMjQtYTVkNy00NmI3LWEzODUtNmFlOTYyYWYzZjUwXkEyXkFqcGc@._V1_UX220_.jpg","Francesca De Sapio":"https://m.media-amazon.com/images/M/MV5BNzFkZWE5N2QtMzQwNS00ZTNhLTkzMWYtMDNjNzllNzllMWIyXkEyXkFqcGc@._V1_UX220_.jpg","Jeong E-suh":"https://m.media-amazon.com/images/M/MV5BOTE3NjY1MjQtY2FlNS00NTA1LTgwZDQtMjdhYzRlNDdjMmFiXkEyXkFqcGc@._V1_UX220_.jpg","Christine Estabrook":"https://m.media-amazon.com/images/M/MV5BYTczODNlNTctOTU1ZC00MmFjLWI0ZDItODczOTNmMWEzY2RhXkEyXkFqcGc@._V1_UX220_.jpg","Taylor Geare":"https://m.media-amazon.com/images/M/MV5BNTBjMDgyMDgtMjE5Yi00OTExLWIwYjQtOTllNGU5ZDI4YzdhXkEyXkFqcGc@._V1_CR152,155,1816,2725_.jpg","Giovanni Ribisi":"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f1/Giovanni_Ribisi_at_the_2026_Toronto_International_Film_Festival_%28cropped%29.jpg/330px-Giovanni_Ribisi_at_the_2026_Toronto_International_Film_Festival_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Takako Fuji":"https://m.media-amazon.com/images/M/MV5BMzMxNzEwOTg4NV5BMl5BanBnXkFtZTcwNDAxMTQyOA@@._V1_UX220_.jpg","John Hurt":"https://m.media-amazon.com/images/M/MV5BMTM1NTgyMTAyOV5BMl5BanBnXkFtZTcwMTE4MjQwNA@@._V1_UX220_.jpg","Jessica Chastain":"https://m.media-amazon.com/images/M/MV5BMTU1MDM5NjczOF5BMl5BanBnXkFtZTcwOTY2MDE4OA@@._V1_UX220_.jpg","Joachim Bernhard":"https://m.media-amazon.com/images/M/MV5BMjIyMTcyMzM4N15BMl5BanBnXkFtZTcwMTg0MTkzNQ@@._V1_UX220_.jpg","Javed Jaffrey":"https://m.media-amazon.com/images/M/MV5BMTRjZmZlZDctYTBkNy00ZjcwLWFiZWMtYWNjMmJiMDY2YWQ2XkEyXkFqcGc@._V1_UX220_.jpg","Gwyneth Paltrow":"https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c5/Gwyneth_Paltrow_-_Marty_Supreme.jpg/330px-Gwyneth_Paltrow_-_Marty_Supreme.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Carrie-Anne Moss":"https://m.media-amazon.com/images/M/MV5BMTYxMjgwNzEwOF5BMl5BanBnXkFtZTcwNTQ0NzI5Ng@@._V1_UX220_.jpg","Thomas Kretschmann":"https://m.media-amazon.com/images/M/MV5BMTY1Njc5MzE1OF5BMl5BanBnXkFtZTcwMTc1NDM4Nw@@._V1_UX220_.jpg","Robert Guillaume":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/18/Robert_Guillaume_%281980%29.jpg/330px-Robert_Guillaume_%281980%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Oh Dal-su":"https://m.media-amazon.com/images/M/MV5BMjE3Nzg1NjUwOF5BMl5BanBnXkFtZTgwMzUzMTE0MjE@._V1_UX220_.jpg","Aleksey Kravchenko":"https://m.media-amazon.com/images/M/MV5BMjIyODk0OTIzMF5BMl5BanBnXkFtZTgwNTM4MTI2MTE@._V1_UX220_.jpg","Herbert Knaup":"https://m.media-amazon.com/images/M/MV5BZGM2Y2M2ODMtMWNmYS00M2E4LWFmMzEtOWViMmJiYmU4MjI1XkEyXkFqcGc@._V1_UX220_.jpg","Yō Ōizumi":"https://m.media-amazon.com/images/M/MV5BMjljMWI2YzktYjRiZS00ZGFlLThhOTUtZWM3NTA3MjBhNzQ1XkEyXkFqcGc@._V1_UX220_.jpg","Ned Bellamy":"https://m.media-amazon.com/images/M/MV5BMjAwNzc1NjM0OF5BMl5BanBnXkFtZTcwMTU2NzYzMQ@@._V1_UX220_.jpg","Bryan Pringle":"https://m.media-amazon.com/images/M/MV5BMDFiMjhlNTEtNjQ1Yy00NjhhLThkYjEtNGVkMDA0Y2M3ZDE2XkEyXkFqcGc@._V1_UX220_.jpg","Nicolas Cage":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Karel Effa":"https://m.media-amazon.com/images/M/MV5BMjRmNTEzMDEtN2NiNi00MThlLWI5OWYtOWQyMDM0MmI2ZjkxXkEyXkFqcGc@._V1_UX220_.jpg","Henry Wilcoxon":"https://m.media-amazon.com/images/M/MV5BYTIwZDgzNzUtZjRiYS00YzJmLTk2MWMtMGZlMThlOGU4MDdmXkEyXkFqcGc@._V1_UX220_.jpg","Harry Sinclair":"https://m.media-amazon.com/images/M/MV5BMTU2MTM3MDk5NV5BMl5BanBnXkFtZTYwMzUyODI0._V1_UX220_.jpg","Anna Faris":"https://m.media-amazon.com/images/M/MV5BMjA5MTY5NjMyMF5BMl5BanBnXkFtZTcwNjM0NTI4Mw@@._V1_UX220_.jpg","Mone Kamishiraishi":"https://m.media-amazon.com/images/M/MV5BNjVjMDg1YmQtNDIxMC00ZTI5LTk4ZWEtMTgxNTVmMTMwNTdmXkEyXkFqcGc@._V1_UX220_.jpg","Ben Shenkman":"https://m.media-amazon.com/images/M/MV5BOTc4Nzg4OTQ1NV5BMl5BanBnXkFtZTcwOTU4NDMwNw@@._V1_UX220_.jpg","Jeff Bergman":"https://m.media-amazon.com/images/M/MV5BOTA0NGE2ZGItMzJlOC00N2FkLTk0MzgtOGJjZjIzZDFhODMwXkEyXkFqcGc@._V1_UX220_.jpg","Philip Tonge":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9c/Philip_Tonge.jpg/330px-Philip_Tonge.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Donna Reed":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Donna_Reed_From_Here_to_Eternity.jpg/330px-Donna_Reed_From_Here_to_Eternity.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Una O\u0027Connor":"https://m.media-amazon.com/images/M/MV5BMzA3MjAwNTU2OF5BMl5BanBnXkFtZTcwMTkzODMxOA@@._V1_UX220_.jpg","Charles Chaplin":"https://m.media-amazon.com/images/M/MV5BNDcwMDc0ODAzOF5BMl5BanBnXkFtZTgwNTY2OTI1MDE@._V1_UX220_.jpg","Kathryn Crosby":"https://m.media-amazon.com/images/M/MV5BMTgwOTY0NjAxMV5BMl5BanBnXkFtZTcwODYzNDQyNA@@._V1_UX220_.jpg","Tom Berenger":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4a/Tom_Berenger_2019.jpg/330px-Tom_Berenger_2019.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Frank Wolff":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/Frank_Wolff_-_Death_Walks_on_High_Heels_%281971%29.jpg/330px-Frank_Wolff_-_Death_Walks_on_High_Heels_%281971%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jessie Royce Landis":"https://m.media-amazon.com/images/M/MV5BMTYwMDQ2MjIwNF5BMl5BanBnXkFtZTcwMDg1ODExOA@@._V1_UX220_.jpg","Bronagh Gallagher":"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/10/Bronagh_Gallagher.jpg/330px-Bronagh_Gallagher.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","David Aston":"https://m.media-amazon.com/images/M/MV5BMjA2Njc4Nzk2OV5BMl5BanBnXkFtZTcwMjExODIwOA@@._V1_UX220_.jpg","Rebecca Hall":"https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/RebeccaHall-byPhilipRomano.jpg/330px-RebeccaHall-byPhilipRomano.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Martin Cavina":"https://m.media-amazon.com/images/M/MV5BMTA5MTIwNDIyNTNeQTJeQWpwZ15BbWU2MDk0MzczMw@@._V1_UX220_.jpg","Bill Weston":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Ayano Shiraishi":"","Richard Sammel":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Harry Fowler":"https://m.media-amazon.com/images/M/MV5BYjUyOWE5M2UtYTM4OS00YjE5LThkZjktZjVmOTA2ZTlhNjFmXkEyXkFqcGc@._V1_UX220_.jpg","Crispin Freeman":"https://m.media-amazon.com/images/M/MV5BMjI1Mzg3Mzg0OV5BMl5BanBnXkFtZTcwNjEyNzQwOA@@._V1_UX220_.jpg","Aidan Gillen":"https://m.media-amazon.com/images/M/MV5BMjMwNzE4MzMxNl5BMl5BanBnXkFtZTgwOTYwMTEyMDE@._V1_UX220_.jpg","E. G. Marshall":"https://m.media-amazon.com/images/M/MV5BMGFhMTc5NTMtNTMxZS00NzhiLWFmMWUtN2I3OTNmZjhlYjU0XkEyXkFqcGc@._V1_UX220_.jpg","Tyler Long":"","Kareena Kapoor":"https://upload.wikimedia.org/wikipedia/commons/2/29/Kareena_Kapoor_Khan_in_2023_%281%29_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail_unscaled","Aamir Khan":"https://m.media-amazon.com/images/M/MV5BMjAwMjk3NDUzN15BMl5BanBnXkFtZTcwNjI4MTY0NA@@._V1_UX220_.jpg","Frank Senger":"https://m.media-amazon.com/images/M/MV5BMTM1Njk4NTEyOV5BMl5BanBnXkFtZTYwNDI2Mzgy._V1_UX220_.jpg","Park Seo-joon":"https://m.media-amazon.com/images/M/MV5BODkwYTM2MTktYzgzOC00M2ViLTliNTctZmU3MzgzZmMyOWE3XkEyXkFqcGc@._V1_UX220_.jpg","Collette Wolfe":"https://m.media-amazon.com/images/M/MV5BMjIwMDc5Mzk5MV5BMl5BanBnXkFtZTcwMjMzMTUxMw@@._V1_UX220_.jpg","Wayne Morris":"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8a/Wayne_Morris_%281948%29.jpg/330px-Wayne_Morris_%281948%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Cyd Charisse":"https://m.media-amazon.com/images/M/MV5BZWY3MWU5NTMtN2UzZi00Y2IxLWI0NmMtMTY0NWExMjYxNjVkXkEyXkFqcGc@._V1_UX220_.jpg","Joséphine de Meaux":"","Jack Nicholson":"https://m.media-amazon.com/images/M/MV5BMTQ3OTY0ODk0M15BMl5BanBnXkFtZTYwNzE4Njc4._V1_UX220_.jpg","Brad Dourif":"https://m.media-amazon.com/images/M/MV5BMTYxNTA2MDExOF5BMl5BanBnXkFtZTcwNDE0MDAxMw@@._V1_UX220_.jpg","Arthur Kennedy":"https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/Brandon_deWilde_Arthur_Kennedy_Stage_67_1966.JPG/330px-Brandon_deWilde_Arthur_Kennedy_Stage_67_1966.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Samuel L. Jackson":"https://m.media-amazon.com/images/M/MV5BMTQ1NTQwMTYxNl5BMl5BanBnXkFtZTYwMjA1MzY1._V1_UX220_.jpg","Peter Lorre":"https://m.media-amazon.com/images/M/MV5BY2UwNmNjMjYtOWU2YS00MmU2LWEzZDktMmQwYzFmM2I0YTcxXkEyXkFqcGc@._V1_UX220_.jpg","Conan O\u0027Brien":"https://m.media-amazon.com/images/M/MV5BMTMyMTAwMzQ0NF5BMl5BanBnXkFtZTcwNzM5MTU5MQ@@._V1_UX220_.jpg","Jack Webb":"https://m.media-amazon.com/images/M/MV5BZGRmZmQ2YTktNTU3Ni00MjdhLWI1NGItY2ViNDNkNzhlNzIzXkEyXkFqcGc@._V1_UX220_.jpg","Alexis Arquette":"https://m.media-amazon.com/images/M/MV5BMTIwNDQ4NDgxNF5BMl5BanBnXkFtZTcwMzQ3MDA2MQ@@._V1_UX220_.jpg","Meat Loaf Aday":"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7e/Meatloaf_1971_%28cropped%29.JPG/330px-Meatloaf_1971_%28cropped%29.JPG?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Roberta Lena":"https://m.media-amazon.com/images/M/MV5BMTU3ODcwNGItMzFkOS00ZmI1LWIyY2YtYWEwZmI5YTNhNGRjXkEyXkFqcGc@._V1_UX220_.jpg","Henry Bergman":"https://m.media-amazon.com/images/M/MV5BODU1YmU5OTQtM2E4NS00ZDQ5LThhZTUtZjEzMzBlZTJmMjJmXkEyXkFqcGc@._V1_UX220_.jpg","Tom Sizemore":"https://m.media-amazon.com/images/M/MV5BNjA3NjA0MzIwOV5BMl5BanBnXkFtZTYwNzk5NDE1._V1_UX220_.jpg","Takehiko Ono":"https://m.media-amazon.com/images/M/MV5BMTk2MDY2NTA3Ml5BMl5BanBnXkFtZTgwNzMzMTc1MDE@._V1_UX220_.jpg","Karl Elzer":"https://m.media-amazon.com/images/M/MV5BNGFlYTk5YTQtZWI5YS00MjBmLTg0ZGMtYTcwM2JlZjcxY2EwXkEyXkFqcGc@._V1_UX220_.jpg","Tom McCall":"https://m.media-amazon.com/images/M/MV5BYjhkMDE0ODctZTY1Ny00Y2IzLThkNGYtMjJiN2YyYmI0YjAxXkEyXkFqcGc@._V1_UX220_.jpg","Mark Ruffalo":"https://m.media-amazon.com/images/M/MV5BM2JiYzA0ZGItNmFhYy00MjIyLWEwN2QtMzRmNDUyNjNiZjBiXkEyXkFqcGc@._V1_UX220_.jpg","Christine Ebersole":"https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a6/Christine_Ebersole_Is_This_Thing_On-02_%28cropped%29.jpg/330px-Christine_Ebersole_Is_This_Thing_On-02_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Colin Kenny":"https://m.media-amazon.com/images/M/MV5BMTE0NmM2MzItZDE4OS00YzE5LThiYjItY2FmNjhkNzc2NzlkXkEyXkFqcGc@._V1_UX220_.jpg","Yoo Yeon-seok":"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6b/Yoo_Yeon-seok_-_Bean_Pole_catalogue_2015_Spring-Summer_02_%28cropped%29.jpg/330px-Yoo_Yeon-seok_-_Bean_Pole_catalogue_2015_Spring-Summer_02_%28cropped%29.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Eugenie Bondurant":"https://m.media-amazon.com/images/M/MV5BNzE1NzNhYzUtM2Y3My00ZmUzLThjZDQtZDYzMDI4OTNjOTlmXkEyXkFqcGc@._V1_CR192,0,473,709_.jpg","John Travolta":"https://m.media-amazon.com/images/M/MV5BNWUyNDZiMjItMjQzMy00YmQyLTliOTYtOGRkYzNhZTk5NDBiXkEyXkFqcGc@._V1_UX220_.jpg","Ted Knight":"https://m.media-amazon.com/images/M/MV5BMTY2NTczNTQ0M15BMl5BanBnXkFtZTcwNTkyMzYwOA@@._V1_UX220_.jpg","Gene Kelly":"https://m.media-amazon.com/images/M/MV5BMGRjYTg5OGItYTFjZC00ZjU2LWI0NzgtYzFlZjYxYmUzMDkwXkEyXkFqcGc@._V1_UX220_.jpg","Antonio Casale":"https://m.media-amazon.com/images/M/MV5BYWVhMDRiYTYtZDRiOC00NzFjLTlmMGMtODU1MzU2ZDhiNDdlXkEyXkFqcGc@._V1_UX220_.jpg","Nathaniel Lees":"https://m.media-amazon.com/images/M/MV5BMjE4MzY2MTM3MF5BMl5BanBnXkFtZTYwMzI4MDg3._V1_UX220_.jpg","James Cosmo":"https://m.media-amazon.com/images/M/MV5BMzE4MDUzMzgyNl5BMl5BanBnXkFtZTcwNjgwNDcyMQ@@._V1_UX220_.jpg","Jacques Perrin":"https://m.media-amazon.com/images/M/MV5BMTMwMzMzNDA3Nl5BMl5BanBnXkFtZTYwMzMwODc1._V1_UX220_.jpg","Chris Evans":"https://m.media-amazon.com/images/M/MV5BNzQ0YWM1ODEtZDFkYy00MGJhLTkwZDUtMzVkZjljODU3ZTRmXkEyXkFqcGc@._V1_UX220_.jpg","Diane Kruger":"https://m.media-amazon.com/images/M/MV5BMTM3MzY0Nzk2Ml5BMl5BanBnXkFtZTcwODQ0MTMyMw@@._V1_UX220_.jpg","Anthony Gonzalez":"https://m.media-amazon.com/images/M/MV5BOGJjNjhhMzktZmE5Yy00Zjg1LWI3YWUtNzc5Njg3ZjM1ZDM2XkEyXkFqcGc@._V1_UX220_.jpg","Bret McKenzie":"https://m.media-amazon.com/images/M/MV5BMTM5OTMwMTU3OF5BMl5BanBnXkFtZTcwNTM1OTQwNw@@._V1_UX220_.jpg","Kim Novak":"https://m.media-amazon.com/images/M/MV5BNWIxY2Y1NzYtZDFhZi00OGUyLThkMWItMTQ1ZjlkODA3ODQ2XkEyXkFqcGc@._V1_UX220_.jpg","Takashi Shimura":"https://m.media-amazon.com/images/M/MV5BMTUyNjY0ODYyMV5BMl5BanBnXkFtZTcwMDg0MTc4Ng@@._V1_UX220_.jpg","Jean-François Cayrey":"","Mark Ivanir":"https://thumb.wikimedia.org/wikipedia/commons/thumb/4/43/Mark_Ivanir_1.jpg/330px-Mark_Ivanir_1.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","David Bowie":"https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e8/David-Bowie_Chicago_2002-08-08_photoby_Adam-Bielawski-cropped.jpg/330px-David-Bowie_Chicago_2002-08-08_photoby_Adam-Bielawski-cropped.jpg?utm_source=en.wikipedia.org\u0026utm_campaign=api\u0026utm_content=thumbnail","Jack Bowden":"https://m.media-amazon.com/images/M/MV5BODFmNWMyMmQtNjFmNS00NTQxLTliYTEtY2E5NGExN2Q3N2M4XkEyXkFqcGc@._V1_UX220_.jpg","Billy Smith":"https://m.media-amazon.com/images/M/MV5BNjg2MThmMjktYjNlMS00ZWViLTlmNzctNmRkMGNmNDZlNWQxXkEyXkFqcGc@._V1_UX220_.jpg"};

const DEFAULT_MOVIES = RAW_TOP_100.map((m) => {
  const [rank, title, originalTitle, year, duration, imdb, country, genres, director, lang] = m;
  const poster = IMDB_POSTERS[String(rank)] || "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80";
  const banner = poster.replace("_V1_UX500_", "_V1_UX1200_");
  const castArr = IMDB_CAST_DATA[String(rank)];
  const castList = (castArr && castArr.length) ? castArr : [{ name: director, role: "Yönetmen / Oyuncu" }];
  return {
    id: rank,
    rank,
    imdbId: "",
    slug: slugify(originalTitle || title),
    title,
    originalTitle,
    year,
    duration,
    imdb,
    quality: "1080p FHD",
    lang,
    country,
    genres,
    director,
    cast: castList,
    banner,
    poster,
    summary: `IMDb Top 100 listesinde #${rank} sırada yer alan, ${director} yönetmenliğindeki ${year} yapımı efsanevi ${genres.join(', ').toLowerCase()} filmi "${title}" (${originalTitle}).`,
    featured: rank <= 5,
    trending: rank <= 12,
    editorPick: rank <= 20,
    sources: []
  };
});

function getMovies() {
  const ver = localStorage.getItem('cine_db_version');
  const stored = localStorage.getItem('cine_movies_db');
  if (ver !== DB_VERSION || !stored) {
    let merged = DEFAULT_MOVIES;
    if (stored) {
      try {
        const oldMovies = JSON.parse(stored);
        if (Array.isArray(oldMovies)) {
          const oldMap = new Map(oldMovies.map(m => [m.id, m]));
          const customAdded = oldMovies.filter(m => m && m.id > 1000000);
          const updatedDefaults = DEFAULT_MOVIES.map(def => {
            const prev = oldMap.get(def.id);
            if (!prev) return def;
            const customSources = Array.isArray(prev.sources) ? prev.sources.filter(s => s && s.embed) : [];
            return { ...def, sources: customSources };
          });
          merged = [...customAdded, ...updatedDefaults];
        }
      } catch (e) {}
    }
    localStorage.setItem('cine_db_version', DB_VERSION);
    localStorage.setItem('cine_movies_db', JSON.stringify(merged));
    return merged;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return DEFAULT_MOVIES;
  }
}

function saveMovies(movies, skipRemoteSync = false) {
  localStorage.setItem('cine_db_version', DB_VERSION);
  localStorage.setItem('cine_movies_db', JSON.stringify(movies));
  if (!skipRemoteSync) {
    syncMoviesToSupabase(movies);
  }
}

let MOVIES = getMovies();

const SYNC_MOVIE_ID = -999001;

function buildMovieSyncPayload(movies) {
  const defMap = new Map(DEFAULT_MOVIES.map(m => [m.id, m]));
  const presentIds = new Set(movies.map(m => m.id));
  const deleted = DEFAULT_MOVIES.filter(d => !presentIds.has(d.id)).map(d => d.id);
  const custom = movies.filter(m => m && m.id > 1000000);
  const edits = {};

  movies.forEach(m => {
    const def = defMap.get(m.id);
    if (!def) return;
    const customSources = Array.isArray(m.sources) ? m.sources.filter(s => s && s.embed) : [];
    const castChanged = JSON.stringify(m.cast || []) !== JSON.stringify(def.cast || []);
    const metaChanged =
      m.title !== def.title ||
      m.originalTitle !== def.originalTitle ||
      m.year !== def.year ||
      m.duration !== def.duration ||
      Number(m.imdb) !== Number(def.imdb) ||
      m.quality !== def.quality ||
      m.lang !== def.lang ||
      m.director !== def.director ||
      m.poster !== def.poster ||
      m.summary !== def.summary ||
      JSON.stringify(m.genres || []) !== JSON.stringify(def.genres || []);

    if (customSources.length || castChanged || metaChanged) {
      const entry = {};
      if (customSources.length) entry.sources = customSources;
      if (castChanged) entry.cast = m.cast || [];
      if (metaChanged) {
        entry.title = m.title;
        entry.originalTitle = m.originalTitle;
        entry.slug = m.slug;
        entry.year = m.year;
        entry.duration = m.duration;
        entry.imdb = m.imdb;
        entry.quality = m.quality;
        entry.lang = m.lang;
        entry.genres = m.genres;
        entry.director = m.director;
        entry.poster = m.poster;
        entry.summary = m.summary;
      }
      edits[String(m.id)] = entry;
    }
  });

  return { v: 1, deleted, custom, edits };
}

function applyMovieSyncPayload(payload) {
  if (!payload || typeof payload !== 'object') return false;
  const deletedSet = new Set(Array.isArray(payload.deleted) ? payload.deleted : []);
  const edits = payload.edits || {};
  const custom = Array.isArray(payload.custom) ? payload.custom : [];

  const updatedDefaults = DEFAULT_MOVIES
    .filter(d => !deletedSet.has(d.id))
    .map(def => {
      const ed = edits[String(def.id)];
      return ed ? { ...def, ...ed } : def;
    });

  const merged = [...custom, ...updatedDefaults];
  const prevStr = localStorage.getItem('cine_movies_db');
  const nextStr = JSON.stringify(merged);
  MOVIES = merged;
  if (prevStr !== nextStr) {
    saveMovies(merged, true);
    if (typeof window.onMoviesSynced === 'function') window.onMoviesSynced(MOVIES);
    return true;
  }
  return false;
}

async function syncMoviesToSupabase(movies) {
  if (!sbClient || !isAdmin()) return;
  try {
    const { data: { session } } = await sbClient.auth.getSession();
    if (!session || !session.user) return;
    const payload = buildMovieSyncPayload(movies);
    await sbClient.from('comments').insert([{
      movie_id: SYNC_MOVIE_ID,
      user_id: session.user.id,
      author: '__CINE_SYNC__',
      content: JSON.stringify(payload),
      is_spoiler: false
    }]);
  } catch (err) {
    console.warn('Supabase senkronizasyon hatası:', err);
  }
}

async function syncMoviesFromSupabase() {
  if (!sbClient) return;
  try {
    const { data, error } = await sbClient
      .from('comments')
      .select('content')
      .eq('movie_id', SYNC_MOVIE_ID)
      .order('id', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (!error && data && data.content) {
      const parsed = JSON.parse(data.content);
      applyMovieSyncPayload(parsed);
    }
  } catch (err) {
    console.warn('Supabase veri çekme hatası:', err);
  }
}

// --- SUPABASE ÜYELİK VERİTABANI YAPILANDIRMASI ---
// Supabase projenizdeki Project URL ve Anon Public Key değerlerini buraya girin:
const SUPABASE_URL = 'https://rouiptpnolskibqcudfs.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_Az0UDzjjnKBJ8U3FnSTRlQ_G7VdyUvB';

let sbClient = null;
if (typeof window !== 'undefined' && window.supabase && SUPABASE_URL && SUPABASE_ANON_KEY) {
  sbClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
}

// --- ÜYELİK SİSTEMİ ---
const ADMIN_ACCOUNT = {
  name: "CinePalto Admin",
  email: "admin@cinepalto.com",
  role: "admin",
  isLoggedIn: true
};

function getCurrentUser() {
  const u = localStorage.getItem('cine_user');
  if (!u) {
    if (sbClient) return { name: "Misafir", email: "", role: "user", isLoggedIn: false };
    localStorage.setItem('cine_user', JSON.stringify(ADMIN_ACCOUNT));
    return ADMIN_ACCOUNT;
  }
  try {
    return JSON.parse(u);
  } catch (e) {
    return ADMIN_ACCOUNT;
  }
}

function isOwnerAdminAccount(name, email) {
  const n = String(name || '').trim().toLowerCase();
  const e = String(email || '').trim().toLowerCase();
  return e === 'admin@cinepalto.com' || e === 'beratakkurt346@gmail.com' || n === 'cinepalto';
}

function isAdmin() {
  const user = getCurrentUser();
  return user && user.isLoggedIn && (user.role === 'admin' || isOwnerAdminAccount(user.name, user.email));
}

function requireAdmin() {
  if (!isAdmin()) {
    showToast('Bu işlem sadece admin üyeliği ile yapılabilir.', 'error');
    return false;
  }
  return true;
}

async function syncSupabaseSession() {
  if (!sbClient) return;
  try {
    const { data: { session } } = await sbClient.auth.getSession();
    if (session && session.user) {
      const uid = session.user.id;
      const { data: prof } = await sbClient.from('profiles').select('name, email, role').eq('id', uid).maybeSingle();
      const resolvedName = (prof && prof.name) || session.user.user_metadata?.name || session.user.email.split('@')[0];
      const userObj = {
        id: uid,
        name: resolvedName,
        email: session.user.email,
        role: ((prof && prof.role === 'admin') || isOwnerAdminAccount(resolvedName, session.user.email)) ? 'admin' : 'user',
        isLoggedIn: true
      };
      localStorage.setItem('cine_user', JSON.stringify(userObj));
      renderAuthHeader();
      if (typeof window.onAuthSynced === 'function') window.onAuthSynced(userObj);
    } else {
      const guest = { name: "Misafir", email: "", role: "user", isLoggedIn: false };
      localStorage.setItem('cine_user', JSON.stringify(guest));
      renderAuthHeader();
      if (typeof window.onAuthSynced === 'function') window.onAuthSynced(guest);
    }
  } catch (err) {
    console.warn('Supabase oturum senkronizasyonu:', err);
  }
}

async function logoutUser() {
  if (sbClient) {
    try { await sbClient.auth.signOut(); } catch (e) {}
  }
  const guest = { name: "Misafir", email: "", role: "user", isLoggedIn: false };
  localStorage.setItem('cine_user', JSON.stringify(guest));
  closeMovieFormModal();
  closeAddPlayerModal();
  closeAdminCastModal();
  renderAuthHeader();
  if (typeof window.onAuthSynced === 'function') window.onAuthSynced(guest);
  showToast("Başarıyla çıkış yapıldı.", "info");
}

function getRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem('cine_users_db') || '[]');
  } catch (e) {
    return [];
  }
}

function saveRegisteredUsers(users) {
  localStorage.setItem('cine_users_db', JSON.stringify(users));
}

async function loginUserAccount(identifier, password) {
  const cleanId = (identifier || '').trim();
  const cleanLower = cleanId.toLowerCase();

  if (!cleanId || !password) {
    showToast("Lütfen e-posta/kullanıcı adı ve şifre girin.", "error");
    return;
  }

  if (sbClient) {
    const loginBtn = document.querySelector('#authLoginForm button[type="submit"]');
    const oldBtnText = loginBtn ? loginBtn.textContent : '';
    if (loginBtn) {
      loginBtn.disabled = true;
      loginBtn.textContent = 'Giriş yapılıyor...';
    }
    try {
      let emailToLogin = cleanLower;
      if (!cleanLower.includes('@')) {
        if (cleanLower === 'admin') {
          emailToLogin = 'admin@cinepalto.com';
        } else if (cleanLower === 'cinepalto') {
          emailToLogin = 'beratakkurt346@gmail.com';
        } else {
          const { data: prof, error: profErr } = await sbClient
            .from('profiles')
            .select('email')
            .ilike('name', cleanId)
            .limit(1)
            .maybeSingle();
          if (profErr || !prof || !prof.email) {
            showToast("Bu kullanıcı adı (ID) ile kayıtlı üye bulunamadı!", "error");
            return;
          }
          emailToLogin = prof.email;
        }
      }

      const { data, error } = await sbClient.auth.signInWithPassword({ email: emailToLogin, password });
      if (error) {
        showToast("Giriş başarısız: " + error.message, "error");
        return;
      }

      const u = data.user;
      const resolvedName = u.user_metadata?.name || (cleanLower === 'cinepalto' ? 'cinepalto' : u.email.split('@')[0]);
      const userObj = {
        id: u.id,
        name: resolvedName,
        email: u.email,
        role: isOwnerAdminAccount(resolvedName, u.email) ? 'admin' : 'user',
        isLoggedIn: true
      };
      localStorage.setItem('cine_user', JSON.stringify(userObj));
      closeLoginModal();
      renderAuthHeader();
      if (typeof window.onAuthSynced === 'function') window.onAuthSynced(userObj);
      showToast("Başarıyla giriş yapıldı!", "success");

      // Profil rolünü arka planda sessizce doğrula
      sbClient.from('profiles').select('name, role').eq('id', u.id).maybeSingle().then(({ data: prof }) => {
        if (prof) {
          const updated = {
            ...userObj,
            name: prof.name || userObj.name,
            role: (prof.role === 'admin' || isOwnerAdminAccount(prof.name, u.email)) ? 'admin' : 'user'
          };
          localStorage.setItem('cine_user', JSON.stringify(updated));
          renderAuthHeader();
          if (typeof window.onAuthSynced === 'function') window.onAuthSynced(updated);
        }
      });
      return;
    } finally {
      if (loginBtn) {
        loginBtn.disabled = false;
        loginBtn.textContent = oldBtnText || 'Giriş Yap';
      }
    }
  }

  const users = getRegisteredUsers();
  const existing = users.find(u => u.email.toLowerCase() === cleanLower || u.name.toLowerCase() === cleanLower);

  let user;
  if (cleanLower.includes("admin") || cleanLower === "admin@cinepalto.com") {
    user = {
      name: "CinePalto Admin",
      email: cleanLower.includes('@') ? cleanLower : "admin@cinepalto.com",
      role: "admin",
      isLoggedIn: true
    };
  } else if (existing) {
    if (existing.password !== password) {
      showToast("Hatalı şifre! Lütfen tekrar deneyin.", "error");
      return;
    }
    user = {
      name: existing.name,
      email: existing.email,
      role: isOwnerAdminAccount(existing.name, existing.email) ? "admin" : (existing.role || "user"),
      isLoggedIn: true
    };
  } else {
    user = {
      name: cleanLower.includes('@') ? cleanLower.split('@')[0] : cleanId,
      email: cleanLower.includes('@') ? cleanLower : `${cleanLower}@cinepalto.com`,
      role: "user",
      isLoggedIn: true
    };
  }

  localStorage.setItem('cine_user', JSON.stringify(user));
  showToast(`Hoş geldiniz, ${user.name}!`, "success", true);
  location.reload();
}

async function registerUserAccount(name, email, password, passwordConfirm) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!cleanName || !cleanEmail || !password) {
    showToast("Lütfen tüm alanları doldurun.", "error");
    return;
  }
  if (password.length < 6) {
    showToast("Şifre en az 6 karakter olmalıdır.", "error");
    return;
  }
  if (password !== passwordConfirm) {
    showToast("Şifreler birbiriyle eşleşmiyor!", "error");
    return;
  }

  if (sbClient) {
    const { data, error } = await sbClient.auth.signUp({
      email: cleanEmail,
      password,
      options: { data: { name: cleanName } }
    });
    if (error) {
      showToast("Kayıt başarısız: " + error.message, "error");
      return;
    }
    if (data.session) {
      await syncSupabaseSession();
      showToast(`Üyeliğiniz oluşturuldu! Hoş geldiniz, ${cleanName}!`, "success", true);
      location.reload();
    } else {
      showToast("Kayıt başarılı! E-posta adresinizdeki doğrulama linkini onaylayın.", "success");
      switchAuthTab('login');
    }
    return;
  }

  const users = getRegisteredUsers();
  if (users.some(u => u.email.toLowerCase() === cleanEmail) || cleanEmail === "admin@cinepalto.com") {
    showToast("Bu e-posta ile zaten üyelik mevcut. Giriş yapın.", "error");
    switchAuthTab('login');
    return;
  }

  const newUser = { name: cleanName, email: cleanEmail, password, role: "user" };
  users.push(newUser);
  saveRegisteredUsers(users);

  localStorage.setItem('cine_user', JSON.stringify({
    name: newUser.name,
    email: newUser.email,
    role: "user",
    isLoggedIn: true
  }));

  showToast(`Üyeliğiniz oluşturuldu! Hoş geldiniz, ${newUser.name}!`, "success", true);
  location.reload();
}

// --- OTOMATİK KAYBOLAN BİLDİRİM (TOAST) SİSTEMİ ---
function showToast(message, type = 'info', persistAfterReload = false) {
  if (persistAfterReload) {
    try { sessionStorage.setItem('cine_toast', JSON.stringify({ message, type })); } catch (e) {}
    return;
  }
  if (typeof document === 'undefined' || !document.body) return;

  let container = document.getElementById('cineToastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'cineToastContainer';
    container.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:99999;display:flex;flex-direction:column;gap:8px;pointer-events:none;max-width:340px;';
    document.body.appendChild(container);
  }

  const borderCol = type === 'error' ? '#ef4444' : (type === 'success' ? '#22c55e' : 'var(--ac)');
  const toast = document.createElement('div');
  toast.style.cssText = `background:var(--card);color:var(--tx);border:1px solid var(--line);border-left:4px solid ${borderCol};padding:12px 16px;border-radius:10px;font-size:13.5px;font-weight:600;box-shadow:0 10px 28px rgba(0,0,0,0.55);opacity:0;transform:translateY(10px);transition:opacity 0.22s ease,transform 0.22s ease;pointer-events:none;`;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
  });

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => { toast.remove(); }, 250);
  }, 2800);
}

if (typeof window !== 'undefined') {
  window.alert = function (msg) { showToast(String(msg || ''), 'info'); };
}

// Tema Yönetimi
function initTheme() {
  const saved = localStorage.getItem('cine_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', saved);
  const btn = document.getElementById('themeBtn');
  if (btn) {
    btn.innerHTML = saved === 'dark' ? '🌙' : '☀️';
    btn.onclick = () => {
      const cur = document.documentElement.getAttribute('data-theme');
      const next = cur === 'dark' ? 'light' : 'dark';
      document.documentElement.setAttribute('data-theme', next);
      localStorage.setItem('cine_theme', next);
      btn.innerHTML = next === 'dark' ? '🌙' : '☀️';
    };
  }
}

// İzleme Listesi
function getWatchlist() {
  try {
    return JSON.parse(localStorage.getItem('cine_watchlist') || '[]');
  } catch (e) {
    return [];
  }
}

function isInWatchlist(id) {
  return getWatchlist().includes(Number(id));
}

function toggleWatchlist(id) {
  id = Number(id);
  let list = getWatchlist();
  if (list.includes(id)) {
    list = list.filter(x => x !== id);
  } else {
    list.push(id);
  }
  localStorage.setItem('cine_watchlist', JSON.stringify(list));
  return list.includes(id);
}

// Film Kartı HTML Şablonu (Tüm kapaklarda standart düzen: sol üst IMDb, sağ üst dil, sol alt 1080p/720p, sağ alt yıl)
function renderMovieCard(movie) {
  const isYerli = (movie.lang || '').includes("Yerli");
  const langText = isYerli ? "YERLİ" : "ALTYAZI";

  const qualityLabel = (movie.quality || '1080p').replace(/\s*(Full\s*HD|FHD|HD|SD)/gi, '').trim();
  const movieUrl = getMovieUrl(movie);

  return `
    <article class="movie-card" data-movie-id="${movie.id}">
      <div class="movie-poster">
        <img src="${movie.poster}" alt="${movie.title}" loading="lazy" referrerpolicy="no-referrer">
        <span class="badge badge-top-left gold"><span style="color:#111">★</span> ${Number(movie.imdb).toFixed(1)}</span>
        <span class="badge badge-top-right red">${langText}</span>
        <span class="badge badge-bottom-left" style="background:rgba(0,0,0,.85);color:#fff">${qualityLabel}</span>
        <span class="badge badge-bottom-right gold" style="font-size:11px;font-weight:800;letter-spacing:0.5px">${movie.year}</span>
        <a href="${movieUrl}" class="movie-overlay-play" aria-label="${movie.title} izle">
          <div class="play-circle">▶</div>
        </a>
      </div>
      <div class="movie-info">
        <a href="${movieUrl}">
          <h3 class="movie-title" title="${movie.title}">${movie.title}</h3>
        </a>
        <div class="movie-meta">
          <span>${formatDuration(movie.duration)}</span>
          <span style="color:var(--mut);font-weight:600">${movie.genres[0]}</span>
        </div>
      </div>
    </article>
  `;
}

// Canlı Arama
function initLiveSearch() {
  const input = document.getElementById('q');
  const dropdown = document.getElementById('searchDropdown');
  const clrBtn = document.getElementById('searchClrBtn');
  if (!input || !dropdown) return;

  function doSearch() {
    const val = input.value.trim().toLowerCase();
    if (clrBtn) clrBtn.style.display = val ? 'flex' : 'none';

    if (val.length < 2) {
      dropdown.style.display = 'none';
      dropdown.innerHTML = '';
      return;
    }

    const matches = MOVIES.filter(m =>
      m.title.toLowerCase().includes(val) ||
      (m.originalTitle || '').toLowerCase().includes(val) ||
      m.genres.some(g => g.toLowerCase().includes(val)) ||
      (m.director || '').toLowerCase().includes(val)
    );

    if (matches.length === 0) {
      dropdown.innerHTML = `<div style="padding:16px;text-align:center;color:var(--mut);font-size:13px">"${val}" için film bulunamadı.</div>`;
      dropdown.style.display = 'block';
      return;
    }

    dropdown.innerHTML = matches.slice(0, 6).map(m => `
      <a href="${getMovieUrl(m)}" class="search-item">
        <img src="${m.poster}" alt="${m.title}" referrerpolicy="no-referrer">
        <div>
          <b style="font-size:13.5px;color:var(--tx);display:block">${m.title}</b>
          <span style="font-size:11.5px;color:var(--mut)">${m.year} • <span style="color:#f5c518">★</span> ${Number(m.imdb).toFixed(1)} • ${m.genres.join(', ')}</span>
        </div>
      </a>
    `).join('') + `<div style="padding:10px 14px;background:var(--hover-bg);text-align:center">
      <a href="filmler.html?q=${encodeURIComponent(val)}" style="font-size:12px;color:var(--ac);font-weight:700">Tüm Sonuçları Gör (${matches.length}) →</a>
    </div>`;

    dropdown.style.display = 'block';
  }

  input.addEventListener('input', doSearch);
  input.addEventListener('focus', () => { if (input.value.trim().length >= 2) dropdown.style.display = 'block'; });

  if (clrBtn) {
    clrBtn.addEventListener('click', () => {
      input.value = '';
      clrBtn.style.display = 'none';
      dropdown.style.display = 'none';
      input.focus();
    });
  }

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrap')) {
      dropdown.style.display = 'none';
    }
  });
}

function goToRandomMovie() {
  if (!MOVIES.length) return;
  const random = MOVIES[Math.floor(Math.random() * MOVIES.length)];
  window.location.href = getMovieUrl(random);
}

// --- ÜYELİK GİRİŞİ & KAYIT MODALI ---
function switchAuthTab(tab) {
  const loginForm = document.getElementById('authLoginForm');
  const regForm = document.getElementById('authRegisterForm');
  const tabLogin = document.getElementById('tabAuthLogin');
  const tabReg = document.getElementById('tabAuthRegister');
  const titleEl = document.getElementById('authModalTitle');
  if (!loginForm || !regForm) return;

  if (tab === 'register') {
    loginForm.style.display = 'none';
    regForm.style.display = 'block';
    tabReg.style.background = 'var(--ac)';
    tabReg.style.color = '#fff';
    tabLogin.style.background = 'transparent';
    tabLogin.style.color = 'var(--mut)';
    if (titleEl) titleEl.textContent = '✨ Yeni Üyelik Oluştur';
  } else {
    regForm.style.display = 'none';
    loginForm.style.display = 'block';
    tabLogin.style.background = 'var(--ac)';
    tabLogin.style.color = '#fff';
    tabReg.style.background = 'transparent';
    tabReg.style.color = 'var(--mut)';
    if (titleEl) titleEl.textContent = '👤 Üye Girişi';
  }
}

function openLoginModal(defaultTab = 'login') {
  let modal = document.getElementById('userAuthModal');
  if (!modal) {
    const html = `
      <div id="userAuthModal" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)">
        <div style="background:var(--card);border:1px solid var(--line);border-radius:14px;width:100%;max-width:420px;padding:26px;box-shadow:var(--shadow)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px solid var(--line);padding-bottom:12px">
            <h3 id="authModalTitle" style="font-size:18px;font-weight:800;color:var(--tx)">👤 Üye Girişi</h3>
            <button onclick="closeLoginModal()" style="background:none;border:0;color:var(--mut);font-size:22px;cursor:pointer;line-height:1">×</button>
          </div>

          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--input-bg);padding:4px;border-radius:10px;border:1px solid var(--line);margin-bottom:18px">
            <button type="button" id="tabAuthLogin" onclick="switchAuthTab('login')" style="border:0;border-radius:7px;padding:8px;font-size:13px;font-weight:700;cursor:pointer;background:var(--ac);color:#fff;transition:all .15s">Giriş Yap</button>
            <button type="button" id="tabAuthRegister" onclick="switchAuthTab('register')" style="border:0;border-radius:7px;padding:8px;font-size:13px;font-weight:700;cursor:pointer;background:transparent;color:var(--mut);transition:all .15s">Üye Ol</button>
          </div>

          <form id="authLoginForm" onsubmit="event.preventDefault(); loginUserAccount(document.getElementById('login_email').value, document.getElementById('login_pass').value);">
            <div class="filter-group">
              <label>E-posta veya Kullanıcı Adı (ID)</label>
              <input type="text" id="login_email" class="form-input" required placeholder="ornek@cinepalto.com veya kullaniciadi">
            </div>
            <div class="filter-group">
              <label>Şifre</label>
              <input type="password" id="login_pass" class="form-input" required placeholder="••••••••">
            </div>
            <button type="submit" class="btn" style="width:100%;padding:10px;margin-top:6px">Giriş Yap</button>
            <p style="font-size:12px;color:var(--mut);text-align:center;margin-top:14px">
              Henüz hesabınız yok mu? <a href="javascript:void(0)" onclick="switchAuthTab('register')" style="color:var(--ac);font-weight:700">Hemen Üye Olun</a>
            </p>
          </form>

          <form id="authRegisterForm" style="display:none" onsubmit="event.preventDefault(); registerUserAccount(document.getElementById('reg_name').value, document.getElementById('reg_email').value, document.getElementById('reg_pass').value, document.getElementById('reg_pass2').value);">
            <div class="filter-group">
              <label>Kullanıcı Adı / Ad Soyad</label>
              <input type="text" id="reg_name" class="form-input" required placeholder="Örn: SinemaSever">
            </div>
            <div class="filter-group">
              <label>E-posta Adresi</label>
              <input type="email" id="reg_email" class="form-input" required placeholder="mail@ornek.com">
            </div>
            <div class="filter-group">
              <label>Şifre (En az 6 karakter)</label>
              <input type="password" id="reg_pass" class="form-input" required minlength="6" placeholder="••••••••">
            </div>
            <div class="filter-group">
              <label>Şifre Tekrar</label>
              <input type="password" id="reg_pass2" class="form-input" required minlength="6" placeholder="••••••••">
            </div>
            <button type="submit" class="btn" style="width:100%;padding:10px;margin-top:6px">Üyeliği Tamamla</button>
            <p style="font-size:12px;color:var(--mut);text-align:center;margin-top:14px">
              Zaten üye misiniz? <a href="javascript:void(0)" onclick="switchAuthTab('login')" style="color:var(--ac);font-weight:700">Giriş Yapın</a>
            </p>
          </form>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
    modal = document.getElementById('userAuthModal');
  }
  switchAuthTab(defaultTab);
  modal.style.display = 'flex';
}

function closeLoginModal() {
  const modal = document.getElementById('userAuthModal');
  if (modal) modal.style.display = 'none';
}

// --- FİLM EKLEME / DÜZENLEME MODALI (Sadece Admin Yetkisiyle Açılır) ---
async function deleteMoviePrompt(id) {
  if (!requireAdmin()) return;
  const movie = MOVIES.find(m => m.id === id);
  if (!movie) return;
  if (confirm(`"${movie.title}" filmini siteden kalıcı olarak silmek istediğinize emin misiniz?`)) {
    MOVIES = MOVIES.filter(m => m.id !== id);
    saveMovies(MOVIES, true);
    await syncMoviesToSupabase(MOVIES);
    showToast(`"${movie.title}" silindi.`, 'success', true);
    location.reload();
  }
}

function openAddMovieModal() {
  if (!requireAdmin()) return;
  openMovieFormModal();
}

function openEditMovieModal(id) {
  if (!requireAdmin()) return;
  const movie = MOVIES.find(m => m.id === id);
  if (!movie) return;
  openMovieFormModal(movie);
}

function openMovieFormModal(movie = null) {
  if (!requireAdmin()) return;
  let modal = document.getElementById('adminMovieModal');
  if (!modal) {
    const html = `
      <div id="adminMovieModal" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)">
        <div style="background:var(--card);border:1px solid var(--line);border-radius:14px;width:100%;max-width:540px;max-height:90vh;overflow-y:auto;padding:24px;box-shadow:var(--shadow)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px solid var(--line);padding-bottom:12px">
            <h3 id="admModalTitle" style="font-size:18px;font-weight:800;color:var(--tx)">⚡ Yeni Film Ekle</h3>
            <button onclick="closeMovieFormModal()" style="background:none;border:0;color:var(--mut);font-size:20px;cursor:pointer">×</button>
          </div>
          <form id="admMovieForm" onsubmit="saveMovieFormSubmit(event)">
            <input type="hidden" id="adm_movie_id">
            <div style="background:var(--input-bg);border:1px solid var(--line);border-radius:10px;padding:12px;margin-bottom:14px">
              <label style="display:block;font-size:12px;font-weight:800;color:var(--mut);margin-bottom:6px">🎬 IMDb Kodu (tt...) ile Bilgileri Otomatik Çek</label>
              <div style="display:flex;gap:8px">
                <input type="text" id="adm_imdb_tt" class="form-input" placeholder="Örn: tt1839578 veya IMDb linki" style="flex:1">
                <button type="button" id="adm_fetch_tt_btn" onclick="fetchMovieByImdbId()" class="btn" style="white-space:nowrap;padding:8px 14px;font-size:12.5px">🔍 Bilgileri Çek</button>
              </div>
            </div>
            <div class="filter-group">
              <label>Film Başlığı</label>
              <input type="text" id="adm_title" class="form-input" required placeholder="Örn: Gladyatör 2">
            </div>
            <div class="filter-group">
              <label>Orijinal Adı</label>
              <input type="text" id="adm_orig_title" class="form-input" placeholder="Örn: Gladiator II">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div class="filter-group">
                <label>Yıl</label>
                <input type="number" id="adm_year" class="form-input" required value="2024">
              </div>
              <div class="filter-group">
                <label>Süre</label>
                <input type="text" id="adm_duration" class="form-input" required placeholder="148 dk">
              </div>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div class="filter-group">
                <label>IMDb Puanı</label>
                <input type="number" step="0.1" id="adm_imdb" class="form-input" required value="8.0">
              </div>
              <div class="filter-group">
                <label>Çözünürlük (Maks. 1080p)</label>
                <select id="adm_quality" class="form-select">
                  <option value="1080p FHD">1080p Full HD</option>
                  <option value="720p HD">720p HD</option>
                  <option value="480p">480p SD</option>
                </select>
              </div>
            </div>
            <div class="filter-group">
              <label>Dil Seçeneği</label>
              <select id="adm_lang" class="form-select">
                <option value="Türkçe Altyazı">Türkçe Altyazılı</option>
                <option value="Yerli Yapım">Yerli Film (Orijinal Türkçe)</option>
              </select>
            </div>
            <div class="filter-group">
              <label>Türler (Virgülle ayırın)</label>
              <input type="text" id="adm_genres" class="form-input" placeholder="Aksiyon, Macera, Dram">
            </div>
            <div class="filter-group">
              <label>Yönetmen</label>
              <input type="text" id="adm_director" class="form-input" placeholder="Ridley Scott">
            </div>
            <div class="filter-group">
              <label>Afiş URL (Poster)</label>
              <input type="url" id="adm_poster" class="form-input" placeholder="https://..." value="https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80">
            </div>
            <div class="filter-group">
              <label>Özet</label>
              <textarea id="adm_summary" class="form-input" style="min-height:80px" placeholder="Film konusu..."></textarea>
            </div>
            <div style="border-top:1px solid var(--line);padding-top:14px;margin-top:8px">
              <div style="background:var(--input-bg);border:1px solid var(--line);border-radius:10px;padding:12px">
                <div style="font-size:12.5px;font-weight:800;color:var(--tx);margin-bottom:8px">💬 Film Embed Kodu (Altyazı / Yerli)</div>
                <div style="display:grid;grid-template-columns:1fr 120px;gap:8px;align-items:end;margin-bottom:8px">
                  <div class="filter-group" style="margin-bottom:0">
                    <label>Player</label>
                    <input type="text" id="adm_sub_player" class="form-input" value="VidMoly" placeholder="VidMoly">
                  </div>
                  <div class="filter-group" style="margin-bottom:0">
                    <label>Kalite</label>
                    <select id="adm_sub_res" class="form-select">
                      <option value="1080p">1080p</option>
                      <option value="720p">720p</option>
                      <option value="480p">480p</option>
                    </select>
                  </div>
                </div>
                <textarea id="adm_sub_embed" class="form-input" style="min-height:68px;font-family:monospace;font-size:12px" placeholder='https://... veya <iframe src="https://..."></iframe>'></textarea>
              </div>
            </div>
            <div style="display:flex;justify-content:flex-end;align-items:center;gap:10px;margin-top:16px;flex-wrap:wrap">
              <button type="button" id="adm_manage_embeds_btn" class="btn g" style="display:none;margin-right:auto">🎬 Embed Linklerini Düzenle</button>
              <button type="button" class="btn g" onclick="closeMovieFormModal()">İptal</button>
              <button type="submit" class="btn">Kaydet</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
    modal = document.getElementById('adminMovieModal');
  }

  if (movie) {
    document.getElementById('admModalTitle').textContent = `✏️ Film Düzenle: ${movie.title}`;
    document.getElementById('adm_movie_id').value = movie.id;
    document.getElementById('adm_title').value = movie.title;
    document.getElementById('adm_orig_title').value = movie.originalTitle || '';
    document.getElementById('adm_year').value = movie.year;
    document.getElementById('adm_duration').value = movie.duration;
    document.getElementById('adm_imdb').value = movie.imdb;
    document.getElementById('adm_quality').value = (movie.quality === '1080p' || movie.quality.includes('4K')) ? '1080p FHD' : movie.quality;
    document.getElementById('adm_lang').value = movie.lang;
    document.getElementById('adm_genres').value = movie.genres.join(', ');
    document.getElementById('adm_director').value = movie.director || '';
    document.getElementById('adm_poster').value = movie.poster;
    document.getElementById('adm_summary').value = movie.summary;
    const allEmbeds = (movie.sources || []).filter(s => s && s.embed);
    const subEmbed = allEmbeds.find(s => s.lang === 'altyazi' || s.lang === 'yerli' || s.lang === 'all' || !s.lang) || allEmbeds[0];
    document.getElementById('adm_sub_player').value = subEmbed ? (subEmbed.name || 'VidMoly') : 'VidMoly';
    document.getElementById('adm_sub_res').value = subEmbed ? (subEmbed.res || '1080p') : '1080p';
    document.getElementById('adm_sub_embed').value = subEmbed ? subEmbed.embed : '';
    const embBtn = document.getElementById('adm_manage_embeds_btn');
    if (embBtn) {
      embBtn.style.display = 'inline-flex';
      embBtn.onclick = () => {
        closeMovieFormModal();
        openAddPlayerModal(movie.id, 'altyazi');
      };
    }
  } else {
    document.getElementById('admModalTitle').textContent = "⚡ Yeni Film Ekle";
    document.getElementById('admMovieForm').reset();
    document.getElementById('adm_movie_id').value = '';
    _fetchedImdbCast = null;
    document.getElementById('adm_sub_player').value = 'VidMoly';
    document.getElementById('adm_poster').value = "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=600&q=80";
    const embBtn = document.getElementById('adm_manage_embeds_btn');
    if (embBtn) embBtn.style.display = 'none';
  }

  modal.style.display = 'flex';
}

function closeMovieFormModal() {
  const modal = document.getElementById('adminMovieModal');
  if (modal) modal.style.display = 'none';
}

let _fetchedImdbCast = null;

const EN_TO_TR_GENRES = {
  'Drama': 'Dram', 'Action': 'Aksiyon', 'Comedy': 'Komedi', 'Crime': 'Suç',
  'Sci-Fi': 'Bilim Kurgu', 'Science Fiction': 'Bilim Kurgu', 'Thriller': 'Gerilim',
  'Horror': 'Korku', 'Romance': 'Romantik', 'Adventure': 'Macera',
  'Animation': 'Animasyon', 'Fantasy': 'Fantastik', 'Mystery': 'Gizem',
  'Biography': 'Biyografi', 'History': 'Tarih', 'War': 'Savaş',
  'Family': 'Aile', 'Western': 'Western', 'Documentary': 'Belgesel',
  'Musical': 'Müzikal', 'Music': 'Müzik'
};

async function fetchMovieByImdbId() {
  if (!requireAdmin()) return;
  const rawInput = (document.getElementById('adm_imdb_tt')?.value || '').trim();
  const ttMatch = rawInput.match(/tt\d{5,10}/i);
  if (!ttMatch) {
    showToast('Geçerli bir IMDb kodu girin (örn: tt1839578).', 'error');
    return;
  }
  const ttId = ttMatch[0].toLowerCase();
  const btn = document.getElementById('adm_fetch_tt_btn');
  const oldText = btn ? btn.textContent : '';
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Çekiliyor...';
  }

  try {
    let trTitle = '';
    let origTitle = '';
    let year = '';
    let duration = '';
    let imdb = '';
    let genres = '';
    let director = '';
    let poster = '';
    let enPlot = '';
    let trSummary = '';
    let trWikiSlug = '';
    let actorsList = [];

    const omdbPromise = fetch(`https://www.omdbapi.com/?i=${encodeURIComponent(ttId)}&plot=short&apikey=trilogy`)
      .then(r => r.ok ? r.json() : null)
      .catch(() => null);

    const sparql = `SELECT ?trLabel ?enLabel ?origLabel ?trArticle ?date ?duration ?directorLabel WHERE { ?item wdt:P345 "${ttId}". OPTIONAL { ?item rdfs:label ?trLabel. FILTER(LANG(?trLabel) = "tr") } OPTIONAL { ?item rdfs:label ?enLabel. FILTER(LANG(?enLabel) = "en") } OPTIONAL { ?item wdt:P1476 ?origLabel. } OPTIONAL { ?trArticle schema:about ?item; schema:isPartOf <https://tr.wikipedia.org/>. } OPTIONAL { ?item wdt:P577 ?date. } OPTIONAL { ?item wdt:P2047 ?duration. } OPTIONAL { ?item wdt:P57 ?director. ?director rdfs:label ?directorLabel. FILTER(LANG(?directorLabel) IN ("tr","en")) } } LIMIT 1`;
    const wdPromise = fetch(`https://query.wikidata.org/sparql?format=json&query=${encodeURIComponent(sparql)}`)
      .then(r => r.ok ? r.json() : null)
      .catch(() => null);

    const [d, wd] = await Promise.all([omdbPromise, wdPromise]);

    if (d && d.Response === 'True') {
      origTitle = d.Title || '';
      const yrMatch = String(d.Year || '').match(/\d{4}/);
      year = yrMatch ? yrMatch[0] : '';
      const rtMatch = String(d.Runtime || '').match(/\d+/);
      duration = rtMatch ? `${rtMatch[0]} dk` : '';
      imdb = (d.imdbRating && d.imdbRating !== 'N/A') ? d.imdbRating : '';
      if (d.Genre && d.Genre !== 'N/A') {
        genres = d.Genre.split(',').map(g => EN_TO_TR_GENRES[g.trim()] || g.trim()).join(', ');
      }
      director = (d.Director && d.Director !== 'N/A') ? d.Director : '';
      poster = (d.Poster && d.Poster !== 'N/A') ? d.Poster : '';
      enPlot = (d.Plot && d.Plot !== 'N/A') ? d.Plot : '';
      if (d.Actors && d.Actors !== 'N/A') {
        actorsList = d.Actors.split(',').map(a => ({ name: a.trim(), role: 'Oyuncu' })).filter(a => a.name);
      }
    }

    const b = wd?.results?.bindings?.[0];
    if (b) {
      if (b.trLabel?.value) trTitle = b.trLabel.value.trim();
      if (!origTitle) origTitle = (b.origLabel?.value || b.enLabel?.value || '').trim();
      if (!year && b.date?.value) {
        const ym = b.date.value.match(/\d{4}/);
        if (ym) year = ym[0];
      }
      if (!duration && b.duration?.value) duration = `${Math.round(Number(b.duration.value))} dk`;
      if (!director && b.directorLabel?.value) director = b.directorLabel.value;
      if (b.trArticle?.value) {
        const parts = b.trArticle.value.split('/wiki/');
        if (parts[1]) trWikiSlug = parts[1];
      }
    }

    // Türkçe Vikipedi özeti + başlığı
    if (trWikiSlug) {
      try {
        const wikiRes = await fetch(`https://tr.wikipedia.org/api/rest_v1/page/summary/${trWikiSlug}`);
        if (wikiRes.ok) {
          const wj = await wikiRes.json();
          if (wj && wj.extract) trSummary = wj.extract.trim();
          if (!trTitle && wj && wj.title) {
            trTitle = wj.title.replace(/\s*\((film|dizi|[^)]*yapım)\)\s*$/i, '').trim();
          }
        }
      } catch (e) {}
    }

    // Vikipedi özeti yoksa İngilizce özeti Türkçeye çevir
    if (!trSummary && enPlot) {
      try {
        const shortPlot = enPlot.slice(0, 450);
        const trRes = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(shortPlot)}&langpair=en|tr`);
        if (trRes.ok) {
          const tj = await trRes.json();
          if (tj?.responseData?.translatedText) trSummary = tj.responseData.translatedText.trim();
        }
      } catch (e) {}
    }

    const finalTitle = trTitle || origTitle;
    const finalSummary = trSummary || enPlot;

    if (!finalTitle && !origTitle) {
      showToast(`${ttId} için film bilgisi bulunamadı.`, 'error');
      return;
    }

    if (finalTitle) document.getElementById('adm_title').value = finalTitle;
    if (origTitle) document.getElementById('adm_orig_title').value = origTitle;
    if (year) document.getElementById('adm_year').value = year;
    if (duration) document.getElementById('adm_duration').value = duration;
    if (imdb) document.getElementById('adm_imdb').value = imdb;
    if (genres) document.getElementById('adm_genres').value = genres;
    if (director) document.getElementById('adm_director').value = director;
    if (poster) document.getElementById('adm_poster').value = poster;
    if (finalSummary) document.getElementById('adm_summary').value = finalSummary;
    _fetchedImdbCast = actorsList.length ? actorsList : null;

    showToast(`"${finalTitle}" bilgileri Türkçe özetle çekildi!`, 'success');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = oldText || '🔍 Bilgileri Çek';
    }
  }
}

async function saveMovieFormSubmit(e) {
  e.preventDefault();
  if (!requireAdmin()) return;
  const idVal = document.getElementById('adm_movie_id').value;
  const title = document.getElementById('adm_title').value.trim();
  const origTitle = document.getElementById('adm_orig_title').value.trim() || title;
  const year = parseInt(document.getElementById('adm_year').value) || 2024;
  const duration = document.getElementById('adm_duration').value.trim();
  const imdb = parseFloat(document.getElementById('adm_imdb').value) || 7.5;
  const quality = document.getElementById('adm_quality').value;
  const lang = document.getElementById('adm_lang').value;
  const genres = document.getElementById('adm_genres').value.split(',').map(g => g.trim()).filter(Boolean);
  const director = document.getElementById('adm_director').value.trim();
  const poster = document.getElementById('adm_poster').value.trim();
  const summary = document.getElementById('adm_summary').value.trim();
  const subName = (document.getElementById('adm_sub_player')?.value || '').trim() || 'VidMoly';
  const subRes = document.getElementById('adm_sub_res')?.value || '1080p';
  const subEmbed = (document.getElementById('adm_sub_embed')?.value || '').trim();
  const targetLangKey = (lang || '').includes('Yerli') ? 'yerli' : 'altyazi';

  function applyLangEmbed(sourcesList, langKey, name, res, embed) {
    const arr = Array.isArray(sourcesList) ? [...sourcesList] : [];
    const matchIdx = arr.findIndex(s => s && s.embed && (s.lang === langKey || s.lang === 'all' || !s.lang));
    if (embed) {
      const entry = { id: matchIdx !== -1 ? (arr[matchIdx].id || Date.now()) : Date.now(), name, res, lang: langKey, embed };
      if (matchIdx !== -1) arr[matchIdx] = entry;
      else arr.unshift(entry);
    } else if (matchIdx !== -1 && arr[matchIdx].lang === langKey) {
      arr.splice(matchIdx, 1);
    }
    return arr;
  }

  if (idVal) {
    const id = parseInt(idVal);
    const idx = MOVIES.findIndex(m => m.id === id);
    if (idx !== -1) {
      let existingSources = Array.isArray(MOVIES[idx].sources) ? [...MOVIES[idx].sources] : [];
      existingSources = applyLangEmbed(existingSources, targetLangKey, subName, subRes, subEmbed);
      MOVIES[idx] = {
        ...MOVIES[idx],
        slug: slugify(origTitle || title),
        title, originalTitle: origTitle, year, duration, imdb, quality, lang, genres, director, poster, summary,
        sources: existingSources
      };
      saveMovies(MOVIES);
      showToast('Film bilgileri başarıyla güncellendi!', 'success', true);
    }
  } else {
    const newId = Date.now();
    let defaultSources = [];
    defaultSources = applyLangEmbed(defaultSources, targetLangKey, subName, subRes, subEmbed);
    const newMovie = {
      id: newId,
      slug: slugify(origTitle || title),
      title,
      originalTitle: origTitle,
      year,
      duration,
      imdb,
      quality,
      lang,
      genres: genres.length ? genres : ["Sinema"],
      director: director || "Belirtilmemiş",
      cast: (_fetchedImdbCast && _fetchedImdbCast.length) ? _fetchedImdbCast : [{ name: director || "Oyuncu Bilgisi", role: "Oyuncu" }],
      banner: poster,
      poster,
      summary,
      featured: false,
      trending: true,
      editorPick: false,
      sources: defaultSources
    };
    MOVIES.unshift(newMovie);
    saveMovies(MOVIES);
    showToast(`"${title}" filmi başarıyla eklendi!`, 'success', true);
  }

  await syncMoviesToSupabase(MOVIES);
  closeMovieFormModal();
  location.reload();
}

// --- PLAYER & EMBED KODU YÖNETİMİ ---
function escapeHtmlStr(str) {
  return String(str || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function parseEmbedSource(rawInput) {
  const raw = String(rawInput || '').trim();
  if (!raw) return null;
  let url = '';
  const srcMatch = raw.match(/src\s*=\s*["']([^"']+)["']/i);
  if (srcMatch) {
    url = srcMatch[1].trim();
  } else if (/^https?:\/\//i.test(raw)) {
    url = raw;
  } else if (raw.startsWith('//')) {
    url = 'https:' + raw;
  }
  if (!/^https?:\/\//i.test(url)) return null;
  const isDirectVideo = /\.(mp4|webm|m3u8)(\?.*)?$/i.test(url) || /<video\b/i.test(raw);
  return { type: isDirectVideo ? 'video' : 'iframe', url };
}

function renderEmbedPlayerHtml(rawEmbed) {
  const parsed = parseEmbedSource(rawEmbed);
  if (!parsed) return '';
  const safeUrl = escapeHtmlStr(parsed.url);
  if (parsed.type === 'video') {
    return `<video controls autoplay playsinline style="width:100%;height:100%;background:#000;display:block" src="${safeUrl}"></video>`;
  }
  return `<iframe src="${safeUrl}" frameborder="0" allowfullscreen allow="autoplay; fullscreen; picture-in-picture; encrypted-media" referrerpolicy="no-referrer-when-downgrade" style="width:100%;height:100%;border:0;display:block"></iframe>`;
}

function getMoviePlayers(movie, langFilter = null) {
  if (!movie || !Array.isArray(movie.sources) || movie.sources.length === 0) {
    return [];
  }
  return movie.sources
    .map((s, idx) => {
      if (!s || !s.embed) return null;
      return {
        id: s.id || `src-${idx}`,
        name: s.name || `Player ${idx + 1}`,
        res: s.res || '1080p',
        lang: s.lang || 'all',
        embed: s.embed,
        isCustom: true
      };
    })
    .filter(Boolean)
    .filter(s => !langFilter || s.lang === 'all' || s.lang === langFilter);
}

function addMoviePlayer(movieId, { name, res, lang, embed }) {
  if (!requireAdmin()) return null;
  const idx = MOVIES.findIndex(m => m.id === movieId);
  if (idx === -1) return null;
  if (!Array.isArray(MOVIES[idx].sources)) MOVIES[idx].sources = [];
  const newPlayer = {
    id: Date.now(),
    name: (name || 'Özel Player').trim(),
    res: res || '1080p',
    lang: lang || 'all',
    embed: (embed || '').trim()
  };
  MOVIES[idx].sources.unshift(newPlayer);
  saveMovies(MOVIES);
  return newPlayer;
}

function deleteMoviePlayer(movieId, playerId) {
  if (!requireAdmin()) return;
  const idx = MOVIES.findIndex(m => m.id === movieId);
  if (idx === -1 || !Array.isArray(MOVIES[idx].sources)) return;
  MOVIES[idx].sources = MOVIES[idx].sources.filter(s => String(s.id) !== String(playerId));
  saveMovies(MOVIES);
}

let _playerModalOnSaved = null;

function renderExistingPlayersInModal(movie) {
  const listEl = document.getElementById('ply_existing_list');
  if (!listEl) return;
  const custom = (movie.sources || []).filter(s => s && s.embed);
  if (!custom.length) {
    listEl.innerHTML = `<div style="font-size:12px;color:var(--mut);padding:8px 0">Henüz özel embed player eklenmemiş.</div>`;
    return;
  }
  listEl.innerHTML = custom.map(s => {
    const parsed = parseEmbedSource(s.embed);
    const preview = parsed ? parsed.url : s.embed;
    return `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;background:var(--input-bg);border:1px solid var(--line);border-radius:8px;margin-bottom:6px;font-size:12.5px">
      <div style="min-width:0;flex:1">
        <div>
          <b>${escapeHtmlStr(s.name)}</b>
          <span class="badge gold" style="margin-left:6px;font-size:10.5px">${escapeHtmlStr(s.res || '1080p')}</span>
          <span style="color:var(--mut);font-size:11px;margin-left:6px">${s.lang === 'yerli' ? 'Yerli' : s.lang === 'altyazi' ? 'Altyazı' : 'Tüm Diller'}</span>
        </div>
        <div style="font-size:11px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px;font-family:monospace">${escapeHtmlStr(preview)}</div>
      </div>
      <div style="display:flex;gap:5px;flex-shrink:0">
        <button type="button" onclick="handleEditPlayerInModal(${movie.id}, '${s.id}')" class="btn g" style="padding:4px 9px;font-size:11px" title="Embed Linkini Düzenle">✏️</button>
        <button type="button" onclick="handleDeletePlayerInModal(${movie.id}, '${s.id}')" class="btn" style="background:#dc2626;padding:4px 9px;font-size:11px" title="Sil">🗑️</button>
      </div>
    </div>
  `;
  }).join('');
}

function handleEditPlayerInModal(movieId, playerId) {
  if (!requireAdmin()) return;
  const movie = MOVIES.find(m => m.id === movieId);
  if (!movie || !Array.isArray(movie.sources)) return;
  const src = movie.sources.find(s => s && String(s.id) === String(playerId));
  if (!src) return;

  document.getElementById('ply_edit_id').value = String(src.id);
  const selectEl = document.getElementById('ply_name');
  const presets = ['VidMoly', 'Ok.Ru', 'Pixel', 'Filemoon'];
  if (presets.includes(src.name)) {
    selectEl.value = src.name;
    document.getElementById('ply_custom_name_wrap').style.display = 'none';
  } else {
    selectEl.value = '__custom__';
    document.getElementById('ply_custom_name_wrap').style.display = 'block';
    document.getElementById('ply_custom_name').value = src.name || '';
  }
  document.getElementById('ply_res').value = src.res || '1080p';
  document.getElementById('ply_lang').value = src.lang || 'altyazi';
  document.getElementById('ply_embed').value = src.embed || '';
  document.getElementById('ply_submit_btn').textContent = '💾 Embedi Güncelle';
  document.getElementById('ply_cancel_edit_btn').style.display = 'inline-flex';
}

function cancelPlayerEditInModal() {
  const form = document.getElementById('addPlayerForm');
  if (form) form.reset();
  const editEl = document.getElementById('ply_edit_id');
  if (editEl) editEl.value = '';
  const selectEl = document.getElementById('ply_name');
  if (selectEl) selectEl.value = 'VidMoly';
  const customWrap = document.getElementById('ply_custom_name_wrap');
  if (customWrap) customWrap.style.display = 'none';
  const submitBtn = document.getElementById('ply_submit_btn');
  if (submitBtn) submitBtn.textContent = 'Player Ekle';
  const cancelBtn = document.getElementById('ply_cancel_edit_btn');
  if (cancelBtn) cancelBtn.style.display = 'none';
}

function handleDeletePlayerInModal(movieId, playerId) {
  if (!requireAdmin()) return;
  deleteMoviePlayer(movieId, playerId);
  const movie = MOVIES.find(m => m.id === movieId);
  if (movie) renderExistingPlayersInModal(movie);
  showToast('Player kaldırıldı.', 'info');
  if (typeof _playerModalOnSaved === 'function') _playerModalOnSaved(null);
}

function openAddPlayerModal(movieId, defaultLang = 'altyazi', onSaved = null) {
  if (!requireAdmin()) return;
  const movie = MOVIES.find(m => m.id === movieId);
  if (!movie) return;
  _playerModalOnSaved = onSaved;

  let modal = document.getElementById('addPlayerModal');
  if (!modal) {
    const html = `
      <div id="addPlayerModal" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)">
        <div style="background:var(--card);border:1px solid var(--line);border-radius:14px;width:100%;max-width:520px;max-height:90vh;overflow-y:auto;padding:24px;box-shadow:var(--shadow)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid var(--line);padding-bottom:12px">
            <div>
              <h3 style="font-size:17px;font-weight:800;color:var(--tx)">🎬 Player & Embed Yönetimi</h3>
              <span id="ply_movie_title" style="font-size:12px;color:var(--mut)"></span>
            </div>
            <button type="button" onclick="closeAddPlayerModal()" style="background:none;border:0;color:var(--mut);font-size:22px;cursor:pointer">×</button>
          </div>

          <div style="margin-bottom:16px">
            <label style="display:block;font-size:12px;font-weight:800;color:var(--mut);margin-bottom:6px">Kayıtlı Embed Playerlar</label>
            <div id="ply_existing_list"></div>
          </div>

          <form id="addPlayerForm" onsubmit="saveAddPlayerSubmit(event)" style="border-top:1px solid var(--line);padding-top:14px">
            <input type="hidden" id="ply_movie_id">
            <input type="hidden" id="ply_edit_id" value="">
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
              <div class="filter-group" style="margin-bottom:12px">
                <label>Player</label>
                <select id="ply_name" class="form-select" onchange="document.getElementById('ply_custom_name_wrap').style.display = this.value === '__custom__' ? 'block' : 'none'">
                  <option value="VidMoly" selected>VidMoly</option>
                  <option value="Ok.Ru">Ok.Ru</option>
                  <option value="Pixel">Pixel</option>
                  <option value="Filemoon">Filemoon</option>
                  <option value="__custom__">Diğer (Özel)</option>
                </select>
              </div>
              <div class="filter-group" style="margin-bottom:12px">
                <label>Kalite</label>
                <select id="ply_res" class="form-select">
                  <option value="1080p">1080p</option>
                  <option value="720p">720p</option>
                  <option value="480p">480p</option>
                </select>
              </div>
              <div class="filter-group" style="margin-bottom:12px">
                <label>Dil</label>
                <select id="ply_lang" class="form-select">
                  <option value="altyazi">Altyazı</option>
                  <option value="yerli">Yerli</option>
                  <option value="all">Tümü</option>
                </select>
              </div>
            </div>
            <div class="filter-group" id="ply_custom_name_wrap" style="display:none;margin-bottom:12px">
              <label>Özel Player Adı</label>
              <input type="text" id="ply_custom_name" class="form-input" placeholder="Player adını yazın">
            </div>

            <div class="filter-group" style="margin-bottom:10px">
              <label>Embed Linki veya Kodu</label>
              <textarea id="ply_embed" class="form-input" required style="min-height:92px;font-family:monospace;font-size:12px" placeholder='https://... veya <iframe src="https://..." allowfullscreen></iframe>'></textarea>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px">
              <button type="button" id="ply_cancel_edit_btn" class="btn g" style="display:none" onclick="cancelPlayerEditInModal()">Düzenlemeyi İptal Et</button>
              <button type="button" class="btn g" onclick="closeAddPlayerModal()">Kapat</button>
              <button type="submit" id="ply_submit_btn" class="btn">Player Ekle</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
    modal = document.getElementById('addPlayerModal');
  }

  cancelPlayerEditInModal();
  document.getElementById('ply_movie_id').value = movie.id;
  document.getElementById('ply_movie_title').textContent = `${movie.title} (${movie.year})`;
  document.getElementById('ply_lang').value = defaultLang || 'altyazi';
  renderExistingPlayersInModal(movie);
  modal.style.display = 'flex';
}

function closeAddPlayerModal() {
  const modal = document.getElementById('addPlayerModal');
  if (modal) modal.style.display = 'none';
}

function saveAddPlayerSubmit(e) {
  e.preventDefault();
  if (!requireAdmin()) return;
  const movieId = parseInt(document.getElementById('ply_movie_id').value, 10);
  const selectedName = document.getElementById('ply_name').value;
  const name = selectedName === '__custom__'
    ? (document.getElementById('ply_custom_name').value.trim() || 'Özel Player')
    : selectedName;
  const res = document.getElementById('ply_res').value;
  const lang = document.getElementById('ply_lang').value;
  const embed = document.getElementById('ply_embed').value.trim();

  if (!parseEmbedSource(embed)) {
    showToast('Geçerli bir iframe embed kodu veya https:// video bağlantısı girin.', 'error');
    return;
  }

  const editId = (document.getElementById('ply_edit_id')?.value || '').trim();
  if (editId) {
    const mIdx = MOVIES.findIndex(m => m.id === movieId);
    if (mIdx !== -1 && Array.isArray(MOVIES[mIdx].sources)) {
      const sIdx = MOVIES[mIdx].sources.findIndex(s => s && String(s.id) === editId);
      if (sIdx !== -1) {
        MOVIES[mIdx].sources[sIdx] = {
          ...MOVIES[mIdx].sources[sIdx],
          name, res, lang, embed
        };
        saveMovies(MOVIES);
        showToast(`${name} (${res}) embed linki güncellendi!`, 'success');
        cancelPlayerEditInModal();
        renderExistingPlayersInModal(MOVIES[mIdx]);
        if (typeof _playerModalOnSaved === 'function') {
          _playerModalOnSaved(MOVIES[mIdx].sources[sIdx]);
        }
        return;
      }
    }
  }

  const created = addMoviePlayer(movieId, { name, res, lang, embed });
  if (!created) return;

  showToast(`${created.name} (${created.res}) player eklendi!`, 'success');
  closeAddPlayerModal();
  if (typeof _playerModalOnSaved === 'function') {
    _playerModalOnSaved(created);
  }
}

// --- OYUNCU YÖNETİMİ (SADECE ADMİN) ---
let _castModalMovieId = null;
let _castModalOnUpdated = null;

function normalizeCastItem(item) {
  if (typeof item === 'string') return { name: item, role: 'Oyuncu', photo: '' };
  return {
    name: (item && item.name) ? item.name : '',
    role: (item && item.role) ? item.role : '',
    photo: (item && item.photo) ? item.photo : ''
  };
}

function renderCastListInModal(movie) {
  const listEl = document.getElementById('cast_existing_list');
  if (!listEl) return;
  const cast = Array.isArray(movie.cast) ? movie.cast.map(normalizeCastItem) : [];
  if (!cast.length) {
    listEl.innerHTML = `<div style="font-size:12.5px;color:var(--mut);padding:8px 0">Bu filmde henüz oyuncu kaydı yok.</div>`;
    return;
  }
  const photosMap = (typeof ACTOR_PHOTOS !== 'undefined') ? ACTOR_PHOTOS : {};
  listEl.innerHTML = cast.map((actor, idx) => {
    const thumb = actor.photo || photosMap[actor.name] || '';
    const initials = (actor.name || '?').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
    const avatar = thumb
      ? `<img src="${escapeHtmlStr(thumb)}" alt="${escapeHtmlStr(actor.name)}" referrerpolicy="no-referrer" style="width:34px;height:34px;border-radius:50%;object-fit:cover;flex-shrink:0" onerror="this.style.display='none'">`
      : `<div style="width:34px;height:34px;border-radius:50%;background:var(--line);color:var(--tx);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;flex-shrink:0">${escapeHtmlStr(initials)}</div>`;
    return `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 10px;background:var(--input-bg);border:1px solid var(--line);border-radius:8px;margin-bottom:6px">
        <div style="display:flex;align-items:center;gap:10px;min-width:0;flex:1">
          ${avatar}
          <div style="min-width:0">
            <div style="font-size:13px;font-weight:700;color:var(--tx);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtmlStr(actor.name)}</div>
            <div style="font-size:11.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escapeHtmlStr(actor.role || 'Oyuncu')}</div>
          </div>
        </div>
        <div style="display:flex;gap:6px;flex-shrink:0">
          <button type="button" onclick="editCastItemInModal(${idx})" class="btn g" style="padding:4px 9px;font-size:11.5px">✏️</button>
          <button type="button" onclick="deleteCastItemInModal(${idx})" class="btn" style="background:#dc2626;padding:4px 9px;font-size:11.5px">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

function openAdminCastModal(movieId, onUpdated = null) {
  if (!isAdmin()) {
    showToast('Bu işlem sadece admin üyeliği ile yapılabilir.', 'error');
    return;
  }
  const movie = MOVIES.find(m => m.id === movieId);
  if (!movie) return;
  _castModalMovieId = movieId;
  _castModalOnUpdated = onUpdated;

  let modal = document.getElementById('adminCastModal');
  if (!modal) {
    const html = `
      <div id="adminCastModal" style="position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;backdrop-filter:blur(6px)">
        <div style="background:var(--card);border:1px solid var(--line);border-radius:14px;width:100%;max-width:540px;max-height:90vh;overflow-y:auto;padding:24px;box-shadow:var(--shadow)">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;border-bottom:1px solid var(--line);padding-bottom:12px">
            <div>
              <h3 style="font-size:17px;font-weight:800;color:var(--tx)">🎭 Oyuncu Yönetimi (Admin)</h3>
              <span id="cast_movie_title" style="font-size:12px;color:var(--mut)"></span>
            </div>
            <button type="button" onclick="closeAdminCastModal()" style="background:none;border:0;color:var(--mut);font-size:22px;cursor:pointer">×</button>
          </div>

          <div style="margin-bottom:16px">
            <label style="display:block;font-size:12px;font-weight:800;color:var(--mut);margin-bottom:6px">Mevcut Oyuncular</label>
            <div id="cast_existing_list" style="max-height:240px;overflow-y:auto"></div>
          </div>

          <form id="adminCastForm" onsubmit="saveAdminCastSubmit(event)" style="border-top:1px solid var(--line);padding-top:14px">
            <input type="hidden" id="cast_edit_idx" value="">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="filter-group" style="margin-bottom:10px">
                <label>Oyuncu Adı</label>
                <input type="text" id="cast_name" class="form-input" required placeholder="Örn: Morgan Freeman">
              </div>
              <div class="filter-group" style="margin-bottom:10px">
                <label>Rol / Karakter</label>
                <input type="text" id="cast_role" class="form-input" placeholder="Örn: Red">
              </div>
            </div>
            <div class="filter-group" style="margin-bottom:12px">
              <label>Fotoğraf URL (Opsiyonel)</label>
              <input type="url" id="cast_photo" class="form-input" placeholder="https://...">
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px">
              <button type="button" id="cast_cancel_edit_btn" class="btn g" style="display:none" onclick="cancelCastEditInModal()">Düzenlemeyi İptal Et</button>
              <button type="button" class="btn g" onclick="closeAdminCastModal()">Kapat</button>
              <button type="submit" id="cast_submit_btn" class="btn">➕ Oyuncu Ekle</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
    modal = document.getElementById('adminCastModal');
  }

  cancelCastEditInModal();
  document.getElementById('cast_movie_title').textContent = `${movie.title} (${movie.year})`;
  renderCastListInModal(movie);
  modal.style.display = 'flex';
}

function closeAdminCastModal() {
  const modal = document.getElementById('adminCastModal');
  if (modal) modal.style.display = 'none';
}

function cancelCastEditInModal() {
  const form = document.getElementById('adminCastForm');
  if (form) form.reset();
  const idxEl = document.getElementById('cast_edit_idx');
  if (idxEl) idxEl.value = '';
  const submitBtn = document.getElementById('cast_submit_btn');
  if (submitBtn) submitBtn.textContent = '➕ Oyuncu Ekle';
  const cancelBtn = document.getElementById('cast_cancel_edit_btn');
  if (cancelBtn) cancelBtn.style.display = 'none';
}

function editCastItemInModal(idx) {
  if (!isAdmin()) return;
  const movie = MOVIES.find(m => m.id === _castModalMovieId);
  if (!movie || !Array.isArray(movie.cast) || !movie.cast[idx]) return;
  const actor = normalizeCastItem(movie.cast[idx]);
  document.getElementById('cast_edit_idx').value = String(idx);
  document.getElementById('cast_name').value = actor.name;
  document.getElementById('cast_role').value = actor.role;
  document.getElementById('cast_photo').value = actor.photo;
  document.getElementById('cast_submit_btn').textContent = '💾 Oyuncuyu Güncelle';
  document.getElementById('cast_cancel_edit_btn').style.display = 'inline-flex';
}

function deleteCastItemInModal(idx) {
  if (!isAdmin()) {
    showToast('Bu işlem sadece admin üyeliği ile yapılabilir.', 'error');
    return;
  }
  const movieIdx = MOVIES.findIndex(m => m.id === _castModalMovieId);
  if (movieIdx === -1 || !Array.isArray(MOVIES[movieIdx].cast)) return;
  const removed = normalizeCastItem(MOVIES[movieIdx].cast[idx]);
  MOVIES[movieIdx].cast.splice(idx, 1);
  saveMovies(MOVIES);
  cancelCastEditInModal();
  renderCastListInModal(MOVIES[movieIdx]);
  showToast(`"${removed.name}" oyuncusu silindi.`, 'info');
  if (typeof _castModalOnUpdated === 'function') _castModalOnUpdated(MOVIES[movieIdx]);
}

function saveAdminCastSubmit(e) {
  e.preventDefault();
  if (!isAdmin()) {
    showToast('Bu işlem sadece admin üyeliği ile yapılabilir.', 'error');
    return;
  }
  const movieIdx = MOVIES.findIndex(m => m.id === _castModalMovieId);
  if (movieIdx === -1) return;
  if (!Array.isArray(MOVIES[movieIdx].cast)) MOVIES[movieIdx].cast = [];

  const name = document.getElementById('cast_name').value.trim();
  const role = document.getElementById('cast_role').value.trim();
  const photo = document.getElementById('cast_photo').value.trim();
  if (!name) return;

  const editIdxRaw = document.getElementById('cast_edit_idx').value;
  const actorObj = { name, role, photo };

  if (editIdxRaw !== '') {
    const editIdx = parseInt(editIdxRaw, 10);
    if (!Number.isNaN(editIdx) && MOVIES[movieIdx].cast[editIdx] !== undefined) {
      MOVIES[movieIdx].cast[editIdx] = actorObj;
      showToast(`"${name}" güncellendi.`, 'success');
    }
  } else {
    MOVIES[movieIdx].cast.unshift(actorObj);
    showToast(`"${name}" oyuncu olarak eklendi.`, 'success');
  }

  saveMovies(MOVIES);
  cancelCastEditInModal();
  renderCastListInModal(MOVIES[movieIdx]);
  if (typeof _castModalOnUpdated === 'function') _castModalOnUpdated(MOVIES[movieIdx]);
}

function toggleAuthProfileMenu(e) {
  if (e) e.stopPropagation();
  const menu = document.getElementById('profileMenuDropdown');
  if (menu) {
    menu.style.display = (menu.style.display === 'block') ? 'none' : 'block';
  }
}

document.addEventListener('click', (e) => {
  if (!e.target.closest('#authProfileWrap')) {
    const menu = document.getElementById('profileMenuDropdown');
    if (menu) menu.style.display = 'none';
  }
});

function getAdminBadgeHtml(compact = false) {
  return `<span style="display:inline-flex;align-items:center;gap:3px;background:#f5c518;color:#000;font-size:${compact ? '10px' : '11px'};font-weight:900;padding:2px 7px;border-radius:999px;letter-spacing:0.3px;margin-left:6px;vertical-align:middle">🛡️ ADMİN</span>`;
}

function isAdminAuthorName(name, role) {
  if (role === 'admin') return true;
  const n = String(name || '').trim().toLowerCase();
  return n === 'cinepalto' || n === 'cinepalto admin' || n === 'admin';
}

function renderAuthHeader() {
  const user = getCurrentUser();
  const area = document.getElementById('authArea');
  if (!area) return;

  if (user && user.isLoggedIn) {
    const adm = isAdmin();
    const profileHref = (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:')
      ? 'profil.html'
      : '/profil.html';
    const adminPill = adm
      ? `<span style="background:#f5c518;color:#000;font-size:10px;font-weight:900;padding:2px 6px;border-radius:999px;letter-spacing:0.3px">ADMİN</span>`
      : '';
    const adminMenuHeader = adm
      ? `<div style="padding:6px 12px 8px;margin-bottom:4px;border-bottom:1px solid var(--line);font-size:11px;font-weight:800;color:#f5c518">🛡️ Admin Yetkili Hesap</div>`
      : '';
    area.innerHTML = `
      <div id="authProfileWrap" style="position:relative;display:inline-flex;align-items:center">
        <button type="button" onclick="toggleAuthProfileMenu(event)" class="btn" style="padding:7px 14px;border-radius:20px;font-size:13px;display:inline-flex;align-items:center;gap:6px">
          <span>${adm ? '🛡️' : '👤'} ${escapeHtmlStr(user.name)}</span>
          ${adminPill}
          <span style="font-size:10px;opacity:0.85">▾</span>
        </button>
        <div id="profileMenuDropdown" style="display:none;position:absolute;top:calc(100% + 8px);right:0;min-width:185px;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:6px;box-shadow:0 14px 34px rgba(0,0,0,0.65);z-index:999">
          ${adminMenuHeader}
          <a href="${profileHref}" style="display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:8px;color:var(--tx);font-size:13px;font-weight:700;text-decoration:none;transition:background .15s" onmouseover="this.style.background='var(--hover-bg)'" onmouseout="this.style.background='transparent'">
            <span>👤</span><span>Profile Git</span>
          </a>
          <button type="button" onclick="logoutUser()" style="width:100%;display:flex;align-items:center;gap:8px;padding:9px 12px;border-radius:8px;background:transparent;border:0;color:#ef4444;font-size:13px;font-weight:700;cursor:pointer;text-align:left;transition:background .15s" onmouseover="this.style.background='rgba(239,68,68,0.12)'" onmouseout="this.style.background='transparent'">
            <span>🚪</span><span>Çıkış Yap</span>
          </button>
        </div>
      </div>
    `;
  } else {
    area.innerHTML = `
      <button onclick="openLoginModal()" class="btn" style="padding:7px 16px;border-radius:20px;font-size:13px">
        👤 Üye Girişi
      </button>
    `;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initLiveSearch();
  renderAuthHeader();
  syncSupabaseSession();
  syncMoviesFromSupabase();
  try {
    const pendingToast = sessionStorage.getItem('cine_toast');
    if (pendingToast) {
      sessionStorage.removeItem('cine_toast');
      const t = JSON.parse(pendingToast);
      if (t && t.message) showToast(t.message, t.type || 'success');
    }
  } catch (e) {}
  const randBtn = document.getElementById('nav_random');
  if (randBtn) randBtn.addEventListener('click', goToRandomMovie);
});
