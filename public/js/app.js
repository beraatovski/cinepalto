/**
 * CinePalto - Film Platformu Çekirdek Veri & Üyelik Sistemi
 * Veritabanı: IMDb Top 100 Listesi (Sadece 1080p ve altı)
 */

const DB_VERSION = 'imdb_top_100_v4';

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

function getWatchUrl(movie, langType = 'dublaj') {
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
  [1, "Esaretin Bedeli", "The Shawshank Redemption", 1994, "142 dk", 9.3, "ABD", ["Dram"], "Frank Darabont", "Türkçe Dublaj & Altyazı"],
  [2, "Baba", "The Godfather", 1972, "175 dk", 9.2, "ABD", ["Suç", "Dram"], "Francis Ford Coppola", "Türkçe Dublaj & Altyazı"],
  [3, "Kara Şövalye", "The Dark Knight", 2008, "152 dk", 9.0, "ABD", ["Aksiyon", "Suç", "Dram"], "Christopher Nolan", "Türkçe Dublaj & Altyazı"],
  [4, "Baba 2", "The Godfather Part II", 1974, "202 dk", 9.0, "ABD", ["Suç", "Dram"], "Francis Ford Coppola", "Türkçe Dublaj & Altyazı"],
  [5, "12 Öfkeli Adam", "12 Angry Men", 1957, "96 dk", 9.0, "ABD", ["Suç", "Dram"], "Sidney Lumet", "Türkçe Altyazı"],
  [6, "Schindler'in Listesi", "Schindler's List", 1993, "195 dk", 9.0, "ABD", ["Biyografi", "Dram", "Tarih"], "Steven Spielberg", "Türkçe Dublaj & Altyazı"],
  [7, "Yüzüklerin Efendisi: Kralın Dönüşü", "The Lord of the Rings: The Return of the King", 2003, "201 dk", 9.0, "Yeni Zelanda", ["Aksiyon", "Macera", "Dram", "Fantastik"], "Peter Jackson", "Türkçe Dublaj & Altyazı"],
  [8, "Ucuz Roman", "Pulp Fiction", 1994, "154 dk", 8.9, "ABD", ["Suç", "Dram"], "Quentin Tarantino", "Türkçe Dublaj & Altyazı"],
  [9, "Yüzüklerin Efendisi: Yüzük Kardeşliği", "The Lord of the Rings: The Fellowship of the Ring", 2001, "178 dk", 8.9, "Yeni Zelanda", ["Aksiyon", "Macera", "Dram", "Fantastik"], "Peter Jackson", "Türkçe Dublaj & Altyazı"],
  [10, "İyi, Kötü ve Çirkin", "Il buono, il brutto, il cattivo", 1966, "178 dk", 8.8, "İtalya", ["Macera", "Western"], "Sergio Leone", "Türkçe Dublaj & Altyazı"],
  [11, "Forrest Gump", "Forrest Gump", 1994, "142 dk", 8.8, "ABD", ["Dram", "Romantik"], "Robert Zemeckis", "Türkçe Dublaj & Altyazı"],
  [12, "Yüzüklerin Efendisi: İki Kule", "The Lord of the Rings: The Two Towers", 2002, "179 dk", 8.8, "Yeni Zelanda", ["Aksiyon", "Macera", "Dram", "Fantastik"], "Peter Jackson", "Türkçe Dublaj & Altyazı"],
  [13, "Dövüş Kulübü", "Fight Club", 1999, "139 dk", 8.8, "ABD", ["Dram"], "David Fincher", "Türkçe Dublaj & Altyazı"],
  [14, "Başlangıç", "Inception", 2010, "148 dk", 8.8, "ABD", ["Aksiyon", "Macera", "Bilim Kurgu"], "Christopher Nolan", "Türkçe Dublaj & Altyazı"],
  [15, "Yıldız Savaşları: İmparator", "Star Wars: Episode V - The Empire Strikes Back", 1980, "124 dk", 8.7, "ABD", ["Aksiyon", "Macera", "Fantastik"], "Irvin Kershner", "Türkçe Dublaj & Altyazı"],
  [16, "Matrix", "The Matrix", 1999, "136 dk", 8.7, "ABD", ["Aksiyon", "Bilim Kurgu"], "Lana & Lilly Wachowski", "Türkçe Dublaj & Altyazı"],
  [17, "Sıkı Dostlar", "Goodfellas", 1990, "145 dk", 8.7, "ABD", ["Biyografi", "Suç", "Dram"], "Martin Scorsese", "Türkçe Dublaj & Altyazı"],
  [18, "Guguk Kuşu", "One Flew Over the Cuckoo's Nest", 1975, "133 dk", 8.7, "ABD", ["Dram"], "Milos Forman", "Türkçe Dublaj & Altyazı"],
  [19, "Yıldızlararası", "Interstellar", 2014, "169 dk", 8.7, "ABD", ["Macera", "Dram", "Bilim Kurgu"], "Christopher Nolan", "Türkçe Dublaj & Altyazı"],
  [20, "Yedi", "Se7en", 1995, "127 dk", 8.6, "ABD", ["Suç", "Dram", "Gerilim"], "David Fincher", "Türkçe Dublaj & Altyazı"],
  [21, "Şahane Hayat", "It's a Wonderful Life", 1946, "130 dk", 8.6, "ABD", ["Dram", "Fantastik"], "Frank Capra", "Türkçe Altyazı"],
  [22, "Yedi Samuray", "Shichinin no samurai", 1954, "207 dk", 8.6, "Japonya", ["Aksiyon", "Dram"], "Akira Kurosawa", "Türkçe Altyazı"],
  [23, "Kuzuların Sessizliği", "The Silence of the Lambs", 1991, "118 dk", 8.6, "ABD", ["Suç", "Dram", "Gerilim"], "Jonathan Demme", "Türkçe Dublaj & Altyazı"],
  [24, "Er Ryan'ı Kurtarmak", "Saving Private Ryan", 1998, "169 dk", 8.6, "ABD", ["Dram", "Savaş"], "Steven Spielberg", "Türkçe Dublaj & Altyazı"],
  [25, "Tanrı Kent", "Cidade de Deus", 2002, "130 dk", 8.6, "Brezilya", ["Suç", "Dram"], "Fernando Meirelles", "Türkçe Altyazı"],
  [26, "Yeşil Yol", "The Green Mile", 1999, "189 dk", 8.6, "ABD", ["Suç", "Dram", "Fantastik"], "Frank Darabont", "Türkçe Dublaj & Altyazı"],
  [27, "Hayat Güzeldir", "La vita è bella", 1997, "116 dk", 8.6, "İtalya", ["Komedi", "Dram", "Romantik"], "Roberto Benigni", "Türkçe Dublaj & Altyazı"],
  [28, "Terminatör 2: Kıyamet Günü", "Terminator 2: Judgment Day", 1991, "137 dk", 8.6, "ABD", ["Aksiyon", "Bilim Kurgu"], "James Cameron", "Türkçe Dublaj & Altyazı"],
  [29, "Yıldız Savaşları: Yeni Bir Umut", "Star Wars: Episode IV - A New Hope", 1977, "121 dk", 8.6, "ABD", ["Aksiyon", "Macera", "Fantastik"], "George Lucas", "Türkçe Dublaj & Altyazı"],
  [30, "Geleceğe Dönüş", "Back to the Future", 1985, "116 dk", 8.5, "ABD", ["Macera", "Komedi", "Bilim Kurgu"], "Robert Zemeckis", "Türkçe Dublaj & Altyazı"],
  [31, "Ruhların Kaçışı", "Sen to Chihiro no kamikakushi", 2001, "125 dk", 8.6, "Japonya", ["Animasyon", "Macera", "Fantastik"], "Hayao Miyazaki", "Türkçe Altyazı"],
  [32, "Piyanist", "The Pianist", 2002, "150 dk", 8.5, "Polonya", ["Biyografi", "Dram", "Savaş"], "Roman Polanski", "Türkçe Dublaj & Altyazı"],
  [33, "Parazit", "Gisaengchung", 2019, "132 dk", 8.5, "Güney Kore", ["Dram", "Gerilim", "Komedi"], "Bong Joon Ho", "Türkçe Dublaj & Altyazı"],
  [34, "Sapık", "Psycho", 1960, "109 dk", 8.5, "ABD", ["Korku", "Gerilim"], "Alfred Hitchcock", "Türkçe Altyazı"],
  [35, "Gladyatör", "Gladiator", 2000, "155 dk", 8.5, "ABD", ["Aksiyon", "Macera", "Dram"], "Ridley Scott", "Türkçe Dublaj & Altyazı"],
  [36, "Aslan Kral", "The Lion King", 1994, "88 dk", 8.5, "ABD", ["Animasyon", "Macera", "Dram"], "Roger Allers", "Türkçe Dublaj & Altyazı"],
  [37, "Dune: Çöl Gezegeni Bölüm İki", "Dune: Part Two", 2024, "166 dk", 8.5, "ABD", ["Aksiyon", "Macera", "Bilim Kurgu", "Dram"], "Denis Villeneuve", "Türkçe Dublaj & Altyazı"],
  [38, "Örümcek-Adam: Örümcek Evrenine Geçiş", "Spider-Man: Across the Spider-Verse", 2023, "140 dk", 8.5, "ABD", ["Animasyon", "Aksiyon", "Macera"], "Joaquim Dos Santos", "Türkçe Dublaj"],
  [39, "Köstebek", "The Departed", 2006, "151 dk", 8.5, "ABD", ["Suç", "Dram", "Gerilim"], "Martin Scorsese", "Türkçe Dublaj & Altyazı"],
  [40, "Whiplash", "Whiplash", 2014, "106 dk", 8.5, "ABD", ["Dram", "Müzik"], "Damien Chazelle", "Türkçe Dublaj & Altyazı"],
  [41, "Prestij", "The Prestige", 2006, "130 dk", 8.5, "ABD", ["Dram", "Gizem", "Bilim Kurgu"], "Christopher Nolan", "Türkçe Dublaj & Altyazı"],
  [42, "Geçmişin Gölgesinde", "American History X", 1998, "119 dk", 8.5, "ABD", ["Suç", "Dram"], "Tony Kaye", "Türkçe Dublaj & Altyazı"],
  [43, "Sevginin Gücü", "Léon: The Professional", 1994, "110 dk", 8.5, "Fransa", ["Aksiyon", "Suç", "Dram"], "Luc Besson", "Türkçe Dublaj & Altyazı"],
  [44, "Harakiri", "Seppuku", 1962, "133 dk", 8.6, "Japonya", ["Aksiyon", "Dram", "Gizem"], "Masaki Kobayashi", "Türkçe Altyazı"],
  [45, "Olağan Şüpheliler", "The Usual Suspects", 1995, "106 dk", 8.5, "ABD", ["Suç", "Dram", "Gizem"], "Bryan Singer", "Türkçe Dublaj & Altyazı"],
  [46, "Kazablanka", "Casablanca", 1942, "102 dk", 8.5, "ABD", ["Dram", "Romantik", "Savaş"], "Michael Curtiz", "Türkçe Altyazı"],
  [47, "Can Dostum", "The Intouchables", 2011, "112 dk", 8.5, "Fransa", ["Biyografi", "Komedi", "Dram"], "Olivier Nakache", "Türkçe Dublaj & Altyazı"],
  [48, "Modern Zamanlar", "Modern Times", 1936, "87 dk", 8.5, "ABD", ["Komedi", "Dram"], "Charles Chaplin", "Türkçe Altyazı"],
  [49, "Ateşböceklerinin Mezarı", "Hotaru no haka", 1988, "89 dk", 8.5, "Japonya", ["Animasyon", "Dram", "Savaş"], "Isao Takahata", "Türkçe Altyazı"],
  [50, "Bir Zamanlar Batıda", "C'era una volta il West", 1968, "166 dk", 8.5, "İtalya", ["Western"], "Sergio Leone", "Türkçe Altyazı"],
  [51, "Arka Pencere", "Rear Window", 1954, "112 dk", 8.5, "ABD", ["Gizem", "Gerilim"], "Alfred Hitchcock", "Türkçe Altyazı"],
  [52, "Yaratık", "Alien", 1979, "117 dk", 8.5, "ABD", ["Korku", "Bilim Kurgu"], "Ridley Scott", "Türkçe Dublaj & Altyazı"],
  [53, "Şehir Işıkları", "City Lights", 1931, "87 dk", 8.5, "ABD", ["Komedi", "Dram", "Romantik"], "Charles Chaplin", "Türkçe Altyazı"],
  [54, "Cennet Sineması", "Nuovo Cinema Paradiso", 1988, "155 dk", 8.5, "İtalya", ["Dram", "Romantik"], "Giuseppe Tornatore", "Türkçe Altyazı"],
  [55, "Kıyamet", "Apocalypse Now", 1979, "147 dk", 8.4, "ABD", ["Dram", "Gizem", "Savaş"], "Francis Ford Coppola", "Türkçe Dublaj & Altyazı"],
  [56, "Akıl Defteri", "Memento", 2000, "113 dk", 8.4, "ABD", ["Gizem", "Gerilim"], "Christopher Nolan", "Türkçe Dublaj & Altyazı"],
  [57, "Kutsal Hazine Avcıları", "Raiders of the Lost Ark", 1981, "115 dk", 8.4, "ABD", ["Aksiyon", "Macera"], "Steven Spielberg", "Türkçe Dublaj & Altyazı"],
  [58, "Zincirsiz", "Django Unchained", 2012, "165 dk", 8.5, "ABD", ["Dram", "Western"], "Quentin Tarantino", "Türkçe Dublaj & Altyazı"],
  [59, "VOL-İ", "WALL·E", 2008, "98 dk", 8.4, "ABD", ["Animasyon", "Macera", "Bilim Kurgu"], "Andrew Stanton", "Türkçe Dublaj & Altyazı"],
  [60, "Başkalarının Hayatı", "Das Leben der Anderen", 2006, "137 dk", 8.4, "Almanya", ["Dram", "Gizem", "Gerilim"], "Florian Henckel", "Türkçe Altyazı"],
  [61, "Sunset Bulvarı", "Sunset Blvd.", 1950, "110 dk", 8.4, "ABD", ["Dram", "Kara Film"], "Billy Wilder", "Türkçe Altyazı"],
  [62, "Zafer Yolları", "Paths of Glory", 1957, "88 dk", 8.4, "ABD", ["Dram", "Savaş"], "Stanley Kubrick", "Türkçe Altyazı"],
  [63, "Yenilmezler: Sonsuzluk Savaşı", "Avengers: Infinity War", 2018, "149 dk", 8.4, "ABD", ["Aksiyon", "Macera", "Bilim Kurgu"], "Anthony & Joe Russo", "Türkçe Dublaj & Altyazı"],
  [64, "Örümcek-Adam: Örümcek Evreninde", "Spider-Man: Into the Spider-Verse", 2018, "117 dk", 8.4, "ABD", ["Animasyon", "Aksiyon", "Macera"], "Bob Persichetti", "Türkçe Dublaj & Altyazı"],
  [65, "Tanık", "Witness for the Prosecution", 1957, "116 dk", 8.4, "ABD", ["Suç", "Dram", "Gizem"], "Billy Wilder", "Türkçe Altyazı"],
  [66, "Cinnet", "The Shining", 1980, "146 dk", 8.4, "ABD", ["Dram", "Korku"], "Stanley Kubrick", "Türkçe Dublaj & Altyazı"],
  [67, "Büyük Diktatör", "The Great Dictator", 1940, "125 dk", 8.4, "ABD", ["Komedi", "Dram", "Savaş"], "Charles Chaplin", "Türkçe Altyazı"],
  [68, "Yaratık 2", "Aliens", 1986, "137 dk", 8.4, "ABD", ["Aksiyon", "Macera", "Bilim Kurgu"], "James Cameron", "Türkçe Dublaj & Altyazı"],
  [69, "Soysuzlar Çetesi", "Inglourious Basterds", 2009, "153 dk", 8.4, "ABD", ["Macera", "Dram", "Savaş"], "Quentin Tarantino", "Türkçe Dublaj & Altyazı"],
  [70, "Kara Şövalye Yükseliyor", "The Dark Knight Rises", 2012, "164 dk", 8.4, "ABD", ["Aksiyon", "Dram", "Gerilim"], "Christopher Nolan", "Türkçe Dublaj & Altyazı"],
  [71, "Amerikan Güzeli", "American Beauty", 1999, "122 dk", 8.3, "ABD", ["Dram"], "Sam Mendes", "Türkçe Dublaj & Altyazı"],
  [72, "İhtiyar Delikanlı", "Oldeuboi", 2003, "120 dk", 8.3, "Güney Kore", ["Aksiyon", "Dram", "Gizem"], "Park Chan-wook", "Türkçe Altyazı"],
  [73, "Coco", "Coco", 2017, "105 dk", 8.4, "ABD", ["Animasyon", "Macera", "Komedi"], "Lee Unkrich", "Türkçe Dublaj & Altyazı"],
  [74, "Amadeus", "Amadeus", 1984, "160 dk", 8.4, "ABD", ["Biyografi", "Dram", "Müzik"], "Milos Forman", "Türkçe Dublaj & Altyazı"],
  [75, "Oyuncak Hikayesi", "Toy Story", 1995, "81 dk", 8.3, "ABD", ["Animasyon", "Macera", "Komedi"], "John Lasseter", "Türkçe Dublaj & Altyazı"],
  [76, "Denizaltı", "Das Boot", 1981, "149 dk", 8.4, "Almanya", ["Dram", "Savaş"], "Wolfgang Petersen", "Türkçe Altyazı"],
  [77, "Cesur Yürek", "Braveheart", 1995, "178 dk", 8.3, "ABD", ["Biyografi", "Dram", "Tarih"], "Mel Gibson", "Türkçe Dublaj & Altyazı"],
  [78, "Yenilmezler: Endgame", "Avengers: Endgame", 2019, "181 dk", 8.4, "ABD", ["Aksiyon", "Macera", "Dram"], "Anthony & Joe Russo", "Türkçe Dublaj & Altyazı"],
  [79, "Joker", "Joker", 2019, "122 dk", 8.4, "ABD", ["Suç", "Dram", "Gerilim"], "Todd Phillips", "Türkçe Dublaj & Altyazı"],
  [80, "Prenses Mononoke", "Mononoke-hime", 1997, "134 dk", 8.3, "Japonya", ["Animasyon", "Aksiyon", "Macera"], "Hayao Miyazaki", "Türkçe Altyazı"],
  [81, "Can Dostum (Good Will Hunting)", "Good Will Hunting", 1997, "126 dk", 8.3, "ABD", ["Dram", "Romantik"], "Gus Van Sant", "Türkçe Dublaj & Altyazı"],
  [82, "Senin Adın", "Kimi no na wa.", 2016, "106 dk", 8.4, "Japonya", ["Animasyon", "Dram", "Fantastik"], "Makoto Shinkai", "Türkçe Altyazı"],
  [83, "Bir Zamanlar Amerika'da", "Once Upon a Time in America", 1984, "229 dk", 8.3, "ABD", ["Suç", "Dram"], "Sergio Leone", "Türkçe Altyazı"],
  [84, "3 Idiots", "3 Idiots", 2009, "170 dk", 8.4, "Hindistan", ["Komedi", "Dram"], "Rajkumar Hirani", "Türkçe Altyazı"],
  [85, "Yağmur Altında", "Singin' in the Rain", 1952, "103 dk", 8.3, "ABD", ["Komedi", "Müzik", "Romantik"], "Stanley Donen", "Türkçe Altyazı"],
  [86, "Yüksek ve Alçak", "Tengoku to jigoku", 1963, "143 dk", 8.4, "Japonya", ["Suç", "Dram", "Gizem"], "Akira Kurosawa", "Türkçe Altyazı"],
  [87, "Kapan", "Requiem for a Dream", 2000, "102 dk", 8.3, "ABD", ["Dram"], "Darren Aronofsky", "Türkçe Dublaj & Altyazı"],
  [88, "Oyuncak Hikayesi 3", "Toy Story 3", 2010, "103 dk", 8.3, "ABD", ["Animasyon", "Macera", "Komedi"], "Lee Unkrich", "Türkçe Dublaj & Altyazı"],
  [89, "Kapernaum", "Capharnaüm", 2018, "126 dk", 8.4, "Lübnan", ["Dram"], "Nadine Labaki", "Türkçe Altyazı"],
  [90, "Gel ve Gör", "Idi i smotri", 1985, "142 dk", 8.4, "SSCB", ["Dram", "Gerilim", "Savaş"], "Elem Klimov", "Türkçe Altyazı"],
  [91, "Sil Baştan", "Eternal Sunshine of the Spotless Mind", 2004, "108 dk", 8.3, "ABD", ["Dram", "Romantik", "Bilim Kurgu"], "Michel Gondry", "Türkçe Dublaj & Altyazı"],
  [92, "2001: Bir Uzay Destanı", "2001: A Space Odyssey", 1968, "149 dk", 8.3, "Birleşik Krallık", ["Macera", "Bilim Kurgu"], "Stanley Kubrick", "Türkçe Altyazı"],
  [93, "Av", "Jagten", 2012, "115 dk", 8.3, "Danimarka", ["Dram"], "Thomas Vinterberg", "Türkçe Altyazı"],
  [94, "Rezervuar Köpekleri", "Reservoir Dogs", 1992, "99 dk", 8.3, "ABD", ["Suç", "Gerilim"], "Quentin Tarantino", "Türkçe Dublaj & Altyazı"],
  [95, "İkiz Tepe / Ölümsüz Aşk (Vertigo)", "Vertigo", 1958, "128 dk", 8.3, "ABD", ["Gizem", "Romantik", "Gerilim"], "Alfred Hitchcock", "Türkçe Altyazı"],
  [96, "Arabistanlı Lawrence", "Lawrence of Arabia", 1962, "218 dk", 8.3, "Birleşik Krallık", ["Macera", "Biyografi", "Dram"], "David Lean", "Türkçe Altyazı"],
  [97, "Yurttaş Kane", "Citizen Kane", 1941, "119 dk", 8.3, "ABD", ["Dram", "Gizem"], "Orson Welles", "Türkçe Altyazı"],
  [98, "M - Bir Şehir Katilini Arıyor", "M - Eine Stadt sucht einen Mörder", 1931, "117 dk", 8.3, "Almanya", ["Suç", "Gizem", "Gerilim"], "Fritz Lang", "Türkçe Altyazı"],
  [99, "Yıldız Savaşları: Jedi'ın Dönüşü", "Star Wars: Episode VI - Return of the Jedi", 1983, "131 dk", 8.3, "ABD", ["Aksiyon", "Macera", "Fantastik"], "Richard Marquand", "Türkçe Dublaj & Altyazı"],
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
    "59":  "https://m.media-amazon.com/images/M/MV5BNmUyZDE0MzctZjllOS00NTliLTllZTgtNzFjNThkNzMwMmJjXkEyXkFqcGc@._V1_UX500_.jpg",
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
    "75":  "https://m.media-amazon.com/images/M/MV5BZTI1YTBiNmEtYWUxZi00YzFkLWIzNjMtMmZjMmY2NzM0ZWMzXkEyXkFqcGc@._V1_UX500_.jpg",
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

const IMDB_CAST_DATA = {"78":{"cast":["Robert Downey Jr.","Chris Evans"],"imdbId":"tt4154796"},"10":{"cast":["Clint Eastwood","Eli Wallach"],"imdbId":"tt0060196"},"63":{"cast":["Robert Downey Jr.","Chris Hemsworth"],"imdbId":"tt4154756"},"30":{"cast":["Michael J. Fox","Christopher Lloyd"],"imdbId":"tt0088763"},"87":{"cast":["Ellen Burstyn","Jared Leto"],"imdbId":"tt0180093"},"49":{"cast":["Tsutomu Tatsumi","Ayano Shiraishi"],"imdbId":"tt0095327"},"62":{"cast":["Kirk Douglas","Ralph Meeker"],"imdbId":"tt0050825"},"22":{"cast":["Toshirō Mifune","Takashi Shimura"],"imdbId":"tt0047478"},"13":{"cast":["Brad Pitt","Edward Norton"],"imdbId":"tt0137523"},"47":{"cast":["François Cluzet","Omar Sy"],"imdbId":"tt1675434"},"71":{"cast":["Kevin Spacey","Annette Bening"],"imdbId":"tt0169547"},"77":{"cast":["Mel Gibson","Sophie Marceau"],"imdbId":"tt0112573"},"73":{"cast":["Anthony Gonzalez","Gael García Bernal"],"imdbId":"tt2380307"},"91":{"cast":["Jim Carrey","Kate Winslet"],"imdbId":"tt0338013"},"3":{"cast":["Christian Bale","Heath Ledger"],"imdbId":"tt0468569"},"8":{"cast":["John Travolta","Uma Thurman"],"imdbId":"tt0110912"},"12":{"cast":["Elijah Wood","Ian McKellen"],"imdbId":"tt0167261"},"65":{"cast":["Tyrone Power","Marlene Dietrich"],"imdbId":"tt0051201"},"40":{"cast":["Miles Teller","J.K. Simmons"],"imdbId":"tt2582802"},"14":{"cast":["Leonardo DiCaprio","Joseph Gordon-Levitt"],"imdbId":"tt1375666"},"26":{"cast":["Tom Hanks","Michael Clarke Duncan"],"imdbId":"tt0120689"},"17":{"cast":["Robert De Niro","Ray Liotta"],"imdbId":"tt0099685"},"28":{"cast":["Arnold Schwarzenegger","Linda Hamilton"],"imdbId":"tt0103064"},"99":{"cast":["Mark Hamill","Harrison Ford"],"imdbId":"tt0086190"},"76":{"cast":["Jürgen Prochnow","Herbert Grönemeyer"],"imdbId":"tt0082096"},"36":{"cast":["Matthew Broderick","Jeremy Irons"],"imdbId":"tt0110357"},"4":{"cast":["Al Pacino","Robert De Niro"],"imdbId":"tt0071562"},"50":{"cast":["Henry Fonda","Charles Bronson"],"imdbId":"tt0064116"},"45":{"cast":["Kevin Spacey","Gabriel Byrne"],"imdbId":"tt0114814"},"60":{"cast":["Ulrich Mühe","Martina Gedeck"],"imdbId":"tt0405094"},"38":{"cast":["Shameik Moore","Hailee Steinfeld"],"imdbId":"tt9362722"},"83":{"cast":["Robert De Niro","James Woods"],"imdbId":"tt0087843"},"85":{"cast":["Gene Kelly","Donald O\u0027Connor"],"imdbId":"tt0045152"},"96":{"cast":["Peter O\u0027Toole","Alec Guinness"],"imdbId":"tt0056172"},"82":{"cast":["Ryūnosuke Kamiki","Mone Kamishiraishi"],"imdbId":"tt5311514"},"23":{"cast":["Jodie Foster","Anthony Hopkins"],"imdbId":"tt0102926"},"51":{"cast":["James Stewart","Grace Kelly"],"imdbId":"tt0047396"},"92":{"cast":["Keir Dullea","Gary Lockwood"],"imdbId":"tt0062622"},"20":{"cast":["Morgan Freeman","Brad Pitt"],"imdbId":"tt0114369"},"59":{"cast":["Ben Burtt","Elissa Knight"],"imdbId":"tt0910970"},"86":{"cast":["Toshirō Mifune","Yutaka Sada"],"imdbId":"tt0057565"},"69":{"cast":["Brad Pitt","Diane Kruger"],"imdbId":"tt0361748"},"54":{"cast":["Philippe Noiret","Enzo Cannavale"],"imdbId":"tt0095765"},"66":{"cast":["Jack Nicholson","Shelley Duvall"],"imdbId":"tt0081505"},"57":{"cast":["Harrison Ford","Karen Allen"],"imdbId":"tt0082971"},"43":{"cast":["Jean Reno","Gary Oldman"],"imdbId":"tt0110413"},"95":{"cast":["James Stewart","Kim Novak"],"imdbId":"tt0052357"},"80":{"cast":["Yôji Matsuda","Yuriko Ishida"],"imdbId":"tt0119698"},"35":{"cast":["Russell Crowe","Joaquin Phoenix"],"imdbId":"tt0172495"},"41":{"cast":["Christian Bale","Hugh Jackman"],"imdbId":"tt0482571"},"5":{"cast":["Henry Fonda","Lee J. Cobb"],"imdbId":"tt0050083"},"34":{"cast":["Anthony Perkins","Janet Leigh"],"imdbId":"tt0054215"},"6":{"cast":["Liam Neeson","Ralph Fiennes"],"imdbId":"tt0108052"},"53":{"cast":["Charles Chaplin","Virginia Cherrill"],"imdbId":"tt0021749"},"2":{"cast":["Marlon Brando","Al Pacino"],"imdbId":"tt0068646"},"44":{"cast":["Tatsuya Nakadai","Akira Ishihama"],"imdbId":"tt0056058"},"98":{"cast":["Peter Lorre","Ellen Widmann"],"imdbId":"tt0022100"},"72":{"cast":["Choi Min-sik","Yoo Ji-tae"],"imdbId":"tt0364569"},"11":{"cast":["Tom Hanks","Robin Wright"],"imdbId":"tt0109830"},"70":{"cast":["Christian Bale","Tom Hardy"],"imdbId":"tt1345836"},"68":{"cast":["Sigourney Weaver","Michael Biehn"],"imdbId":"tt0090605"},"1":{"cast":["Tim Robbins","Morgan Freeman"],"imdbId":"tt0111161"},"58":{"cast":["Jamie Foxx","Christoph Waltz"],"imdbId":"tt1853728"},"55":{"cast":["Martin Sheen","Marlon Brando"],"imdbId":"tt0078788"},"33":{"cast":["Song Kang-ho","Lee Sun-kyun"],"imdbId":"tt6751668"},"88":{"cast":["Tom Hanks","Tim Allen"],"imdbId":"tt0435761"},"67":{"cast":["Charles Chaplin","Paulette Goddard"],"imdbId":"tt0032553"},"27":{"cast":["Roberto Benigni","Nicoletta Braschi"],"imdbId":"tt0118799"},"16":{"cast":["Keanu Reeves","Laurence Fishburne"],"imdbId":"tt0133093"},"64":{"cast":["Shameik Moore","Jake Johnson"],"imdbId":"tt4633694"},"24":{"cast":["Tom Hanks","Matt Damon"],"imdbId":"tt0120815"},"19":{"cast":["Matthew McConaughey","Anne Hathaway"],"imdbId":"tt0816692"},"29":{"cast":["Mark Hamill","Harrison Ford"],"imdbId":"tt0076759"},"61":{"cast":["William Holden","Gloria Swanson"],"imdbId":"tt0043014"},"94":{"cast":["Harvey Keitel","Tim Roth"],"imdbId":"tt0105236"},"97":{"cast":["Orson Welles","Joseph Cotten"],"imdbId":"tt0033467"},"9":{"cast":["Elijah Wood","Ian McKellen"],"imdbId":"tt0120737"},"74":{"cast":["F. Murray Abraham","Tom Hulce"],"imdbId":"tt0086879"},"37":{"cast":["Timothée Chalamet","Zendaya"],"imdbId":"tt15239678"},"7":{"cast":["Elijah Wood","Ian McKellen"],"imdbId":"tt0167260"},"52":{"cast":["Sigourney Weaver","Tom Skerritt"],"imdbId":"tt0078748"},"81":{"cast":["Robin Williams","Matt Damon"],"imdbId":"tt0119217"},"39":{"cast":["Leonardo DiCaprio","Matt Damon"],"imdbId":"tt0407887"},"48":{"cast":["Charles Chaplin","Paulette Goddard"],"imdbId":"tt0027977"},"93":{"cast":["Mads Mikkelsen","Thomas Bo Larsen"],"imdbId":"tt2106476"},"90":{"cast":["Aleksey Kravchenko","Olga Mironova"],"imdbId":"tt0091251"},"21":{"cast":["James Stewart","Donna Reed"],"imdbId":"tt0038650"},"56":{"cast":["Guy Pearce","Carrie-Anne Moss"],"imdbId":"tt0209144"},"46":{"cast":["Humphrey Bogart","Ingrid Bergman"],"imdbId":"tt0034583"},"75":{"cast":["Tom Hanks","Tim Allen"],"imdbId":"tt29355505"},"79":{"cast":["Joaquin Phoenix","Robert De Niro"],"imdbId":"tt7286456"},"84":{"cast":["Aamir Khan","Madhavan"],"imdbId":"tt1187043"},"32":{"cast":["Adrien Brody","Thomas Kretschmann"],"imdbId":"tt0253474"},"89":{"cast":["Zain Al Rafeea","Yordanos Shifera"],"imdbId":"tt8267604"},"31":{"cast":["Miyu Irino","Rumi Hiiragi"],"imdbId":"tt0245429"},"15":{"cast":["Mark Hamill","Harrison Ford"],"imdbId":"tt0080684"},"25":{"cast":["Alexandre Rodrigues","Leandro Firmino"],"imdbId":"tt0317248"},"18":{"cast":["Jack Nicholson","Louise Fletcher"],"imdbId":"tt0073486"},"42":{"cast":["Edward Norton","Edward Furlong"],"imdbId":"tt0120586"},"100":{"cast":["Cary Grant","Eva Marie Saint"],"imdbId":"tt0053125"}};
const ACTOR_PHOTOS = {"Madhavan":"https://m.media-amazon.com/images/M/MV5BODBiZWU2N2UtZjNlOS00NzFmLWI5OWQtMDY0MzhhYzNkYTZjXkEyXkFqcGc@._V1_CR199,1,679,1019_.jpg","Philippe Noiret":"https://m.media-amazon.com/images/M/MV5BMTU2MzE2OTE0N15BMl5BanBnXkFtZTcwNTg2NzIwNw@@._V1_UX220_.jpg","James Stewart":"https://m.media-amazon.com/images/M/MV5BMjIwNzMzODY0NV5BMl5BanBnXkFtZTcwMDk3NDQyOA@@._V1_UX220_.jpg","Roberto Benigni":"https://m.media-amazon.com/images/M/MV5BMTUwMzI1Nzg5NF5BMl5BanBnXkFtZTYwODU5NjYz._V1_UX220_.jpg","Tom Skerritt":"https://m.media-amazon.com/images/M/MV5BNzY3Mjk5MTMyMl5BMl5BanBnXkFtZTYwMjUxMTc1._V1_UX220_.jpg","Joaquin Phoenix":"https://m.media-amazon.com/images/M/MV5BYjFjNGYzYjEtNGE0Ny00M2IyLTk5ZmYtODE3ZGFkMzVjYmNmXkEyXkFqcGc@._V1_UX220_.jpg","Diane Kruger":"https://m.media-amazon.com/images/M/MV5BMTM3MzY0Nzk2Ml5BMl5BanBnXkFtZTcwODQ0MTMyMw@@._V1_UX220_.jpg","Kim Novak":"https://m.media-amazon.com/images/M/MV5BNWIxY2Y1NzYtZDFhZi00OGUyLThkMWItMTQ1ZjlkODA3ODQ2XkEyXkFqcGc@._V1_UX220_.jpg","Robin Wright":"https://m.media-amazon.com/images/M/MV5BMTU0NTc4MzEyOV5BMl5BanBnXkFtZTcwODY0ODkzMQ@@._V1_UX220_.jpg","François Cluzet":"https://m.media-amazon.com/images/M/MV5BMTkyNjcyNjE0Nl5BMl5BanBnXkFtZTcwMTY5NTc1NA@@._V1_UX220_.jpg","Christian Bale":"https://m.media-amazon.com/images/M/MV5BMTkxMzk4MjQ4MF5BMl5BanBnXkFtZTcwMzExODQxOA@@._V1_UX220_.jpg","J.K. Simmons":"https://m.media-amazon.com/images/M/MV5BMzg2NTI5NzQ1MV5BMl5BanBnXkFtZTgwNjI1NDEwMDI@._V1_UX220_.jpg","Mel Gibson":"https://m.media-amazon.com/images/M/MV5BNTUzOTMwNTM0OV5BMl5BanBnXkFtZTcwNDQwMTUxMw@@._V1_UX220_.jpg","Gary Oldman":"https://m.media-amazon.com/images/M/MV5BMTc3NTM4MzQ5MV5BMl5BanBnXkFtZTcwOTE4MDczNw@@._V1_UX220_.jpg","Tom Hulce":"https://m.media-amazon.com/images/M/MV5BMTM0ODY0MTE0NF5BMl5BanBnXkFtZTcwOTQwNTIzOA@@._V1_UX220_.jpg","Tom Hanks":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Miles Teller":"https://m.media-amazon.com/images/M/MV5BNWI3YWY1NWQtNDVhMy00ZWE1LWI2MzUtOTczNTg5MTllZmNjXkEyXkFqcGc@._V1_UX220_.jpg","Aleksey Kravchenko":"https://m.media-amazon.com/images/M/MV5BMjIyODk0OTIzMF5BMl5BanBnXkFtZTgwNTM4MTI2MTE@._V1_UX220_.jpg","Liam Neeson":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Mone Kamishiraishi":"https://m.media-amazon.com/images/M/MV5BNjVjMDg1YmQtNDIxMC00ZTI5LTk4ZWEtMTgxNTVmMTMwNTdmXkEyXkFqcGc@._V1_UX220_.jpg","Harvey Keitel":"https://m.media-amazon.com/images/M/MV5BMTcxMDcxMjgxOV5BMl5BanBnXkFtZTcwODc2NTk2MQ@@._V1_UX220_.jpg","Jean Reno":"https://m.media-amazon.com/images/M/MV5BMTgzNjA1MjY2M15BMl5BanBnXkFtZTYwMjgzOTk0._V1_UX220_.jpg","Charles Chaplin":"https://m.media-amazon.com/images/M/MV5BNDcwMDc0ODAzOF5BMl5BanBnXkFtZTgwNTY2OTI1MDE@._V1_UX220_.jpg","Tim Allen":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Jared Leto":"https://m.media-amazon.com/images/M/MV5BMTczMjUwNDUzMF5BMl5BanBnXkFtZTgwNDA4OTAzMTE@._V1_UX220_.jpg","Mark Hamill":"https://m.media-amazon.com/images/M/MV5BMjZjY2I2NmYtMTMxMC00OTYwLWI0M2UtZWNkYzMyOGNlNmY4XkEyXkFqcGc@._V1_UX220_.jpg","Shameik Moore":"https://m.media-amazon.com/images/M/MV5BMjAwNDU2OTc5M15BMl5BanBnXkFtZTgwOTk0ODMyNDE@._V1_UX220_.jpg","Gene Kelly":"https://m.media-amazon.com/images/M/MV5BMGRjYTg5OGItYTFjZC00ZjU2LWI0NzgtYzFlZjYxYmUzMDkwXkEyXkFqcGc@._V1_UX220_.jpg","Jamie Foxx":"https://m.media-amazon.com/images/M/MV5BMTkyNjY1NDg3NF5BMl5BanBnXkFtZTgwNjA2MTg0MzE@._V1_UX220_.jpg","Tom Hardy":"https://m.media-amazon.com/images/M/MV5BMTQ3ODEyNjA4Nl5BMl5BanBnXkFtZTgwMTE4ODMyMjE@._V1_UX220_.jpg","Humphrey Bogart":"https://m.media-amazon.com/images/M/MV5BYjA0YmRkMTAtYTU0ZC00MTU5LTlmYjgtOTdkMDU4Y2M0OTU1XkEyXkFqcGc@._V1_UX220_.jpg","Thomas Bo Larsen":"https://m.media-amazon.com/images/M/MV5BMTYyODM1NjAxMV5BMl5BanBnXkFtZTcwMzkwNTM4Nw@@._V1_UX220_.jpg","Tsutomu Tatsumi":"","Marlon Brando":"https://m.media-amazon.com/images/M/MV5BMTg3MDYyMDE5OF5BMl5BanBnXkFtZTcwNjgyNTEzNA@@._V1_UX220_.jpg","Eli Wallach":"https://m.media-amazon.com/images/M/MV5BNDcwZDdiZWEtMGYxYS00MjI0LTgwNjctMWVkODZiZGE1ZDdjXkEyXkFqcGc@._V1_UX220_.jpg","Cary Grant":"https://m.media-amazon.com/images/M/MV5BNjYwZjAwNjAtMmI4NC00MTg1LTk1MTktZTQwOGEyMDk1N2IzXkEyXkFqcGc@._V1_UX220_.jpg","Matthew McConaughey":"https://m.media-amazon.com/images/M/MV5BMTg0MDc3ODUwOV5BMl5BanBnXkFtZTcwMTk2NjY4Nw@@._V1_UX220_.jpg","Virginia Cherrill":"https://m.media-amazon.com/images/M/MV5BYzM1ZmUyZjAtYzBhNi00ZjZiLWEyNzUtM2U0MTE5Njc4YTEzXkEyXkFqcGc@._V1_UX220_.jpg","Kate Winslet":"https://m.media-amazon.com/images/M/MV5BODgzMzM2NTE0Ml5BMl5BanBnXkFtZTcwMTcyMTkyOQ@@._V1_UX220_.jpg","Edward Furlong":"https://m.media-amazon.com/images/M/MV5BMTI1MzgxODkyMl5BMl5BanBnXkFtZTcwNTc1NDIzMQ@@._V1_UX220_.jpg","Mads Mikkelsen":"https://m.media-amazon.com/images/M/MV5BMTcyMTU5MzgxMF5BMl5BanBnXkFtZTYwMDI0NjI1._V1_UX220_.jpg","Tim Roth":"https://m.media-amazon.com/images/M/MV5BMjA5NTA3MDQyOV5BMl5BanBnXkFtZTcwODM4NDE3Mw@@._V1_UX220_.jpg","Louise Fletcher":"https://m.media-amazon.com/images/M/MV5BMTIzOTcwNzYzMl5BMl5BanBnXkFtZTYwMjQ3MTI0._V1_UX220_.jpg","Rumi Hiiragi":"https://m.media-amazon.com/images/M/MV5BOTE2ZTYxNjgtNGM0MC00ZmUxLTkwOGMtNTY4ZTFjNTg3MWE5XkEyXkFqcGc@._V1_UX220_.jpg","Ayano Shiraishi":"","Ulrich Mühe":"https://m.media-amazon.com/images/M/MV5BMTcwNzQ0OTAxOV5BMl5BanBnXkFtZTcwNDcyODczMQ@@._V1_UX220_.jpg","Edward Norton":"https://m.media-amazon.com/images/M/MV5BMTYwNjQ5MTI1NF5BMl5BanBnXkFtZTcwMzU5MTI2Mw@@._V1_UX220_.jpg","Sophie Marceau":"https://m.media-amazon.com/images/M/MV5BMTc5NjA5OTk4Ml5BMl5BanBnXkFtZTYwNzkyNzYz._V1_UX220_.jpg","Harrison Ford":"https://m.media-amazon.com/images/M/MV5BMTY4Mjg0NjIxOV5BMl5BanBnXkFtZTcwMTM2NTI3MQ@@._V1_UX220_.jpg","Adrien Brody":"https://m.media-amazon.com/images/M/MV5BMjI3ODkxMjU3OF5BMl5BanBnXkFtZTgwMTk2Njk3MTE@._V1_UX220_.jpg","Takashi Shimura":"https://m.media-amazon.com/images/M/MV5BMTUyNjY0ODYyMV5BMl5BanBnXkFtZTcwMDg0MTc4Ng@@._V1_UX220_.jpg","Linda Hamilton":"https://m.media-amazon.com/images/M/MV5BZTI1MmRmYmMtYTZiMy00NGFkLThkMGEtNjgyYjFhMzE2NjUzXkEyXkFqcGc@._V1_UX220_.jpg","Marlene Dietrich":"https://m.media-amazon.com/images/M/MV5BMDQyNTBhNjMtODVkNS00Njk0LTg3MmYtODQ1MzQzYzcxZDI0XkEyXkFqcGc@._V1_UX220_.jpg","Jim Carrey":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","James Woods":"https://m.media-amazon.com/images/M/MV5BMTM3NTEzNjI5NV5BMl5BanBnXkFtZTcwNjQzOTkwNA@@._V1_UX220_.jpg","Aamir Khan":"https://m.media-amazon.com/images/M/MV5BMjAwMjk3NDUzN15BMl5BanBnXkFtZTcwNjI4MTY0NA@@._V1_UX220_.jpg","Toshirō Mifune":"https://m.media-amazon.com/images/M/MV5BMTM3NzE2MzEyNF5BMl5BanBnXkFtZTcwNzA5MTU4Mw@@._V1_UX220_.jpg","Jake Johnson":"https://m.media-amazon.com/images/M/MV5BMjExMzc5NDM0Nl5BMl5BanBnXkFtZTcwOTU3MDU3OA@@._V1_UX220_.jpg","Robin Williams":"https://m.media-amazon.com/images/M/MV5BNTYzMjc2Mjg4MF5BMl5BanBnXkFtZTcwODc1OTQwNw@@._V1_UX220_.jpg","Ralph Fiennes":"https://m.media-amazon.com/images/M/MV5BMzc5MjE1NDgyN15BMl5BanBnXkFtZTcwNzg2ODgwNA@@._V1_UX220_.jpg","Herbert Grönemeyer":"https://m.media-amazon.com/images/M/MV5BMjcxNzgyOTk5Nl5BMl5BanBnXkFtZTcwNDE4MDkxNA@@._V1_UX220_.jpg","Arnold Schwarzenegger":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Leonardo DiCaprio":"https://m.media-amazon.com/images/M/MV5BMjI0MTg3MzI0M15BMl5BanBnXkFtZTcwMzQyODU2Mw@@._V1_UX220_.jpg","Kevin Spacey":"https://m.media-amazon.com/images/M/MV5BMTY1NzMyODc3Nl5BMl5BanBnXkFtZTgwNzE2MzA1NDM@._V1_UX220_.jpg","Olga Mironova":"https://m.media-amazon.com/images/M/MV5BMjAyMjg3MzY0MF5BMl5BanBnXkFtZTgwNDM4MTI2MTE@._V1_UX220_.jpg","Morgan Freeman":"https://m.media-amazon.com/images/M/MV5BNzExODU5YjktYmJlZC00YzllLWE0MWEtZTBlYmZkMGM0MTExXkEyXkFqcGc@._V1_UX220_.jpg","Ryūnosuke Kamiki":"https://m.media-amazon.com/images/M/MV5BMTNlYTgwMmItM2EzOC00OTQwLTk3MzktZGQwYTFhODZiZmUwXkEyXkFqcGc@._V1_UX220_.jpg","Orson Welles":"https://m.media-amazon.com/images/M/MV5BNTZmNzM4YTItMzMzMC00NjgwLTkyYTgtNTNiOTFiNWEyMzIyXkEyXkFqcGc@._V1_UX220_.jpg","Tim Robbins":"https://m.media-amazon.com/images/M/MV5BMTI1OTYxNzAxOF5BMl5BanBnXkFtZTYwNTE5ODI4._V1_UX220_.jpg","Anthony Perkins":"https://m.media-amazon.com/images/M/MV5BZDkzNjU1OGUtMzFkYi00Yjg4LWIxMDYtYWQyNDY0N2UxNTYzXkEyXkFqcGc@._V1_UX220_.jpg","Jonas Karlsson":"https://m.media-amazon.com/images/M/MV5BMTYxMjQ3MDY0MF5BMl5BanBnXkFtZTcwNjM3MTk1MQ@@._V1_UX220_.jpg","Paulette Goddard":"https://m.media-amazon.com/images/M/MV5BY2NlNGYyODUtZGJiZi00YmUxLTlhM2MtYjI3NjgzZDZhNGJhXkEyXkFqcGc@._V1_UX220_.jpg","Omar Sy":"https://m.media-amazon.com/images/M/MV5BMjI2MjE3MDQ3NV5BMl5BanBnXkFtZTcwOTY0NzU0Nw@@._V1_UX220_.jpg","Hugh Jackman":"https://m.media-amazon.com/images/M/MV5BNDExMzIzNjk3Nl5BMl5BanBnXkFtZTcwOTE4NDU5OA@@._V1_UX220_.jpg","Chris Hemsworth":"https://m.media-amazon.com/images/M/MV5BOTU2MTI0NTIyNV5BMl5BanBnXkFtZTcwMTA4Nzc3OA@@._V1_UX220_.jpg","Timothée Chalamet":"https://m.media-amazon.com/images/M/MV5BZTIyZWY4ZjktOGJiZi00NGFkLTllMjctZjJjMmNiMjIxOTY2XkEyXkFqcGc@._V1_UX220_.jpg","Ian McKellen":"https://m.media-amazon.com/images/M/MV5BMTQ2MjgyNjk3MV5BMl5BanBnXkFtZTcwNTA3NTY5Mg@@._V1_UX220_.jpg","Robert De Niro":"https://m.media-amazon.com/images/M/MV5BMjAwNDU3MzcyOV5BMl5BanBnXkFtZTcwMjc0MTIxMw@@._V1_UX220_.jpg","Robert Downey Jr.":"https://m.media-amazon.com/images/M/MV5BNzg1MTUyNDYxOF5BMl5BanBnXkFtZTgwNTQ4MTE2MjE@._V1_UX220_.jpg","Lee J. Cobb":"https://m.media-amazon.com/images/M/MV5BNDc3MTM0MDQyMF5BMl5BanBnXkFtZTYwMTczMTg2._V1_UX220_.jpg","Uma Thurman":"https://m.media-amazon.com/images/M/MV5BMjMxNzk1MTQyMl5BMl5BanBnXkFtZTgwMDIzMDEyMTE@._V1_UX220_.jpg","Zendaya":"https://m.media-amazon.com/images/M/MV5BZjM5N2U3MzQtZWU5My00YzE0LThmZTgtYjE1NDJjNmIzZmIxXkEyXkFqcGc@._V1_UX220_.jpg","Enzo Cannavale":"https://m.media-amazon.com/images/M/MV5BMTRlMWFkMWMtYTYyOS00ZTk1LTk0ZjMtNTIyY2E2MTkzYTY5XkEyXkFqcGc@._V1_UX220_.jpg","Russell Crowe":"https://m.media-amazon.com/images/M/MV5BMTQyMTExNTMxOF5BMl5BanBnXkFtZTcwNDg1NzkzNw@@._V1_UX220_.jpg","Ralph Meeker":"https://m.media-amazon.com/images/M/MV5BNDUyMTg5MjA2MF5BMl5BanBnXkFtZTcwNzUxMjMxOA@@._V1_UX220_.jpg","Tyrone Power":"https://m.media-amazon.com/images/M/MV5BZWVhNGVkMmYtMzcyZS00YzRlLTllZDItNDgzMDM4ODc3MjJhXkEyXkFqcGc@._V1_UX220_.jpg","Alexandre Rodrigues":"https://m.media-amazon.com/images/M/MV5BMTc5MzkzNzk5MV5BMl5BanBnXkFtZTcwMjc4MTE5Ng@@._V1_UX220_.jpg","Song Kang-ho":"https://m.media-amazon.com/images/M/MV5BYmI2OTQwMmItMDI5OS00OGQxLWIyZGUtNThlNjRjODkwMTI1XkEyXkFqcGc@._V1_UX220_.jpg","Keanu Reeves":"https://m.media-amazon.com/images/M/MV5BNDEzOTdhNDUtY2EyMy00YTNmLWE5MjItZmRjMmQzYTRlMGRkXkEyXkFqcGc@._V1_UX220_.jpg","Choi Min-sik":"https://m.media-amazon.com/images/M/MV5BYTFjZDU0MzUtZTg4Ny00YmQ5LTk0NmYtZDFhYjliNzUyMjFlXkEyXkFqcGc@._V1_UX220_.jpg","Alec Guinness":"https://m.media-amazon.com/images/M/MV5BMTUyMjgzMjczOF5BMl5BanBnXkFtZTgwNzcyMzQyNDM@._V1_UX220_.jpg","Christopher Lloyd":"https://m.media-amazon.com/images/M/MV5BZDM3MjdhZjktMGEyMi00NDRmLThhNjUtNGU3MGE1ZDk3MmI0XkEyXkFqcGc@._V1_UX220_.jpg","Gabriel Byrne":"https://m.media-amazon.com/images/M/MV5BN2E4NmE3N2EtZDY2MC00ZTc4LWI5ODQtYTYyNTdiZmU4ZjQzXkEyXkFqcGc@._V1_UX220_.jpg","Karen Allen":"https://m.media-amazon.com/images/M/MV5BMTg2NjgyMjQwMF5BMl5BanBnXkFtZTcwNzkwMjE3MQ@@._V1_UX220_.jpg","Martin Sheen":"https://m.media-amazon.com/images/M/MV5BOTM1MTA5MTY0MV5BMl5BanBnXkFtZTcwMTQ4OTUzMg@@._V1_UX220_.jpg","F. Murray Abraham":"https://m.media-amazon.com/images/M/MV5BYjUxMDFjMTUtNGJjYy00ZGFhLWEyZGYtZTg1NjdjMWU0NmY4XkEyXkFqcGc@._V1_UX220_.jpg","Chris Evans":"https://m.media-amazon.com/images/M/MV5BNzQ0YWM1ODEtZDFkYy00MGJhLTkwZDUtMzVkZjljODU3ZTRmXkEyXkFqcGc@._V1_UX220_.jpg","Jodie Foster":"https://m.media-amazon.com/images/M/MV5BMTM3MjgyOTQwNF5BMl5BanBnXkFtZTcwMDczMzEwNA@@._V1_UX220_.jpg","Ellen Burstyn":"https://m.media-amazon.com/images/M/MV5BMTU4MjYxMDc3MF5BMl5BanBnXkFtZTYwNzU3MDIz._V1_UX220_.jpg","Jack Nicholson":"https://m.media-amazon.com/images/M/MV5BMTQ3OTY0ODk0M15BMl5BanBnXkFtZTYwNzE4Njc4._V1_UX220_.jpg","Thomas Kretschmann":"https://m.media-amazon.com/images/M/MV5BMTY1Njc5MzE1OF5BMl5BanBnXkFtZTcwMTc1NDM4Nw@@._V1_UX220_.jpg","Eva Marie Saint":"https://m.media-amazon.com/images/M/MV5BYWE4ZDMyN2UtNjdlMC00YzcyLWIxMTItMmVjYjFlNWFkY2UyXkEyXkFqcGc@._V1_UX220_.jpg","Yutaka Sada":"https://m.media-amazon.com/images/M/MV5BYjA0YmQ3OWEtMjk2Yi00NTA2LWI5NTItNTQ4NWE4MDQxZTBkXkEyXkFqcGc@._V1_UX220_.jpg","Al Pacino":"https://m.media-amazon.com/images/M/MV5BMTQzMzg1ODAyNl5BMl5BanBnXkFtZTYwMjAxODQ1._V1_UX220_.jpg","Tatsuya Nakadai":"https://m.media-amazon.com/images/M/MV5BMTM5MzYwNDA3NV5BMl5BanBnXkFtZTcwNDExMTMwNw@@._V1_UX220_.jpg","Michael Biehn":"https://m.media-amazon.com/images/M/MV5BODBkMzQwZmUtN2QxNS00YmExLThhNTYtMzIzNTA4NDBjYzliXkEyXkFqcGc@._V1_UX220_.jpg","Sigourney Weaver":"https://m.media-amazon.com/images/M/MV5BMTk1MTcyNTE3OV5BMl5BanBnXkFtZTcwMTA0MTMyMw@@._V1_UX220_.jpg","Yuriko Ishida":"https://m.media-amazon.com/images/M/MV5BNjQ2OGMzOWUtN2U2ZS00ZWJlLWJjMzctNTBiNDc0YWRiM2NhXkEyXkFqcGc@._V1_UX220_.jpg","Hailee Steinfeld":"https://m.media-amazon.com/images/M/MV5BYjg0MjA4OGEtMTc1ZS00ZmJhLTgyYjItMTY4YjI0NjVjNjllXkEyXkFqcGc@._V1_UX220_.jpg","Anthony Hopkins":"https://m.media-amazon.com/images/M/MV5BMTg5ODk1NTc5Ml5BMl5BanBnXkFtZTYwMjAwOTI4._V1_UX220_.jpg","Leandro Firmino":"https://m.media-amazon.com/images/M/MV5BMTQ5MjM3ODIyM15BMl5BanBnXkFtZTcwNTMzNDY3Mw@@._V1_UX220_.jpg","Elijah Wood":"https://m.media-amazon.com/images/M/MV5BMTM0NDIxMzQ5OF5BMl5BanBnXkFtZTcwNzAyNTA4Nw@@._V1_UX220_.jpg","Ray Liotta":"https://m.media-amazon.com/images/M/MV5BMTU3NzM5MjUwMF5BMl5BanBnXkFtZTYwNDM2NDky._V1_UX220_.jpg","Charles Bronson":"https://m.media-amazon.com/images/M/MV5BYWVjNDExMTgtMGE2OS00ZWNiLWIwNjYtMmI1ZDYwMTg1OWE2XkEyXkFqcGc@._V1_UX220_.jpg","Annette Bening":"https://m.media-amazon.com/images/M/MV5BZjkzMmEwNDItZDViZC00ODM4LWE3ZWUtODM2OGQxMjhjZmFhXkEyXkFqcGc@._V1_UX220_.jpg","Yôji Matsuda":"https://m.media-amazon.com/images/M/MV5BNjAxZjNmNTUtYTE4Mi00MGYxLTliMzctYmMzNzZjNDVmMGRiXkEyXkFqcGc@._V1_UX220_.jpg","Peter Lorre":"https://m.media-amazon.com/images/M/MV5BY2UwNmNjMjYtOWU2YS00MmU2LWEzZDktMmQwYzFmM2I0YTcxXkEyXkFqcGc@._V1_UX220_.jpg","Michael J. Fox":"https://m.media-amazon.com/images/M/MV5BMTcwNzM0MjE4NF5BMl5BanBnXkFtZTcwMDkxMzEwMw@@._V1_UX220_.jpg","William Holden":"https://m.media-amazon.com/images/M/MV5BODczZTljZWItNjVhMi00Zjg4LWFlYzMtMWM5MzAxNWFmMjc3XkEyXkFqcGc@._V1_UX220_.jpg","Ingrid Bergman":"https://m.media-amazon.com/images/M/MV5BMjQyMTYxODQzMF5BMl5BanBnXkFtZTgwMDA1MTI2NDM@._V1_UX220_.jpg","Movies and shows to celebrate the holiday season":"","Anthony Gonzalez":"https://m.media-amazon.com/images/M/MV5BOGJjNjhhMzktZmE5Yy00Zjg1LWI3YWUtNzc5Njg3ZjM1ZDM2XkEyXkFqcGc@._V1_UX220_.jpg","Miyu Irino":"https://m.media-amazon.com/images/M/MV5BOTVmNDU2MjYtMjhmNS00NjQ0LWJkZGItZjdlYjZlN2YzYWRhXkEyXkFqcGc@._V1_UX220_.jpg","Keir Dullea":"https://m.media-amazon.com/images/M/MV5BMzFjZmUwNTgtYWQwYy00ZTUzLWE4MTEtZTQ1ZDVmZDNhZmFkXkEyXkFqcGc@._V1_UX220_.jpg","Clint Eastwood":"https://m.media-amazon.com/images/M/MV5BMTg3MDc0MjY0OV5BMl5BanBnXkFtZTcwNzU1MDAxOA@@._V1_UX220_.jpg","Martina Gedeck":"https://m.media-amazon.com/images/M/MV5BMTQ2MjY3MDYwNV5BMl5BanBnXkFtZTcwMTQ0MjAxNA@@._V1_UX220_.jpg","Anne Hathaway":"https://m.media-amazon.com/images/M/MV5BYWQ5MzViNjUtODdmMi00MjYxLTg0OTItM2NkOTg1YzFjYjMxXkEyXkFqcGc@._V1_CR427,126,1366,2049_.jpg","Christoph Waltz":"https://m.media-amazon.com/images/M/MV5BMTM4MDk3OTYxOF5BMl5BanBnXkFtZTcwMDk5OTUwOQ@@._V1_UX220_.jpg","Laurence Fishburne":"https://m.media-amazon.com/images/M/MV5BMTc0NjczNDc1MV5BMl5BanBnXkFtZTYwMDU0Mjg1._V1_UX220_.jpg","Joseph Cotten":"https://m.media-amazon.com/images/M/MV5BMjA2MGMyZTQtNGQ3OC00YmJmLWE3NjQtNmM5M2NmN2I1YTIyXkEyXkFqcGc@._V1_UX220_.jpg","Gloria Swanson":"https://m.media-amazon.com/images/M/MV5BYzgxZDg5ZjctYWQyMi00YWQyLTgyMmMtYzk3NzMwZDFhZTlmXkEyXkFqcGc@._V1_UX220_.jpg","Jennie Silfverhjelm":"","Heath Ledger":"https://m.media-amazon.com/images/M/MV5BMTI2NTY0NzA4MF5BMl5BanBnXkFtZTYwMjE1MDE0._V1_UX220_.jpg","Janet Leigh":"https://m.media-amazon.com/images/M/MV5BNmQ0Yzc1NjEtNGRmZi00YmJiLWI1MzAtMmNlNDJlYTU3MTJkXkEyXkFqcGc@._V1_UX220_.jpg","Gael García Bernal":"https://m.media-amazon.com/images/M/MV5BMTkzNjg4NzMwNF5BMl5BanBnXkFtZTYwMjExNjQ0._V1_UX220_.jpg","Yoo Ji-tae":"https://m.media-amazon.com/images/M/MV5BYTE2ZGQzYTMtZGU3MS00OWRjLWEwMjctMDMzNTRiYTU3MjQ5XkEyXkFqcGc@._V1_UX220_.jpg","Ellen Widmann":"","Jürgen Prochnow":"https://m.media-amazon.com/images/M/MV5BMTgyNzQ3NDk4OF5BMl5BanBnXkFtZTYwMDgxMjA3._V1_UX220_.jpg","Grace Kelly":"https://m.media-amazon.com/images/M/MV5BMGU3YzE0YWUtYzlkMy00MmNmLThjM2UtNTEzY2RmNmM5NjU1XkEyXkFqcGc@._V1_UX220_.jpg","Jeremy Irons":"https://m.media-amazon.com/images/M/MV5BMTY5Mzg2NDY5OV5BMl5BanBnXkFtZTcwMDQwNzA0Mg@@._V1_UX220_.jpg","Gary Lockwood":"https://m.media-amazon.com/images/M/MV5BOTdmYzY4MDItNjM5OS00NTJlLWJkMjktZTYwYzBhMTU0ZWFmXkEyXkFqcGc@._V1_UX220_.jpg","Michael Clarke Duncan":"https://m.media-amazon.com/images/M/MV5BMTI3NDY2ODk5OV5BMl5BanBnXkFtZTYwMjQ0NzE0._V1_UX220_.jpg","Matt Damon":"https://m.media-amazon.com/images/M/MV5BMTM0NzYzNDgxMl5BMl5BanBnXkFtZTcwMDg2MTMyMw@@._V1_UX220_.jpg","Peter O\u0027Toole":"https://m.media-amazon.com/images/M/MV5BMjA0MDYyNzczN15BMl5BanBnXkFtZTYwNjMzNjMz._V1_UX220_.jpg","Guy Pearce":"https://m.media-amazon.com/images/M/MV5BMTgyNzc2NzY3Nl5BMl5BanBnXkFtZTgwNTMzMzAwMjE@._V1_UX220_.jpg","Kirk Douglas":"https://m.media-amazon.com/images/M/MV5BNDgzZTFlMGEtZjYwMy00MjJiLWE4MGQtNmUyODAxZGE0NDE1XkEyXkFqcGc@._V1_UX220_.jpg","Matthew Broderick":"https://m.media-amazon.com/images/M/MV5BODQ0ZDUwYTktNzEyYi00MjAyLTkzN2ItZGE1NGIzYzIwMmVhXkEyXkFqcGc@._V1_UX220_.jpg","Akira Ishihama":"https://m.media-amazon.com/images/M/MV5BMTAyODRmZTEtMTlmOC00NjI3LWJhOGQtMjU2NTI3NTk2YzBmXkEyXkFqcGc@._V1_UX220_.jpg","Donald O\u0027Connor":"https://m.media-amazon.com/images/M/MV5BZDY2Y2RmOGUtNWFiOC00NDBmLTkzN2ItMTBiZTgxMjQxOWY3XkEyXkFqcGc@._V1_UX220_.jpg","Brad Pitt":"https://m.media-amazon.com/images/M/MV5BMjA1MjE2MTQ2MV5BMl5BanBnXkFtZTcwMjE5MDY0Nw@@._V1_UX220_.jpg","Lee Sun-kyun":"https://m.media-amazon.com/images/M/MV5BNGQxYmRlZjctMWFjYi00MDA5LWE1ZjAtNjlmY2ZjY2U4YzE4XkEyXkFqcGc@._V1_UX220_.jpg","Shelley Duvall":"https://m.media-amazon.com/images/M/MV5BNjE4MTY1Mzk0N15BMl5BanBnXkFtZTgwOTQzNDE2MDE@._V1_UX220_.jpg","Henry Fonda":"https://m.media-amazon.com/images/M/MV5BOTEwNjQ2ODQ4Nl5BMl5BanBnXkFtZTYwMzEwMTM2._V1_UX220_.jpg","Yordanos Shifera":"","Nicoletta Braschi":"https://m.media-amazon.com/images/M/MV5BMTcyMjUxNzMzOF5BMl5BanBnXkFtZTYwMzM1NDM3._V1_UX220_.jpg","Carrie-Anne Moss":"https://m.media-amazon.com/images/M/MV5BMTYxMjgwNzEwOF5BMl5BanBnXkFtZTcwNTQ0NzI5Ng@@._V1_UX220_.jpg","Joseph Gordon-Levitt":"https://m.media-amazon.com/images/M/MV5BMTY3NTk0NDI3Ml5BMl5BanBnXkFtZTgwNDA3NjY0MjE@._V1_UX220_.jpg","John Travolta":"https://m.media-amazon.com/images/M/MV5BNWUyNDZiMjItMjQzMy00YmQyLTliOTYtOGRkYzNhZTk5NDBiXkEyXkFqcGc@._V1_UX220_.jpg","Zain Al Rafeea":"https://m.media-amazon.com/images/M/MV5BOGNhMTI0ZjUtMmQxNC00YzBiLWE3MmMtYjVhMThhN2Y5OTEyXkEyXkFqcGc@._V1_UX220_.jpg","Viggo Mortensen":"","Donna Reed":"","Ben Burtt":"","Elissa Knight":""};

const DEFAULT_MOVIES = RAW_TOP_100.map((m) => {
  const [rank, title, originalTitle, year, duration, imdb, country, genres, director, lang] = m;
  const poster = IMDB_POSTERS[String(rank)] || "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80";
  const banner = poster.replace("_V1_UX500_", "_V1_UX1200_");
  const castInfo = IMDB_CAST_DATA[String(rank)] || {};
  const castList = (castInfo.cast && castInfo.cast.length) ? castInfo.cast : [director];
  return {
    id: rank,
    rank,
    imdbId: castInfo.imdbId || "",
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
    sources: [
      { name: "CinePlayer Hızlı (1080p)", lang },
      { name: "StreamVIP (720p)", lang: "Türkçe Altyazılı" }
    ]
  };
});

function getMovies() {
  const ver = localStorage.getItem('cine_db_version');
  const stored = localStorage.getItem('cine_movies_db');
  if (ver !== DB_VERSION || !stored) {
    localStorage.setItem('cine_db_version', DB_VERSION);
    localStorage.setItem('cine_movies_db', JSON.stringify(DEFAULT_MOVIES));
    return DEFAULT_MOVIES;
  }
  try {
    return JSON.parse(stored);
  } catch (e) {
    return DEFAULT_MOVIES;
  }
}

function saveMovies(movies) {
  localStorage.setItem('cine_db_version', DB_VERSION);
  localStorage.setItem('cine_movies_db', JSON.stringify(movies));
}

let MOVIES = getMovies();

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
    localStorage.setItem('cine_user', JSON.stringify(ADMIN_ACCOUNT));
    return ADMIN_ACCOUNT;
  }
  try {
    return JSON.parse(u);
  } catch (e) {
    return ADMIN_ACCOUNT;
  }
}

function isAdmin() {
  const user = getCurrentUser();
  return user && user.isLoggedIn && user.role === 'admin';
}

function logoutUser() {
  const u = getCurrentUser();
  u.isLoggedIn = false;
  localStorage.setItem('cine_user', JSON.stringify(u));
  location.reload();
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

function loginUserAccount(email, password) {
  const cleanEmail = (email || '').trim().toLowerCase();
  const users = getRegisteredUsers();
  const existing = users.find(u => u.email.toLowerCase() === cleanEmail);

  let user;
  if (cleanEmail.includes("admin") || cleanEmail === "admin@cinepalto.com") {
    user = {
      name: "CinePalto Admin",
      email: cleanEmail || "admin@cinepalto.com",
      role: "admin",
      isLoggedIn: true
    };
  } else if (existing) {
    if (existing.password !== password) {
      alert("Hatalı şifre! Lütfen tekrar deneyin.");
      return;
    }
    user = {
      name: existing.name,
      email: existing.email,
      role: existing.role || "user",
      isLoggedIn: true
    };
  } else {
    user = {
      name: cleanEmail.split('@')[0] || "Kullanıcı",
      email: cleanEmail || "uye@cinepalto.com",
      role: "user",
      isLoggedIn: true
    };
  }

  localStorage.setItem('cine_user', JSON.stringify(user));
  alert(`Başarıyla giriş yapıldı. Hoş geldiniz, ${user.name}!`);
  location.reload();
}

function registerUserAccount(name, email, password, passwordConfirm) {
  const cleanName = (name || '').trim();
  const cleanEmail = (email || '').trim().toLowerCase();

  if (!cleanName || !cleanEmail || !password) {
    alert("Lütfen tüm alanları doldurun.");
    return;
  }
  if (password.length < 6) {
    alert("Şifre en az 6 karakter olmalıdır.");
    return;
  }
  if (password !== passwordConfirm) {
    alert("Şifreler birbiriyle eşleşmiyor!");
    return;
  }

  const users = getRegisteredUsers();
  if (users.some(u => u.email.toLowerCase() === cleanEmail) || cleanEmail === "admin@cinepalto.com") {
    alert("Bu e-posta adresi ile zaten bir üyelik mevcut. Lütfen giriş yapın.");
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

  alert(`Üyeliğiniz oluşturuldu! Hoş geldiniz, ${newUser.name}!`);
  location.reload();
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

// Film Kartı HTML Şablonu (Kapakta sadece 1080p / 720p / 480p ve yayın yılı)
function renderMovieCard(movie, showRank = false) {
  const isDub = movie.lang.includes("Dublaj");
  const isSub = movie.lang.includes("Altyazı");
  let langText = "YERLİ";
  if (isDub && isSub) langText = "DUAL";
  else if (isDub) langText = "DUBLAJ";
  else if (isSub) langText = "ALTYAZI";

  const qualityLabel = (movie.quality || '1080p').replace(/\s*(Full\s*HD|FHD|HD|SD)/gi, '').trim();
  const rankBadge = (showRank && movie.rank)
    ? `<span class="badge red" style="position:absolute;top:8px;left:8px;z-index:3">#${movie.rank}</span>`
    : `<span class="badge badge-top-left gold">⭐ ${movie.imdb}</span>`;

  const imdbExtra = (showRank && movie.rank)
    ? `<span class="rating">⭐ ${movie.imdb}</span>`
    : `<span style="color:var(--mut);font-weight:600">${movie.genres[0]}</span>`;

  const movieUrl = getMovieUrl(movie);

  return `
    <article class="movie-card" data-movie-id="${movie.id}">
      <div class="movie-poster">
        <img src="${movie.poster}" alt="${movie.title}" loading="lazy" referrerpolicy="no-referrer">
        ${rankBadge}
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
          ${imdbExtra}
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
          <span style="font-size:11.5px;color:var(--mut)">${m.year} • ⭐ ${m.imdb} • ${m.genres.join(', ')}</span>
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
              <label>E-posta Adresi</label>
              <input type="email" id="login_email" class="form-input" required placeholder="ornek@cinepalto.com">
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

// --- FİLM EKLEME / DÜZENLEME MODALI (Sadece Üyelik Profilinden Açılır) ---
function deleteMoviePrompt(id) {
  const movie = MOVIES.find(m => m.id === id);
  if (!movie) return;
  if (confirm(`"${movie.title}" filmini siteden kalıcı olarak silmek istediğinize emin misiniz?`)) {
    MOVIES = MOVIES.filter(m => m.id !== id);
    saveMovies(MOVIES);
    alert(`"${movie.title}" silindi.`);
    location.reload();
  }
}

function openAddMovieModal() {
  openMovieFormModal();
}

function openEditMovieModal(id) {
  const movie = MOVIES.find(m => m.id === id);
  if (!movie) return;
  openMovieFormModal(movie);
}

function openMovieFormModal(movie = null) {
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
                <option value="Türkçe Dublaj & Altyazı">Türkçe Dublaj & Altyazı</option>
                <option value="Türkçe Dublaj">Türkçe Dublaj</option>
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
            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:16px">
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
  } else {
    document.getElementById('admModalTitle').textContent = "⚡ Yeni Film Ekle";
    document.getElementById('admMovieForm').reset();
    document.getElementById('adm_movie_id').value = '';
    document.getElementById('adm_poster').value = "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=600&q=80";
  }

  modal.style.display = 'flex';
}

function closeMovieFormModal() {
  const modal = document.getElementById('adminMovieModal');
  if (modal) modal.style.display = 'none';
}

function saveMovieFormSubmit(e) {
  e.preventDefault();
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

  if (idVal) {
    const id = parseInt(idVal);
    const idx = MOVIES.findIndex(m => m.id === id);
    if (idx !== -1) {
      MOVIES[idx] = {
        ...MOVIES[idx],
        slug: slugify(origTitle || title),
        title, originalTitle: origTitle, year, duration, imdb, quality, lang, genres, director, poster, summary
      };
      saveMovies(MOVIES);
      alert('Film bilgileri başarıyla güncellendi!');
    }
  } else {
    const newId = Date.now();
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
      cast: ["Oyuncu Bilgisi"],
      banner: poster,
      poster,
      summary,
      featured: false,
      trending: true,
      editorPick: false,
      sources: [
        { name: "CinePlayer (1080p)", lang },
        { name: "FastStream (720p)", lang }
      ]
    };
    MOVIES.unshift(newMovie);
    saveMovies(MOVIES);
    alert(`"${title}" filmi başarıyla eklendi!`);
  }

  closeMovieFormModal();
  location.reload();
}

function renderAuthHeader() {
  const user = getCurrentUser();
  const area = document.getElementById('authArea');
  if (!area) return;

  if (user && user.isLoggedIn) {
    area.innerHTML = `
      <div style="position:relative;display:flex;align-items:center;gap:8px">
        <a href="profil.html" class="btn" style="padding:7px 16px;border-radius:20px;font-size:13px;display:inline-flex;align-items:center;gap:6px">
          <span>👤 ${user.name}</span>
        </a>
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
  const randBtn = document.getElementById('nav_random');
  if (randBtn) randBtn.addEventListener('click', goToRandomMovie);
});
