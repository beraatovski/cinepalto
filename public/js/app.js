/**
 * CinePalto - Film Platformu Çekirdek Veri & Üyelik Sistemi
 * Veritabanı: IMDb Top 100 Listesi (Sadece 1080p ve altı)
 */

const DB_VERSION = 'imdb_top_100_v7';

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

const IMDB_CAST_DATA = {"78":[{"name":"Matthew Berry","role":""},{"name":"Chris Evans","role":""},{"name":"Tom Hiddleston","role":""},{"name":"Mark Ruffalo","role":""},{"name":"Robert Downey Jr.","role":""},{"name":"Ke Huy Quan","role":""},{"name":"Eugene Cordero","role":""},{"name":"Tara Strong","role":""},{"name":"Owen Wilson","role":""},{"name":"Chris Hemsworth","role":"Thor"}],"10":[{"name":"Livio Lorenzon","role":""},{"name":"Antonio Casale","role":""},{"name":"Frank Braña","role":""},{"name":"Lorenzo Robledo","role":""},{"name":"Maurizio Arena","role":""},{"name":"John Bartha","role":""},{"name":"Lee Van Cleef","role":"Angel Eyes"},{"name":"Antonio Ruiz Escaño","role":""},{"name":"Romano Puppo","role":""},{"name":"Román Ariznavarreta","role":""}],"63":[{"name":"Samuel L. Jackson","role":"Nick Fury"},{"name":"Cobie Smulders","role":"Maria Hill"},{"name":"Robert Downey Jr.","role":"Tony Stark"},{"name":"Chris Hemsworth","role":"Thor"},{"name":"Mark Ruffalo","role":"Bruce Banner"},{"name":"Chris Evans","role":"Steve Rogers"},{"name":"Scarlett Johansson","role":"Natasha Romanoff"},{"name":"Don Cheadle","role":"James Rhodes"},{"name":"Benedict Cumberbatch","role":"Stephen Strange"},{"name":"Tom Holland","role":"Peter Parker"}],"30":[{"name":"Casey Siemaszko","role":""},{"name":"Billy Zane","role":""},{"name":"Lea Thompson","role":"Lorraine Baines McFly"},{"name":"Claudia Wells","role":"Jennifer Parker"},{"name":"Donald Fullilove","role":""},{"name":"Will Hare","role":""},{"name":"Maia Brewton","role":""},{"name":"George Buck Flower","role":""},{"name":"Courtney Gains","role":""},{"name":"Jason Marin","role":""}],"87":[{"name":"Olga Merediz","role":""},{"name":"Ben Shenkman","role":""},{"name":"Samia Shoaib","role":""},{"name":"Sean Gullette","role":""},{"name":"Marlon Wayans","role":"Tyrone C. Love"},{"name":"Ajay Naidu","role":""},{"name":"Darren Aronofsky","role":""},{"name":"Peter Maloney","role":""},{"name":"Louise Lasser","role":""},{"name":"Dylan Baker","role":""}],"49":[{"name":"Ayano Shiraishi","role":""},{"name":"Yoshiko Shinohara","role":""},{"name":"Dan Green","role":""},{"name":"Shannon Conley","role":""},{"name":"Crispin Freeman","role":""},{"name":"Akemi Yamaguchi","role":""},{"name":"Corinne Orr","role":""},{"name":"Tsutomu Tatsumi","role":""},{"name":"Tadashi Nakamura","role":""},{"name":"J. Robert Spencer","role":""}],"62":[{"name":"Joe Turkel","role":""},{"name":"George Macready","role":""},{"name":"Peter Capell","role":""},{"name":"Timothy Carey","role":""},{"name":"James B. Harris","role":""},{"name":"Kirk Douglas","role":""},{"name":"Bert Freed","role":""},{"name":"Richard Anderson","role":""},{"name":"Jock Stein","role":""},{"name":"Christiane Kubrick","role":""}],"22":[{"name":"Daisuke Katō","role":""},{"name":"Isao Kimura","role":""},{"name":"Minoru Chiaki","role":""},{"name":"Sachio Sakai","role":""},{"name":"Yoshio Kosugi","role":""},{"name":"Haruo Nakajima","role":""},{"name":"Shinpei Takagi","role":""},{"name":"Isao Yamagata","role":""},{"name":"Seiji Miyaguchi","role":""},{"name":"Keiko Tsushima","role":""}],"13":[{"name":"Eddie Hargitay","role":""},{"name":"Rachel Singer","role":""},{"name":"Richmond Arquette","role":""},{"name":"Brian Tochi","role":""},{"name":"Carl Ciarfalio","role":""},{"name":"Bob Stephenson","role":""},{"name":"Matt Winston","role":""},{"name":"David Lee Smith","role":""},{"name":"Brad Pitt","role":"Tyler Durden"},{"name":"Eugenie Bondurant","role":""}],"47":[{"name":"Clotilde Mollet","role":""},{"name":"Alba Gaïa Bellugi","role":""},{"name":"Christian Ameri","role":""},{"name":"Joséphine de Meaux","role":""},{"name":"Grégoire Oestermann","role":""},{"name":"Jean-François Cayrey","role":""},{"name":"Audrey Fleurot","role":""},{"name":"François Bureloup","role":""},{"name":"Jérôme Pauwels","role":""},{"name":"Cyril Mendy","role":""}],"71":[{"name":"John Cho","role":""},{"name":"Chris Cooper","role":""},{"name":"Joel McCrary","role":""},{"name":"Sam Robards","role":""},{"name":"Allison Janney","role":""},{"name":"Bruce Cohen","role":""},{"name":"Amber Smith","role":""},{"name":"Scott Bakula","role":""},{"name":"Peter Gallagher","role":""},{"name":"Barry Del Sherman","role":""}],"77":[{"name":"James Cosmo","role":""},{"name":"Mal Whyte","role":""},{"name":"Seán McGinley","role":""},{"name":"Richard Leaf","role":""},{"name":"Peter Mullan","role":""},{"name":"Bill Murdoch","role":""},{"name":"Robert Paterson","role":""},{"name":"Sean Lawlor","role":""},{"name":"Gerard McSorley","role":""},{"name":"Sophie Marceau","role":"Isabella of France"}],"73":[{"name":"Alanna Ubach","role":""},{"name":"Gael García Bernal","role":""},{"name":"Benjamin Bratt","role":"Ernesto de la Cruz"},{"name":"Edward James Olmos","role":""},{"name":"Jaime Camil","role":""},{"name":"Cheech Marin","role":""},{"name":"Alfonso Arau","role":""},{"name":"Renée Victor","role":""},{"name":"Anthony Gonzalez","role":""}],"91":[{"name":"Jane Adams","role":""},{"name":"Tom Wilkinson","role":""},{"name":"Kate Winslet","role":"Clementine Kruczynski"},{"name":"Jim Carrey","role":"Joel Barish"},{"name":"David Cross","role":""},{"name":"Mark Ruffalo","role":""},{"name":"Ellen Pompeo","role":""},{"name":"Thomas Jay Ryan","role":""},{"name":"Deirdre O\u0027Connell","role":""},{"name":"Gerry Robert Byrne","role":""}],"3":[{"name":"Richard Dillane","role":""},{"name":"Sarah Jayne Dunn","role":""},{"name":"Gary Oldman","role":"Jim Gordon"},{"name":"Nestor Carbonell","role":""},{"name":"Christian Bale","role":"Bruce Wayne"},{"name":"Heath Ledger","role":"The Joker"},{"name":"Vincent Riotta","role":""},{"name":"Edison Chen","role":""},{"name":"Aaron Eckhart","role":"Harvey Dent"},{"name":"Ritchie Coster","role":""}],"8":[{"name":"Angela Jones","role":""},{"name":"Dick Miller","role":""},{"name":"Alexis Arquette","role":""},{"name":"Samuel L. Jackson","role":"Jules Winnfield"},{"name":"Rosanna Arquette","role":""},{"name":"Paul Calderón","role":""},{"name":"Eric Stoltz","role":""},{"name":"Ving Rhames","role":"Marsellus Wallace"},{"name":"Emil Sitka","role":""},{"name":"Stephen Hibbert","role":""}],"12":[{"name":"Sean Bean","role":"Boromir"},{"name":"John Bach","role":""},{"name":"Brad Dourif","role":"Gríma Wormtongue"},{"name":"Bruce Hopkins","role":"Gamling"},{"name":"Christopher Lee","role":"Saruman"},{"name":"Andy Serkis","role":"Gollum"},{"name":"Craig Parker","role":"Haldir"},{"name":"Billy Boyd","role":"Peregrin Took"},{"name":"Nathaniel Lees","role":""},{"name":"Cate Blanchett","role":"Galadriel"}],"65":[{"name":"Ian Wolfe","role":""},{"name":"William H. O\u0027Brien","role":""},{"name":"Torin Thatcher","role":""},{"name":"Norma Varden","role":""},{"name":"Henry Daniell","role":""},{"name":"Charles Laughton","role":""},{"name":"Francis Compton","role":""},{"name":"Una O\u0027Connor","role":""},{"name":"Colin Kenny","role":""},{"name":"Tyrone Power","role":""}],"40":[{"name":"Chris Mulkey","role":""},{"name":"Kofi Siriboe","role":""},{"name":"Kavita Patil","role":""},{"name":"Austin Stowell","role":""},{"name":"Michael Cohen","role":""},{"name":"Max Kasch","role":""},{"name":"April Grace","role":""},{"name":"Miles Teller","role":""},{"name":"Melissa Benoist","role":""},{"name":"Michelle Ruff","role":""}],"14":[{"name":"Silvie Laguna","role":""},{"name":"Leonardo DiCaprio","role":"Dominick Cobb"},{"name":"Ken Watanabe","role":"Saito"},{"name":"Yuji Okumoto","role":""},{"name":"Lukas Haas","role":""},{"name":"Taylor Geare","role":""},{"name":"Cillian Murphy","role":"Robert Fischer"},{"name":"Michael Caine","role":""},{"name":"Elliot Page","role":"Ariadne"},{"name":"Marion Cotillard","role":"Mal"}],"26":[{"name":"Patricia Clarkson","role":""},{"name":"Eve Brent","role":""},{"name":"Dabbs Greer","role":""},{"name":"Tom Hanks","role":""},{"name":"Doug Hutchison","role":""},{"name":"Paula Malcomson","role":""},{"name":"David Morse","role":""},{"name":"Scotty Leavenworth","role":""},{"name":"Gary Sinise","role":""},{"name":"Michael Jeter","role":""}],"17":[{"name":"Nick Vallelonga","role":""},{"name":"Frank Vincent","role":"William Bentvena"},{"name":"Joe Pesci","role":"Tommy DeVito"},{"name":"Gina Mastrogiacomo","role":""},{"name":"Mike Starr","role":""},{"name":"Chuck Low","role":""},{"name":"Charles Scorsese","role":""},{"name":"Tony Lip","role":""},{"name":"Melissa Prophet","role":""},{"name":"Isiah Whitlock Jr.","role":""}],"28":[{"name":"Earl Boen","role":"Peter Silberman"},{"name":"Michael Biehn","role":"Kyle Reese"},{"name":"William Wisher Jr.","role":""},{"name":"S. Epatha Merkerson","role":""},{"name":"Cástulo Guerra","role":""},{"name":"Robert Patrick","role":"T-1000"},{"name":"Joe Morton","role":"Miles Dyson"},{"name":"Michael Edwards","role":"John Connor"},{"name":"Linda Hamilton","role":"Sarah Connor"},{"name":"Nikki Cox","role":""}],"99":[{"name":"Peter Mayhew","role":"Chewbacca"},{"name":"Mark Hamill","role":"Luke Skywalker"},{"name":"Hayden Christensen","role":"Anakin Skywalker"},{"name":"Billy Dee Williams","role":"Lando Calrissian"},{"name":"Jeremy Bulloch","role":"Boba Fett"},{"name":"Ernie Fosselius","role":""},{"name":"Sebastian Shaw","role":"Anakin Skywalker"},{"name":"Debbie Lee Carrington","role":""},{"name":"Jack Purvis","role":""},{"name":"Carrie Fisher","role":"Princess Leia"}],"76":[{"name":"Hubertus Bengsch","role":""},{"name":"Martin May","role":""},{"name":"Ralf Richter","role":""},{"name":"Jürgen Prochnow","role":""},{"name":"Bernd Tauber","role":""},{"name":"Joachim Bernhard","role":""},{"name":"Klaus Wennemann","role":""},{"name":"Oliver Stritzel","role":""},{"name":"Rita Cadillac","role":""},{"name":"Claude-Oliver Rudolph","role":""}],"36":[{"name":"Joseph Williams","role":"Simba"},{"name":"Jason Weaver","role":"Simba"},{"name":"Laura Williams","role":"Nala"},{"name":"Sally Dworsky","role":"Nala"},{"name":"Jeff Bennett","role":"Zazu"},{"name":"Jim Cummings","role":"Scar"},{"name":"Jonathan Taylor Thomas","role":"Simba"},{"name":"Matthew Broderick","role":"Simba"},{"name":"James Earl Jones","role":"Mufasa"},{"name":"Jeremy Irons","role":"Scar"}],"4":[{"name":"John Cazale","role":"Fredo Corleone"},{"name":"Julie Gregg","role":""},{"name":"Francesca De Sapio","role":"Carmela Corleone"},{"name":"Diane Keaton","role":"Kay Adams-Corleone"},{"name":"Roger Corman","role":""},{"name":"Marianna Hill","role":"Deanna Dunn"},{"name":"Richard Bright","role":"Al Neri"},{"name":"Oreste Baldini","role":"Vito Corleone"},{"name":"G. D. Spradlin","role":"Pat Geary"},{"name":"Robert De Niro","role":"Vito Corleone"}],"50":[{"name":"Keenan Wynn","role":""},{"name":"Fabio Testi","role":""},{"name":"Frank Braña","role":""},{"name":"Paolo Stoppa","role":""},{"name":"Lionel Stander","role":""},{"name":"Saturno Cerra","role":""},{"name":"Lorenzo Robledo","role":""},{"name":"John Frederick","role":""},{"name":"Antonio Molino Rojo","role":""},{"name":"Conrado San Martín","role":""}],"45":[{"name":"Kevin Spacey","role":"Keyser Söze"},{"name":"Frank Medrano","role":""},{"name":"Peter Greene","role":""},{"name":"Christopher McQuarrie","role":""},{"name":"Giancarlo Esposito","role":""},{"name":"Chazz Palminteri","role":""},{"name":"Dan Hedaya","role":""},{"name":"Michelle Clunie","role":""},{"name":"Stephen Baldwin","role":""},{"name":"Christine Estabrook","role":""}],"60":[{"name":"Paul Faßnacht","role":""},{"name":"Gitta Schweighöfer","role":""},{"name":"Thomas Thieme","role":""},{"name":"Hubertus Hartmann","role":""},{"name":"Herbert Knaup","role":""},{"name":"Paul Maximilian Schüller","role":""},{"name":"Werner Daehn","role":""},{"name":"Bastian Trost","role":""},{"name":"Hildegard Schroedter","role":""},{"name":"Ulrich Mühe","role":""}],"38":[{"name":"Karan Soni","role":"Spider-Man"},{"name":"Lauren Vélez","role":"Rio Morales"},{"name":"Andy Samberg","role":"Ben Reilly"},{"name":"Shameik Moore","role":"Miles Morales"},{"name":"Jason Schwartzman","role":"Spot"},{"name":"Jake Johnson","role":"Spider-Man"},{"name":"Hailee Steinfeld","role":"Gwen Stacy"},{"name":"Amandla Stenberg","role":"Spider-Byte"},{"name":"Daniel Kaluuya","role":"Spider-Punk"},{"name":"Issa Rae","role":"Jessica Drew"}],"83":[{"name":"William Forsythe","role":""},{"name":"Estelle Harris","role":""},{"name":"Joe Pesci","role":""},{"name":"Danny Aiello","role":""},{"name":"Robert Harper","role":""},{"name":"Jennifer Connelly","role":""},{"name":"Zora Kerova","role":""},{"name":"Larry Rapp","role":""},{"name":"Sergio Leone","role":""},{"name":"Richard Foronjy","role":""}],"85":[{"name":"Rita Moreno","role":""},{"name":"Jean Hagen","role":""},{"name":"Millard Mitchell","role":""},{"name":"Bess Flowers","role":""},{"name":"Joi Lansing","role":""},{"name":"Douglas Fowley","role":""},{"name":"Cyd Charisse","role":""},{"name":"William Schallert","role":""},{"name":"Mae Clarke","role":""},{"name":"Kathleen Freeman","role":""}],"96":[{"name":"José Ferrer","role":""},{"name":"Fernando Sancho","role":""},{"name":"Gamil Ratib","role":""},{"name":"Rafael Hernández","role":""},{"name":"Robert Riettii","role":""},{"name":"Peter O\u0027Toole","role":"T. E. Lawrence"},{"name":"Omar Sharif","role":""},{"name":"Harry Fowler","role":""},{"name":"Bryan Pringle","role":""},{"name":"Donald Wolfit","role":"Archibald Murray"}],"82":[{"name":"Mone Kamishiraishi","role":"Mitsuha Miyamizu"},{"name":"Kaito Ishikawa","role":""},{"name":"Masaki Terasoma","role":""},{"name":"Kana Hanazawa","role":""},{"name":"Masami Nagasawa","role":""},{"name":"Aoi Yūki","role":""},{"name":"Ryūnosuke Kamiki","role":"Taki Tachibana"},{"name":"Nobunaga Shimazaki","role":""},{"name":"Alice Orsat","role":"Mitsuha Miyamizu"},{"name":"Sayaka Ohara","role":""}],"23":[{"name":"Stuart Rudin","role":""},{"name":"Scott Glenn","role":"Jack Crawford"},{"name":"Tracey Walter","role":""},{"name":"Dan Butler","role":""},{"name":"Harry Northup","role":""},{"name":"Chris Isaak","role":""},{"name":"Obba Babatundé","role":""},{"name":"Tommy Lafitte","role":""},{"name":"Charles Napier","role":""},{"name":"Jodie Foster","role":"Clarice Starling"}],"51":[{"name":"Thelma Ritter","role":""},{"name":"Fred Graham","role":""},{"name":"Marla English","role":""},{"name":"Alfred Hitchcock","role":""},{"name":"Kathryn Crosby","role":""},{"name":"Gig Young","role":""},{"name":"Wendell Corey","role":""},{"name":"James Stewart","role":""},{"name":"Raymond Burr","role":""},{"name":"Bess Flowers","role":""}],"92":[{"name":"Kenneth Kendall","role":""},{"name":"Sean Sullivan","role":""},{"name":"Gary Lockwood","role":"Frank Poole"},{"name":"Douglas Rain","role":"HAL 9000"},{"name":"Peter Schiff","role":""},{"name":"Bill Weston","role":""},{"name":"Ann Gillis","role":""},{"name":"Margaret Tyzack","role":""},{"name":"William Sylvester","role":"Heywood R. Floyd"},{"name":"John Ashley","role":""}],"20":[{"name":"Andrew Kevin Walker","role":""},{"name":"Brad Pitt","role":"David Mills"},{"name":"Richard Schiff","role":""},{"name":"John C. McGinley","role":""},{"name":"Endre Hules","role":""},{"name":"Leland Orser","role":""},{"name":"Alfonso Freeman","role":""},{"name":"R. Lee Ermey","role":""},{"name":"Morgan Freeman","role":"William Somerset"},{"name":"Hawthorne James","role":""}],"59":[{"name":"Jonas Karlsson","role":"Ragnar Vanheden"},{"name":"Jennie Silfverhjelm","role":"Doris"},{"name":"Anders Jansson","role":"Dynamite Harry"},{"name":"Robert Gustafsson","role":"Charles-Ingvar Jönsson"},{"name":"Johan Rabaeus","role":"Wall-Enberg Jr."}],"86":[{"name":"Toshirō Mifune","role":""},{"name":"Tatsuya Nakadai","role":""},{"name":"Kyōko Kagawa","role":""},{"name":"Minoru Chiaki","role":""},{"name":"Kamatari Fujiwara","role":""},{"name":"Takashi Shimura","role":""},{"name":"Eijirō Tōno","role":""},{"name":"Isao Kimura","role":""},{"name":"Kin Sugai","role":""},{"name":"Tsutomu Yamazaki","role":""}],"69":[{"name":"Ludger Pistor","role":""},{"name":"Diane Kruger","role":""},{"name":"Michael Fassbender","role":""},{"name":"Richard Sammel","role":""},{"name":"Julie Dreyfus","role":""},{"name":"Samm Levine","role":""},{"name":"Arndt Schwering-Sohnrey","role":""},{"name":"Gregory Nicotero","role":""},{"name":"Christian Berkel","role":""},{"name":"Cloris Leachman","role":""}],"54":[{"name":"Jacques Perrin","role":""},{"name":"Leopoldo Trieste","role":""},{"name":"Leo Gullotta","role":""},{"name":"Roberta Lena","role":""},{"name":"Brigitte Fossey","role":""},{"name":"Nicola Di Pinto","role":""},{"name":"Tano Cimarosa","role":""},{"name":"Isa Danieli","role":""},{"name":"Enzo Cannavale","role":""},{"name":"Marco Leonardi","role":""}],"66":[{"name":"Scatman Crothers","role":"Dick Hallorann"},{"name":"Barry Nelson","role":"Stuart Ullman"},{"name":"Philip Stone","role":"Delbert Grady"},{"name":"Barry Dennen","role":""},{"name":"Joe Turkel","role":"Lloyd the Bartender"},{"name":"Shelley Duvall","role":"Wendy Torrance"},{"name":"Anne Jackson","role":""},{"name":"Danny Lloyd","role":"Danny Torrance"},{"name":"Vivian Kubrick","role":""},{"name":"Tony Burton","role":""}],"57":[{"name":"Anthony Higgins","role":""},{"name":"Alfred Molina","role":""},{"name":"Wolf Kahler","role":""},{"name":"John Rhys-Davies","role":"Sallah"},{"name":"Denholm Elliott","role":"Marcus Brody"},{"name":"Don Fellows","role":""},{"name":"Pat Roach","role":""},{"name":"Tutte Lemkow","role":""},{"name":"Paul Freeman","role":"René Belloq"},{"name":"William Hootkins","role":""}],"43":[{"name":"Ellen Greene","role":""},{"name":"Kent Broadhurst","role":""},{"name":"Frank Senger","role":""},{"name":"Jean-Hugues Anglade","role":""},{"name":"Arsène Jiroyan","role":""},{"name":"Michael Badalucco","role":""},{"name":"Gary Oldman","role":"Norman Stansfield"},{"name":"Randy Pearlstein","role":""},{"name":"Stuart Rudin","role":""},{"name":"Jean Reno","role":""}],"95":[{"name":"Alfred Hitchcock","role":""},{"name":"Ellen Corby","role":""},{"name":"Raymond Bailey","role":""},{"name":"Konstantin Shayne","role":""},{"name":"James Stewart","role":""},{"name":"Tom Helmore","role":""},{"name":"Barbara Bel Geddes","role":""},{"name":"Henry Jones","role":""},{"name":"Fred Graham","role":""},{"name":"Kim Novak","role":""}],"80":[{"name":"Masahiko Nishimura","role":"Kohroku"},{"name":"Mitsuko Mori","role":""},{"name":"Kaoru Kobayashi","role":""},{"name":"Yūko Tanaka","role":"Lady Eboshi"},{"name":"Yōji Matsuda","role":"Ashitaka"},{"name":"Hisaya Morishige","role":""},{"name":"Yuriko Ishida","role":"San"},{"name":"Tsunehiko Kamijō","role":""},{"name":"Sumi Shimamoto","role":""},{"name":"Takako Fuji","role":""}],"35":[{"name":"Djimon Hounsou","role":""},{"name":"David Bailie","role":""},{"name":"Sven-Ole Thorsen","role":""},{"name":"Joaquin Phoenix","role":"Commodus"},{"name":"Derek Jacobi","role":""},{"name":"Adam Levy","role":""},{"name":"Tommy Flanagan","role":""},{"name":"Ralf Moeller","role":""},{"name":"Omid Djalili","role":""},{"name":"Giannina Facio","role":""}],"41":[{"name":"Jodi Bianca Wise","role":""},{"name":"Chao-Li Chi","role":""},{"name":"Ezra Buzzington","role":""},{"name":"Andy Serkis","role":""},{"name":"Scarlett Johansson","role":""},{"name":"Kevin Will","role":""},{"name":"Hugh Jackman","role":""},{"name":"Jim Piddock","role":""},{"name":"Christopher Neame","role":""},{"name":"Ron Perkins","role":""}],"5":[{"name":"Martin Balsam","role":"Juror #1"},{"name":"John Fiedler","role":"Juror #2"},{"name":"Rudy Bond","role":""},{"name":"Joseph Sweeney","role":"Juror #9"},{"name":"Edward Binns","role":"Juror #6"},{"name":"E. G. Marshall","role":"Juror #4"},{"name":"Henry Fonda","role":"Juror #8"},{"name":"Lee J. Cobb","role":"Juror #3"},{"name":"Jack Klugman","role":"Juror #5"},{"name":"Walter Stocker","role":""}],"34":[{"name":"Ted Knight","role":""},{"name":"Vaughn Taylor","role":""},{"name":"Martin Balsam","role":""},{"name":"John McIntire","role":""},{"name":"Virginia Gregg","role":"Norma Bates"},{"name":"Pat Hitchcock","role":""},{"name":"Vera Miles","role":"Lila Crane"},{"name":"Janet Leigh","role":"Marion Crane"},{"name":"Lurene Tuttle","role":""},{"name":"Simon Oakland","role":""}],"6":[{"name":"Norbert Weisser","role":""},{"name":"Maria Peszek","role":""},{"name":"Jonathan Sagall","role":"Poldek Pfefferberg"},{"name":"Thomas Morris","role":""},{"name":"Liam Neeson","role":"Oskar Schindler"},{"name":"Olaf Lubaszenko","role":""},{"name":"Ralph Fiennes","role":"Amon Göth"},{"name":"Hans Michael Rehberg","role":"Rudolf Höss"},{"name":"Andrzej Seweryn","role":"Julian Scherner"},{"name":"Embeth Davidtz","role":"Helen Hirsch"}],"53":[{"name":"Albert Austin","role":""},{"name":"Eddie Baker","role":""},{"name":"Charlie Chaplin","role":""},{"name":"Jean Harlow","role":""},{"name":"Granville Redmond","role":""},{"name":"Al Ernest Garcia","role":""},{"name":"Virginia Cherrill","role":""},{"name":"Henry Bergman","role":""},{"name":"Robert Parrish","role":""},{"name":"Hank Mann","role":""}],"2":[{"name":"Roman Coppola","role":""},{"name":"Vito Scotti","role":""},{"name":"Robert Duvall","role":"Tom Hagen"},{"name":"Sofia Coppola","role":""},{"name":"John Cazale","role":"Fredo Corleone"},{"name":"Marlon Brando","role":"Vito Corleone"},{"name":"Simonetta Stefanelli","role":"Apollonia Vitelli-Corleone"},{"name":"Julie Gregg","role":"Sandra Corleone"},{"name":"Abe Vigoda","role":"Salvatore Tessio"},{"name":"Morgana King","role":"Carmela Corleone"}],"44":[{"name":"Tatsuya Nakadai","role":""},{"name":"Kei Satō","role":""},{"name":"Shima Iwashita","role":""},{"name":"Masao Mishima","role":""},{"name":"Akira Ishihama","role":""},{"name":"Yoshio Inaba","role":""},{"name":"Rentarō Mikuni","role":""},{"name":"Tetsurō Tamba","role":""},{"name":"Ichirō Nakatani","role":""},{"name":"Akiji Kobayashi","role":""}],"98":[{"name":"Ellen Widmann","role":""},{"name":"Rudolf Blümner","role":""},{"name":"Otto Waldis","role":""},{"name":"Albert Hörrmann","role":""},{"name":"Josef Dahmen","role":""},{"name":"Otto Wernicke","role":""},{"name":"Ilse Fürstenberg","role":""},{"name":"Bruno Ziener","role":""},{"name":"Karl Elzer","role":""},{"name":"Günther Hadank","role":""}],"72":[{"name":"Oh Dal-su","role":""},{"name":"Song Sokze","role":""},{"name":"Ji Dae-han","role":""},{"name":"Yoo Ji-tae","role":""},{"name":"Lee Dae-yeon","role":""},{"name":"Oh Kwang-rok","role":""},{"name":"Choi Min-sik","role":"Oh Dae-su"},{"name":"Lee Mi-mi","role":""},{"name":"Park Jae-woong","role":""},{"name":"Lee Seung-sin","role":""}],"11":[{"name":"Dick Stilwell","role":""},{"name":"Christine Seabrook","role":""},{"name":"Mark Matheisen","role":""},{"name":"Tyler Long","role":""},{"name":"Jack Bowden","role":""},{"name":"Daniel J. Gillooly","role":""},{"name":"Bob Harks","role":""},{"name":"Chiffonye Cobb","role":""},{"name":"Mike Jolly","role":""},{"name":"Michael Kemmerling","role":""}],"70":[{"name":"Joey King","role":"Talia al Ghul"},{"name":"Joseph Gordon-Levitt","role":"John Blake"},{"name":"Brett Cullen","role":""},{"name":"Aidan Gillen","role":""},{"name":"Linus Roache","role":""},{"name":"Glen Powell","role":""},{"name":"Vincent van Ommen","role":""},{"name":"Daniel Sunjata","role":""},{"name":"Uri Gavriel","role":""},{"name":"James Harvey Ward","role":""}],"68":[{"name":"Michael Biehn","role":"Dwayne Hicks"},{"name":"Ricco Ross","role":"Ricco Frost"},{"name":"Al Matthews","role":"Al Apone"},{"name":"Mark Rolston","role":"Mark Drake"},{"name":"Daniel Kash","role":"Daniel Spunkmeyer"},{"name":"Cynthia Dale Scott","role":"Cynthia Dietrich"},{"name":"Tip Tipping","role":"Tim Crowe"},{"name":"Paul Reiser","role":"Carter Burke"},{"name":"Colette Hiller","role":"Colette Ferro"},{"name":"Jay Benedict","role":""}],"1":[{"name":"William Sadler","role":""},{"name":"Ned Bellamy","role":""},{"name":"Clancy Brown","role":""},{"name":"Jude Ciccolella","role":""},{"name":"Larry Brandenburg","role":""},{"name":"Mark Rolston","role":""},{"name":"Alfonso Freeman","role":""},{"name":"James Whitmore","role":""},{"name":"Paul McCrane","role":""},{"name":"Jeffrey DeMunn","role":""}],"58":[{"name":"Dana Gourrier","role":"Cora"},{"name":"Jake Garber","role":""},{"name":"Johnny Otto","role":""},{"name":"Gary Grubbs","role":""},{"name":"Zoë Bell","role":""},{"name":"Franco Nero","role":"Amerigo Vessepi"},{"name":"Don Stroud","role":""},{"name":"Ato Essandoh","role":""},{"name":"Sammi Rotibi","role":""},{"name":"Amber Tamblyn","role":""}],"55":[{"name":"Albert Hall","role":""},{"name":"Vittorio Storaro","role":""},{"name":"Jack Thibeau","role":""},{"name":"Dennis Hopper","role":"Sean Flynn"},{"name":"Tom Mason","role":""},{"name":"Charlie Sheen","role":""},{"name":"Harrison Ford","role":""},{"name":"Laurence Fishburne","role":""},{"name":"James Keane","role":""},{"name":"Colleen Camp","role":""}],"33":[{"name":"Park So-dam","role":""},{"name":"Choi Woo-shik","role":""},{"name":"Park Seo-joon","role":""},{"name":"Park Myung-hoon","role":""},{"name":"Lee Jung-eun","role":""},{"name":"Lee Sun-kyun","role":""},{"name":"Cho Yeo-jeong","role":""},{"name":"Song Kang-ho","role":""},{"name":"Jeong E-suh","role":""},{"name":"Jang Hye-jin","role":""}],"88":[{"name":"Michael Keaton","role":"Ken"},{"name":"Estelle Harris","role":"Mrs. Potato Head"},{"name":"Wallace Shawn","role":"Rex"},{"name":"Laurie Metcalf","role":"Mrs. Davis"},{"name":"John Ratzenberger","role":"Hamm"},{"name":"Jan Rabson","role":""},{"name":"Blake Clark","role":"Slinky Dog"},{"name":"Emily Hahn","role":"Bonnie Anderson"},{"name":"Lori Alan","role":""},{"name":"Whoopi Goldberg","role":"Stretch"}],"67":[{"name":"Hank Mann","role":""},{"name":"Charles Sullivan","role":""},{"name":"John Davidson","role":""},{"name":"Cyril Ring","role":""},{"name":"Eddie Dunn","role":""},{"name":"Pat Flaherty","role":""},{"name":"Tiny Sandford","role":""},{"name":"Paulette Goddard","role":""},{"name":"Richard Alexander","role":""},{"name":"George Lynn","role":""}],"27":[{"name":"Marisa Paredes","role":"Dora\u0027s mother"},{"name":"Alfiero Falomi","role":"Victor Emmanuel III of Italy"},{"name":"Richard Sammel","role":""},{"name":"Raffaella Lebboroni","role":""},{"name":"Hannes Hellmann","role":""},{"name":"Sergio Bustric","role":"Ferrucio Papini"},{"name":"Roberto Benigni","role":"Guido Orefice"},{"name":"Giuliana Lojodice","role":""},{"name":"Amerigo Fontani","role":""},{"name":"Giustino Durano","role":"Eliseo Orefice"}],"16":[{"name":"Robert Taylor","role":"Agent Jones"},{"name":"Gloria Foster","role":"Oracle"},{"name":"Ada Nicodemou","role":""},{"name":"David Aston","role":""},{"name":"Belinda McClory","role":""},{"name":"Julian Arahanga","role":""},{"name":"Paul Goddard","role":""},{"name":"Joe Pantoliano","role":"Cypher"},{"name":"Jeremy Ball","role":""},{"name":"Rowan Witt","role":""}],"64":[{"name":"Mahershala Ali","role":"Aaron Davis"},{"name":"Lauren Vélez","role":""},{"name":"Kimiko Glenn","role":"Peni Parker"},{"name":"Joaquín Cosío","role":""},{"name":"Stan Lee","role":""},{"name":"Jake Johnson","role":"Spider-Man"},{"name":"Lily Tomlin","role":"Aunt May"},{"name":"Lake Bell","role":""},{"name":"Nicolas Cage","role":"Spider-Man Noir"},{"name":"Zoë Kravitz","role":"Mary Jane Watson"}],"24":[{"name":"John Sharian","role":""},{"name":"Glenn Wrage","role":""},{"name":"Andrew Scott","role":""},{"name":"Erich Redman","role":""},{"name":"Rolf Saxon","role":""},{"name":"Max Martini","role":""},{"name":"Corey Johnson","role":""},{"name":"Nathan Fillion","role":""},{"name":"Tom Sizemore","role":""},{"name":"Harrison Young","role":""}],"19":[{"name":"Anne Hathaway","role":"Amelia Brand"},{"name":"Jeff Hephner","role":""},{"name":"Mackenzie Foy","role":"Murphy Cooper"},{"name":"Topher Grace","role":""},{"name":"Jessica Chastain","role":"Murphy Cooper"},{"name":"Ellen Burstyn","role":"Murphy Cooper"},{"name":"Collette Wolfe","role":""},{"name":"Timothée Chalamet","role":"Tom Cooper"},{"name":"David Oyelowo","role":""},{"name":"Brooke Smith","role":""}],"29":[{"name":"Peter Cushing","role":"Wilhuff Tarkin"},{"name":"Mark Hamill","role":"Luke Skywalker"},{"name":"Alex McCrindle","role":""},{"name":"Richard LeParmentier","role":"Admiral Motti"},{"name":"Carrie Fisher","role":"Princess Leia"},{"name":"Robert Clarke","role":"Wullf Yularen"},{"name":"Shane Rimmer","role":""},{"name":"Garrick Hagon","role":""},{"name":"Anthony Daniels","role":"C-3PO"},{"name":"Shelagh Fraser","role":"Beru Lars"}],"61":[{"name":"Larry J. Blake","role":""},{"name":"Jack Webb","role":""},{"name":"Henry Wilcoxon","role":""},{"name":"Gertrude Astor","role":""},{"name":"Fred Clark","role":""},{"name":"Frank O\u0027Connor","role":""},{"name":"Erich von Stroheim","role":""},{"name":"Bert Moorhouse","role":""},{"name":"Creighton Hale","role":""},{"name":"Fred Aldrich","role":""}],"94":[{"name":"Quentin Tarantino","role":""},{"name":"Kirk Baltz","role":""},{"name":"Steve Buscemi","role":"Mr. Pink"},{"name":"Randy Brooks","role":""},{"name":"Tim Roth","role":""},{"name":"Lawrence Tierney","role":"Joe Cabot"},{"name":"Burr Steers","role":""},{"name":"Lawrence Bender","role":""},{"name":"David Steen","role":""},{"name":"Harvey Keitel","role":""}],"97":[{"name":"Joseph Cotten","role":"Jedediah Leland"},{"name":"Erskine Sanford","role":""},{"name":"Charles Bennett","role":""},{"name":"Orson Welles","role":"Charles Foster Kane"},{"name":"Paul Stewart","role":""},{"name":"Gus Schilling","role":""},{"name":"William Alland","role":""},{"name":"Georgia Backus","role":""},{"name":"Sonny Bupp","role":""},{"name":"Philip Van Zandt","role":""}],"9":[{"name":"Sean Bean","role":"Boromir"},{"name":"Viggo Mortensen","role":"Aragorn"},{"name":"Bret McKenzie","role":"Figwit"},{"name":"Craig Parker","role":"Haldir"},{"name":"Peter McKenzie","role":"Elendil"},{"name":"Peter Jackson","role":""},{"name":"Ian Holm","role":"Bilbo Baggins"},{"name":"Harry Sinclair","role":"Isildur"},{"name":"Marton Csokas","role":"Celeborn"},{"name":"Ian Mune","role":""}],"74":[{"name":"Jiří Vančura","role":""},{"name":"Tereza Herz Pokorná","role":""},{"name":"Richard Frank","role":""},{"name":"John Carrafa","role":""},{"name":"Helena Cihelníková","role":""},{"name":"Barbara Bryne","role":""},{"name":"Karel Effa","role":""},{"name":"Radka Fidlerová","role":""},{"name":"Milan Karpíšek","role":""},{"name":"Martin Cavina","role":""}],"37":[{"name":"Javier Bardem","role":"Stilgar"},{"name":"Babs Olusanmokun","role":"Jamis"},{"name":"Josh Brolin","role":"Gurney Halleck"},{"name":"Amer El-Erwadi","role":""},{"name":"Dave Bautista","role":"Glossu Rabban"},{"name":"Austin Butler","role":"Feyd-Rautha Harkonnen"},{"name":"Charlotte Rampling","role":"Gaius Helen Mohiam"},{"name":"Florence Pugh","role":"Princess Irulan"},{"name":"Souheila Yacoub","role":""},{"name":"Zendaya","role":"Chani"}],"7":[{"name":"John Rhys-Davies","role":"Gimli"},{"name":"Miranda Otto","role":"Éowyn"},{"name":"John Noble","role":"Denethor"},{"name":"Ian McKellen","role":"Gandalf"},{"name":"Brad Dourif","role":"Gríma Wormtongue"},{"name":"Alan Howard","role":""},{"name":"Orlando Bloom","role":"Legolas"},{"name":"Andrew Lesnie","role":""},{"name":"Sarah McLeod","role":""},{"name":"Lawrence Makoare","role":"Witch-king of Angmar"}],"52":[{"name":"Bolaji Badejo","role":"Big Chap"},{"name":"John Hurt","role":"Gilbert Kane"},{"name":"Eddie Powell","role":"Big Chap"},{"name":"Veronica Cartwright","role":"Joan Lambert"},{"name":"Ian Holm","role":"Ash"},{"name":"Harry Dean Stanton","role":"Samuel Brett"},{"name":"Sigourney Weaver","role":"Ellen Ripley"},{"name":"Yaphet Kotto","role":"Dennis Monroe Parker"}],"81":[{"name":"Minnie Driver","role":""},{"name":"Vik Sahay","role":""},{"name":"Harmony Korine","role":""},{"name":"Robin Williams","role":"Sean Maguire"},{"name":"Casey Affleck","role":""},{"name":"Scott William Winters","role":""},{"name":"Alison Folland","role":""},{"name":"Stellan Skarsgård","role":""},{"name":"Matt Damon","role":""},{"name":"George Plimpton","role":""}],"39":[{"name":"Vera Farmiga","role":""},{"name":"Matt Damon","role":""},{"name":"David O\u0027Hara","role":""},{"name":"Jack Nicholson","role":""},{"name":"Billy Smith","role":""},{"name":"Mark Wahlberg","role":""},{"name":"Mark Rolston","role":""},{"name":"John McConnell","role":""},{"name":"James Badge Dale","role":""},{"name":"Robert Wahlberg","role":""}],"48":[{"name":"John Rand","role":""},{"name":"Edward LeSaint","role":""},{"name":"Fred Malatesta","role":""},{"name":"Lloyd Ingraham","role":""},{"name":"Chester Conklin","role":""},{"name":"Stanley Blystone","role":""},{"name":"Frank Hagney","role":""},{"name":"Paulette Goddard","role":""},{"name":"Gloria DeHaven","role":""},{"name":"Frank Moran","role":""}],"93":[{"name":"Jakob Højlev Jørgensen","role":""},{"name":"Thomas Winkel Ravn","role":""},{"name":"Duilio Marzio","role":""},{"name":"Daniel Engstrup","role":""},{"name":"Thomas Vinterberg","role":""},{"name":"Martin Boserup","role":""},{"name":"Øyvind Hagen-Traberg","role":""},{"name":"Thomas Bo Larsen","role":""},{"name":"Thomas Ravn","role":""},{"name":"Thomas Rafslund Ravn","role":""}],"90":[{"name":"Liubomiras Laucevičius","role":""},{"name":"Aleksei Kravchenko","role":"Florya Gaishun"}],"21":[{"name":"James Stewart","role":""},{"name":"Almira Sessions","role":""},{"name":"Stanley Andrews","role":""},{"name":"Frank O\u0027Connor","role":""},{"name":"Ellen Corby","role":""},{"name":"Frank Faylen","role":""},{"name":"Jack Cheatham","role":""},{"name":"Ray Walker","role":""},{"name":"H. B. Warner","role":""},{"name":"Bert Moorhouse","role":""}],"56":[{"name":"Carrie-Anne Moss","role":""},{"name":"Callum Keith Rennie","role":""},{"name":"Marianne Muellerleile","role":""},{"name":"Thomas Lennon","role":""},{"name":"Jorja Fox","role":""},{"name":"Guy Pearce","role":""},{"name":"Larry Holden","role":""},{"name":"Harriet Sansom Harris","role":""},{"name":"Joe Pantoliano","role":""},{"name":"Mark Boone Junior","role":""}],"46":[{"name":"Georges Renavent","role":""},{"name":"Ellinor Vanderveer","role":""},{"name":"Humphrey Bogart","role":"Rick Blaine"},{"name":"Marcel Dalio","role":""},{"name":"Frank Puglia","role":""},{"name":"Ludwig Stössel","role":""},{"name":"S. Z. Sakall","role":""},{"name":"Leo White","role":""},{"name":"Torben Meyer","role":""},{"name":"Leon Belasco","role":""}],"75":[{"name":"John Ratzenberger","role":"Hamm"},{"name":"John Morris","role":"Andy Davis"},{"name":"Tom Hanks","role":"Woody"},{"name":"Don Rickles","role":"Mr. Potato Head"},{"name":"Erik von Detten","role":"Sid Phillips"},{"name":"Annie Potts","role":"Bo Peep"},{"name":"Jim Varney","role":"Slinky Dog"},{"name":"Laurie Metcalf","role":"Mrs. Davis"},{"name":"Wallace Shawn","role":"Rex"}],"79":[{"name":"Zazie Beetz","role":""},{"name":"Ben Warheit","role":""},{"name":"Carrie Louise Putrello","role":"Martha Wayne"},{"name":"Brian Tyree Henry","role":""},{"name":"Frances Conroy","role":"Penny Fleck"},{"name":"Carl Lundstedt","role":""},{"name":"Brett Cullen","role":"Thomas Wayne"},{"name":"Bryan Callen","role":""},{"name":"Robert De Niro","role":"Murray Franklin"},{"name":"Glenn Fleshler","role":""}],"84":[{"name":"Boman Irani","role":""},{"name":"Javed Jaffrey","role":""},{"name":"Parikshit Sahni","role":""},{"name":"Sharman Joshi","role":""},{"name":"Aamir Khan","role":""},{"name":"Omi Vaidya","role":""},{"name":"R. Madhavan","role":""},{"name":"Mona Singh","role":""}],"32":[{"name":"Piotr Siejka","role":""},{"name":"Morgane Polanski","role":""},{"name":"Popeck","role":""},{"name":"Jarosław Kopaczewski","role":""},{"name":"Maja Ostaszewska","role":""},{"name":"Ronan Vibert","role":"Andrzej Bogucki"},{"name":"Katarzyna Bargiełowska","role":""},{"name":"Axel Prahl","role":""},{"name":"Cyril Shaps","role":""},{"name":"Peter Rappenglück","role":""}],"89":[{"name":"Zain Al Rafeea","role":""},{"name":"Nadine Labaki","role":""},{"name":"Yordanos Shiferaw","role":""}],"31":[{"name":"Mari Natsuki","role":"Yubaba"},{"name":"Takehiko Ono","role":""},{"name":"Tatsuya Gashūin","role":""},{"name":"Ken Yasuda","role":""},{"name":"Yō Ōizumi","role":""},{"name":"Bunta Sugawara","role":""},{"name":"Takashi Naitō","role":""},{"name":"Rumi Hiiragi","role":"Chihiro Ogino"},{"name":"Tsunehiko Kamijō","role":""},{"name":"Yoomi Tamai","role":""}],"15":[{"name":"Mark Jones","role":""},{"name":"Julian Glover","role":"Maximilian Veers"},{"name":"Jeremy Bulloch","role":"Boba Fett"},{"name":"Denis Lawson","role":"Wedge Antilles"},{"name":"Peter Mayhew","role":"Chewbacca"},{"name":"Michael Sheard","role":"Admiral Ozzel"},{"name":"Clive Revill","role":""},{"name":"Michael Culver","role":""},{"name":"Anthony Daniels","role":"C-3PO"},{"name":"Harrison Ford","role":"Han Solo"}],"25":[{"name":"Renato de Souza","role":""},{"name":"Michel Gomes","role":""},{"name":"Olivia Araújo","role":""},{"name":"Graziella Moretto","role":""},{"name":"Alice Braga","role":""},{"name":"Dani Ornellas","role":""},{"name":"Gero Camilo","role":""},{"name":"Phellipe Haagensen","role":""},{"name":"Babu Santana","role":""},{"name":"Arlindo Lopes","role":""}],"18":[{"name":"Peter Brocco","role":""},{"name":"Nathan George","role":""},{"name":"Christopher Lloyd","role":""},{"name":"Mews Small","role":""},{"name":"Louise Fletcher","role":"Nurse Ratched"},{"name":"William Redfield","role":""},{"name":"Sydney Lassick","role":""},{"name":"Tom McCall","role":""},{"name":"Michael Berryman","role":""},{"name":"Brad Dourif","role":""}],"42":[{"name":"Beverly D\u0027Angelo","role":""},{"name":"Jim Norton","role":""},{"name":"Avery Brooks","role":""},{"name":"Fairuza Balk","role":""},{"name":"Jennifer Lien","role":""},{"name":"Guy Torry","role":""},{"name":"Edward Furlong","role":""},{"name":"Anne Lambton","role":""},{"name":"Edward Norton","role":""},{"name":"Christopher Masterson","role":""}],"100":[{"name":"Bess Flowers","role":""},{"name":"Frank Marlowe","role":""},{"name":"Robert Shayne","role":""},{"name":"Philip Ober","role":""},{"name":"Martin Landau","role":""},{"name":"Jeremy Slate","role":""},{"name":"Ned Glass","role":""},{"name":"Jessie Royce Landis","role":""},{"name":"Leo G. Carroll","role":""},{"name":"Colin Kenny","role":""}]};
const ACTOR_PHOTOS = {"Jim Cummings":"https://m.media-amazon.com/images/M/MV5BZWYyYjg3ODItODAyNC00MWFkLTliOWYtYTNmZDI3M2M4MDEwXkEyXkFqcGc@._V1_CR1190,58,3333,5000_.jpg","John McIntire":"https://m.media-amazon.com/images/M/MV5BMDU3NTJkMTYtYTA3Ny00ZThkLWI0YzctYzZiNTlmNmIyYjdiXkEyXkFqcGc@._V1_UX220_.jpg","Jamie Foxx":"https://m.media-amazon.com/images/M/MV5BMTkyNjY1NDg3NF5BMl5BanBnXkFtZTgwNjA2MTg0MzE@._V1_UX220_.jpg","Brian Tochi":"https://m.media-amazon.com/images/M/MV5BNzgyZTFhNTctNDA5ZS00ZGExLWEyYmYtNDA5MjFlZWI0NjAyXkEyXkFqcGc@._V1_UX220_.jpg","Isao Yamagata":"https://m.media-amazon.com/images/M/MV5BMjRhNzg3ODEtNGFlNS00MjY3LWEzMmMtZDAzMTdhYmUzZWFiXkEyXkFqcGc@._V1_UX220_.jpg","Louise Fletcher":"https://m.media-amazon.com/images/M/MV5BMTIzOTcwNzYzMl5BMl5BanBnXkFtZTYwMjQ3MTI0._V1_UX220_.jpg","Sammi Rotibi":"https://m.media-amazon.com/images/M/MV5BZTk3ZjU0ODgtNmE5MC00ZTVkLThjZjItN2M2NjNhZjUzNDQ0XkEyXkFqcGc@._V1_CR240,0,649,974_.jpg","Katarzyna Bargiełowska":"https://m.media-amazon.com/images/M/MV5BMmJiYTQ4ODMtN2U0NC00NTIzLTk4NDctODJkZmFhMDYzOGIwXkEyXkFqcGc@._V1_UX220_.jpg","Stephen Hibbert":"https://m.media-amazon.com/images/M/MV5BOWExMzk1N2MtODhlNS00ZjQyLWE5YjktZTQzNDRlOTVjMDBiXkEyXkFqcGc@._V1_UX220_.jpg","Lionel Stander":"https://m.media-amazon.com/images/M/MV5BMTQ4NDQ3NDA4OV5BMl5BanBnXkFtZTcwMjQ2NzkxOA@@._V1_UX220_.jpg","Sean Lawlor":"https://m.media-amazon.com/images/M/MV5BMjE5MTM4NTQ3OF5BMl5BanBnXkFtZTcwMTI3MzYyMQ@@._V1_UX220_.jpg","Donald O\u0027Connor":"https://m.media-amazon.com/images/M/MV5BZDY2Y2RmOGUtNWFiOC00NDBmLTkzN2ItMTBiZTgxMjQxOWY3XkEyXkFqcGc@._V1_UX220_.jpg","Frank Braña":"https://m.media-amazon.com/images/M/MV5BNDU2ZWQ3MGItMGU2ZS00MjRiLWExYWItMWU1ODUyMjU1MzQ4XkEyXkFqcGc@._V1_UX220_.jpg","Michael Keaton":"https://m.media-amazon.com/images/M/MV5BMTRlODM4M2QtOTUxMy00Y2NhLTk0ZWMtZGFjYWM2MTdmMzA0XkEyXkFqcGc@._V1_UX220_.jpg","Scott William Winters":"https://m.media-amazon.com/images/M/MV5BZTNhZDRjOTgtODc3YS00MzEzLTljNzMtNzNmZWQ5ZTI0ODBlXkEyXkFqcGc@._V1_UX220_.jpg","Jim Piddock":"https://m.media-amazon.com/images/M/MV5BYTIwNTQ4MTMtOTE3NC00YWYxLTg5M2ItYzk3MmU3NDU3YzhmXkEyXkFqcGc@._V1_CR0,0,3301,4952_.jpg","Casey Siemaszko":"https://m.media-amazon.com/images/M/MV5BMjQ1MTAxNzIyOF5BMl5BanBnXkFtZTcwMDA2ODczMQ@@._V1_UX220_.jpg","Yōji Matsuda":"https://m.media-amazon.com/images/M/MV5BNjAxZjNmNTUtYTE4Mi00MGYxLTliMzctYmMzNzZjNDVmMGRiXkEyXkFqcGc@._V1_UX220_.jpg","Johnny Otto":"https://m.media-amazon.com/images/M/MV5BMTc4ODU1ODU3OF5BMl5BanBnXkFtZTgwMDIyOTQwMzE@._V1_UX220_.jpg","Sally Dworsky":"","Piotr Siejka":"https://m.media-amazon.com/images/M/MV5BYzAzMjc1YmItNjY4OC00MzZmLWI1NzgtNjBjOTVmOTNkMTBjXkEyXkFqcGc@._V1_UX220_.jpg","Alison Folland":"https://m.media-amazon.com/images/M/MV5BMzM0NTQ4OTgtMDIwYS00NmQ1LTgxNzctNTI4OWMzYzdiZDc5XkEyXkFqcGc@._V1_UX220_.jpg","April Grace":"https://m.media-amazon.com/images/M/MV5BNzg0N2M2ODEtNTA0Ni00ZjNiLTliNDUtYThhZWE4ZjA0MWQ4XkEyXkFqcGc@._V1_CR105,72,2253,3379_.jpg","Daniel Sunjata":"https://m.media-amazon.com/images/M/MV5BN2ZmYTA2MWYtNThmNS00YmIwLTliN2YtZmE3NDVmNzE0YzA0XkEyXkFqcGc@._V1_UX220_.jpg","Chris Cooper":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Peter Greene":"https://m.media-amazon.com/images/M/MV5BMjA0MzE3NTQwN15BMl5BanBnXkFtZTYwMDM3Mzgy._V1_UX220_.jpg","Liam Neeson":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Dennis Hopper":"https://m.media-amazon.com/images/M/MV5BMTMwNTQ5Nzg0OF5BMl5BanBnXkFtZTcwMDE2MDE4Mg@@._V1_UX220_.jpg","Bert Freed":"https://m.media-amazon.com/images/M/MV5BMjI4NTE2NjA5OF5BMl5BanBnXkFtZTcwNjM5MTYxOA@@._V1_UX220_.jpg","Jason Schwartzman":"https://m.media-amazon.com/images/M/MV5BNTIwZDg3NjctNTJiOC00YjgzLThmOTAtNmQxYTY0N2ZkODNiXkEyXkFqcGc@._V1_UX220_.jpg","Tony Hale":"https://m.media-amazon.com/images/M/MV5BOWIxOTc1NDMtMTExNC00YjgwLTg1ZjctMDEzMzRjODdjNTRmXkEyXkFqcGc@._V1_UX220_.jpg","Marlon Wayans":"https://m.media-amazon.com/images/M/MV5BNDU4OTdjMTAtY2VkNC00ZDg5LWI2N2MtNzQ4NzdkNmM0YmUwXkEyXkFqcGc@._V1_UX220_.jpg","Hubertus Hartmann":"","Veronica Cartwright":"https://m.media-amazon.com/images/M/MV5BOTg2NDE0MDkyOV5BMl5BanBnXkFtZTgwMDI1MzUyMDI@._V1_UX220_.jpg","Eugenie Bondurant":"https://m.media-amazon.com/images/M/MV5BNzE1NzNhYzUtM2Y3My00ZmUzLThjZDQtZDYzMDI4OTNjOTlmXkEyXkFqcGc@._V1_CR192,0,473,709_.jpg","Carrie Fisher":"https://m.media-amazon.com/images/M/MV5BMjM3MjI4NTI4MV5BMl5BanBnXkFtZTgwNzgyMzQyNDM@._V1_UX220_.jpg","Ralf Richter":"https://m.media-amazon.com/images/M/MV5BMDNhMWQxNGUtMmFhYS00YmFmLThkNGYtYzZjZjRmYmRhMDdmXkEyXkFqcGc@._V1_UX220_.jpg","Fabio Testi":"https://m.media-amazon.com/images/M/MV5BMjE3NjgwMjc5Ml5BMl5BanBnXkFtZTcwMzc0NDMxOA@@._V1_UX220_.jpg","Gregory Nicotero":"https://m.media-amazon.com/images/M/MV5BMTM0ODc5MzEwOF5BMl5BanBnXkFtZTYwNTkwNjYz._V1_UX220_.jpg","John Bach":"https://m.media-amazon.com/images/M/MV5BMTg1Mjg2MzM0OV5BMl5BanBnXkFtZTcwMDQ2NzMwOA@@._V1_UX220_.jpg","George Plimpton":"https://m.media-amazon.com/images/M/MV5BMTU2MzUzNjM4OV5BMl5BanBnXkFtZTcwNjk1NjYxOA@@._V1_UX220_.jpg","Yoshio Kosugi":"https://m.media-amazon.com/images/M/MV5BOGY2YjE0YmQtN2VhZS00YzkwLTk5MmEtNzdlZmVhNzZiMGUyXkEyXkFqcGc@._V1_UX220_.jpg","Millard Mitchell":"https://m.media-amazon.com/images/M/MV5BNTE1Njk3NDAwOF5BMl5BanBnXkFtZTcwNzMxNDMxOA@@._V1_UX220_.jpg","Torben Meyer":"https://m.media-amazon.com/images/M/MV5BNTVhYmQ0YTktNzRhZC00ZjdkLWI1ZmYtMjgzNjVjNjZlMThjXkEyXkFqcGc@._V1_UX220_.jpg","Denholm Elliott":"https://m.media-amazon.com/images/M/MV5BMTY2ODQ3NDc5Nl5BMl5BanBnXkFtZTcwNDAwMjg5Nw@@._V1_UX220_.jpg","Kavita Patil":"https://m.media-amazon.com/images/M/MV5BMTk1ODYzNjkwM15BMl5BanBnXkFtZTcwNTA5MzczMQ@@._V1_UX220_.jpg","Jack Purvis":"https://m.media-amazon.com/images/M/MV5BMTM3OTkwNjk0NF5BMl5BanBnXkFtZTcwNjQzNTk0OA@@._V1_UX220_.jpg","Renée Victor":"https://m.media-amazon.com/images/M/MV5BZWNhMDI3MjUtYThmMC00OGM0LThhYjgtZjIyNDkxOGVmYjgwXkEyXkFqcGc@._V1_UX220_.jpg","Charles Napier":"https://m.media-amazon.com/images/M/MV5BMTMyODc4NjY0OF5BMl5BanBnXkFtZTcwNzk1NTg4Ng@@._V1_UX220_.jpg","Franco Nero":"https://m.media-amazon.com/images/M/MV5BYThiY2I5ZWQtYmM5Ni00OGRlLTk3NDYtYWZiOWIzOTUwMzVjXkEyXkFqcGc@._V1_UX220_.jpg","Matthew Berry":"https://m.media-amazon.com/images/M/MV5BMmRiY2Y3NTAtMjdhMC00MWRjLTliMDUtMmZjMjI4MzI5ZGYyXkEyXkFqcGc@._V1_UX220_.jpg","Gina Mastrogiacomo":"https://m.media-amazon.com/images/M/MV5BMTgwNDI5Mjc2OV5BMl5BanBnXkFtZTcwMjQwODkyMQ@@._V1_UX220_.jpg","Ilse Fürstenberg":"","Stan Lee":"https://m.media-amazon.com/images/M/MV5BMTk3NDE3Njc5M15BMl5BanBnXkFtZTYwOTY5Nzc1._V1_UX220_.jpg","Jennifer Lien":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Orson Welles":"https://m.media-amazon.com/images/M/MV5BNTZmNzM4YTItMzMzMC00NjgwLTkyYTgtNTNiOTFiNWEyMzIyXkEyXkFqcGc@._V1_UX220_.jpg","Minnie Driver":"https://m.media-amazon.com/images/M/MV5BMTg3NDA2NjkxMV5BMl5BanBnXkFtZTcwMjA0NzcwNA@@._V1_UX220_.jpg","Graziella Moretto":"","Clint Eastwood":"https://m.media-amazon.com/images/M/MV5BMTg3MDc0MjY0OV5BMl5BanBnXkFtZTcwNzU1MDAxOA@@._V1_UX220_.jpg","Lorenzo Robledo":"https://m.media-amazon.com/images/M/MV5BMTg3MjkwNDc1Ml5BMl5BanBnXkFtZTcwODczMDMzMQ@@._V1_UX220_.jpg","Maja Ostaszewska":"https://m.media-amazon.com/images/M/MV5BZjQ1MDE0NTItOWMzMi00MTFkLTk1MjYtOWU5YjM1MTU4MWIxXkEyXkFqcGc@._V1_UX220_.jpg","Gerard McSorley":"https://m.media-amazon.com/images/M/MV5BMTIxODQ2ODc0NF5BMl5BanBnXkFtZTcwMzA3NDIzMQ@@._V1_UX220_.jpg","Leonardo DiCaprio":"https://m.media-amazon.com/images/M/MV5BMjI0MTg3MzI0M15BMl5BanBnXkFtZTcwMzQyODU2Mw@@._V1_UX220_.jpg","Alfiero Falomi":"","Richard Schiff":"https://m.media-amazon.com/images/M/MV5BMTM0MDE5MzIwNF5BMl5BanBnXkFtZTYwNjgzMDI0._V1_UX220_.jpg","Leon Belasco":"https://m.media-amazon.com/images/M/MV5BZWM0ZDdhYzEtNWE2OS00MTYyLTkyY2QtMzZlYmFhOGVlOTUwXkEyXkFqcGc@._V1_UX220_.jpg","Elliot Page":"https://m.media-amazon.com/images/M/MV5BZmM3ZjE2M2QtYzljOC00ZTI4LWFhNTItOWVhNTkzM2JhOTE3XkEyXkFqcGc@._V1_UX220_.jpg","William Schallert":"https://m.media-amazon.com/images/M/MV5BMTE5ODQzMTYxOF5BMl5BanBnXkFtZTYwMTc0MDI0._V1_UX220_.jpg","Christoph Waltz":"https://m.media-amazon.com/images/M/MV5BMTM4MDk3OTYxOF5BMl5BanBnXkFtZTcwMDk5OTUwOQ@@._V1_UX220_.jpg","Daniel Engstrup":"https://m.media-amazon.com/images/M/MV5BMTU4MTU0ODA0Nl5BMl5BanBnXkFtZTgwNTk1Njk3MjE@._V1_UX220_.jpg","John Sharian":"https://m.media-amazon.com/images/M/MV5BMjE4OTA4MjMxMV5BMl5BanBnXkFtZTYwMTY2Nzk2._V1_UX220_.jpg","William Sylvester":"https://m.media-amazon.com/images/M/MV5BOGI5YzExYjctM2M1My00OTlkLThjODYtMTE2OGExZmE1NDZmXkEyXkFqcGc@._V1_UX220_.jpg","R. Madhavan":"https://m.media-amazon.com/images/M/MV5BODBiZWU2N2UtZjNlOS00NzFmLWI5OWQtMDY0MzhhYzNkYTZjXkEyXkFqcGc@._V1_CR199,1,679,1019_.jpg","Jeremy Slate":"https://m.media-amazon.com/images/M/MV5BOGRlZDIxMGMtYWUzMi00MTdkLWE0YWYtNTU3NGVmYTQyODQ1XkEyXkFqcGc@._V1_UX220_.jpg","Isao Kimura":"https://m.media-amazon.com/images/M/MV5BMGEyNDIyMjUtMmM1My00MGY0LTkzYWQtZGFiNzI1MDFlNjAyXkEyXkFqcGc@._V1_UX220_.jpg","Michelle Ruff":"https://m.media-amazon.com/images/M/MV5BMTgxNjcwZTMtZDQ1NC00YjkwLTk0OTYtN2Q3NTk2MzA1NTMyXkEyXkFqcGc@._V1_UX220_.jpg","Ellen Pompeo":"https://m.media-amazon.com/images/M/MV5BMTI4NDc2NjA0OV5BMl5BanBnXkFtZTcwNTI1NDg1MQ@@._V1_UX220_.jpg","Jonathan Sagall":"https://m.media-amazon.com/images/M/MV5BNmQ4NTQ0YzEtYjA5Zi00YTY5LWJmMTctZjI5MTc4YWJjZjM3XkEyXkFqcGc@._V1_UX220_.jpg","Sofia Coppola":"https://m.media-amazon.com/images/M/MV5BMTcxODIwMDMzOF5BMl5BanBnXkFtZTgwMDE5MTU0MDE@._V1_UX220_.jpg","S. Z. Sakall":"https://m.media-amazon.com/images/M/MV5BMTA5MjU0NTczMTleQTJeQWpwZ15BbWU3MDUxOTQ2MDg@._V1_UX220_.jpg","Hisaya Morishige":"","Andrew Lesnie":"https://m.media-amazon.com/images/M/MV5BMTI4NjI4MjQ5M15BMl5BanBnXkFtZTYwNTIxOTA0._V1_UX220_.jpg","Linda Hamilton":"https://m.media-amazon.com/images/M/MV5BZTI1MmRmYmMtYTZiMy00NGFkLThkMGEtNjgyYjFhMzE2NjUzXkEyXkFqcGc@._V1_UX220_.jpg","Fred Graham":"https://m.media-amazon.com/images/M/MV5BY2NlYjllYWYtNjZiNS00YjA4LTgzZmItYThiYTdkOGZiM2Q0XkEyXkFqcGc@._V1_UX220_.jpg","Peter McKenzie":"https://m.media-amazon.com/images/M/MV5BMjU0NTk3OTEwM15BMl5BanBnXkFtZTYwMTY4OTky._V1_UX220_.jpg","Eddie Dunn":"https://m.media-amazon.com/images/M/MV5BZWRkNTkyZTAtMDljZS00MDk5LTgzNDYtMTcyZmQ2ZjAwY2JlXkEyXkFqcGc@._V1_UX220_.jpg","Arlindo Lopes":"https://m.media-amazon.com/images/M/MV5BMTYwNTQ1NzQ5Nl5BMl5BanBnXkFtZTcwNDMyODgwMw@@._V1_UX220_.jpg","Jane Adams":"https://m.media-amazon.com/images/M/MV5BMjI0Njc0NDA2OV5BMl5BanBnXkFtZTgwMTAyMzM0NzE@._V1_UX220_.jpg","Ichirō Nakatani":"","Tom Hulce":"https://m.media-amazon.com/images/M/MV5BMTM0ODY0MTE0NF5BMl5BanBnXkFtZTcwOTQwNTIzOA@@._V1_UX220_.jpg","Michael Berryman":"https://m.media-amazon.com/images/M/MV5BMTc0OTA0MTAwM15BMl5BanBnXkFtZTcwOTQ3MDQ4NA@@._V1_UX220_.jpg","Sam Robards":"https://m.media-amazon.com/images/M/MV5BMTUyNjg3MzgwN15BMl5BanBnXkFtZTcwODU2NjA2NQ@@._V1_UX220_.jpg","Abe Vigoda":"https://m.media-amazon.com/images/M/MV5BMjE1MDk5NzMyN15BMl5BanBnXkFtZTYwMjA4Mjg1._V1_UX220_.jpg","Granville Redmond":"","Charles Laughton":"https://m.media-amazon.com/images/M/MV5BZWI2NWEzOTgtMjQyMi00ZWRhLWI3NjEtZThkNTQ5NjAxN2U5XkEyXkFqcGc@._V1_UX220_.jpg","Tom Hardy":"https://m.media-amazon.com/images/M/MV5BMTQ3ODEyNjA4Nl5BMl5BanBnXkFtZTgwMTE4ODMyMjE@._V1_UX220_.jpg","Christopher Neame":"https://m.media-amazon.com/images/M/MV5BMjIzMTUwOTM5OF5BMl5BanBnXkFtZTgwMzg5MDY1MTE@._V1_UX220_.jpg","Jeff Hephner":"https://m.media-amazon.com/images/M/MV5BYjk5ZDIyMTAtZWY5ZS00MjJhLWE1NGYtYTY5NTUyMWZkZTk0XkEyXkFqcGc@._V1_UX220_.jpg","Robert Taylor":"https://m.media-amazon.com/images/M/MV5BMTQyMzU3YjQtOTIzYS00MWUwLTkxNDItMjUyNjRiOThkZDIyXkEyXkFqcGc@._V1_UX220_.jpg","Barry Nelson":"https://m.media-amazon.com/images/M/MV5BMTU2NjU1NzM2NV5BMl5BanBnXkFtZTcwMjM3NTMxOA@@._V1_UX220_.jpg","Toshirō Mifune":"https://m.media-amazon.com/images/M/MV5BMTM3NzE2MzEyNF5BMl5BanBnXkFtZTcwNzA5MTU4Mw@@._V1_UX220_.jpg","Cloris Leachman":"https://m.media-amazon.com/images/M/MV5BMTEwNTM4NjI4NzleQTJeQWpwZ15BbWU2MDkxMTg0NQ@@._V1_UX220_.jpg","Rumi Hiiragi":"https://m.media-amazon.com/images/M/MV5BOTE2ZTYxNjgtNGM0MC00ZmUxLTkwOGMtNTY4ZTFjNTg3MWE5XkEyXkFqcGc@._V1_UX220_.jpg","Darren Aronofsky":"https://m.media-amazon.com/images/M/MV5BMTI1NTQ0NjU3MF5BMl5BanBnXkFtZTcwOTQ0MTUyMg@@._V1_UX220_.jpg","Jonas Karlsson":"https://m.media-amazon.com/images/M/MV5BMTYxMjQ3MDY0MF5BMl5BanBnXkFtZTcwNjM3MTk1MQ@@._V1_UX220_.jpg","Gig Young":"https://m.media-amazon.com/images/M/MV5BMjIwNjgwNzA5MV5BMl5BanBnXkFtZTcwMTA4MjgxOA@@._V1_UX220_.jpg","Andy Serkis":"https://m.media-amazon.com/images/M/MV5BMDU0MTUyMzktMDA3Yy00ZDhkLTkwMWEtOWQ3MzQwYmY3ZWI0XkEyXkFqcGc@._V1_UX220_.jpg","Eve Brent":"https://m.media-amazon.com/images/M/MV5BMTgzNzEwMDc5MV5BMl5BanBnXkFtZTcwNDc0NjgyMQ@@._V1_UX220_.jpg","Tom Skerritt":"https://m.media-amazon.com/images/M/MV5BNzY3Mjk5MTMyMl5BMl5BanBnXkFtZTYwMjUxMTc1._V1_UX220_.jpg","Alice Orsat":"","Sonny Bupp":"https://m.media-amazon.com/images/M/MV5BYzg0YmRjM2UtYmQyMy00MTk3LTg1ODctMDJmMmEwZWQxNmQ1XkEyXkFqcGc@._V1_UX220_.jpg","Oh Kwang-rok":"https://m.media-amazon.com/images/M/MV5BN2QyYTg1MDQtNDFjMy00OGNhLWI1NGItYjJhNTI5YmRlZWY2XkEyXkFqcGc@._V1_UX220_.jpg","Kate Winslet":"https://m.media-amazon.com/images/M/MV5BODgzMzM2NTE0Ml5BMl5BanBnXkFtZTcwMTcyMTkyOQ@@._V1_UX220_.jpg","Beverly D\u0027Angelo":"https://m.media-amazon.com/images/M/MV5BMDg3MWRmYWEtMzRiYi00YTNiLWFjZWMtZWU5MzhhMDczZTMxXkEyXkFqcGc@._V1_UX220_.jpg","Olga Mironova":"https://m.media-amazon.com/images/M/MV5BMjAyMjg3MzY0MF5BMl5BanBnXkFtZTgwNDM4MTI2MTE@._V1_UX220_.jpg","Corey Johnson":"https://m.media-amazon.com/images/M/MV5BOTMxOWYyODItM2NlOC00M2U0LWI4YWQtODg1MmM0MTIxZmIwXkEyXkFqcGc@._V1_UX220_.jpg","John Carrafa":"https://m.media-amazon.com/images/M/MV5BNzVkZDhlNDctNDFiNC00ZThkLWE4N2MtZDBmNzQ0YWYxOTNjXkEyXkFqcGc@._V1_UX220_.jpg","Jay Benedict":"https://m.media-amazon.com/images/M/MV5BMTg0NzkyMTIyM15BMl5BanBnXkFtZTgwMDk3NDQ5ODE@._V1_UX220_.jpg","Axel Prahl":"","Thomas Ravn":"https://m.media-amazon.com/images/M/MV5BYWZiZWNkMTktYzVhMi00MjU0LWE0YWItNGE3ODQ1ZmE0NDE4XkEyXkFqcGc@._V1_UX220_.jpg","Jake Johnson":"https://m.media-amazon.com/images/M/MV5BMjExMzc5NDM0Nl5BMl5BanBnXkFtZTcwOTU3MDU3OA@@._V1_UX220_.jpg","Denis Lawson":"https://m.media-amazon.com/images/M/MV5BMTQyMDE3NjA0OF5BMl5BanBnXkFtZTcwNDY0MTUwOA@@._V1_UX220_.jpg","Enzo Cannavale":"https://m.media-amazon.com/images/M/MV5BMTRlMWFkMWMtYTYyOS00ZTk1LTk0ZjMtNTIyY2E2MTkzYTY5XkEyXkFqcGc@._V1_UX220_.jpg","Orlando Bloom":"https://m.media-amazon.com/images/M/MV5BMjE1MDkxMjQ3NV5BMl5BanBnXkFtZTcwMzQ3Mjc4MQ@@._V1_UX220_.jpg","Mark Boone Junior":"https://m.media-amazon.com/images/M/MV5BN2Q3YzI5ZjgtNzY1Mi00MDhkLTlhNjAtYTMyN2RkNDE2NTM2XkEyXkFqcGc@._V1_CR351,0,1365,2048_.jpg","Michael Edwards":"https://m.media-amazon.com/images/M/MV5BZWZlYWNmY2YtYzI2Ny00NjVmLTlhMTgtYTc3NmRjZmMwODYwXkEyXkFqcGc@._V1_CR723,572,3333,5000_.jpg","Dana Gourrier":"https://m.media-amazon.com/images/M/MV5BNDQwOTk4NjI5MV5BMl5BanBnXkFtZTgwODY2NzIyNzE@._V1_UX220_.jpg","Harrison Young":"https://m.media-amazon.com/images/M/MV5BMTA0MzYyZmYtYTUxZS00MDMxLTk5M2MtNjBkY2M5ZWRlZTdjXkEyXkFqcGc@._V1_UX220_.jpg","Masami Nagasawa":"https://m.media-amazon.com/images/M/MV5BMGI3Y2RlOTItMWUyZi00MzMzLWE1OWItZjE1MDI3MmM1M2NjXkEyXkFqcGc@._V1_CR2625,755,3333,5000_.jpg","Bruce Hopkins":"https://m.media-amazon.com/images/M/MV5BNjVlZjFmNjYtMzAxZC00NjUyLWEzNTAtOTRkY2JlNWJiNmQxXkEyXkFqcGc@._V1_UX220_.jpg","Cobie Smulders":"https://m.media-amazon.com/images/M/MV5BYmUxZTcyM2MtM2IyZi00NjVkLTk1ZGQtMzdkZjZmMjMxNDg4XkEyXkFqcGc@._V1_UX220_.jpg","Ricco Ross":"https://m.media-amazon.com/images/M/MV5BMzAxMmQ4Y2ItYzllZS00MDcwLThhMTYtOTA4NjQwMmQ3YmU1XkEyXkFqcGc@._V1_UX220_.jpg","Vera Farmiga":"https://m.media-amazon.com/images/M/MV5BMjIwNTU3NDUyMl5BMl5BanBnXkFtZTgwODEwODg5NDE@._V1_UX220_.jpg","Marion Cotillard":"https://m.media-amazon.com/images/M/MV5BMTQxNTEzNTkwNF5BMl5BanBnXkFtZTcwNzQ2NDIwOQ@@._V1_UX220_.jpg","George Macready":"https://m.media-amazon.com/images/M/MV5BMjA4OTQ1MzAyN15BMl5BanBnXkFtZTcwOTc3NTIxOA@@._V1_UX220_.jpg","Nestor Carbonell":"https://m.media-amazon.com/images/M/MV5BZDNlYjMyNWUtZDI3Ni00N2Q3LTkyOGUtMzhhZTAxZDIxYjNlXkEyXkFqcGc@._V1_UX220_.jpg","Samm Levine":"https://m.media-amazon.com/images/M/MV5BZTlmNzFkMWItMzQ0NC00MWZlLTliN2QtZTI0OWM2YWZlOGM5XkEyXkFqcGc@._V1_UX220_.jpg","John Cazale":"https://m.media-amazon.com/images/M/MV5BMTUzMTM1MjI5NV5BMl5BanBnXkFtZTcwMTM5NTM1Mw@@._V1_UX220_.jpg","Virginia Cherrill":"https://m.media-amazon.com/images/M/MV5BYzM1ZmUyZjAtYzBhNi00ZjZiLWEyNzUtM2U0MTE5Njc4YTEzXkEyXkFqcGc@._V1_UX220_.jpg","John Frederick":"https://m.media-amazon.com/images/M/MV5BMTU5MDNlNzYtMDBkNS00M2ExLTgzNGQtZWQ3ZTQzY2VmNTBjXkEyXkFqcGc@._V1_UX220_.jpg","Josef Dahmen":"https://m.media-amazon.com/images/M/MV5BMWYwOTEwNDItZTZlZS00YTcwLThkYzUtMGIwY2MzOWFkZDQzXkEyXkFqcGc@._V1_UX220_.jpg","Rowan Witt":"https://m.media-amazon.com/images/M/MV5BYmRjMGFlYmItNjZiMy00Yzg1LWEyYzUtMmJmODJjYjcwYWFmXkEyXkFqcGc@._V1_CR167,74,844,1266_.jpg","Robin Williams":"https://m.media-amazon.com/images/M/MV5BNTYzMjc2Mjg4MF5BMl5BanBnXkFtZTcwODc1OTQwNw@@._V1_UX220_.jpg","Alanna Ubach":"https://m.media-amazon.com/images/M/MV5BZGUwNjIzMmYtNGYyYi00ODFmLThjNDctN2U3YzRhNzA3NTczXkEyXkFqcGc@._V1_UX220_.jpg","Sydney Lassick":"https://m.media-amazon.com/images/M/MV5BMTg2ODY2OTkwM15BMl5BanBnXkFtZTcwODI3MzYxOA@@._V1_UX220_.jpg","Mal Whyte":"https://m.media-amazon.com/images/M/MV5BNjkwMTMzY2MtMDI0MS00YWZkLTliNDEtZDBkZjczMDUxNGYzXkEyXkFqcGc@._V1_CR0,0,1023,1535_.jpg","Lee Seung-sin":"https://m.media-amazon.com/images/M/MV5BZTM1OTQwNjItNzAyZS00NzBlLWExNmYtYTNkNWE0YmI0YTVkXkEyXkFqcGc@._V1_UX220_.jpg","Frank Marlowe":"https://m.media-amazon.com/images/M/MV5BNmZkMzA5ODEtZDllNy00ZTZhLWFkN2EtYTVmYTk4ZjZmMjEzXkEyXkFqcGc@._V1_UX220_.jpg","Julie Gregg":"https://m.media-amazon.com/images/M/MV5BNDIyODY0NTE4NV5BMl5BanBnXkFtZTgwNTM0NTg1MDI@._V1_UX220_.jpg","Joseph Williams":"https://m.media-amazon.com/images/M/MV5BNzk0NWQ4NGQtM2M4ZC00NGI5LWE1YTMtMTQ5NjM5NGY2YWY4XkEyXkFqcGc@._V1_UX220_.jpg","Leo G. Carroll":"https://m.media-amazon.com/images/M/MV5BMzA3MzE0NDE3MF5BMl5BanBnXkFtZTcwNzA2MjYwOA@@._V1_UX220_.jpg","Kevin Spacey":"https://m.media-amazon.com/images/M/MV5BMTY1NzMyODc3Nl5BMl5BanBnXkFtZTgwNzE2MzA1NDM@._V1_UX220_.jpg","Andy Samberg":"https://m.media-amazon.com/images/M/MV5BNDg3NDk3ODI0Ml5BMl5BanBnXkFtZTgwOTE3MTE4NTM@._V1_UX220_.jpg","Brooke Smith":"https://m.media-amazon.com/images/M/MV5BMjA1ODM3MjgyMF5BMl5BanBnXkFtZTgwMjQ4OTIxNDE@._V1_UX220_.jpg","Wendell Corey":"https://m.media-amazon.com/images/M/MV5BMTgwODk5NjE1MF5BMl5BanBnXkFtZTcwMjY3MDgwOA@@._V1_UX220_.jpg","Tom Wilkinson":"https://m.media-amazon.com/images/M/MV5BMTcxNzc0NzQyN15BMl5BanBnXkFtZTcwNjI1NDA2MQ@@._V1_UX220_.jpg","Thelma Ritter":"https://m.media-amazon.com/images/M/MV5BYzkxMjgxNWUtZDQxZC00NDcyLWI3MDEtYzhiZTdmN2I0M2M2XkEyXkFqcGc@._V1_UX220_.jpg","Sumi Shimamoto":"https://m.media-amazon.com/images/M/MV5BOGZkOGY4OTAtZDMwNy00ZDI1LTlkZmYtMzFkZjk3NmI0OWFhXkEyXkFqcGc@._V1_UX220_.jpg","Eugene Cordero":"https://m.media-amazon.com/images/M/MV5BOWVlMzQ4OWMtMGJhMy00MzdjLTg2NWEtZDUxNDE1Mjg4YmZmXkEyXkFqcGc@._V1_UX220_.jpg","Zendaya":"https://m.media-amazon.com/images/M/MV5BZjM5N2U3MzQtZWU5My00YzE0LThmZTgtYjE1NDJjNmIzZmIxXkEyXkFqcGc@._V1_UX220_.jpg","Mark Matheisen":"https://m.media-amazon.com/images/M/MV5BYzQyZTg0M2YtNzBmNS00ZDEyLWJlNzQtNDBmMWM1ZDE3NjVmXkEyXkFqcGc@._V1_UX220_.jpg","Dabbs Greer":"https://m.media-amazon.com/images/M/MV5BMTY0Mjk5MzIzNF5BMl5BanBnXkFtZTcwODIzMjYxOA@@._V1_UX220_.jpg","Karan Soni":"https://m.media-amazon.com/images/M/MV5BMTg0NjQ1MTU1MF5BMl5BanBnXkFtZTgwNTAyMzc1MDE@._V1_UX220_.jpg","Sophie Marceau":"https://m.media-amazon.com/images/M/MV5BMTc5NjA5OTk4Ml5BMl5BanBnXkFtZTYwNzkyNzYz._V1_UX220_.jpg","Thomas Winkel Ravn":"","Bess Flowers":"https://m.media-amazon.com/images/M/MV5BNDNiODNhODAtZjdjYy00YjRkLTgyMGEtOWNiYmJhMDJlYzNlXkEyXkFqcGc@._V1_UX220_.jpg","Ajay Naidu":"https://m.media-amazon.com/images/M/MV5BMTY5NjU0NTU5OV5BMl5BanBnXkFtZTYwMTU4MzA2._V1_UX220_.jpg","James Whitmore":"https://m.media-amazon.com/images/M/MV5BYjcxNTU0MTYtYjgwNi00ZjIxLTljYWUtMzY4OGRkZjUyNzRhXkEyXkFqcGc@._V1_UX220_.jpg","Song Sokze":"","Blake Clark":"https://m.media-amazon.com/images/M/MV5BNjY2NTc4NDcyOF5BMl5BanBnXkFtZTcwMDc2MjcyOA@@._V1_UX220_.jpg","Anne Lambton":"https://m.media-amazon.com/images/M/MV5BMjA2ODM1OTY1N15BMl5BanBnXkFtZTcwNjMyODgwMw@@._V1_UX220_.jpg","Shima Iwashita":"https://m.media-amazon.com/images/M/MV5BYzU2OGRiZGMtMzExOC00ZTQ5LWJiMDctMjYyMTZlYTQ1ZTMzXkEyXkFqcGc@._V1_UX220_.jpg","Philip Ober":"https://m.media-amazon.com/images/M/MV5BNjAwOTMzNzcwOF5BMl5BanBnXkFtZTcwNDg2ODMxOA@@._V1_UX220_.jpg","Nadine Labaki":"https://m.media-amazon.com/images/M/MV5BMTk2NDgxMTQyMV5BMl5BanBnXkFtZTgwNTk3MTA3NTE@._V1_UX220_.jpg","Román Ariznavarreta":"","Kathleen Freeman":"https://m.media-amazon.com/images/M/MV5BMTk5NDM1NTQ1MV5BMl5BanBnXkFtZTcwNTEzMzkwOA@@._V1_UX220_.jpg","Melissa Prophet":"https://m.media-amazon.com/images/M/MV5BMDNiZTVhZTktNTYyMi00NGZlLWE2NTEtODVhOTY2ODMzN2QyXkEyXkFqcGc@._V1_UX220_.jpg","Hans Michael Rehberg":"https://m.media-amazon.com/images/M/MV5BZjIzMmNiNWEtNzRlMi00YzA2LWE0MTMtMWE5MDQ3OTA0ZjlhXkEyXkFqcGc@._V1_UX220_.jpg","Albert Hörrmann":"https://m.media-amazon.com/images/M/MV5BMjA2NzIyMTQ0MV5BMl5BanBnXkFtZTcwMTAwOTQzOA@@._V1_UX220_.jpg","Ezra Buzzington":"https://m.media-amazon.com/images/M/MV5BMTE4NzI4NDYtMmY3YS00ZGM2LWE5ZGQtY2M2MmViOTY3YzFiXkEyXkFqcGc@._V1_UX220_.jpg","Samia Shoaib":"https://m.media-amazon.com/images/M/MV5BMTY4ODYxNTgtY2RmMS00Mzg0LThjZWYtODgzZjgyM2YwMjc5XkEyXkFqcGc@._V1_UX220_.jpg","Haruo Nakajima":"https://m.media-amazon.com/images/M/MV5BMjE1NzE2NDg0MV5BMl5BanBnXkFtZTgwNTAyMjc0MDE@._V1_UX220_.jpg","Tom Sizemore":"https://m.media-amazon.com/images/M/MV5BNjA3NjA0MzIwOV5BMl5BanBnXkFtZTYwNzk5NDE1._V1_UX220_.jpg","Olivia Araújo":"https://m.media-amazon.com/images/M/MV5BM2E0MDdiOWMtM2MwZS00ZmFhLTk1YzItNjYzZGQ4ZjM4ZDAwXkEyXkFqcGc@._V1_UX220_.jpg","Keanu Reeves":"https://m.media-amazon.com/images/M/MV5BNDEzOTdhNDUtY2EyMy00YTNmLWE5MjItZmRjMmQzYTRlMGRkXkEyXkFqcGc@._V1_UX220_.jpg","Scatman Crothers":"https://m.media-amazon.com/images/M/MV5BMjEzNDY4OTU5N15BMl5BanBnXkFtZTcwNDU0MjYwOA@@._V1_UX220_.jpg","Martin Sheen":"https://m.media-amazon.com/images/M/MV5BOTM1MTA5MTY0MV5BMl5BanBnXkFtZTcwMTQ4OTUzMg@@._V1_UX220_.jpg","Laurence Fishburne":"https://m.media-amazon.com/images/M/MV5BMTc0NjczNDc1MV5BMl5BanBnXkFtZTYwMDU0Mjg1._V1_UX220_.jpg","Ralph Fiennes":"https://m.media-amazon.com/images/M/MV5BMzc5MjE1NDgyN15BMl5BanBnXkFtZTcwNzg2ODgwNA@@._V1_UX220_.jpg","Gary Grubbs":"https://m.media-amazon.com/images/M/MV5BZjY1N2ZkYjQtNjI2ZC00MGQ5LWJmNjEtNGVjOTM0NWM2MmU3XkEyXkFqcGc@._V1_UX220_.jpg","Craig Parker":"https://m.media-amazon.com/images/M/MV5BMTkxMDg2NzA2NF5BMl5BanBnXkFtZTcwNjk2ODIyOA@@._V1_UX220_.jpg","Ato Essandoh":"https://m.media-amazon.com/images/M/MV5BNzJhMTQ5MzItYTM3Mi00ODU3LWI5ZTctMDYxN2FkMDUzYTg4XkEyXkFqcGc@._V1_UX220_.jpg","Annette Bening":"https://m.media-amazon.com/images/M/MV5BZjkzMmEwNDItZDViZC00ODM4LWE3ZWUtODM2OGQxMjhjZmFhXkEyXkFqcGc@._V1_UX220_.jpg","George Buck Flower":"https://m.media-amazon.com/images/M/MV5BMjcyNTU0MDI5NF5BMl5BanBnXkFtZTcwOTI1MzYyMQ@@._V1_UX220_.jpg","Babu Santana":"","Dani Ornellas":"","Aaron Eckhart":"https://m.media-amazon.com/images/M/MV5BMTc4MTAyNzMzNF5BMl5BanBnXkFtZTcwMzQ5MzQzMg@@._V1_UX220_.jpg","Jeremy Irons":"https://m.media-amazon.com/images/M/MV5BMTY5Mzg2NDY5OV5BMl5BanBnXkFtZTcwMDQwNzA0Mg@@._V1_UX220_.jpg","Corinne Orr":"https://m.media-amazon.com/images/M/MV5BMDUyMzJiMmYtZGE2Mi00MWI0LWI5NTItNjFkM2EzNzZiZjZlXkEyXkFqcGc@._V1_UX220_.jpg","Tiny Sandford":"https://m.media-amazon.com/images/M/MV5BNGJmNmExMDQtNTJhOS00ODk1LWFmODUtNTQxY2ZjNzY3MTk3XkEyXkFqcGc@._V1_UX220_.jpg","Cary Grant":"https://m.media-amazon.com/images/M/MV5BNjYwZjAwNjAtMmI4NC00MTg1LTk1MTktZTQwOGEyMDk1N2IzXkEyXkFqcGc@._V1_UX220_.jpg","Sebastian Shaw":"https://m.media-amazon.com/images/M/MV5BMTA3NTExMzQ3NzdeQTJeQWpwZ15BbWU4MDQwNzA2MjUx._V1_UX220_.jpg","Claude-Oliver Rudolph":"https://m.media-amazon.com/images/M/MV5BZjYwMjZhNzQtZWNiYy00NTZmLWI3MDctODc0MWY0NWYxYzc5XkEyXkFqcGc@._V1_UX220_.jpg","Karen Allen":"https://m.media-amazon.com/images/M/MV5BMTg2NjgyMjQwMF5BMl5BanBnXkFtZTcwNzkwMjE3MQ@@._V1_UX220_.jpg","Parikshit Sahni":"https://m.media-amazon.com/images/M/MV5BMjdmYjIxZTAtNTdiYi00YjQ2LTkwMTgtZmFhM2NhYTZmNzM2XkEyXkFqcGc@._V1_UX220_.jpg","Ernie Fosselius":"https://m.media-amazon.com/images/M/MV5BMGQxZmM2N2ItZTZiZi00ZTU1LTk2YTctOWI5YTkxYWMyNDQxXkEyXkFqcGc@._V1_UX220_.jpg","Paul Freeman":"https://m.media-amazon.com/images/M/MV5BMjA4Mzc2NjU2N15BMl5BanBnXkFtZTcwNzYzMDAxMw@@._V1_UX220_.jpg","Livio Lorenzon":"","Lauren Vélez":"https://m.media-amazon.com/images/M/MV5BODQxNjE3OTUwN15BMl5BanBnXkFtZTcwODE4NTk4OQ@@._V1_UX220_.jpg","Ernie Hudson":"https://m.media-amazon.com/images/M/MV5BZjg1YmI3ZDMtOGI3Yy00YjgwLTgxYmQtMWYxOGFkYTFiZWY1XkEyXkFqcGc@._V1_UX220_.jpg","John Morris":"https://m.media-amazon.com/images/M/MV5BY2IxOTI2ODItNWZhMS00MzZhLWFhMzEtNmM2OGQxZWRlYzBmXkEyXkFqcGc@._V1_UX220_.jpg","Ben Warheit":"https://m.media-amazon.com/images/M/MV5BYWY3OTZiZTktYTZhZi00NzY5LThkYjYtNGZmYmZlZDY3MDlkXkEyXkFqcGc@._V1_UX220_.jpg","Cynthia Dale Scott":"https://m.media-amazon.com/images/M/MV5BMTk0MjgxODEzNV5BMl5BanBnXkFtZTcwNjUwMzkxOA@@._V1_UX220_.jpg","Eddie Hargitay":"https://m.media-amazon.com/images/M/MV5BOWVjMWJkYWYtYzNiOC00MmFkLTgxOGItYThjOTI3NTM5MDhlXkEyXkFqcGc@._V1_UX220_.jpg","Bob Harks":"https://m.media-amazon.com/images/M/MV5BNmI5ZDM4NzItODcxNC00NTgwLTgyMmEtZjhkNDc3ODg5ZjVlXkEyXkFqcGc@._V1_UX220_.jpg","Brad Pitt":"https://m.media-amazon.com/images/M/MV5BMjA1MjE2MTQ2MV5BMl5BanBnXkFtZTcwMjE5MDY0Nw@@._V1_UX220_.jpg","Anthony Hopkins":"https://m.media-amazon.com/images/M/MV5BMTg5ODk1NTc5Ml5BMl5BanBnXkFtZTYwMjAwOTI4._V1_UX220_.jpg","Sigourney Weaver":"https://m.media-amazon.com/images/M/MV5BMTk1MTcyNTE3OV5BMl5BanBnXkFtZTcwMTA0MTMyMw@@._V1_UX220_.jpg","Donald Fullilove":"https://m.media-amazon.com/images/M/MV5BZDdmNzEzMzgtNTA2MC00NTVlLWFiNmMtNjNlZjFhOWNkMmU1XkEyXkFqcGc@._V1_UX220_.jpg","Popeck":"","Maia Brewton":"https://m.media-amazon.com/images/M/MV5BMTg0NjQyMzgzNV5BMl5BanBnXkFtZTcwODk0NDAwOA@@._V1_UX220_.jpg","Humphrey Bogart":"https://m.media-amazon.com/images/M/MV5BYjA0YmRkMTAtYTU0ZC00MTU5LTlmYjgtOTdkMDU4Y2M0OTU1XkEyXkFqcGc@._V1_UX220_.jpg","Miranda Otto":"https://m.media-amazon.com/images/M/MV5BMjAzNTMyMzEzM15BMl5BanBnXkFtZTgwMDk3MjM1OTE@._V1_UX220_.jpg","Larry Rapp":"https://m.media-amazon.com/images/M/MV5BYmRlYzE1OTctZWVhYi00MmEzLTg1ZmItZWRjMTFiMDg2MGU0XkEyXkFqcGc@._V1_UX220_.jpg","Yuriko Ishida":"https://m.media-amazon.com/images/M/MV5BNjQ2OGMzOWUtN2U2ZS00ZWJlLWJjMzctNTBiNDc0YWRiM2NhXkEyXkFqcGc@._V1_UX220_.jpg","Wolf Kahler":"https://m.media-amazon.com/images/M/MV5BZmNjODcyNzktNjc1Mi00OGVjLTliNjQtMjM4NGRhNzA1MTZjXkEyXkFqcGc@._V1_UX220_.jpg","Jack Cheatham":"https://m.media-amazon.com/images/M/MV5BOTFjOWY2ZjYtYmFiMi00N2U0LTk0OWItNGMyYjQ0ZjRkYmMyXkEyXkFqcGc@._V1_UX220_.jpg","Glen Powell":"https://m.media-amazon.com/images/M/MV5BZjVmMGRiNmUtODVlNC00ODU4LWJlMGQtNzBkZDg4MDM4NGI2XkEyXkFqcGc@._V1_UX220_.jpg","Ellen Burstyn":"https://m.media-amazon.com/images/M/MV5BMTU4MjYxMDc3MF5BMl5BanBnXkFtZTYwNzU3MDIz._V1_UX220_.jpg","Thomas Lennon":"https://m.media-amazon.com/images/M/MV5BN2FiOGMwODgtNWQ3Yy00MTYyLWE2YTAtYjI0MWQ5NjliY2NkXkEyXkFqcGc@._V1_CR165,1,1489,2233_.jpg","Issa Rae":"https://m.media-amazon.com/images/M/MV5BMTUyODI3MDg1OF5BMl5BanBnXkFtZTgwMjc5NTc5MDI@._V1_UX220_.jpg","Wallace Shawn":"https://m.media-amazon.com/images/M/MV5BMTc3MDYzMDQ1OF5BMl5BanBnXkFtZTcwMDQ3OTc1MQ@@._V1_UX220_.jpg","Zoë Kravitz":"https://m.media-amazon.com/images/M/MV5BNmY5MDJjNGYtN2JiNy00YjM1LTgxOTItZWE0YmQ3YmExMGNjXkEyXkFqcGc@._V1_UX220_.jpg","Charles Bronson":"https://m.media-amazon.com/images/M/MV5BYWVjNDExMTgtMGE2OS00ZWNiLWIwNjYtMmI1ZDYwMTg1OWE2XkEyXkFqcGc@._V1_UX220_.jpg","Zoë Bell":"https://m.media-amazon.com/images/M/MV5BODdmYTZiN2YtNDVhNy00YzdmLTk4MDItYWEwZjIwMGY0MjRkXkEyXkFqcGc@._V1_UX220_.jpg","Adam Levy":"https://m.media-amazon.com/images/M/MV5BNTkyNjk4MTM0NF5BMl5BanBnXkFtZTcwNTA4MTQ5Mw@@._V1_UX220_.jpg","Akemi Yamaguchi":"","Lawrence Bender":"https://m.media-amazon.com/images/M/MV5BMjA3OTQzNjMwN15BMl5BanBnXkFtZTcwMTE3NjQxMw@@._V1_UX220_.jpg","Mari Natsuki":"https://m.media-amazon.com/images/M/MV5BMzdjNzY5ODUtN2JlNC00N2E3LWE0NDQtMGNmNmQ0MGUyODU5XkEyXkFqcGc@._V1_UX220_.jpg","Michael Kemmerling":"","Jeremy Bulloch":"https://m.media-amazon.com/images/M/MV5BZGMwZTc4YWQtZDE1OC00NzcyLWFiYjQtZTBjNGUzNDRhYzE0XkEyXkFqcGc@._V1_UX220_.jpg","Joseph Sweeney":"https://m.media-amazon.com/images/M/MV5BOTI0YWRkZjAtODlhOS00NmY4LWI2NDEtMjcwMWUwM2NjNGZlXkEyXkFqcGc@._V1_UX220_.jpg","Bernd Tauber":"https://m.media-amazon.com/images/M/MV5BMjI0NTM4NDEwM15BMl5BanBnXkFtZTcwMTYxMTkzNQ@@._V1_UX220_.jpg","Mark Jones":"https://m.media-amazon.com/images/M/MV5BYzBlNGE1OGEtNzQ5NC00N2QxLWI0NDQtODdlMWVkNGVjMzhjXkEyXkFqcGc@._V1_UX220_.jpg","Hannes Hellmann":"https://m.media-amazon.com/images/M/MV5BMTU4MTU0ODA0Nl5BMl5BanBnXkFtZTgwNTk1Njk3MjE@._V1_UX220_.jpg","Lee Sun-kyun":"https://m.media-amazon.com/images/M/MV5BNGQxYmRlZjctMWFjYi00MDA5LWE1ZjAtNjlmY2ZjY2U4YzE4XkEyXkFqcGc@._V1_UX220_.jpg","Shelagh Fraser":"https://m.media-amazon.com/images/M/MV5BOTE2MDIyZGEtNTEwOC00ZmUxLWFmYjMtNDRjMjA2YzE5YTUyXkEyXkFqcGc@._V1_UX220_.jpg","Gabriel Byrne":"https://m.media-amazon.com/images/M/MV5BN2E4NmE3N2EtZDY2MC00ZTc4LWI5ODQtYTYyNTdiZmU4ZjQzXkEyXkFqcGc@._V1_UX220_.jpg","William Wisher Jr.":"https://m.media-amazon.com/images/M/MV5BMTg2MzY2MDU1OF5BMl5BanBnXkFtZTYwNzAxMzI1._V1_UX220_.jpg","Kirk Baltz":"https://m.media-amazon.com/images/M/MV5BNmY4ZDFjZjctYTM1MS00ZmVhLTg2MDYtODM0NmI1ZTZmY2JlXkEyXkFqcGc@._V1_UX220_.jpg","Georgia Backus":"https://m.media-amazon.com/images/M/MV5BNTc1OTQ2NDctZmQ5OS00NzU1LWE4M2ItZGU0MmY0Nzk4ODZkXkEyXkFqcGc@._V1_UX220_.jpg","Thomas Rafslund Ravn":"https://m.media-amazon.com/images/M/MV5BYWZiZWNkMTktYzVhMi00MjU0LWE0YWItNGE3ODQ1ZmE0NDE4XkEyXkFqcGc@._V1_UX220_.jpg","Ellinor Vanderveer":"https://m.media-amazon.com/images/M/MV5BYjgwYThhZDctMmU5ZS00YTEzLTk1OTktYWE3N2MxNTYyZjYxXkEyXkFqcGc@._V1_UX220_.jpg","Mona Singh":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","David Morse":"https://m.media-amazon.com/images/M/MV5BMTgwNjUzOTE1N15BMl5BanBnXkFtZTYwNTU4NDQ0._V1_UX220_.jpg","Sayaka Ohara":"https://m.media-amazon.com/images/M/MV5BMjkwNGNkZWMtOTg5Mi00OWQ1LWI2MzQtYmEzYjZmN2UxNjkxXkEyXkFqcGc@._V1_UX220_.jpg","Robert Paterson":"","Shameik Moore":"https://m.media-amazon.com/images/M/MV5BMjAwNDU2OTc5M15BMl5BanBnXkFtZTgwOTk0ODMyNDE@._V1_UX220_.jpg","Alba Gaïa Bellugi":"https://m.media-amazon.com/images/M/MV5BMjY2MmQzYzUtNjFkOS00YzY4LWE0ZjYtOWVkOWNkYTZhMjFhXkEyXkFqcGc@._V1_UX220_.jpg","Minoru Chiaki":"https://m.media-amazon.com/images/M/MV5BMzI3MThhNjctNGM4MS00NzEzLTg2ZTktZjY1NjRjN2ZiYjY5XkEyXkFqcGc@._V1_UX220_.jpg","Ke Huy Quan":"https://m.media-amazon.com/images/M/MV5BODk2YjYxNGUtNGE2OC00MzIyLTg3OWItOTM3YjJiMTQ4NzM0XkEyXkFqcGc@._V1_CR1253,318,1141,1712_.jpg","Ving Rhames":"https://m.media-amazon.com/images/M/MV5BMTMwMTgyMzc4MV5BMl5BanBnXkFtZTYwNjE5Mjk1._V1_UX220_.jpg","Lee J. Cobb":"https://m.media-amazon.com/images/M/MV5BNDc3MTM0MDQyMF5BMl5BanBnXkFtZTYwMTczMTg2._V1_UX220_.jpg","Martin Balsam":"https://m.media-amazon.com/images/M/MV5BMTQwOTE4MjMxM15BMl5BanBnXkFtZTcwMDc5MDg5Nw@@._V1_UX220_.jpg","Fairuza Balk":"https://m.media-amazon.com/images/M/MV5BMTQzMTcxMzcwN15BMl5BanBnXkFtZTYwNjIwMjc1._V1_UX220_.jpg","Yoo Ji-tae":"https://m.media-amazon.com/images/M/MV5BYTE2ZGQzYTMtZGU3MS00OWRjLWEwMjctMDMzNTRiYTU3MjQ5XkEyXkFqcGc@._V1_UX220_.jpg","Yuji Okumoto":"https://m.media-amazon.com/images/M/MV5BNzQzMWIxYTMtY2MxNy00ZTU4LTg2NmMtMjU5ODc2YTU4NDFkXkEyXkFqcGc@._V1_CR137,31,267,401_.jpg","Derek Jacobi":"https://m.media-amazon.com/images/M/MV5BMjIzMDkwNzI2OF5BMl5BanBnXkFtZTcwMDkxODgwMw@@._V1_UX220_.jpg","Rachel Singer":"https://m.media-amazon.com/images/M/MV5BYmQ0ZGUwOTUtM2IzYS00ZGM3LThiNjAtNDQ1OGY1NzZiMzg0XkEyXkFqcGc@._V1_UX220_.jpg","Konstantin Shayne":"https://m.media-amazon.com/images/M/MV5BZjc4Yjg3MmQtYmI3OC00MjY2LTg4ZGQtZjY5N2JmNTI1MzhjXkEyXkFqcGc@._V1_UX220_.jpg","Akiji Kobayashi":"https://m.media-amazon.com/images/M/MV5BMTg0NjI1MTY0OF5BMl5BanBnXkFtZTgwMTgwNjU2MjE@._V1_UX220_.jpg","Peter O\u0027Toole":"https://m.media-amazon.com/images/M/MV5BMjA0MDYyNzczN15BMl5BanBnXkFtZTYwNjMzNjMz._V1_UX220_.jpg","Virginia Gregg":"https://m.media-amazon.com/images/M/MV5BMTEyNjA1NjgwMDJeQTJeQWpwZ15BbWU3MDIwNTU4MTg@._V1_UX220_.jpg","Frank Hagney":"https://m.media-amazon.com/images/M/MV5BOTE3NGNjYjYtNjJkMS00ZjRkLTk1ZWUtMjZkYWFjYzlkMDA1XkEyXkFqcGc@._V1_UX220_.jpg","Cho Yeo-jeong":"https://m.media-amazon.com/images/M/MV5BZDdlNGIyZTktNTFmYS00ODgwLWEwM2UtZTM3ODJjMjQ0N2ZlXkEyXkFqcGc@._V1_UX220_.jpg","Jérôme Pauwels":"","Tatsuya Nakadai":"https://m.media-amazon.com/images/M/MV5BMTM5MzYwNDA3NV5BMl5BanBnXkFtZTcwNDExMTMwNw@@._V1_UX220_.jpg","Michael J. Fox":"https://m.media-amazon.com/images/M/MV5BMTcwNzM0MjE4NF5BMl5BanBnXkFtZTcwMDkxMzEwMw@@._V1_UX220_.jpg","Marla English":"https://m.media-amazon.com/images/M/MV5BMWZhMjY0YzktOTA2Yy00YjhmLThkOWEtYWY3OTk0NzI1NWRhXkEyXkFqcGc@._V1_UX220_.jpg","John Cho":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Ian Mune":"","Jürgen Prochnow":"https://m.media-amazon.com/images/M/MV5BMTgyNzQ3NDk4OF5BMl5BanBnXkFtZTYwMDgxMjA3._V1_UX220_.jpg","Peter Mayhew":"https://m.media-amazon.com/images/M/MV5BNjg1NDUzMzM3NF5BMl5BanBnXkFtZTcwMDg4NTczMQ@@._V1_UX220_.jpg","Roger Corman":"https://m.media-amazon.com/images/M/MV5BMjU3NjM1MjE0OF5BMl5BanBnXkFtZTcwOTY1Njk5Mg@@._V1_UX220_.jpg","Tony Lip":"https://m.media-amazon.com/images/M/MV5BNzQ2NTkwMjYtYjgzMS00ZDA1LWEwOTAtODZkZjU1YWU5NTQ1XkEyXkFqcGc@._V1_UX220_.jpg","Bruno Ziener":"","Martin Landau":"https://m.media-amazon.com/images/M/MV5BMTI0MzkxNzg0OF5BMl5BanBnXkFtZTcwNDUzOTc5MQ@@._V1_UX220_.jpg","H. B. Warner":"https://m.media-amazon.com/images/M/MV5BMTM1Mjc2NjgwMl5BMl5BanBnXkFtZTcwNTM4NDYwOA@@._V1_UX220_.jpg","Frances Conroy":"https://m.media-amazon.com/images/M/MV5BMTM4OTIzMTg5MF5BMl5BanBnXkFtZTYwNjA5OTIz._V1_UX220_.jpg","Walter Stocker":"","Anthony Perkins":"https://m.media-amazon.com/images/M/MV5BZDkzNjU1OGUtMzFkYi00Yjg4LWIxMDYtYWQyNDY0N2UxNTYzXkEyXkFqcGc@._V1_UX220_.jpg","Otto Waldis":"https://m.media-amazon.com/images/M/MV5BOWIwZWVhZmEtYzQ5Mi00NmJhLTk4YjktNWM0NDljY2VjNzkzXkEyXkFqcGc@._V1_UX220_.jpg","Richard Alexander":"https://m.media-amazon.com/images/M/MV5BMTg4Yzc3MDctZjI2Yy00YTQwLWEzNTItODBiOTc0MjJhMzE3XkEyXkFqcGc@._V1_UX220_.jpg","Paul Calderón":"https://m.media-amazon.com/images/M/MV5BN2RkNjhkNWQtMjQxOS00NWNmLThiZTgtYWZmMjZkZmVjMjFkXkEyXkFqcGc@._V1_UX220_.jpg","Shelley Duvall":"https://m.media-amazon.com/images/M/MV5BNjE4MTY1Mzk0N15BMl5BanBnXkFtZTgwOTQzNDE2MDE@._V1_UX220_.jpg","Joaquín Cosío":"","Christine Seabrook":"https://m.media-amazon.com/images/M/MV5BYTczODNlNTctOTU1ZC00MmFjLWI0ZDItODczOTNmMWEzY2RhXkEyXkFqcGc@._V1_UX220_.jpg","Uma Thurman":"https://m.media-amazon.com/images/M/MV5BMjMxNzk1MTQyMl5BMl5BanBnXkFtZTgwMDIzMDEyMTE@._V1_UX220_.jpg","Don Stroud":"https://m.media-amazon.com/images/M/MV5BMTM5MjUzMjI4OF5BMl5BanBnXkFtZTcwOTMzMDMyOA@@._V1_UX220_.jpg","Andrew Kevin Walker":"https://m.media-amazon.com/images/M/MV5BYTYzNDBlZDYtZWU2NS00OTAzLWIxZTQtYWQyZjlmMjE2OWM5XkEyXkFqcGc@._V1_UX220_.jpg","Robert Gustafsson":"https://m.media-amazon.com/images/M/MV5BNTc4YTM0OGUtZDJkNi00NGFkLThiYWMtZmZhZWNkYjJlYWU0XkEyXkFqcGc@._V1_UX220_.jpg","Marlon Brando":"https://m.media-amazon.com/images/M/MV5BMTg3MDYyMDE5OF5BMl5BanBnXkFtZTcwNjgyNTEzNA@@._V1_UX220_.jpg","Park So-dam":"https://m.media-amazon.com/images/M/MV5BNzE2ZTM1ZGUtOWM5ZC00ZDU5LWExOTUtM2E5ZGVjNDI4OWQ2XkEyXkFqcGc@._V1_UX220_.jpg","Christian Bale":"https://m.media-amazon.com/images/M/MV5BMTkxMzk4MjQ4MF5BMl5BanBnXkFtZTcwMzExODQxOA@@._V1_UX220_.jpg","Bill Murdoch":"https://m.media-amazon.com/images/M/MV5BMTg5MDgyMTAzMV5BMl5BanBnXkFtZTcwMjMyOTQzMQ@@._V1_UX220_.jpg","Thomas Jay Ryan":"https://m.media-amazon.com/images/M/MV5BMzAzYWYzYzUtMTRkZi00OWU2LTgwMzUtY2QzZmU0ZWIxNDg5XkEyXkFqcGc@._V1_CR1239,80,3333,5000_.jpg","Brigitte Fossey":"https://m.media-amazon.com/images/M/MV5BMTc0NTgwMzU3MV5BMl5BanBnXkFtZTcwNzE5MDEwOQ@@._V1_UX220_.jpg","Isa Danieli":"https://m.media-amazon.com/images/M/MV5BMzZiNzNiYjktNGNiNC00Mzc4LWFiNTYtYjJhZjliZGM0ZTQ4XkEyXkFqcGc@._V1_CR2297,297,3112,4668_.jpg","Norbert Weisser":"https://m.media-amazon.com/images/M/MV5BOTQ2ODQ4MWUtZjQ5ZC00Yzc3LWExMDAtZmMwYWE5NzE4Zjc1XkEyXkFqcGc@._V1_UX220_.jpg","Robin Wright":"https://m.media-amazon.com/images/M/MV5BMTU0NTc4MzEyOV5BMl5BanBnXkFtZTcwODY0ODkzMQ@@._V1_UX220_.jpg","Frank Medrano":"https://m.media-amazon.com/images/M/MV5BMTgzMTczOTg2MV5BMl5BanBnXkFtZTYwMTIwNzky._V1_UX220_.jpg","Arsène Jiroyan":"https://m.media-amazon.com/images/M/MV5BODVkNjFjMGMtOWFmZi00ZmJiLTk0NzYtMjZhMzY4YzQ4NWU2XkEyXkFqcGc@._V1_UX220_.jpg","Stanley Andrews":"https://m.media-amazon.com/images/M/MV5BYzI0MDc0NWYtMDRkZi00MzBjLWIzMjktYTkxY2FlN2YwNTg1XkEyXkFqcGc@._V1_UX220_.jpg","Edward LeSaint":"https://m.media-amazon.com/images/M/MV5BMzIzOTBkZTAtMGRlZC00NzA5LWI5MDQtMTU4YTRjM2UyMjFiXkEyXkFqcGc@._V1_UX220_.jpg","Mark Hamill":"https://m.media-amazon.com/images/M/MV5BMjZjY2I2NmYtMTMxMC00OTYwLWI0M2UtZWNkYzMyOGNlNmY4XkEyXkFqcGc@._V1_UX220_.jpg","Chester Conklin":"https://m.media-amazon.com/images/M/MV5BMTQ0MjgzMzAyMV5BMl5BanBnXkFtZTgwODczNjMwNDE@._V1_UX220_.jpg","David Oyelowo":"https://m.media-amazon.com/images/M/MV5BMTM2ZTIzMDYtYzM1OS00MTNjLThhODYtN2YyODE2YzhkYmE5XkEyXkFqcGc@._V1_PT13.0_CR349,188,662,993_.jpg","Mitsuko Mori":"https://m.media-amazon.com/images/M/MV5BMDc2NWVjODQtOGRhMS00NGE1LWJhOGEtMzIzODViMjE2ZGY0XkEyXkFqcGc@._V1_UX220_.jpg","Sarah McLeod":"https://m.media-amazon.com/images/M/MV5BNDE4MDY4OWYtMmQ0ZC00MDc2LTljOTUtOGQ2MDllZGZlNzYzXkEyXkFqcGc@._V1_UX220_.jpg","Ludwig Stössel":"https://m.media-amazon.com/images/M/MV5BYzQxMWViNmMtM2I0Yy00NDFjLWI0ZjYtMjUxOTNlMzYxMDFiXkEyXkFqcGc@._V1_UX220_.jpg","Jonathan Taylor Thomas":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Nathan George":"https://m.media-amazon.com/images/M/MV5BZDQ2NmRhMGQtOWFjMi00YjdlLWJmZWItYmUwOGJkY2UwYThiXkEyXkFqcGc@._V1_UX220_.jpg","Harvey Keitel":"https://m.media-amazon.com/images/M/MV5BMTcxMDcxMjgxOV5BMl5BanBnXkFtZTcwODc2NTk2MQ@@._V1_UX220_.jpg","Jean Reno":"https://m.media-amazon.com/images/M/MV5BMTgzNjA1MjY2M15BMl5BanBnXkFtZTYwMjgzOTk0._V1_UX220_.jpg","Radka Fidlerová":"","Eli Wallach":"https://m.media-amazon.com/images/M/MV5BNDcwZDdiZWEtMGYxYS00MjI0LTgwNjctMWVkODZiZGE1ZDdjXkEyXkFqcGc@._V1_UX220_.jpg","John Ashley":"https://m.media-amazon.com/images/M/MV5BNDE5ODAzZDYtYTBkMS00MTExLWI2MmYtNjRlNmEzZmIyZDYxXkEyXkFqcGc@._V1_UX220_.jpg","Arndt Schwering-Sohnrey":"https://m.media-amazon.com/images/M/MV5BMTUwNjY4MTQ3NV5BMl5BanBnXkFtZTcwNDA0OTY3Mg@@._V1_UX220_.jpg","James Stewart":"https://m.media-amazon.com/images/M/MV5BMjIwNzMzODY0NV5BMl5BanBnXkFtZTcwMDk3NDQyOA@@._V1_UX220_.jpg","Glenn Wrage":"https://m.media-amazon.com/images/M/MV5BZmVmMjgyNTItZTYyNS00ZDFiLThkMDUtMmJiNmU5ZmQ4ZmQxXkEyXkFqcGc@._V1_UX220_.jpg","Shinpei Takagi":"https://m.media-amazon.com/images/M/MV5BYzVjMzcyZjktMDQ0Ny00ZWRhLThiYWYtYWU3ZWYxN2RlNGEzXkEyXkFqcGc@._V1_UX220_.jpg","Jake Garber":"https://m.media-amazon.com/images/M/MV5BNTMxOWM4ZGYtNDI1MS00ZTc3LThiNzQtNWRmZDc0Zjc5OGIzXkEyXkFqcGc@._V1_UX220_.jpg","William Sadler":"https://m.media-amazon.com/images/M/MV5BMTA1NjU3NDg1MTheQTJeQWpwZ15BbWU2MDI4OTcxMw@@._V1_UX220_.jpg","Danny Aiello":"https://m.media-amazon.com/images/M/MV5BNTMxMjYzNzk5Nl5BMl5BanBnXkFtZTcwNzU4NDgwMw@@._V1_UX220_.jpg","Charlotte Rampling":"https://m.media-amazon.com/images/M/MV5BMTU0MTgyMjIzMF5BMl5BanBnXkFtZTcwOTc3NTA0Nw@@._V1_UX220_.jpg","Tom Holland":"https://m.media-amazon.com/images/M/MV5BYzU3NWRhMjgtNmNmMS00YjQ1LWIyYzgtYzdkYjRjNWEzM2E3XkEyXkFqcGc@._V1_UX220_.jpg","Gertrude Astor":"https://m.media-amazon.com/images/M/MV5BYzcxYzNjYTItNDc5OC00Y2QwLTgzYTMtY2E1ZDUzOGM0MzU5XkEyXkFqcGc@._V1_UX220_.jpg","Pat Hitchcock":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Andrew Scott":"https://m.media-amazon.com/images/M/MV5BMTQ5MjI2NTc1Ml5BMl5BanBnXkFtZTcwMzM5NjY4Nw@@._V1_UX220_.jpg","Kaito Ishikawa":"https://m.media-amazon.com/images/M/MV5BMTZjYTM1MzQtZThlOC00YTFmLWE0NzUtMzgyYTg4YmUwMDU1XkEyXkFqcGc@._V1_UX220_.jpg","Vincent Riotta":"https://m.media-amazon.com/images/M/MV5BNTljNzEzMmYtYTZhYi00MWYwLWFmMmYtOTgzMTI2YTQ4M2EwXkEyXkFqcGc@._V1_UX220_.jpg","Callum Keith Rennie":"https://m.media-amazon.com/images/M/MV5BZDhiNWJjYWQtYzg0OC00MzQ5LTgxMWEtZmEyZWYxNWM3NjJlXkEyXkFqcGc@._V1_UX220_.jpg","Leo White":"https://m.media-amazon.com/images/M/MV5BZGRkNWVhNTgtMGU3Zi00ODQwLWI5OWYtOTNiMjIzZjQyY2IyXkEyXkFqcGc@._V1_UX220_.jpg","Jorja Fox":"https://m.media-amazon.com/images/M/MV5BNWE1ZTFmZmMtYjQ1Yy00YmQ0LTliMTgtODYwZmEzNjJiYTEzXkEyXkFqcGc@._V1_UX220_.jpg","Daisuke Katō":"https://m.media-amazon.com/images/M/MV5BMzc3OWVjM2UtMTI2ZC00NzkyLTgxYTUtOWRiNTAzMDY5YmVhXkEyXkFqcGc@._V1_UX220_.jpg","John Hurt":"https://m.media-amazon.com/images/M/MV5BMTM1NTgyMTAyOV5BMl5BanBnXkFtZTcwMTE4MjQwNA@@._V1_UX220_.jpg","Dick Stilwell":"https://m.media-amazon.com/images/M/MV5BNWI3OTJlMTQtNWE5NC00ZTA4LTg2OTYtMDNmYzllYmJkOTdjXkEyXkFqcGc@._V1_UX220_.jpg","Omar Sy":"https://m.media-amazon.com/images/M/MV5BMjI2MjE3MDQ3NV5BMl5BanBnXkFtZTcwOTY0NzU0Nw@@._V1_UX220_.jpg","Tereza Herz Pokorná":"https://m.media-amazon.com/images/M/MV5BZWMwNWJiZjQtMGQyYS00MzM3LWIzZTYtNzRjMGYwNGE0YTQ5XkEyXkFqcGc@._V1_UX220_.jpg","Michelle Clunie":"https://m.media-amazon.com/images/M/MV5BOWVlMzczYmQtN2UxMi00MmI2LWE3ZmUtODVhYjU2OTY5ODI2XkEyXkFqcGc@._V1_UX220_.jpg","Laurie Metcalf":"https://m.media-amazon.com/images/M/MV5BMTc1NDA1NDA5N15BMl5BanBnXkFtZTcwODAyNTU3MQ@@._V1_UX220_.jpg","Michael Cohen":"https://m.media-amazon.com/images/M/MV5BZjgxZTYxZjgtMjY3Yy00OTZkLTljNDctYTkwMjk4MTM5MTdkXkEyXkFqcGc@._V1_UX220_.jpg","Kent Broadhurst":"https://m.media-amazon.com/images/M/MV5BYmQxZDFkNTgtMTgyMC00NGFjLWE5OGMtZWQ2MWIwNjI1MTZjXkEyXkFqcGc@._V1_UX220_.jpg","Hildegard Schroedter":"https://m.media-amazon.com/images/M/MV5BMmVlYWI1OGQtNDBiNS00NzEwLWI5ODEtMjZhYWI2YzY1NzFkXkEyXkFqcGc@._V1_CR517,279,3333,5000_.jpg","Mark Rolston":"https://m.media-amazon.com/images/M/MV5BYmUzNTBkNzgtNTE4NS00ZDAzLWI2MWYtYjM4NjA1ZmMyZGRmXkEyXkFqcGc@._V1_UX220_.jpg","Matt Winston":"https://m.media-amazon.com/images/M/MV5BODQwMTEwMzc1OF5BMl5BanBnXkFtZTgwNzUyMDkwMDE@._V1_UX220_.jpg","Estelle Harris":"https://m.media-amazon.com/images/M/MV5BNTM0NTY2MzI0Nl5BMl5BanBnXkFtZTcwOTMzMzIzMw@@._V1_UX220_.jpg","Akira Ishihama":"https://m.media-amazon.com/images/M/MV5BMTAyODRmZTEtMTlmOC00NjI3LWJhOGQtMjU2NTI3NTk2YzBmXkEyXkFqcGc@._V1_UX220_.jpg","Larry J. Blake":"https://m.media-amazon.com/images/M/MV5BZmE1NzVmYzYtMTQ3Zi00OWRjLTgwNDQtNWI3YzQ5MmY0NWZjXkEyXkFqcGc@._V1_UX220_.jpg","William Hootkins":"https://m.media-amazon.com/images/M/MV5BMTk0MjkzOTE1M15BMl5BanBnXkFtZTYwOTY2OTgy._V1_UX220_.jpg","Harry Sinclair":"https://m.media-amazon.com/images/M/MV5BMTU2MTM3MDk5NV5BMl5BanBnXkFtZTYwMzUyODI0._V1_UX220_.jpg","Scott Bakula":"https://m.media-amazon.com/images/M/MV5BNDM1NDkzOTE0MF5BMl5BanBnXkFtZTYwMzA0OTY1._V1_UX220_.jpg","Rudolf Blümner":"","Romano Puppo":"https://m.media-amazon.com/images/M/MV5BMzIwMjY1MmMtNGI5ZS00ZGViLThkNmUtZDczOGNiNGJmZmNmXkEyXkFqcGc@._V1_UX220_.jpg","Kin Sugai":"https://m.media-amazon.com/images/M/MV5BMDIxMmUzMjEtNDRkMy00ZjQxLTlmOTMtYjk5NTQ4ZTZiYWU5XkEyXkFqcGc@._V1_UX220_.jpg","Marianne Muellerleile":"https://m.media-amazon.com/images/M/MV5BZTdiZDUyYzUtNDVmZi00ZWI5LTgxMjUtZDhmMTM2NDUwNGQyXkEyXkFqcGc@._V1_UX220_.jpg","Larry Holden":"https://m.media-amazon.com/images/M/MV5BMTQ0OTU0NTY3OV5BMl5BanBnXkFtZTgwOTMxOTEzMjE@._V1_UX220_.jpg","Henry Bergman":"https://m.media-amazon.com/images/M/MV5BODU1YmU5OTQtM2E4NS00ZDQ5LThhZTUtZjEzMzBlZTJmMjJmXkEyXkFqcGc@._V1_UX220_.jpg","Stanley Blystone":"https://m.media-amazon.com/images/M/MV5BMGM5ZWJlYTItYzRlYS00ZGZhLTgzZTAtOWQ3YzI4NmI3MThhXkEyXkFqcGc@._V1_UX220_.jpg","Margaret Tyzack":"https://m.media-amazon.com/images/M/MV5BMjI0NTAzMzkzOV5BMl5BanBnXkFtZTcwMDMwNjIyMw@@._V1_UX220_.jpg","Christiane Kubrick":"https://m.media-amazon.com/images/M/MV5BMjE0MDQ2MDk0OV5BMl5BanBnXkFtZTcwNjEyODAzMw@@._V1_UX220_.jpg","Yūko Tanaka":"https://m.media-amazon.com/images/M/MV5BN2NiOTI1ZTMtZDY0YS00YWZkLWJjZWItNTk0OGZmMjVkMDg2XkEyXkFqcGc@._V1_UX220_.jpg","Norma Varden":"https://m.media-amazon.com/images/M/MV5BMTUyNTExNTI4N15BMl5BanBnXkFtZTcwNTk0MzAyOA@@._V1_UX220_.jpg","Park Seo-joon":"https://m.media-amazon.com/images/M/MV5BODkwYTM2MTktYzgzOC00M2ViLTliNTctZmU3MzgzZmMyOWE3XkEyXkFqcGc@._V1_UX220_.jpg","J.K. Simmons":"https://m.media-amazon.com/images/M/MV5BMzg2NTI5NzQ1MV5BMl5BanBnXkFtZTgwNjI1NDEwMDI@._V1_UX220_.jpg","Yoshiko Shinohara":"https://m.media-amazon.com/images/M/MV5BM2Y5MDU0MDMtMjg2My00YjZkLWFmZDgtZTc5ZTcxMzJlZTMyXkEyXkFqcGc@._V1_UX220_.jpg","Eric Stoltz":"https://m.media-amazon.com/images/M/MV5BMTc1Njc5MjQyOF5BMl5BanBnXkFtZTYwNzQzNzgz._V1_UX220_.jpg","Burr Steers":"https://m.media-amazon.com/images/M/MV5BMjEwMjYyNjEwN15BMl5BanBnXkFtZTcwMTI1Nzc2Mw@@._V1_UX220_.jpg","Kirk Douglas":"https://m.media-amazon.com/images/M/MV5BNDgzZTFlMGEtZjYwMy00MjJiLWE4MGQtNmUyODAxZGE0NDE1XkEyXkFqcGc@._V1_UX220_.jpg","Lukas Haas":"https://m.media-amazon.com/images/M/MV5BN2U1YzExY2MtNWVjMy00YTRmLTk5MjctNWYyYTYxMjRhOTFkXkEyXkFqcGc@._V1_UX220_.jpg","John Fiedler":"https://m.media-amazon.com/images/M/MV5BMTc1Njg3NDg1OF5BMl5BanBnXkFtZTcwMjY2MTYxOA@@._V1_UX220_.jpg","Pat Roach":"https://m.media-amazon.com/images/M/MV5BZGI2MjU4NDItYmMyNi00MDgxLTg3NjUtZDFlNTZjYThiMjk0XkEyXkFqcGc@._V1_UX220_.jpg","Javier Bardem":"https://m.media-amazon.com/images/M/MV5BMTY1NTc4NTYzMF5BMl5BanBnXkFtZTcwNDIwOTY1NA@@._V1_UX220_.jpg","Alfred Hitchcock":"https://m.media-amazon.com/images/M/MV5BMjNjZDM0NGUtZmE0Yy00MTI3LThkNTYtODVlZTUzM2M4Yjk5XkEyXkFqcGc@._V1_UX220_.jpg","Bunta Sugawara":"https://m.media-amazon.com/images/M/MV5BY2EwYzcwYzEtNzU1ZS00NWRkLWI1MTEtN2Y0NDczMWRkN2FlXkEyXkFqcGc@._V1_UX220_.jpg","Thomas Vinterberg":"https://m.media-amazon.com/images/M/MV5BMTAzNzE4OTAwMTdeQTJeQWpwZ15BbWU2MDEwNjMyNQ@@._V1_UX220_.jpg","Gero Camilo":"https://m.media-amazon.com/images/M/MV5BMTUyOTk5NzYxN15BMl5BanBnXkFtZTgwNjMxMTA1ODE@._V1_UX220_.jpg","Viggo Mortensen":"https://m.media-amazon.com/images/M/MV5BNDQzOTg4NzA2Nl5BMl5BanBnXkFtZTcwMzkwNjkxMg@@._V1_UX220_.jpg","Marco Leonardi":"https://m.media-amazon.com/images/M/MV5BMjAyNjcxODg3N15BMl5BanBnXkFtZTcwMTg2NzIwNw@@._V1_UX220_.jpg","Rosanna Arquette":"https://m.media-amazon.com/images/M/MV5BNTI0MjYxMzQ0OF5BMl5BanBnXkFtZTcwMTk0OTE3NQ@@._V1_UX220_.jpg","William Holden":"https://m.media-amazon.com/images/M/MV5BODczZTljZWItNjVhMi00Zjg4LWFlYzMtMWM5MzAxNWFmMjc3XkEyXkFqcGc@._V1_UX220_.jpg","Will Hare":"https://m.media-amazon.com/images/M/MV5BMDgyZjU0OTktN2U3Ny00YmNjLWFmNTYtZWYxMDg5OTBiN2M4XkEyXkFqcGc@._V1_UX220_.jpg","Eddie Baker":"https://m.media-amazon.com/images/M/MV5BMzUwNDEzZTctMTE4OC00MTU1LWE4NTUtOTEyOWNmYjMwOGQwXkEyXkFqcGc@._V1_UX220_.jpg","Nobunaga Shimazaki":"https://m.media-amazon.com/images/M/MV5BNmRiOWYwMzYtNGQ5Yi00YjhiLWI0OGItM2NiMDNiMDIzMTUxXkEyXkFqcGc@._V1_UX220_.jpg","Mackenzie Foy":"https://m.media-amazon.com/images/M/MV5BZTczM2FhOTEtOTE4OS00OWM2LTgwMjktNGRlN2NkODI0M2YwXkEyXkFqcGc@._V1_UX220_.jpg","Georges Renavent":"https://m.media-amazon.com/images/M/MV5BNDZmNzQ2ZjktZjljZi00NDhkLWIxNmMtOGJjMzQ3NTgxNjEwXkEyXkFqcGc@._V1_UX220_.jpg","Frank Vincent":"https://m.media-amazon.com/images/M/MV5BMTQ4ODM3ODA3N15BMl5BanBnXkFtZTYwNzg1ODQ1._V1_UX220_.jpg","Shannon Conley":"https://m.media-amazon.com/images/M/MV5BYzQ2NjQyZTktZmM4Ni00MzNmLWI0NTMtODQzNmQwYzI1YWYwXkEyXkFqcGc@._V1_UX220_.jpg","Rolf Saxon":"https://m.media-amazon.com/images/M/MV5BYzMyNWJlMDAtZWE5ZC00N2ViLTkzZDItNjAyZGQ3NGIyNjJiXkEyXkFqcGc@._V1_UX220_.jpg","Gitta Schweighöfer":"https://m.media-amazon.com/images/M/MV5BYTFjNjcwOWItNDBhOC00NjA1LThjNDEtMjI4NWNjZmEyNjk2XkEyXkFqcGc@._V1_UX220_.jpg","Phellipe Haagensen":"","Embeth Davidtz":"https://m.media-amazon.com/images/M/MV5BMTcyNTUyOTU5OV5BMl5BanBnXkFtZTcwMjE5MjQ1Nw@@._V1_UX220_.jpg","Lee Jung-eun":"https://m.media-amazon.com/images/M/MV5BYzI5NjExNWUtMmZjNS00YTMzLWJmZDQtY2MzZTg5ZGEzNzE1XkEyXkFqcGc@._V1_UX220_.jpg","Giancarlo Esposito":"https://m.media-amazon.com/images/M/MV5BMjEyODM1NjI0OF5BMl5BanBnXkFtZTcwMTE0OTA1Mg@@._V1_UX220_.jpg","Lee Dae-yeon":"https://m.media-amazon.com/images/M/MV5BYTM2MTZhYzAtODE4OS00ODJkLWI1Y2ItY2Y1MGI5ZGQ0NTJiXkEyXkFqcGc@._V1_UX220_.jpg","Whoopi Goldberg":"https://m.media-amazon.com/images/M/MV5BMjE4ODgzNjQwOV5BMl5BanBnXkFtZTYwNzczNzc0._V1_UX220_.jpg","Quentin Tarantino":"https://m.media-amazon.com/images/M/MV5BMTgyMjI3ODA3Nl5BMl5BanBnXkFtZTcwNzY2MDYxOQ@@._V1_UX220_.jpg","Charles Bennett":"https://m.media-amazon.com/images/M/MV5BZjVjMDI3NDctZmE4OS00ZjUzLWI3MTItMmZmYjQyNzRmYmUyXkEyXkFqcGc@._V1_UX220_.jpg","Tadashi Nakamura":"https://m.media-amazon.com/images/M/MV5BMmQ2MmM4OWQtNDNjOS00ZDg4LWI0ZTctYWRmYzc0MGRmZjk5XkEyXkFqcGc@._V1_UX220_.jpg","Joan Cusack":"https://m.media-amazon.com/images/M/MV5BMTMzMTAxMjQzMV5BMl5BanBnXkFtZTYwMzU1OTE1._V1_UX220_.jpg","Carl Ciarfalio":"https://m.media-amazon.com/images/M/MV5BNDM4NTQ4MjM4MV5BMl5BanBnXkFtZTYwNjczOTYy._V1_UX220_.jpg","Chao-Li Chi":"https://m.media-amazon.com/images/M/MV5BMTkxNDY2NDEyNV5BMl5BanBnXkFtZTcwMjI5MDYxOA@@._V1_UX220_.jpg","Don Fellows":"https://m.media-amazon.com/images/M/MV5BNzIxY2M3ZmEtYzNiNC00YzIyLTk0ZmYtMzNkNGQ1ZmNhMGM4XkEyXkFqcGc@._V1_UX220_.jpg","Park Jae-woong":"https://m.media-amazon.com/images/M/MV5BYjljNjBlNmEtOTQwNS00N2E1LWI1NzYtYTE5YWU4YWEyM2JjXkEyXkFqcGc@._V1_UX220_.jpg","Alexandre Rodrigues":"https://m.media-amazon.com/images/M/MV5BMTc5MzkzNzk5MV5BMl5BanBnXkFtZTcwMjc4MTE5Ng@@._V1_UX220_.jpg","Belinda McClory":"https://m.media-amazon.com/images/M/MV5BNTcwMDU4MjY3MV5BMl5BanBnXkFtZTgwNjkyNjAxMDI@._V1_UX220_.jpg","Bob Stephenson":"https://m.media-amazon.com/images/M/MV5BMTI3OTI1MDk0OF5BMl5BanBnXkFtZTcwMjUzMzY3Mg@@._V1_UX220_.jpg","Heath Ledger":"https://m.media-amazon.com/images/M/MV5BMTI2NTY0NzA4MF5BMl5BanBnXkFtZTYwMjE1MDE0._V1_UX220_.jpg","Frank Faylen":"https://m.media-amazon.com/images/M/MV5BOWY1MjhkMGQtODQ0Yi00ZTU4LTlkZmYtYWU3MWU2MjBiNzc5XkEyXkFqcGc@._V1_UX220_.jpg","Sarah Jayne Dunn":"https://m.media-amazon.com/images/M/MV5BNmRlNjgwMjEtNWQ5Ni00OTI1LTkyNDgtNWRlODYyZGQ0MWU4XkEyXkFqcGc@._V1_UX220_.jpg","Chuck Low":"https://m.media-amazon.com/images/M/MV5BMTUxMzc1ODg0MV5BMl5BanBnXkFtZTgwMTU4NzQ3MzI@._V1_UX220_.jpg","Jared Leto":"https://m.media-amazon.com/images/M/MV5BMTczMjUwNDUzMF5BMl5BanBnXkFtZTgwNDA4OTAzMTE@._V1_UX220_.jpg","Tommy Lafitte":"","Peter Schiff":"https://m.media-amazon.com/images/M/MV5BNzIxZWVhMmEtYzgzYS00Y2Q2LTkwMjktYmUwNjFiMGNiZjRmXkEyXkFqcGc@._V1_UX220_.jpg","John C. McGinley":"https://m.media-amazon.com/images/M/MV5BNjJjYjlhZTktMzk4MC00ZGYyLWEyMTYtODUwMzJiNjg2ZTllXkEyXkFqcGc@._V1_CR782,63,699,1049_.jpg","Tony Burton":"https://m.media-amazon.com/images/M/MV5BMTEwMDY1NTEzNjJeQTJeQWpwZ15BbWU3MDY0MTA0MDg@._V1_UX220_.jpg","Robert Downey Jr.":"https://m.media-amazon.com/images/M/MV5BNzg1MTUyNDYxOF5BMl5BanBnXkFtZTgwNTQ4MTE2MjE@._V1_UX220_.jpg","Edward James Olmos":"https://m.media-amazon.com/images/M/MV5BMjEzODQzODQ4OF5BMl5BanBnXkFtZTcwMDczMTkxNw@@._V1_UX220_.jpg","Olaf Lubaszenko":"https://m.media-amazon.com/images/M/MV5BNzBiYTVjOTEtNzMyMS00NDk3LTgyZGMtZjFlNDQ2OTlkMmQyXkEyXkFqcGc@._V1_UX220_.jpg","Kevin Will":"https://m.media-amazon.com/images/M/MV5BYTdhZWM2NWEtZjA5Zi00NWNmLTllMWYtNTE2MzY5YzJjZWZiXkEyXkFqcGc@._V1_UX220_.jpg","Amber Smith":"https://m.media-amazon.com/images/M/MV5BMTkwMjA1NTYyNV5BMl5BanBnXkFtZTYwODA0NTM1._V1_UX220_.jpg","Leopoldo Trieste":"https://m.media-amazon.com/images/M/MV5BNjAzMDJhZTItNzI4YS00MTk3LThhMGYtNzRlN2FlMGNkMTkwXkEyXkFqcGc@._V1_UX220_.jpg","Tom Hiddleston":"https://m.media-amazon.com/images/M/MV5BYTU0NjUyMjktNTBkNS00ZWFjLTgyZmUtZjVhMmU1YTVkOTM2XkEyXkFqcGc@._V1_UX220_.jpg","Antonio Molino Rojo":"https://m.media-amazon.com/images/M/MV5BZjFmOTQ5NWUtNTE4ZS00MDVlLWJiNDQtNDM3ZDk2NDljOTg4XkEyXkFqcGc@._V1_UX220_.jpg","Fred Malatesta":"https://m.media-amazon.com/images/M/MV5BYjU4Zjc2ZDItNThlYy00YjdmLWExOWYtNzhkYTRhMjNjMWMzXkEyXkFqcGc@._V1_UX220_.jpg","Leo Gullotta":"https://m.media-amazon.com/images/M/MV5BZmI5ZWYzNWUtNjE2YS00ZGYxLThjMTEtOGFiNWY4OGY2YTc5XkEyXkFqcGc@._V1_UX220_.jpg","Vik Sahay":"https://m.media-amazon.com/images/M/MV5BMTgyODc3NTkyNV5BMl5BanBnXkFtZTcwMTg4NDQwOA@@._V1_UX220_.jpg","Sven-Ole Thorsen":"https://m.media-amazon.com/images/M/MV5BMTU4MTI2OTg5OF5BMl5BanBnXkFtZTcwMzYyOTUwOA@@._V1_UX220_.jpg","Simon Oakland":"https://m.media-amazon.com/images/M/MV5BMjI2Mjc5NjIwM15BMl5BanBnXkFtZTcwMjg3NDYxOA@@._V1_UX220_.jpg","Brett Cullen":"https://m.media-amazon.com/images/M/MV5BMTI0NzI0MzU1M15BMl5BanBnXkFtZTcwMjM0Mjg3MQ@@._V1_UX220_.jpg","James Badge Dale":"https://m.media-amazon.com/images/M/MV5BOGMzODU2ZTYtZmUxMi00NDVmLTlmYzktMjhlYzQ4ODdhZTM0XkEyXkFqcGc@._V1_UX220_.jpg","Al Ernest Garcia":"https://m.media-amazon.com/images/M/MV5BMzQ3NDAxMDMtNjJjOS00NTI2LTk5ZGMtYmMxODUzNjZlNDg3XkEyXkFqcGc@._V1_UX220_.jpg","Peter Mullan":"https://m.media-amazon.com/images/M/MV5BN2VkNmM4OWItOTQ5NC00NGRkLWIwODUtMWU5MjMzMTc4MDc4XkEyXkFqcGc@._V1_UX220_.jpg","Paul Faßnacht":"https://m.media-amazon.com/images/M/MV5BZWY2NzM3YjQtNGYyZC00MDNjLWI5ZGQtNzA1MjdjOGExM2EzXkEyXkFqcGc@._V1_UX220_.jpg","Dan Butler":"https://m.media-amazon.com/images/M/MV5BMjNmNzI0ZDQtNjNjNy00YzNhLWFkOGMtZjUxZmQzMWQ3NjY5XkEyXkFqcGc@._V1_UX220_.jpg","Kenneth Kendall":"https://m.media-amazon.com/images/M/MV5BN2VmMGY1OGYtYzhlNi00NjFlLTgzNmItY2I4OTI4ODBjYmRmXkEyXkFqcGc@._V1_UX220_.jpg","Mark Wahlberg":"https://m.media-amazon.com/images/M/MV5BMTU0MTQ4OTMyMV5BMl5BanBnXkFtZTcwMTQxOTY1NA@@._V1_UX220_.jpg","Christopher Lee":"https://m.media-amazon.com/images/M/MV5BMTMzMjU5NDA0NV5BMl5BanBnXkFtZTYwMTUwMzI0._V1_UX220_.jpg","Jeff Bennett":"https://m.media-amazon.com/images/M/MV5BMTQzNTQwMjU2Ml5BMl5BanBnXkFtZTcwNDQwMzgxOA@@._V1_UX220_.jpg","Jarosław Kopaczewski":"https://m.media-amazon.com/images/M/MV5BODU1MTQ5MDctOGM0MC00ODFmLWIzZTAtMGFlZGY5NWQwMDZlXkEyXkFqcGc@._V1_UX220_.jpg","Alfonso Freeman":"https://m.media-amazon.com/images/M/MV5BYzMyNjg4MzAtOGEwZi00ODg1LWJjM2QtZTcwNmFkMGQ2ZjUwXkEyXkFqcGc@._V1_UX220_.jpg","Ulrich Mühe":"https://m.media-amazon.com/images/M/MV5BMTcwNzQ0OTAxOV5BMl5BanBnXkFtZTcwNDcyODczMQ@@._V1_UX220_.jpg","Barbara Bel Geddes":"https://m.media-amazon.com/images/M/MV5BMTIzOTg1OTg5Nl5BMl5BanBnXkFtZTcwOTYyMDEzMQ@@._V1_UX220_.jpg","Marlene Dietrich":"https://m.media-amazon.com/images/M/MV5BMDQyNTBhNjMtODVkNS00Njk0LTg3MmYtODQ1MzQzYzcxZDI0XkEyXkFqcGc@._V1_UX220_.jpg","Sergio Bustric":"https://m.media-amazon.com/images/M/MV5BMTg2MTJiMjMtOTA5ZS00ZTE1LTk3ZmEtZDJjODQzZTZiZGMxXkEyXkFqcGc@._V1_UX220_.jpg","Gael García Bernal":"https://m.media-amazon.com/images/M/MV5BMTkzNjg4NzMwNF5BMl5BanBnXkFtZTYwMjExNjQ0._V1_UX220_.jpg","Robert Patrick":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Lily Tomlin":"https://m.media-amazon.com/images/M/MV5BMTYwNjc5NzA2NV5BMl5BanBnXkFtZTcwNjk1MTk3Mw@@._V1_UX220_.jpg","Richard LeParmentier":"https://m.media-amazon.com/images/M/MV5BMTUwNjk5NzYwOV5BMl5BanBnXkFtZTcwNTMwNzkzOQ@@._V1_UX220_.jpg","Ned Glass":"https://m.media-amazon.com/images/M/MV5BMTgyNzkzMzg3OF5BMl5BanBnXkFtZTcwNTIyMjYxOA@@._V1_UX220_.jpg","Yoomi Tamai":"","Timothée Chalamet":"https://m.media-amazon.com/images/M/MV5BZTIyZWY4ZjktOGJiZi00NGFkLTllMjctZjJjMmNiMjIxOTY2XkEyXkFqcGc@._V1_UX220_.jpg","James Earl Jones":"https://m.media-amazon.com/images/M/MV5BMTcwNTg1MzMwM15BMl5BanBnXkFtZTcwNTQyMDgyMg@@._V1_UX220_.jpg","Jim Norton":"https://m.media-amazon.com/images/M/MV5BMjIzNzE3NzE1OF5BMl5BanBnXkFtZTcwNDczODMxOA@@._V1_UX220_.jpg","Liubomiras Laucevičius":"https://m.media-amazon.com/images/M/MV5BZmRmZDFjZGEtZjliOC00NjNjLTlhMmEtNmFkZDM0MjM5ZjJiXkEyXkFqcGc@._V1_UX220_.jpg","Tsunehiko Kamijō":"","Una O\u0027Connor":"https://m.media-amazon.com/images/M/MV5BMzA3MjAwNTU2OF5BMl5BanBnXkFtZTcwMTkzODMxOA@@._V1_UX220_.jpg","Jack Klugman":"https://m.media-amazon.com/images/M/MV5BMTkwMDIzOTg0N15BMl5BanBnXkFtZTYwODg0NDE2._V1_UX220_.jpg","Stellan Skarsgård":"https://m.media-amazon.com/images/M/MV5BNTA5MmNiNzMtOTQ1MC00ZDc5LTg3NzItNTZjNWY1MjI2MGM3XkEyXkFqcGc@._V1_UX220_.jpg","Yordanos Shifera":"","Glenn Fleshler":"https://m.media-amazon.com/images/M/MV5BODY1NGQ5YjQtY2JkMS00YTI1LWJjYzYtYzhkMWZiYTJmZmZkXkEyXkFqcGc@._V1_UX220_.jpg","Al Matthews":"https://m.media-amazon.com/images/M/MV5BZjBhODlmMmItNzcwMC00OTc2LWFhNjEtNmEyZWM4MzRiODNkXkEyXkFqcGc@._V1_UX220_.jpg","Marisa Paredes":"https://m.media-amazon.com/images/M/MV5BMTgyMzY1NzU3OF5BMl5BanBnXkFtZTcwMTY2Nzg0NA@@._V1_UX220_.jpg","Robert Clarke":"https://m.media-amazon.com/images/M/MV5BNjAxNGU4MTktNzY3Zi00M2VlLTk2NjYtMzViNmU4OWJkMjI4XkEyXkFqcGc@._V1_UX220_.jpg","Edward Furlong":"https://m.media-amazon.com/images/M/MV5BMTI1MzgxODkyMl5BMl5BanBnXkFtZTcwNTc1NDIzMQ@@._V1_UX220_.jpg","Casey Affleck":"https://m.media-amazon.com/images/M/MV5BNmYyNDkyY2EtMTc3ZS00MmIxLWFmYTAtOTlhOTk5M2UzOWZhXkEyXkFqcGc@._V1_UX220_.jpg","Robert Shayne":"https://m.media-amazon.com/images/M/MV5BMjA5MTk1ODg2OV5BMl5BanBnXkFtZTgwNTg5NzUyMjE@._V1_UX220_.jpg","Michael Jeter":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Bryan Pringle":"https://m.media-amazon.com/images/M/MV5BMDFiMjhlNTEtNjQ1Yy00NjhhLThkYjEtNGVkMDA0Y2M3ZDE2XkEyXkFqcGc@._V1_UX220_.jpg","Martina Gedeck":"https://m.media-amazon.com/images/M/MV5BMTQ2MjY3MDYwNV5BMl5BanBnXkFtZTcwMTQ0MjAxNA@@._V1_UX220_.jpg","Paolo Stoppa":"https://m.media-amazon.com/images/M/MV5BODQzMjY2ZDItNDM2NC00NWNhLTgyZDgtNzMwZmMwYTc2ZWQxXkEyXkFqcGc@._V1_UX220_.jpg","Seiji Miyaguchi":"https://m.media-amazon.com/images/M/MV5BNjg3MDFlZmMtYTNhMi00NDIxLTkxMTItNmU1ZmY2MmY3MmJjXkEyXkFqcGc@._V1_UX220_.jpg","Charlie Sheen":"https://m.media-amazon.com/images/M/MV5BMTIyNDQ5Nzk2OF5BMl5BanBnXkFtZTcwODU4MTU5MQ@@._V1_UX220_.jpg","Christopher Lloyd":"https://m.media-amazon.com/images/M/MV5BZDM3MjdhZjktMGEyMi00NDRmLThhNjUtNGU3MGE1ZDk3MmI0XkEyXkFqcGc@._V1_UX220_.jpg","Vaughn Taylor":"https://m.media-amazon.com/images/M/MV5BMTQwMjQzNTUxMl5BMl5BanBnXkFtZTcwNzc5ODkxOA@@._V1_UX220_.jpg","John Travolta":"https://m.media-amazon.com/images/M/MV5BNWUyNDZiMjItMjQzMy00YmQyLTliOTYtOGRkYzNhZTk5NDBiXkEyXkFqcGc@._V1_UX220_.jpg","Klaus Wennemann":"","Vincent van Ommen":"","Kei Satō":"https://m.media-amazon.com/images/M/MV5BNDZkMzlmOWItOWQ3Zi00ODcwLWFlMDQtYzk1YTU0NmRmNWRjXkEyXkFqcGc@._V1_UX220_.jpg","Matthew Broderick":"https://m.media-amazon.com/images/M/MV5BODQ0ZDUwYTktNzEyYi00MjAyLTkzN2ItZGE1NGIzYzIwMmVhXkEyXkFqcGc@._V1_UX220_.jpg","Omar Sharif":"https://m.media-amazon.com/images/M/MV5BMTU0ODg3MjM0OF5BMl5BanBnXkFtZTYwNTM2MDU0._V1_UX220_.jpg","Christopher McQuarrie":"https://m.media-amazon.com/images/M/MV5BMzQyMzg1NjUxN15BMl5BanBnXkFtZTgwNDAyMjAwMDE@._V1_UX220_.jpg","Sharman Joshi":"https://m.media-amazon.com/images/M/MV5BZWZiOWE2NjYtMDI3Ny00NzEyLTlmYTgtM2M5ZDFjYTQxYTA2XkEyXkFqcGc@._V1_UX220_.jpg","Kimiko Glenn":"https://m.media-amazon.com/images/M/MV5BMWRiY2YxOGQtYTg0ZC00NTU3LThmYmYtMjdmNjhmNjIzMzc3XkEyXkFqcGc@._V1_UX220_.jpg","Stuart Rudin":"https://m.media-amazon.com/images/M/MV5BMmJiOWJiODUtZGQxZi00YjAzLWIxZjctNWQ1N2JjYmI3Y2ZlXkEyXkFqcGc@._V1_UX220_.jpg","Peter Rappenglück":"https://m.media-amazon.com/images/M/MV5BN2ViYzYzZmEtODdkMi00NzgzLWI2MDYtOGJiMTRmYTM4OGEyXkEyXkFqcGc@._V1_UX220_.jpg","Adrien Brody":"https://m.media-amazon.com/images/M/MV5BMjI3ODkxMjU3OF5BMl5BanBnXkFtZTgwMTk2Njk3MTE@._V1_UX220_.jpg","José Ferrer":"https://m.media-amazon.com/images/M/MV5BMjlmZGJhZDQtN2M4MS00NTUwLTk1ZWEtYWFkYTNmOTgyMjY1XkEyXkFqcGc@._V1_UX220_.jpg","Annie Potts":"https://m.media-amazon.com/images/M/MV5BMjA0NjkyMDIzMF5BMl5BanBnXkFtZTcwNjc2NTUyMQ@@._V1_UX220_.jpg","Yutaka Sada":"https://m.media-amazon.com/images/M/MV5BYjA0YmQ3OWEtMjk2Yi00NTA2LWI5NTItNTQ4NWE4MDQxZTBkXkEyXkFqcGc@._V1_UX220_.jpg","Debbie Lee Carrington":"https://m.media-amazon.com/images/M/MV5BMTcxMDYzODIwMV5BMl5BanBnXkFtZTcwMjgyOTczMQ@@._V1_UX220_.jpg","Cate Blanchett":"https://m.media-amazon.com/images/M/MV5BMTc1MDI0MDg1NV5BMl5BanBnXkFtZTgwMDM3OTAzMTE@._V1_UX220_.jpg","Bolaji Badejo":"https://m.media-amazon.com/images/M/MV5BNzc3NTY1NzY2MV5BMl5BanBnXkFtZTcwMjEzMjcxOA@@._V1_UX220_.jpg","Danny Lloyd":"https://m.media-amazon.com/images/M/MV5BYWQ1MzhlOTctZDBiMi00NWMzLWFkN2ItMDg0MDg4NzE3NWI4XkEyXkFqcGc@._V1_UX220_.jpg","Lori Alan":"https://m.media-amazon.com/images/M/MV5BMjk4ODUwZmQtNTJkOS00YzIzLWJlYzItMDhjNjJiODFmNDRlXkEyXkFqcGc@._V1_UX220_.jpg","Nicoletta Braschi":"https://m.media-amazon.com/images/M/MV5BMTcyMjUxNzMzOF5BMl5BanBnXkFtZTYwMzM1NDM3._V1_UX220_.jpg","Christian Ameri":"","Cillian Murphy":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Joseph Cotten":"https://m.media-amazon.com/images/M/MV5BMjA2MGMyZTQtNGQ3OC00YmJmLWE3NjQtNmM5M2NmN2I1YTIyXkEyXkFqcGc@._V1_UX220_.jpg","Martin May":"https://m.media-amazon.com/images/M/MV5BNWUwYWRlN2YtNzFlZS00MmIzLTg3NzYtMGRlZWE5YmU4ZDIxXkEyXkFqcGc@._V1_UX220_.jpg","James Keane":"https://m.media-amazon.com/images/M/MV5BMTM0MTcwNzYyN15BMl5BanBnXkFtZTcwOTY3NzEzMQ@@._V1_UX220_.jpg","Tom Helmore":"https://m.media-amazon.com/images/M/MV5BMTc3NDkzMTAxN15BMl5BanBnXkFtZTcwMjIzNDYxOA@@._V1_UX220_.jpg","Michael Culver":"https://m.media-amazon.com/images/M/MV5BMTQxOTAwMDQwNF5BMl5BanBnXkFtZTgwODQyNTM0MjE@._V1_UX220_.jpg","Fred Aldrich":"https://m.media-amazon.com/images/M/MV5BYzEzNDk2ZGMtZWIxZS00MWE0LTlmZWEtZjIyZjdmZjY3YjRiXkEyXkFqcGc@._V1_UX220_.jpg","G. D. Spradlin":"https://m.media-amazon.com/images/M/MV5BNzJlNWJmN2QtYjJiNC00ZmZhLTkwODYtMTFkYTNjMWQzOThiXkEyXkFqcGc@._V1_UX220_.jpg","Hailee Steinfeld":"https://m.media-amazon.com/images/M/MV5BYjg0MjA4OGEtMTc1ZS00ZmJhLTgyYjItMTY4YjI0NjVjNjllXkEyXkFqcGc@._V1_UX220_.jpg","John Noble":"https://m.media-amazon.com/images/M/MV5BNzA2OTg5MDE2Ml5BMl5BanBnXkFtZTgwMzI0MTAwNzE@._V1_UX220_.jpg","Jean Harlow":"https://m.media-amazon.com/images/M/MV5BZTA0NzQ4YmItNWM3Ny00Yzc5LWI1YTctZWQxMTExMjI0ZDJjXkEyXkFqcGc@._V1_UX220_.jpg","Gerry Robert Byrne":"https://m.media-amazon.com/images/M/MV5BZTBkNDljYzYtNTIxYS00NDk2LTg1OGUtZjBmZWViMmRhOTUwXkEyXkFqcGc@._V1_UX220_.jpg","John Bartha":"https://m.media-amazon.com/images/M/MV5BNmFmZDlkNjItYjNmMi00NjYzLWFiZDAtZWRiMjdkYmIyMDg4XkEyXkFqcGc@._V1_UX220_.jpg","Vivian Kubrick":"","Kana Hanazawa":"https://m.media-amazon.com/images/M/MV5BNjNhZDA4OTMtOGVlYi00MDA5LWI5N2EtYzhhODU1OTRhNWE0XkEyXkFqcGc@._V1_UX220_.jpg","Dylan Baker":"https://m.media-amazon.com/images/M/MV5BNTY1MzAwNTk5NV5BMl5BanBnXkFtZTYwMzkwMjY1._V1_UX220_.jpg","Tatsuya Gashūin":"https://m.media-amazon.com/images/M/MV5BYTQ5ZjY5NmUtZjczZS00OWQxLWE4NjktZjU2MmZjMzlmNThlXkEyXkFqcGc@._V1_UX220_.jpg","Austin Stowell":"https://m.media-amazon.com/images/M/MV5BZmUyYTI0MzktNDAxNy00NDRkLWEzNjQtNjI4ZTM1YTI4MjIwXkEyXkFqcGc@._V1_UX220_.jpg","Henry Fonda":"https://m.media-amazon.com/images/M/MV5BOTEwNjQ2ODQ4Nl5BMl5BanBnXkFtZTYwMzEwMTM2._V1_UX220_.jpg","James Woods":"https://m.media-amazon.com/images/M/MV5BMTM3NTEzNjI5NV5BMl5BanBnXkFtZTcwNjQzOTkwNA@@._V1_UX220_.jpg","Josh Brolin":"https://m.media-amazon.com/images/M/MV5BMTQ1MzYyMjQ0Nl5BMl5BanBnXkFtZTcwMTA0ODkyMg@@._V1_UX220_.jpg","Tetsurō Tamba":"https://m.media-amazon.com/images/M/MV5BNjVkY2QwOGMtZDVhNC00MDE5LWI2NTktNzFkNjdlMWI5Yjc0XkEyXkFqcGc@._V1_UX220_.jpg","Peter Gallagher":"https://m.media-amazon.com/images/M/MV5BMTY3MzMzNTc0OF5BMl5BanBnXkFtZTcwMTAyNzg0OA@@._V1_UX220_.jpg","Edward Binns":"https://m.media-amazon.com/images/M/MV5BNzAwODU2Njk2Ml5BMl5BanBnXkFtZTcwMjkxODUxOA@@._V1_UX220_.jpg","Robert Duvall":"https://m.media-amazon.com/images/M/MV5BMjk1MjA2Mjc2MF5BMl5BanBnXkFtZTcwOTE4MTUwMg@@._V1_UX220_.jpg","Günther Hadank":"https://m.media-amazon.com/images/M/MV5BYmY4Yjk1NTQtMjU0My00MmQ1LThjMjUtZGY2NmIzZDMxMWNlXkEyXkFqcGc@._V1_UX220_.jpg","Isiah Whitlock Jr.":"https://m.media-amazon.com/images/M/MV5BMTczMTQ0MjI3NV5BMl5BanBnXkFtZTgwMTU0MjQ1ODE@._V1_UX220_.jpg","Owen Wilson":"https://m.media-amazon.com/images/M/MV5BMTgwMzQ4ODYxMV5BMl5BanBnXkFtZTcwNDAwMTc2NQ@@._V1_UX220_.jpg","Maria Peszek":"https://m.media-amazon.com/images/M/MV5BZmRkYjE2NjYtOGRhYS00YzVhLWIzOTMtZDVjNTUxZjY2OGUzXkEyXkFqcGc@._V1_UX220_.jpg","Obba Babatundé":"https://m.media-amazon.com/images/M/MV5BMTkxMDQ0NDg5NV5BMl5BanBnXkFtZTYwMTQ2NDEz._V1_UX220_.jpg","Harrison Ford":"https://m.media-amazon.com/images/M/MV5BMTY4Mjg0NjIxOV5BMl5BanBnXkFtZTcwMTM2NTI3MQ@@._V1_UX220_.jpg","Randy Brooks":"https://m.media-amazon.com/images/M/MV5BMzQ0NDgwNTI4M15BMl5BanBnXkFtZTcwNzAwNDEwOA@@._V1_UX220_.jpg","Philippe Noiret":"https://m.media-amazon.com/images/M/MV5BMTU2MzE2OTE0N15BMl5BanBnXkFtZTcwNTg2NzIwNw@@._V1_UX220_.jpg","Max Martini":"https://m.media-amazon.com/images/M/MV5BYjQ4MGFlNTQtMWQ3Yi00ZmJhLWIwMjQtYThmMWQ1NmQxNjIxXkEyXkFqcGc@._V1_CR4,1,1483,2224_.jpg","Michael Biehn":"https://m.media-amazon.com/images/M/MV5BODBkMzQwZmUtN2QxNS00YmExLThhNTYtMzIzNTA4NDBjYzliXkEyXkFqcGc@._V1_UX220_.jpg","Peter Maloney":"https://m.media-amazon.com/images/M/MV5BMTY0NDg1MTI1NV5BMl5BanBnXkFtZTcwMDQ1ODQzOA@@._V1_UX220_.jpg","Erich von Stroheim":"https://m.media-amazon.com/images/M/MV5BYWM4ZjQ2ZWMtNzM1Ni00NDkyLThjOWQtYzJlMzUxZTc2M2RjXkEyXkFqcGc@._V1_UX220_.jpg","Madhavan":"https://m.media-amazon.com/images/M/MV5BODBiZWU2N2UtZjNlOS00NzFmLWI5OWQtMDY0MzhhYzNkYTZjXkEyXkFqcGc@._V1_CR199,1,679,1019_.jpg","Kamatari Fujiwara":"https://m.media-amazon.com/images/M/MV5BNDYwN2FjMjYtMjMyNy00ZjhiLWI0NGYtYzEwMjA4YTczYTMyXkEyXkFqcGc@._V1_UX220_.jpg","Boman Irani":"https://m.media-amazon.com/images/M/MV5BM2NhNWMzNDAtYzdhMS00ZDE5LWIyNGItMTkzYWI5YjhjMzZjXkEyXkFqcGc@._V1_UX220_.jpg","Matthew McConaughey":"https://m.media-amazon.com/images/M/MV5BMTg0MDc3ODUwOV5BMl5BanBnXkFtZTcwMTk2NjY4Nw@@._V1_UX220_.jpg","Sergio Leone":"https://m.media-amazon.com/images/M/MV5BMTk4Njk5MzY3MV5BMl5BanBnXkFtZTcwMTEyMzE0NA@@._V1_UX220_.jpg","Joaquin Phoenix":"https://m.media-amazon.com/images/M/MV5BYjFjNGYzYjEtNGE0Ny00M2IyLTk5ZmYtODE3ZGFkMzVjYmNmXkEyXkFqcGc@._V1_UX220_.jpg","Alex McCrindle":"https://m.media-amazon.com/images/M/MV5BNTEwNzA4MjItZDkyNi00MWQyLWFjZTYtYTVlZTc3MjE2MThiXkEyXkFqcGc@._V1_UX220_.jpg","Scarlett Johansson":"https://m.media-amazon.com/images/M/MV5BMTM3OTUwMDYwNl5BMl5BanBnXkFtZTcwNTUyNzc3Nw@@._V1_UX220_.jpg","Chris Isaak":"https://m.media-amazon.com/images/M/MV5BMTI3OTM2ODE2M15BMl5BanBnXkFtZTYwNjc4NDYz._V1_UX220_.jpg","Alan Howard":"https://m.media-amazon.com/images/M/MV5BMTQyMDYwNzY3OF5BMl5BanBnXkFtZTcwMDYxMTUwOA@@._V1_UX220_.jpg","Park Myung-hoon":"https://m.media-amazon.com/images/M/MV5BOTYyY2JjY2UtZDUzNy00YjEyLWExYmItOTFkNTczY2JjOTQxXkEyXkFqcGc@._V1_UX220_.jpg","Ellen Corby":"https://m.media-amazon.com/images/M/MV5BNjIxMTE0NzE3MF5BMl5BanBnXkFtZTcwNTMzNTQwOA@@._V1_UX220_.jpg","Frank Moran":"https://m.media-amazon.com/images/M/MV5BYTJkZTY1NTgtYTU4Ni00ZWFhLWIzNDUtZDMxOWEwMzJmYWNlXkEyXkFqcGc@._V1_UX220_.jpg","Paul Maximilian Schüller":"","Robert De Niro":"https://m.media-amazon.com/images/M/MV5BMjAwNDU3MzcyOV5BMl5BanBnXkFtZTcwMjc0MTIxMw@@._V1_UX220_.jpg","Clotilde Mollet":"","David O\u0027Hara":"https://m.media-amazon.com/images/M/MV5BMjEwMzY5MTgyMV5BMl5BanBnXkFtZTYwODE0Njk2._V1_UX220_.jpg","John Rhys-Davies":"https://m.media-amazon.com/images/M/MV5BMjMwNDY3NjQxMF5BMl5BanBnXkFtZTcwMDc3NTYyOQ@@._V1_UX220_.jpg","Thomas Morris":"https://m.media-amazon.com/images/M/MV5BYzBhMjgzNTQtNTdjYS00MGMxLTlmYzUtZjAxOGI2MjZjMzM3XkEyXkFqcGc@._V1_CR0,0,1999,2999_.jpg","Dave Bautista":"https://m.media-amazon.com/images/M/MV5BZjYyZTc3MzEtZTk0OC00NWNlLWJmOTMtYjFmOGY1YjZlNjI5XkEyXkFqcGc@._V1_UX220_.jpg","Peter Cushing":"https://m.media-amazon.com/images/M/MV5BNzQ1NWViYTItY2Q1NC00MzU5LWJkMWYtYzBjMWQyOTQ4ODQyXkEyXkFqcGc@._V1_UX220_.jpg","Peter Brocco":"https://m.media-amazon.com/images/M/MV5BMzJhYTIxMDgtMTk5NS00ZDA1LTk4NzMtNDQ0MmNhYTk0NDdkXkEyXkFqcGc@._V1_UX220_.jpg","Scotty Leavenworth":"https://m.media-amazon.com/images/M/MV5BODMxMzA4OTg0M15BMl5BanBnXkFtZTcwMTAxODgyMQ@@._V1_UX220_.jpg","Harry Dean Stanton":"https://m.media-amazon.com/images/M/MV5BMTkyMDYyMTQ2Ml5BMl5BanBnXkFtZTYwMjU2NjE0._V1_UX220_.jpg","R. Lee Ermey":"https://m.media-amazon.com/images/M/MV5BMTA4Mzg5MjgzODleQTJeQWpwZ15BbWU3MDY4MDA5MDM@._V1_UX220_.jpg","Earl Boen":"https://m.media-amazon.com/images/M/MV5BMTczMTE4MTQzOV5BMl5BanBnXkFtZTcwMTUyODUxOA@@._V1_UX220_.jpg","Bert Moorhouse":"https://m.media-amazon.com/images/M/MV5BYTFhZDRkMTItYmUwOS00YmFhLWJjMjctMjFjNzk4NmExMWY2XkEyXkFqcGc@._V1_UX220_.jpg","Miyu Irino":"https://m.media-amazon.com/images/M/MV5BOTVmNDU2MjYtMjhmNS00NjQ0LWJkZGItZjdlYjZlN2YzYWRhXkEyXkFqcGc@._V1_UX220_.jpg","Gloria Foster":"https://m.media-amazon.com/images/M/MV5BMTQxNjY0NjY5M15BMl5BanBnXkFtZTcwNzU3MjkwOA@@._V1_UX220_.jpg","Elijah Wood":"https://m.media-amazon.com/images/M/MV5BMTM0NDIxMzQ5OF5BMl5BanBnXkFtZTcwNzAyNTA4Nw@@._V1_UX220_.jpg","Charlie Chaplin":"https://m.media-amazon.com/images/M/MV5BNDcwMDc0ODAzOF5BMl5BanBnXkFtZTgwNTY2OTI1MDE@._V1_UX220_.jpg","Lea Thompson":"https://m.media-amazon.com/images/M/MV5BNTgwNDE2MTY2MV5BMl5BanBnXkFtZTgwMzQxMDc2MjI@._V1_UX220_.jpg","Lawrence Makoare":"https://m.media-amazon.com/images/M/MV5BMTM2MzQ5MjA2NF5BMl5BanBnXkFtZTcwNjI5NTIxOA@@._V1_UX220_.jpg","Marton Csokas":"https://m.media-amazon.com/images/M/MV5BMjQxOTcyNDEyMV5BMl5BanBnXkFtZTgwMjMzMzYyNTE@._V1_UX220_.jpg","Zain Al Rafeea":"https://m.media-amazon.com/images/M/MV5BOGNhMTI0ZjUtMmQxNC00YzBiLWE3MmMtYjVhMThhN2Y5OTEyXkEyXkFqcGc@._V1_UX220_.jpg","Alfred Molina":"https://m.media-amazon.com/images/M/MV5BMTEwNTgzNzgxNzNeQTJeQWpwZ15BbWU3MDQ5NzU1NjM@._V1_UX220_.jpg","Hawthorne James":"https://m.media-amazon.com/images/M/MV5BMTk1MzE4MjI4MF5BMl5BanBnXkFtZTcwNjkzMzExOA@@._V1_UX220_.jpg","Melissa Benoist":"https://m.media-amazon.com/images/M/MV5BNzkxMjVmMGUtMDYwZi00MmVjLWFhMGEtYjNiNjA1MjkwYzc5XkEyXkFqcGc@._V1_UX220_.jpg","Rentarō Mikuni":"https://m.media-amazon.com/images/M/MV5BZjBkNTkxMjgtOGMwNS00ODhkLWFlZDEtYmEwOTkzNzBiZWY5XkEyXkFqcGc@._V1_UX220_.jpg","Ralf Moeller":"https://m.media-amazon.com/images/M/MV5BZTI0NWFmODQtNjc5Ni00NDI0LWEwNmUtNTUxNmFlYjczMjI4XkEyXkFqcGc@._V1_UX220_.jpg","Joi Lansing":"https://m.media-amazon.com/images/M/MV5BMTk0ODkxMTI2M15BMl5BanBnXkFtZTcwNzg1ODExOA@@._V1_UX220_.jpg","Angela Jones":"https://m.media-amazon.com/images/M/MV5BMTIzNTkzNjEzOV5BMl5BanBnXkFtZTYwNjE5MjY2._V1_UX220_.jpg","Silvie Laguna":"https://m.media-amazon.com/images/M/MV5BNzMzNTgzOTcxM15BMl5BanBnXkFtZTgwOTAyMDEyNzM@._V1_UX220_.jpg","Tara Strong":"https://m.media-amazon.com/images/M/MV5BNDk1MTUxYjQtYzNiMC00NmNhLTlhOTUtZDUzYzU0ZjU5YTcxXkEyXkFqcGc@._V1_UX220_.jpg","Richard Foronjy":"https://m.media-amazon.com/images/M/MV5BNjIwZjJjY2MtYmIyMC00M2E4LWE5ZjgtZTc0ZGRhMjk4OWZlXkEyXkFqcGc@._V1_UX220_.jpg","Renato de Souza":"https://m.media-amazon.com/images/M/MV5BY2VlMjdmY2QtMzhlMy00Y2I0LWIxNDEtOWU0ZjgxYzY5NjIzXkEyXkFqcGc@._V1_UX220_.jpg","Chris Mulkey":"https://m.media-amazon.com/images/M/MV5BZWRhYTk2ZjktZWJkMy00OGYxLTgxYjktYjk2NTk0MzA4OTBiXkEyXkFqcGc@._V1_PT2.0_CR77,26,457,686_.jpg","Tom Hanks":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Alfonso Arau":"https://m.media-amazon.com/images/M/MV5BNjQ4ODg0OTY0OF5BMl5BanBnXkFtZTcwNjA1MzMzMQ@@._V1_UX220_.jpg","Larry Brandenburg":"https://m.media-amazon.com/images/M/MV5BNTJjZGIyN2YtZjk5OC00MGY3LWE0ZmItNTY0YTgyZmFlMDg5XkEyXkFqcGc@._V1_UX220_.jpg","Cyril Ring":"https://m.media-amazon.com/images/M/MV5BNzY4MmIzOTctMjFmYS00MmIyLWI4YmEtNTVmMjQwMzI0MTBhXkEyXkFqcGc@._V1_UX220_.jpg","Billy Boyd":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Gary Oldman":"https://m.media-amazon.com/images/M/MV5BMTc3NTM4MzQ5MV5BMl5BanBnXkFtZTcwOTE4MDczNw@@._V1_UX220_.jpg","Tsutomu Tatsumi":"","Cyril Shaps":"https://m.media-amazon.com/images/M/MV5BOWRlZDFiZmUtNTc0My00MjkyLWFmZjgtOTk5MTdiNDIwYTRjXkEyXkFqcGc@._V1_UX220_.jpg","Douglas Rain":"https://m.media-amazon.com/images/M/MV5BOGRlNDUxNDAtY2YwMS00N2YyLTk4OGEtZGZjZDJjMzg3Y2NhXkEyXkFqcGc@._V1_UX220_.jpg","Janet Leigh":"https://m.media-amazon.com/images/M/MV5BNmQ0Yzc1NjEtNGRmZi00YmJiLWI1MzAtMmNlNDJlYTU3MTJkXkEyXkFqcGc@._V1_UX220_.jpg","Uri Gavriel":"https://m.media-amazon.com/images/M/MV5BYzczYTlmNDYtN2Q5ZS00ZWQ5LWI2NzctOWNjMmJiYWI5MTA3XkEyXkFqcGc@._V1_UX220_.jpg","Tommy Flanagan":"https://m.media-amazon.com/images/M/MV5BY2ZiMDQ4ZWUtZDgzNi00YTViLTlmMWQtYjBkMDdiM2M3NTQ0XkEyXkFqcGc@._V1_UX220_.jpg","Paul Goddard":"https://m.media-amazon.com/images/M/MV5BMTc1MTIyMTI5OV5BMl5BanBnXkFtZTcwMTc4OTkwOA@@._V1_UX220_.jpg","Alice Braga":"https://m.media-amazon.com/images/M/MV5BMWUwZmQ2MDktNThkOS00YjI1LWJmZjktNDgyNzdiNWE3OWQxXkEyXkFqcGc@._V1_UX220_.jpg","Oliver Stritzel":"https://m.media-amazon.com/images/M/MV5BN2Q3YmM5ZDUtMmM0NC00NmRkLTkxZmYtZGYyZTMxMzA4NjRmXkEyXkFqcGc@._V1_UX220_.jpg","Eddie Powell":"https://m.media-amazon.com/images/M/MV5BNDRlYzc4NTMtZDZmNS00ODNiLTgzMjItMTNkMjBjZjAyYWJjXkEyXkFqcGc@._V1_UX220_.jpg","Robert Riettii":"https://m.media-amazon.com/images/M/MV5BZDIwYWRmZjktY2UzNS00OTg5LTg4ZjItNzg2ZDYyZTEzZjFkXkEyXkFqcGc@._V1_UX220_.jpg","Yordanos Shiferaw":"","Joe Morton":"https://m.media-amazon.com/images/M/MV5BMTQ1MjYwMTQ2MF5BMl5BanBnXkFtZTgwNzI4MTA0NDE@._V1_UX220_.jpg","Mads Mikkelsen":"https://m.media-amazon.com/images/M/MV5BMTcyMTU5MzgxMF5BMl5BanBnXkFtZTYwMDI0NjI1._V1_UX220_.jpg","Cyril Mendy":"","Ryūnosuke Kamiki":"https://m.media-amazon.com/images/M/MV5BMTNlYTgwMmItM2EzOC00OTQwLTk3MzktZGQwYTFhODZiZmUwXkEyXkFqcGc@._V1_UX220_.jpg","Jason Weaver":"https://m.media-amazon.com/images/M/MV5BNDY3OTgzODMxN15BMl5BanBnXkFtZTgwNjc2MjI2NjE@._V1_UX220_.jpg","Gloria DeHaven":"https://m.media-amazon.com/images/M/MV5BNWZjNGFkOWQtYjNmYy00M2Y5LTllZDEtMGJkNzJmNjA4YjYxXkEyXkFqcGc@._V1_UX220_.jpg","Harmony Korine":"https://m.media-amazon.com/images/M/MV5BMTQ1MTcxMzA0OV5BMl5BanBnXkFtZTcwOTI3MjQyOQ@@._V1_UX220_.jpg","Claudia Wells":"https://m.media-amazon.com/images/M/MV5BMTcxMjM2NTI4NV5BMl5BanBnXkFtZTYwMTg5Mjky._V1_UX220_.jpg","Anthony Daniels":"https://m.media-amazon.com/images/M/MV5BMzg3MzU2NTUxMF5BMl5BanBnXkFtZTcwMTE1NjI4NA@@._V1_UX220_.jpg","Don Cheadle":"https://m.media-amazon.com/images/M/MV5BNDMxNDM3MzY5N15BMl5BanBnXkFtZTcwMjkzOTY4MQ@@._V1_UX220_.jpg","Linus Roache":"https://m.media-amazon.com/images/M/MV5BMTQ4Njc5MTk3NV5BMl5BanBnXkFtZTgwNDg3OTIxMjE@._V1_UX220_.jpg","Benjamin Bratt":"https://m.media-amazon.com/images/M/MV5BNzNhOWFhOWQtZDdmMS00ZDIwLThhYjQtZWUzODE5ZWQ4ZjA2XkEyXkFqcGc@._V1_CR63,66,866,1299_.jpg","Chris Hemsworth":"https://m.media-amazon.com/images/M/MV5BOTU2MTI0NTIyNV5BMl5BanBnXkFtZTcwMTA4Nzc3OA@@._V1_UX220_.jpg","Michael Clarke Duncan":"https://m.media-amazon.com/images/M/MV5BMTI3NDY2ODk5OV5BMl5BanBnXkFtZTYwMjQ0NzE0._V1_UX220_.jpg","Benedict Cumberbatch":"https://m.media-amazon.com/images/M/MV5BMjE0MDkzMDQwOF5BMl5BanBnXkFtZTgwOTE1Mjg1MzE@._V1_UX220_.jpg","Barry Dennen":"https://m.media-amazon.com/images/M/MV5BNTM5NDgyNTcyN15BMl5BanBnXkFtZTcwODU4MzgwOA@@._V1_UX220_.jpg","Anders Jansson":"https://m.media-amazon.com/images/M/MV5BMmZiMzk4YmYtNzhhYS00NzdhLWJmOGMtODI3OGZkMGZhM2NjXkEyXkFqcGc@._V1_UX220_.jpg","Richard Leaf":"https://m.media-amazon.com/images/M/MV5BNzczMDYyMDc5MV5BMl5BanBnXkFtZTcwNjEyOTExOA@@._V1_UX220_.jpg","Richard Bright":"https://m.media-amazon.com/images/M/MV5BZTkzMzcxZjktODg1Zi00N2I3LWEzODMtNjA5MWI0YjY0YmNlXkEyXkFqcGc@._V1_UX220_.jpg","Hayden Christensen":"https://m.media-amazon.com/images/M/MV5BNDI3ZGEzMWUtMzgzMC00ZDIxLTgzYzEtZTM5YjczMTdkNmQzXkEyXkFqcGc@._V1_UX220_.jpg","Duilio Marzio":"https://m.media-amazon.com/images/M/MV5BZjMwYmNjMGYtZDFmNC00YTUxLTkwOGYtZjQ4NmE5YjgzYTJiXkEyXkFqcGc@._V1_UX220_.jpg","Rafael Hernández":"https://m.media-amazon.com/images/M/MV5BNDA4NWYyMTAtZDBiYi00OWI3LWI4MzktYjRkNjVkNmI3Mzg1XkEyXkFqcGc@._V1_UX220_.jpg","Marianna Hill":"https://m.media-amazon.com/images/M/MV5BZDU3NTJkOTgtMTMwMi00YjUzLWJmY2YtYjM4MTY1ODgwYjZiXkEyXkFqcGc@._V1_UX220_.jpg","Vera Miles":"https://m.media-amazon.com/images/M/MV5BM2E3YmIyYTUtYTliMC00MWUwLWJiNGQtYmM4N2RlODFmMzhiXkEyXkFqcGc@._V1_UX220_.jpg","Oreste Baldini":"https://m.media-amazon.com/images/M/MV5BMjI2OTMzMTA2NF5BMl5BanBnXkFtZTgwNDg3NjIwMjE@._V1_UX220_.jpg","Brian Tyree Henry":"https://m.media-amazon.com/images/M/MV5BODhjMzM0YjktMzc4Ni00MWI0LWExZjgtMmYyMjEzOTE1MWU4XkEyXkFqcGc@._V1_UX220_.jpg","Takashi Naitō":"","Babs Olusanmokun":"https://m.media-amazon.com/images/M/MV5BM2YwNDk5NmUtNzM0NS00NDc0LTkxMmEtMGU4NGFiMmE2ZDU4XkEyXkFqcGc@._V1_CR25,4,421,631_.jpg","Djimon Hounsou":"https://m.media-amazon.com/images/M/MV5BMjQ2NTM4MzI4M15BMl5BanBnXkFtZTcwOTkxMjcxNA@@._V1_UX220_.jpg","Douglas Fowley":"https://m.media-amazon.com/images/M/MV5BNTEyYzAwZTgtNDczMC00NjQ0LWE1MDctYTVhMjliNWIxOTIyXkEyXkFqcGc@._V1_UX220_.jpg","Antonio Ruiz Escaño":"","Souheila Yacoub":"https://m.media-amazon.com/images/M/MV5BZjZmZDJiMzAtOTY4MS00ZDg4LTk4NDctNTYzMzg1NDJiODRhXkEyXkFqcGc@._V1_UX220_.jpg","Clancy Brown":"https://m.media-amazon.com/images/M/MV5BMTUxODY3NjAzMF5BMl5BanBnXkFtZTcwMTQ5MjYwNg@@._V1_UX220_.jpg","Tim Roth":"https://m.media-amazon.com/images/M/MV5BMjA5NTA3MDQyOV5BMl5BanBnXkFtZTcwODM4NDE3Mw@@._V1_UX220_.jpg","Gloria Swanson":"https://m.media-amazon.com/images/M/MV5BYzgxZDg5ZjctYWQyMi00YWQyLTgyMmMtYzk3NzMwZDFhZTlmXkEyXkFqcGc@._V1_UX220_.jpg","Tom Mason":"https://m.media-amazon.com/images/M/MV5BNTI2YmJiOWEtNDJlMS00NzNlLWFhOTgtMTIyYzNlMWM1Nzk5XkEyXkFqcGc@._V1_UX220_.jpg","Song Kang-ho":"https://m.media-amazon.com/images/M/MV5BYmI2OTQwMmItMDI5OS00OGQxLWIyZGUtNThlNjRjODkwMTI1XkEyXkFqcGc@._V1_UX220_.jpg","Sean Sullivan":"https://m.media-amazon.com/images/M/MV5BMTE0YTEyMjUtYzc4Ni00MjlhLWIzZDMtZjRlMDQwNDc4MzNjXkEyXkFqcGc@._V1_UX220_.jpg","Maurizio Arena":"https://m.media-amazon.com/images/M/MV5BYWYzODliODgtYjZmMS00OTViLThhODgtOGRjMzIxOTgwYmYyXkEyXkFqcGc@._V1_UX220_.jpg","Keir Dullea":"https://m.media-amazon.com/images/M/MV5BMzFjZmUwNTgtYWQwYy00ZTUzLWE4MTEtZTQ1ZDVmZDNhZmFkXkEyXkFqcGc@._V1_UX220_.jpg","Barry Del Sherman":"","Jiří Vančura":"https://m.media-amazon.com/images/M/MV5BMGE2MDg0YjYtNzkwMy00NjExLTk1OTItOWVkMWUyYTAyOWZhXkEyXkFqcGc@._V1_UX220_.jpg","Don Rickles":"https://m.media-amazon.com/images/M/MV5BMTY0NTk1NzY1M15BMl5BanBnXkFtZTcwNjk4NDMwNA@@._V1_UX220_.jpg","Philip Stone":"https://m.media-amazon.com/images/M/MV5BZDU4YTk5MjktZDY4Yi00NDA3LWE3MWItN2M1MThlOGY2YjIzXkEyXkFqcGc@._V1_UX220_.jpg","Richard Anderson":"https://m.media-amazon.com/images/M/MV5BZTZiYzUwYjUtOTY3Ni00ODAzLWE1MWItNDE4Yjc5MTgzZjJlXkEyXkFqcGc@._V1_UX220_.jpg","Werner Daehn":"https://m.media-amazon.com/images/M/MV5BNWUwYTAxZjktZTI4Ny00NTRlLWI0ZWMtMGZiZWEzZDViMTYyXkEyXkFqcGc@._V1_UX220_.jpg","Al Pacino":"https://m.media-amazon.com/images/M/MV5BMTQzMzg1ODAyNl5BMl5BanBnXkFtZTYwMjAxODQ1._V1_UX220_.jpg","S. Epatha Merkerson":"https://m.media-amazon.com/images/M/MV5BMTcwNTE0NjU4MF5BMl5BanBnXkFtZTcwNzI4MTM1NQ@@._V1_UX220_.jpg","Chiffonye Cobb":"","William Redfield":"https://m.media-amazon.com/images/M/MV5BM2QyN2VkYTQtMWIzMy00MmQ5LWE0YzMtZDUxMTQyOWJjZjE0XkEyXkFqcGc@._V1_UX220_.jpg","Ritchie Coster":"https://m.media-amazon.com/images/M/MV5BMTMxMjE2MTU5M15BMl5BanBnXkFtZTYwNTM2ODM0._V1_UX220_.jpg","Guy Torry":"https://m.media-amazon.com/images/M/MV5BMjE4NzU4MjEwN15BMl5BanBnXkFtZTYwMjg4NjA0._V1_UX220_.jpg","Avery Brooks":"https://m.media-amazon.com/images/M/MV5BMTI3ODIyNDI3M15BMl5BanBnXkFtZTYwNjQ3MTcz._V1_UX220_.jpg","Erskine Sanford":"https://m.media-amazon.com/images/M/MV5BMTU0Mjc1ZjMtZDkxNC00ZmVjLTgyMzktMjg5M2FiYzg2NTk1XkEyXkFqcGc@._V1_UX220_.jpg","Daniel J. Gillooly":"https://m.media-amazon.com/images/M/MV5BMTUwMTExOTkxM15BMl5BanBnXkFtZTgwODQ1NjEyNjE@._V1_UX220_.jpg","Keiko Tsushima":"https://m.media-amazon.com/images/M/MV5BZGYxNzc5NmUtNjA5Ny00YmZkLTkyNTctMTRhZjEzOGIwZGE4XkEyXkFqcGc@._V1_UX220_.jpg","Tim Allen":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Andrzej Seweryn":"https://m.media-amazon.com/images/M/MV5BZDE2NGIwM2MtODdkNS00MTY3LWFkZDUtYzcwNWI4YzYyNzZkXkEyXkFqcGc@._V1_UX220_.jpg","Barbara Bryne":"https://m.media-amazon.com/images/M/MV5BMTc1NzM0OTQwMV5BMl5BanBnXkFtZTYwMDI5OTE3._V1_UX220_.jpg","Ann Gillis":"https://m.media-amazon.com/images/M/MV5BOTFlNjFkZTEtYzJhYi00ODA4LThiY2EtYjcxODk5NTJkYjdmXkEyXkFqcGc@._V1_UX220_.jpg","Saturno Cerra":"https://m.media-amazon.com/images/M/MV5BYzgzY2I0ODUtMTZmZi00NTZhLTlmODQtNTIxMDEzODBjZDBkXkEyXkFqcGc@._V1_UX220_.jpg","Jan Rabson":"https://m.media-amazon.com/images/M/MV5BOTJhNDRmZWYtNWVhYS00MmNmLWE1MzQtYWZiOTMyNjIzNzU2XkEyXkFqcGc@._V1_UX220_.jpg","Jang Hye-jin":"https://m.media-amazon.com/images/M/MV5BMzNjMTI2NTMtNmI3MS00ZTE1LTk5NTctZTgyZmZmZGQxOGE2XkEyXkFqcGc@._V1_UX220_.jpg","Aoi Yūki":"","Gary Lockwood":"https://m.media-amazon.com/images/M/MV5BOTdmYzY4MDItNjM5OS00NTJlLWJkMjktZTYwYzBhMTU0ZWFmXkEyXkFqcGc@._V1_UX220_.jpg","Chazz Palminteri":"https://m.media-amazon.com/images/M/MV5BMjExNjU4NTUzOV5BMl5BanBnXkFtZTgwMTY3MDMzMTE@._V1_UX220_.jpg","Gary Sinise":"https://m.media-amazon.com/images/M/MV5BMzE4NzcyMzU3OV5BMl5BanBnXkFtZTYwOTM2NDE2._V1_UX220_.jpg","Matt Damon":"https://m.media-amazon.com/images/M/MV5BMTM0NzYzNDgxMl5BMl5BanBnXkFtZTcwMDg2MTMyMw@@._V1_UX220_.jpg","François Cluzet":"https://m.media-amazon.com/images/M/MV5BMTkyNjcyNjE0Nl5BMl5BanBnXkFtZTcwMTY5NTc1NA@@._V1_UX220_.jpg","Albert Austin":"https://m.media-amazon.com/images/M/MV5BOTRkYjA2MjYtMzNkOC00MTlhLWIxN2QtYzMwM2FjMjBlYTExXkEyXkFqcGc@._V1_UX220_.jpg","Aamir Khan":"https://m.media-amazon.com/images/M/MV5BMjAwMjk3NDUzN15BMl5BanBnXkFtZTcwNjI4MTY0NA@@._V1_UX220_.jpg","Nick Vallelonga":"https://m.media-amazon.com/images/M/MV5BYzIzNjY5OGItMGYzNS00OTc5LTkwNzAtMDkyMzBlN2VlNDcwXkEyXkFqcGc@._V1_UX220_.jpg","Paul Reiser":"https://m.media-amazon.com/images/M/MV5BMTQ1MjUwMjI4M15BMl5BanBnXkFtZTcwNzc0NTg3NA@@._V1_UX220_.jpg","Harriet Sansom Harris":"https://m.media-amazon.com/images/M/MV5BZjkxNzQ5NDUtYmNhMS00ZWVjLWFiZTgtZjAyN2M3MTJlYjA2XkEyXkFqcGc@._V1_UX220_.jpg","Jude Ciccolella":"https://m.media-amazon.com/images/M/MV5BYTFkYzlhMGQtZjYzYy00YmY0LTg3N2MtMDcwMTU0MzFjYjA0XkEyXkFqcGc@._V1_UX220_.jpg","Peter Capell":"https://m.media-amazon.com/images/M/MV5BODlhMDY0M2MtZWNiMC00MjA5LWJlNmEtMmM2YmI1NmFkZmQ0XkEyXkFqcGc@._V1_UX220_.jpg","Anna Vocino":"https://m.media-amazon.com/images/M/MV5BNjA5ZDU3M2EtNmI5ZS00NTAyLTlhZWUtM2Y2MmRiYjFlNjMwXkEyXkFqcGc@._V1_CR223,1,749,1123_.jpg","Kyōko Kagawa":"https://m.media-amazon.com/images/M/MV5BMjUwZWNlYWEtY2JjZS00MzdhLWJlNTgtNjkzMTFkYmM2NjA1XkEyXkFqcGc@._V1_UX220_.jpg","Keenan Wynn":"https://m.media-amazon.com/images/M/MV5BZjgxMDk3YTctYjJiMy00MTQ1LWE0ZmItMDIzMmRhNDYxZTVlXkEyXkFqcGc@._V1_UX220_.jpg","Tyrone Power":"https://m.media-amazon.com/images/M/MV5BZWVhNGVkMmYtMzcyZS00YzRlLTllZDItNDgzMDM4ODc3MjJhXkEyXkFqcGc@._V1_UX220_.jpg","Hank Mann":"https://m.media-amazon.com/images/M/MV5BNTY4OGYwZDktMzIwNi00ZTA0LWI0MGYtZTY4MmJhMjlkNDExXkEyXkFqcGc@._V1_UX220_.jpg","Tim Robbins":"https://m.media-amazon.com/images/M/MV5BMTI1OTYxNzAxOF5BMl5BanBnXkFtZTYwNTE5ODI4._V1_UX220_.jpg","William H. O\u0027Brien":"https://m.media-amazon.com/images/M/MV5BZWJlOTdhMjAtYjA2NS00NzMxLWE5NWUtNzYzNWUyMDNjNzE1XkEyXkFqcGc@._V1_UX220_.jpg","Raffaella Lebboroni":"","Olga Merediz":"https://m.media-amazon.com/images/M/MV5BNmU4MWQxMGMtNWM1Ni00YWRkLTg5YTQtMmI4ZDNkOGM4ZTg2XkEyXkFqcGc@._V1_UX220_.jpg","Jessica Chastain":"https://m.media-amazon.com/images/M/MV5BMTU1MDM5NjczOF5BMl5BanBnXkFtZTcwOTY2MDE4OA@@._V1_UX220_.jpg","Topher Grace":"https://m.media-amazon.com/images/M/MV5BMTc0MjM4OTg0Nl5BMl5BanBnXkFtZTcwNzQ1MDE3Nw@@._V1_UX220_.jpg","Nikki Cox":"https://m.media-amazon.com/images/M/MV5BMTQyMDE3Nzk3N15BMl5BanBnXkFtZTYwOTUzMzM1._V1_UX220_.jpg","Ada Nicodemou":"https://m.media-amazon.com/images/M/MV5BNDc1ODEyOTAxM15BMl5BanBnXkFtZTcwOTI1NTUwOA@@._V1_UX220_.jpg","Amber Tamblyn":"https://m.media-amazon.com/images/M/MV5BMjhiZjIyZmItMjAzOS00MmI1LWI4ODktZDQ3MzExYWVjM2I0XkEyXkFqcGc@._V1_UX220_.jpg","Lee Mi-mi":"https://m.media-amazon.com/images/M/MV5BNTdlYjExOTktZjU3OS00NTY0LWJhNWUtZGNmNTI0MDdjZjRkXkEyXkFqcGc@._V1_UX220_.jpg","Herbert Grönemeyer":"https://m.media-amazon.com/images/M/MV5BMjcxNzgyOTk5Nl5BMl5BanBnXkFtZTcwNDE4MDkxNA@@._V1_UX220_.jpg","Jennie Silfverhjelm":"","Jeremy Ball":"","Garrick Hagon":"https://m.media-amazon.com/images/M/MV5BMjA4Njk1ODY5OF5BMl5BanBnXkFtZTgwODcxNzAzMTE@._V1_UX220_.jpg","Otto Wernicke":"https://m.media-amazon.com/images/M/MV5BMjEwMDQ4MTgzMl5BMl5BanBnXkFtZTgwNzIzNzExMzE@._V1_UX220_.jpg","William Forsythe":"https://m.media-amazon.com/images/M/MV5BMTk4MTkxMTMwM15BMl5BanBnXkFtZTYwNzkyNDMz._V1_UX220_.jpg","Emil Sitka":"https://m.media-amazon.com/images/M/MV5BZjVlYzM4ZDMtZTk4ZS00NzBhLTgwYzgtZWM0Njc4ODA0ZmI3XkEyXkFqcGc@._V1_UX220_.jpg","Laura Williams":"https://m.media-amazon.com/images/M/MV5BODExMTY0ZjEtMmFkMy00NTYzLThhZWUtYWNiYWM4OTlmMjA1XkEyXkFqcGc@._V1_UX220_.jpg","Florence Pugh":"https://m.media-amazon.com/images/M/MV5BZmIxMTFkZTctYzhkZi00MmQ4LThhYzEtMmQwMGZjNzA5MDg0XkEyXkFqcGc@._V1_UX220_.jpg","Albert Hall":"https://m.media-amazon.com/images/M/MV5BMTgwOTY2Mjk3OF5BMl5BanBnXkFtZTYwNzYxMjgy._V1_UX220_.jpg","Anne Jackson":"https://m.media-amazon.com/images/M/MV5BMTg0Njg5MTEzOV5BMl5BanBnXkFtZTcwNDQ5NDE5Mw@@._V1_UX220_.jpg","John Ratzenberger":"https://m.media-amazon.com/images/M/MV5BZjg1MGJhMmEtZjNkMy00NDA2LWE5ZjgtZGY1OThjNDQyYWQ0XkEyXkFqcGc@._V1_UX220_.jpg","Fernando Sancho":"https://m.media-amazon.com/images/M/MV5BMDI5ZmJkZDQtYWEwZS00OGNiLTgxNjQtY2VlMjk2MzYzNmM5XkEyXkFqcGc@._V1_UX220_.jpg","Eijirō Tōno":"","Jean-Hugues Anglade":"https://m.media-amazon.com/images/M/MV5BMTczMDYwNDI3MF5BMl5BanBnXkFtZTcwOTE1MzM4OA@@._V1_UX220_.jpg","Christopher Masterson":"https://m.media-amazon.com/images/M/MV5BNzYwOTgwNjk5Ml5BMl5BanBnXkFtZTcwNzI2NTAyMg@@._V1_UX220_.jpg","Masao Mishima":"https://m.media-amazon.com/images/M/MV5BYWNkZjJhNDgtNjIxZS00MWRkLWEzZjQtZTBiOTI4N2YwZTliXkEyXkFqcGc@._V1_UX220_.jpg","Ingrid Bergman":"https://m.media-amazon.com/images/M/MV5BMjQyMTYxODQzMF5BMl5BanBnXkFtZTgwMDA1MTI2NDM@._V1_UX220_.jpg","Michael Badalucco":"https://m.media-amazon.com/images/M/MV5BY2IyOWU1YTEtNjk0OS00ZDgwLWI5YjAtM2ZlNTg2MDY5OGFjXkEyXkFqcGc@._V1_UX220_.jpg","Dick Miller":"https://m.media-amazon.com/images/M/MV5BMjAzNTkyMzY1NV5BMl5BanBnXkFtZTgwMDc1OTAzNzM@._V1_UX220_.jpg","Steve Buscemi":"https://m.media-amazon.com/images/M/MV5BODc0NTU3NDA4M15BMl5BanBnXkFtZTcwNDkxNzQxNA@@._V1_UX220_.jpg","Anthony Higgins":"https://m.media-amazon.com/images/M/MV5BNWY4M2ExY2EtZmYyOS00NzBiLTllNzUtYmU5YzM0OGZjYzhiXkEyXkFqcGc@._V1_UX220_.jpg","Jim Varney":"https://m.media-amazon.com/images/M/MV5BZTQ5MDdjMDAtNTU4YS00OWI3LWFlNDItYjk2ZTZhYTc2OGRiXkEyXkFqcGc@._V1_UX220_.jpg","Daniel Kaluuya":"https://m.media-amazon.com/images/M/MV5BOTk1MzgzOTg5OV5BMl5BanBnXkFtZTcwNDQ4NjMxOA@@._V1_UX220_.jpg","Vittorio Storaro":"https://m.media-amazon.com/images/M/MV5BMTU3NDkxMjEyNl5BMl5BanBnXkFtZTYwMDk2NjEz._V1_UX220_.jpg","Colleen Camp":"https://m.media-amazon.com/images/M/MV5BMTc4NzM2NTgyNV5BMl5BanBnXkFtZTcwNTMxNzcyMQ@@._V1_UX220_.jpg","Fred Clark":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Randy Pearlstein":"","Michael Fassbender":"https://m.media-amazon.com/images/M/MV5BMTk0NjM2MTE5M15BMl5BanBnXkFtZTcwODIxMzcyNw@@._V1_UX220_.jpg","Roman Coppola":"https://m.media-amazon.com/images/M/MV5BMTU2OTE2MDkzOF5BMl5BanBnXkFtZTYwOTgyMDgz._V1_UX220_.jpg","Philip Van Zandt":"https://m.media-amazon.com/images/M/MV5BYTI5M2IyNTMtMDE0NC00MzRlLTliMGMtNzc5MzkzYjI4ZDlmXkEyXkFqcGc@._V1_UX220_.jpg","Tutte Lemkow":"https://m.media-amazon.com/images/M/MV5BMTEwMDczNTY5MjReQTJeQWpwZ15BbWU3MDU0Mzc2MzQ@._V1_UX220_.jpg","Raymond Burr":"https://m.media-amazon.com/images/M/MV5BN2Q3NDIzMGUtZmRkZi00MWIwLTg2MjgtNTAxZjI1NWRlNWI5XkEyXkFqcGc@._V1_UX220_.jpg","Mike Jolly":"","John McConnell":"https://m.media-amazon.com/images/M/MV5BMTYwMTc0MjQwNF5BMl5BanBnXkFtZTgwNTc5NTIyNjM@._V1_UX220_.jpg","Ludger Pistor":"https://m.media-amazon.com/images/M/MV5BODk1ZmUzNGMtYzMxOS00NmUxLTkyZDEtNTEzMWZhZmJlNTU0XkEyXkFqcGc@._V1_CR19,1,1014,1521_.jpg","Tano Cimarosa":"https://m.media-amazon.com/images/M/MV5BMDA2YWE0MWQtNDViZC00YzViLTgwZDctNGRjYjJmNTIzMjBhXkEyXkFqcGc@._V1_UX220_.jpg","Nicola Di Pinto":"https://m.media-amazon.com/images/M/MV5BODUxOTUwODgyMF5BMl5BanBnXkFtZTgwNjQ2MTk2NjE@._V1_UX220_.jpg","Jeffrey DeMunn":"https://m.media-amazon.com/images/M/MV5BMTQ0Mjc3NDA1OV5BMl5BanBnXkFtZTcwMTg3MDEyOA@@._V1_UX220_.jpg","Ellen Widmann":"","John Davidson":"https://m.media-amazon.com/images/M/MV5BMTgzMDc4NDI5MF5BMl5BanBnXkFtZTcwODgzMzgwOA@@._V1_UX220_.jpg","Erich Redman":"https://m.media-amazon.com/images/M/MV5BOTY4ZTBmMWYtMDAwYS00OGU1LWE5MGMtZTUwMTVlNjRhZDFmXkEyXkFqcGc@._V1_UX220_.jpg","Edward Norton":"https://m.media-amazon.com/images/M/MV5BMTYwNjQ5MTI1NF5BMl5BanBnXkFtZTcwMzU5MTI2Mw@@._V1_UX220_.jpg","Mae Clarke":"https://m.media-amazon.com/images/M/MV5BOTcxZTYwMTUtNDYxNS00Y2E0LTg1ZTEtZWE2OTRmMDY2ZWNhXkEyXkFqcGc@._V1_UX220_.jpg","Julian Glover":"https://m.media-amazon.com/images/M/MV5BMjA4MDg3MjA2NV5BMl5BanBnXkFtZTcwNjAxNzczNA@@._V1_UX220_.jpg","Johan Rabaeus":"https://m.media-amazon.com/images/M/MV5BYjUwYWRhYjEtMjdjMS00OTc1LWIxOTktNGUzZWFjN2RkYzQ4XkEyXkFqcGc@._V1_UX220_.jpg","Ken Watanabe":"https://m.media-amazon.com/images/M/MV5BMTQzMTUzNjc4Nl5BMl5BanBnXkFtZTcwMTUyODU2Mw@@._V1_UX220_.jpg","Lee Van Cleef":"https://m.media-amazon.com/images/M/MV5BMTY0ODU1NjY5N15BMl5BanBnXkFtZTcwNTI0NzEyMw@@._V1_UX220_.jpg","Diane Keaton":"https://m.media-amazon.com/images/M/MV5BMTY5NDI5OTEyOF5BMl5BanBnXkFtZTgwMzU4NDI1NzM@._V1_UX220_.jpg","Yaphet Kotto":"https://m.media-amazon.com/images/M/MV5BMTM1NzU1NTQwOF5BMl5BanBnXkFtZTcwMzI4OTgwMw@@._V1_UX220_.jpg","Deirdre O\u0027Connell":"https://m.media-amazon.com/images/M/MV5BMTk0ODQ1NDI0Nl5BMl5BanBnXkFtZTcwMTQxMTQyOA@@._V1_UX220_.jpg","Shane Rimmer":"https://m.media-amazon.com/images/M/MV5BMTkyMDMwNjUxM15BMl5BanBnXkFtZTcwMTM1MDcxOA@@._V1_UX220_.jpg","F. Murray Abraham":"https://m.media-amazon.com/images/M/MV5BYjUxMDFjMTUtNGJjYy00ZGFhLWEyZGYtZTg1NjdjMWU0NmY4XkEyXkFqcGc@._V1_UX220_.jpg","Rita Cadillac":"https://m.media-amazon.com/images/M/MV5BMTI0NDYwNTQ0Ml5BMl5BanBnXkFtZTYwOTU2ODg2._V1_UX220_.jpg","Austin Butler":"https://m.media-amazon.com/images/M/MV5BYWI2MTc5YmUtMDgyOC00ZjE5LTg5MWYtMTYzNDRlOWI4OTAyXkEyXkFqcGc@._V1_UX220_.jpg","Louise Lasser":"https://m.media-amazon.com/images/M/MV5BZmNlNTUwMjMtOTQ1Zi00MDBhLTg2ZjYtZDIzYTZhMDBkODkyXkEyXkFqcGc@._V1_UX220_.jpg","Kofi Siriboe":"https://m.media-amazon.com/images/M/MV5BMjQyNzIzNDIwMF5BMl5BanBnXkFtZTgwODIzOTQ4NjE@._V1_UX220_.jpg","Colette Hiller":"https://m.media-amazon.com/images/M/MV5BMTExMjE2ODE4MDJeQTJeQWpwZ15BbWU2MDQwNTQ2Nw@@._V1_UX220_.jpg","Leland Orser":"https://m.media-amazon.com/images/M/MV5BMTc4MzU2NTUyNl5BMl5BanBnXkFtZTgwMzk5ODAzNzM@._V1_UX220_.jpg","Aleksei Kravchenko":"https://m.media-amazon.com/images/M/MV5BMjIyODk0OTIzMF5BMl5BanBnXkFtZTgwNTM4MTI2MTE@._V1_UX220_.jpg","Mike Starr":"https://m.media-amazon.com/images/M/MV5BMTQ0MTg2OTY0NF5BMl5BanBnXkFtZTgwNjAzODA1NTE@._V1_UX220_.jpg","Clive Revill":"https://m.media-amazon.com/images/M/MV5BMTM0ODEwODI0N15BMl5BanBnXkFtZTcwNDMwODYxOA@@._V1_UX220_.jpg","Milan Karpíšek":"https://m.media-amazon.com/images/M/MV5BMDdlNWI2YjMtZjQ4ZS00Y2U2LWE3YmMtZmYyZWY4NTkyMDg2XkEyXkFqcGc@._V1_UX220_.jpg","Morgan Freeman":"https://m.media-amazon.com/images/M/MV5BNzExODU5YjktYmJlZC00YzllLWE0MWEtZTBlYmZkMGM0MTExXkEyXkFqcGc@._V1_UX220_.jpg","Morgane Polanski":"https://m.media-amazon.com/images/M/MV5BMjU2NzEyMzg1NV5BMl5BanBnXkFtZTgwMDk2NTc1MzE@._V1_UX220_.jpg","Simonetta Stefanelli":"https://m.media-amazon.com/images/M/MV5BMTQ2NjYxNzYxMl5BMl5BanBnXkFtZTcwMDA4NzkxOA@@._V1_UX220_.jpg","Michel Gomes":"https://m.media-amazon.com/images/M/MV5BODZkMTI3ZjctMGJiMi00NDc5LWJiMmUtOTdiMGEwMjMwMDAyXkEyXkFqcGc@._V1_UX220_.jpg","Donald Wolfit":"https://m.media-amazon.com/images/M/MV5BMjAyNDgwNjYzNV5BMl5BanBnXkFtZTcwNzE2NzcwOA@@._V1_UX220_.jpg","Lloyd Ingraham":"https://m.media-amazon.com/images/M/MV5BNTBkM2ZhZTMtZjM3Yy00NTU0LTk1ODAtOTY3NTFlYmEzNmNiXkEyXkFqcGc@._V1_UX220_.jpg","Grace Kelly":"https://m.media-amazon.com/images/M/MV5BMGU3YzE0YWUtYzlkMy00MmNmLThjM2UtNTEzY2RmNmM5NjU1XkEyXkFqcGc@._V1_UX220_.jpg","Almira Sessions":"https://m.media-amazon.com/images/M/MV5BMWJjMzlhNmYtZGYyOC00NTE5LWI0NzctZmQ5NWYzMjU4YWQ2XkEyXkFqcGc@._V1_UX220_.jpg","Courtney Gains":"https://m.media-amazon.com/images/M/MV5BMTYwMjEwOTI5OV5BMl5BanBnXkFtZTgwOTQ0OTkyMzI@._V1_UX220_.jpg","Movies and shows to celebrate the holiday season":"","Bastian Trost":"https://m.media-amazon.com/images/M/MV5BMTIxMTIzNjU5Ml5BMl5BanBnXkFtZTYwMzI0Njgy._V1_UX220_.jpg","Edison Chen":"https://m.media-amazon.com/images/M/MV5BMTI4ODA3ODkwOV5BMl5BanBnXkFtZTcwNTUzODIzMQ@@._V1_UX220_.jpg","Leandro Firmino":"https://m.media-amazon.com/images/M/MV5BMTQ5MjM3ODIyM15BMl5BanBnXkFtZTcwNTMzNDY3Mw@@._V1_UX220_.jpg","Giuliana Lojodice":"","Joey King":"https://m.media-amazon.com/images/M/MV5BMzU2ZDIxMWItOGY1NS00NTAyLWE5NTctMTNiNTExOTA1MzRjXkEyXkFqcGc@._V1_CR1596,132,774,1160_.jpg","Patricia Clarkson":"https://m.media-amazon.com/images/M/MV5BMTgyMjI2MjY1NV5BMl5BanBnXkFtZTcwODUyNjkxMw@@._V1_UX220_.jpg","Ian Holm":"","Russell Crowe":"https://m.media-amazon.com/images/M/MV5BMTQyMTExNTMxOF5BMl5BanBnXkFtZTcwNDg1NzkzNw@@._V1_UX220_.jpg","Lurene Tuttle":"https://m.media-amazon.com/images/M/MV5BMjAxNzcyMzkzMV5BMl5BanBnXkFtZTcwOTE4OTQzOA@@._V1_UX220_.jpg","Tip Tipping":"https://m.media-amazon.com/images/M/MV5BZDgxOWY1ZmYtODE1ZS00Y2Q0LWE4YmMtMzcxMjkyMWM3NjY3XkEyXkFqcGc@._V1_UX220_.jpg","Hubertus Bengsch":"","Henry Jones":"https://m.media-amazon.com/images/M/MV5BMTU4MDE4Mjk5NF5BMl5BanBnXkFtZTcwMTY3MjYxOA@@._V1_UX220_.jpg","Frank O\u0027Connor":"https://m.media-amazon.com/images/M/MV5BNTdkODk2NGUtMzQ4Yy00ZTBhLWE5MmEtZDU1ZjAwOGQ2Njc0XkEyXkFqcGc@._V1_UX220_.jpg","Doug Hutchison":"https://m.media-amazon.com/images/M/MV5BMTc0NzkwNTY1N15BMl5BanBnXkFtZTcwOTkzNDcwMg@@._V1_UX220_.jpg","Amer El-Erwadi":"https://m.media-amazon.com/images/M/MV5BN2JiZGMzMjItMjcwYi00YWYzLWExZDYtZDZmMjM1ZmJlZDIwXkEyXkFqcGc@._V1_UX220_.jpg","Francis Compton":"https://m.media-amazon.com/images/M/MV5BOWQzMzBiNTItYzZkNi00OTBjLTgxNDAtMDc0YmNiZDZiMzVhXkEyXkFqcGc@._V1_UX220_.jpg","Sachio Sakai":"","Giannina Facio":"https://m.media-amazon.com/images/M/MV5BMTU4OTE3OTg3MF5BMl5BanBnXkFtZTYwMzU4Mzcz._V1_UX220_.jpg","Øyvind Hagen-Traberg":"","David Bailie":"https://m.media-amazon.com/images/M/MV5BYjk2MjQ5ODQtNTlmOS00NDZlLWEzZjItMWY5OGYyOTdhZTBhXkEyXkFqcGc@._V1_UX220_.jpg","Arnold Schwarzenegger":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Cástulo Guerra":"https://m.media-amazon.com/images/M/MV5BMjE5NTUxNzc2MV5BMl5BanBnXkFtZTcwNTQzODEzMQ@@._V1_UX220_.jpg","Erik von Detten":"https://m.media-amazon.com/images/M/MV5BMjAzMzMxOTgxMl5BMl5BanBnXkFtZTcwOTUzMjkyMQ@@._V1_UX220_.jpg","Michael Sheard":"https://m.media-amazon.com/images/M/MV5BMTAxNTUwODk5MjVeQTJeQWpwZ15BbWU3MDEyNzM5MTg@._V1_UX220_.jpg","Jock Stein":"https://m.media-amazon.com/images/M/MV5BNGQ1ZmNlYzctNzcxZC00MDQ2LWE3YTAtNTE1ZDEzODk1MTVhXkEyXkFqcGc@._V1_UX220_.jpg","Charles Scorsese":"https://m.media-amazon.com/images/M/MV5BMTcyNDA4Nzk3N15BMl5BanBnXkFtZTcwNDYzMjMxMw@@._V1_UX220_.jpg","Oh Dal-su":"https://m.media-amazon.com/images/M/MV5BMjE3Nzg1NjUwOF5BMl5BanBnXkFtZTgwMzUzMTE0MjE@._V1_UX220_.jpg","Julie Dreyfus":"https://m.media-amazon.com/images/M/MV5BMTc0ODg5MTUwMF5BMl5BanBnXkFtZTYwOTc5MDU1._V1_UX220_.jpg","Anne Hathaway":"https://m.media-amazon.com/images/M/MV5BYWQ5MzViNjUtODdmMi00MjYxLTg0OTItM2NkOTg1YzFjYjMxXkEyXkFqcGc@._V1_CR427,126,1366,2049_.jpg","Guy Pearce":"https://m.media-amazon.com/images/M/MV5BMTgyNzc2NzY3Nl5BMl5BanBnXkFtZTgwNTMzMzAwMjE@._V1_UX220_.jpg","Eva Marie Saint":"https://m.media-amazon.com/images/M/MV5BYWE4ZDMyN2UtNjdlMC00YzcyLWIxMTItMmVjYjFlNWFkY2UyXkEyXkFqcGc@._V1_UX220_.jpg","Torin Thatcher":"https://m.media-amazon.com/images/M/MV5BMjgzMjc0MjMtMzU3YS00MzQwLTkzMGItMzJiYTZjYzUyZmE1XkEyXkFqcGc@._V1_UX220_.jpg","Grégoire Oestermann":"https://m.media-amazon.com/images/M/MV5BNTYxZmU5ZjItOTgwMi00MzE0LTgwMWMtNjU3ODY0MjM5ZmZlXkEyXkFqcGc@._V1_UX220_.jpg","Jim Carrey":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Jennifer Connelly":"https://m.media-amazon.com/images/M/MV5BNGMwYmU3MTAtYjcyOC00NGMzLTgzYzItMTc4YzQwNzNhYjRmXkEyXkFqcGc@._V1_UX220_.jpg","Charles Sullivan":"https://m.media-amazon.com/images/M/MV5BMGQxMWQ3YjktNTkxOS00YjIyLWEzZTMtNTAyODAzY2JkMzlkXkEyXkFqcGc@._V1_UX220_.jpg","Tsutomu Yamazaki":"https://m.media-amazon.com/images/M/MV5BOWQ2OWMyZjktY2UwZi00Njg2LThlZDEtODI5YWQxZjAxNzNkXkEyXkFqcGc@._V1_UX220_.jpg","David Lee Smith":"https://m.media-amazon.com/images/M/MV5BMTc1MDQwODYwNF5BMl5BanBnXkFtZTcwMDU4NzAzMQ@@._V1_UX220_.jpg","Amerigo Fontani":"https://m.media-amazon.com/images/M/MV5BMjM1ODMzMTgwMV5BMl5BanBnXkFtZTgwNjkzODUzNzE@._V1_UX220_.jpg","Richmond Arquette":"https://m.media-amazon.com/images/M/MV5BMjM1NDgxOTQwM15BMl5BanBnXkFtZTgwNzEyNjg4MDE@._V1_UX220_.jpg","Paul McCrane":"https://m.media-amazon.com/images/M/MV5BMTI2Mjc1NzExN15BMl5BanBnXkFtZTYwNjUzMzQz._V1_UX220_.jpg","Rudy Bond":"https://m.media-amazon.com/images/M/MV5BZDNlZWQzOTQtZTAxNy00NjUxLWIzN2MtMDVlN2RlMzNlYzY0XkEyXkFqcGc@._V1_UX220_.jpg","Marcel Dalio":"https://m.media-amazon.com/images/M/MV5BMjIyODk3OTIyOF5BMl5BanBnXkFtZTcwNDMwMjgwOA@@._V1_UX220_.jpg","Ellen Greene":"https://m.media-amazon.com/images/M/MV5BODdhYTNhNDQtZDM2My00MjkwLWJlNTItZjNhNzYyMGJjM2U1XkEyXkFqcGc@._V1_UX220_.jpg","Roberta Lena":"https://m.media-amazon.com/images/M/MV5BMTU3ODcwNGItMzFkOS00ZmI1LWIyY2YtYWEwZmI5YTNhNGRjXkEyXkFqcGc@._V1_UX220_.jpg","Giustino Durano":"","Conrado San Martín":"https://m.media-amazon.com/images/M/MV5BMWJmMDkwZDctNGYyYy00ZjZlLWE0MmQtZDVjYzhlNDNjM2YyXkEyXkFqcGc@._V1_UX220_.jpg","Ken Yasuda":"https://m.media-amazon.com/images/M/MV5BMjAxMDA2NDA5OF5BMl5BanBnXkFtZTgwNzA0NDE2MjE@._V1_UX220_.jpg","Hugh Jackman":"https://m.media-amazon.com/images/M/MV5BNDExMzIzNjk3Nl5BMl5BanBnXkFtZTcwOTE4NDU5OA@@._V1_UX220_.jpg","Jodie Foster":"https://m.media-amazon.com/images/M/MV5BMTM3MjgyOTQwNF5BMl5BanBnXkFtZTcwMDczMzEwNA@@._V1_UX220_.jpg","Mahershala Ali":"https://m.media-amazon.com/images/M/MV5BMzBhZTM4ZTMtYzYwMi00ZGQwLTljNDEtZTVlNjYwYTZiODEzXkEyXkFqcGc@._V1_UX220_.jpg","Helena Cihelníková":"","Max Kasch":"https://m.media-amazon.com/images/M/MV5BMTczMjcyNDY1OV5BMl5BanBnXkFtZTYwNTUxNzY3._V1_UX220_.jpg","Frank Puglia":"https://m.media-amazon.com/images/M/MV5BNjAxNmNlZGUtMDZiZi00NzZjLWI1ZDgtNmRkMGQ0YTYwZTJlXkEyXkFqcGc@._V1_UX220_.jpg","David Cross":"https://m.media-amazon.com/images/M/MV5BMTMzMzgwOTI1N15BMl5BanBnXkFtZTcwNTg5ODk2Mw@@._V1_UX220_.jpg","François Bureloup":"","Crispin Freeman":"https://m.media-amazon.com/images/M/MV5BMjI1Mzg3Mzg0OV5BMl5BanBnXkFtZTcwNjEyNzQwOA@@._V1_UX220_.jpg","Jack Thibeau":"https://m.media-amazon.com/images/M/MV5BZWI3NTY2YzktNTdlMC00NGE5LWIzMjgtZWMzNzhhZDRmM2Q1XkEyXkFqcGc@._V1_UX220_.jpg","Jean Hagen":"https://m.media-amazon.com/images/M/MV5BMjA5MjMwMjQxNV5BMl5BanBnXkFtZTcwMjY2MzYwOA@@._V1_UX220_.jpg","Carrie Louise Putrello":"","Ron Perkins":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Seán McGinley":"https://m.media-amazon.com/images/M/MV5BNjJjYjlhZTktMzk4MC00ZGYyLWEyMTYtODUwMzJiNjg2ZTllXkEyXkFqcGc@._V1_CR782,63,699,1049_.jpg","Ted Knight":"https://m.media-amazon.com/images/M/MV5BMTY2NTczNTQ0M15BMl5BanBnXkFtZTcwNTkyMzYwOA@@._V1_UX220_.jpg","Henry Daniell":"https://m.media-amazon.com/images/M/MV5BMTYxNDk5NzQ1OF5BMl5BanBnXkFtZTcwNTg5MjgwOA@@._V1_UX220_.jpg","Alec Guinness":"https://m.media-amazon.com/images/M/MV5BMTUyMjgzMjczOF5BMl5BanBnXkFtZTgwNzcyMzQyNDM@._V1_UX220_.jpg","Billy Zane":"https://m.media-amazon.com/images/M/MV5BMTI5NzA2NTE0NF5BMl5BanBnXkFtZTcwNzAxMTUxMw@@._V1_UX220_.jpg","Zora Kerova":"https://m.media-amazon.com/images/M/MV5BMjM1OGY4ZmMtODM2Ni00YWE1LThmY2UtMWQ1NzQwZTJlMTQ4XkEyXkFqcGc@._V1_UX220_.jpg","Stephen Baldwin":"https://m.media-amazon.com/images/M/MV5BMTIyOTA4OTc5MF5BMl5BanBnXkFtZTcwOTQ3ODE5MQ@@._V1_UX220_.jpg","Masahiko Nishimura":"https://m.media-amazon.com/images/M/MV5BM2QwNDFlYWItOGFmMy00ZmUyLTkzNGItNjIyZWZhNmFkYWE3XkEyXkFqcGc@._V1_UX220_.jpg","George Lynn":"https://m.media-amazon.com/images/M/MV5BNTIzNjMyOTU0Nl5BMl5BanBnXkFtZTYwNTEwMjky._V1_UX220_.jpg","Ian Wolfe":"","Vito Scotti":"https://m.media-amazon.com/images/M/MV5BMTY4MzMwOTU3Ml5BMl5BanBnXkFtZTcwNTE0MzkxOA@@._V1_UX220_.jpg","David Steen":"https://m.media-amazon.com/images/M/MV5BYmVlOTUyOGQtMTU4NC00ZGQ2LWIzY2UtOGUxNTRhMjQ1YTEyXkEyXkFqcGc@._V1_UX220_.jpg","Sean Bean":"https://m.media-amazon.com/images/M/MV5BMTkzMzc4MDk5OF5BMl5BanBnXkFtZTcwODg3MjUxNw@@._V1_UX220_.jpg","Choi Min-sik":"https://m.media-amazon.com/images/M/MV5BYTFjZDU0MzUtZTg4Ny00YmQ5LTk0NmYtZDFhYjliNzUyMjFlXkEyXkFqcGc@._V1_UX220_.jpg","Mel Gibson":"https://m.media-amazon.com/images/M/MV5BNTUzOTMwNTM0OV5BMl5BanBnXkFtZTcwNDQwMTUxMw@@._V1_UX220_.jpg","Tracey Walter":"https://m.media-amazon.com/images/M/MV5BOTQ4NGE4MDAtZmJjYS00ZGJkLWIyZTEtYjMyYmU4MDk3OTYwXkEyXkFqcGc@._V1_UX220_.jpg","Jodi Bianca Wise":"https://m.media-amazon.com/images/M/MV5BZGZhODU3ODYtMThmMC00MGI3LTg0ZTAtZjZiYTY0NjE1OWMzXkEyXkFqcGc@._V1_CR140,1,1985,2978_.jpg","Daniel Kash":"https://m.media-amazon.com/images/M/MV5BNTE0NGIzNzEtMWJjNC00ZDFjLWJjOTItMDBhMjc4YWI5MzA1XkEyXkFqcGc@._V1_CR600,1,2399,3599_.jpg","John Rand":"https://m.media-amazon.com/images/M/MV5BMTQxOTc1MzQ3Nl5BMl5BanBnXkFtZTYwMTMzNDk3._V1_UX220_.jpg","Ronan Vibert":"https://m.media-amazon.com/images/M/MV5BNjg5MTQ4MGMtMjNhOS00N2M3LWIxYTQtNmQ5MTNlMGZjZjE0XkEyXkFqcGc@._V1_UX220_.jpg","Ray Liotta":"https://m.media-amazon.com/images/M/MV5BMTU3NzM5MjUwMF5BMl5BanBnXkFtZTYwNDM2NDky._V1_UX220_.jpg","Audrey Fleurot":"https://m.media-amazon.com/images/M/MV5BMTYzNjA3ODAyOF5BMl5BanBnXkFtZTcwMTMwMDYxNw@@._V1_UX220_.jpg","Amandla Stenberg":"https://m.media-amazon.com/images/M/MV5BOWEwZDNiNjAtMjJkZi00MmMzLTgxNGQtOTVjOWVlNzc4NzEyXkEyXkFqcGc@._V1_UX220_.jpg","Ralph Meeker":"https://m.media-amazon.com/images/M/MV5BNDUyMTg5MjA2MF5BMl5BanBnXkFtZTcwNzUxMjMxOA@@._V1_UX220_.jpg","Nathan Fillion":"https://m.media-amazon.com/images/M/MV5BYmNjNzQ3NTAtNjgzOS00MjI4LTk5ZmMtMWU2MDAwN2U3N2YxXkEyXkFqcGc@._V1_UX220_.jpg","Joe Pantoliano":"https://m.media-amazon.com/images/M/MV5BNWI1ZmMyZTgtYWVlNy00YWFmLTkyYWEtOWQ2Njc4OGRlZTdmXkEyXkFqcGc@._V1_UX220_.jpg","Zazie Beetz":"https://m.media-amazon.com/images/M/MV5BMDdlNjNkZTAtNWQ0Ny00ZDdiLWJlM2EtYzYxMjMyY2U2MjgxXkEyXkFqcGc@._V1_CR119,0,666,999_.jpg","Martin Boserup":"","Mews Small":"https://m.media-amazon.com/images/M/MV5BMTIwYThhNzktMGQxYS00YjJhLTg4YzEtNzRiNGEzYTMzNjFlXkEyXkFqcGc@._V1_UX220_.jpg","Bruce Cohen":"https://m.media-amazon.com/images/M/MV5BMjk2NjIwMjE1OF5BMl5BanBnXkFtZTgwMTAyMDA3MTE@._V1_UX220_.jpg","Raymond Bailey":"https://m.media-amazon.com/images/M/MV5BMTQzNzYyOTI1OV5BMl5BanBnXkFtZTcwOTQ1NTUxOA@@._V1_UX220_.jpg","Omid Djalili":"https://m.media-amazon.com/images/M/MV5BNTM1NDQyOGEtZTY4Ni00OTIzLTgwNGEtNTI3YzZlZWQwMzdkXkEyXkFqcGc@._V1_UX220_.jpg","Scott Glenn":"https://m.media-amazon.com/images/M/MV5BMTU3NzAwMzE1OF5BMl5BanBnXkFtZTYwMjkzOTY0._V1_UX220_.jpg","Morgana King":"https://m.media-amazon.com/images/M/MV5BODg5OTAxNDQzMl5BMl5BanBnXkFtZTgwOTM3ODIxNjM@._V1_UX220_.jpg","Jason Marin":"https://m.media-amazon.com/images/M/MV5BY2JjOGRkZjItNzZkOS00YTdjLWE3ZGEtOGQ0ZjYxYTMyY2U0XkEyXkFqcGc@._V1_UX220_.jpg","Ji Dae-han":"https://m.media-amazon.com/images/M/MV5BYWFkYWE0N2YtOWZkMy00MmJkLWFiNjMtY2NjOWZiYmRjNTkxXkEyXkFqcGc@._V1_UX220_.jpg","Jaime Camil":"https://m.media-amazon.com/images/M/MV5BMjA0OTM1MjA1M15BMl5BanBnXkFtZTcwMzc0MzY1Mw@@._V1_UX220_.jpg","James B. Harris":"https://m.media-amazon.com/images/M/MV5BZmM4YjgzNTgtZjc5Yy00NTJhLTg2YTgtYzVlOTU0MDdiNDIzXkEyXkFqcGc@._V1_UX220_.jpg","Allison Janney":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Robert Harper":"https://m.media-amazon.com/images/M/MV5BMjEwNDgzODE0Ml5BMl5BanBnXkFtZTcwMjUwMzcyMQ@@._V1_UX220_.jpg","Paul Stewart":"https://m.media-amazon.com/images/M/MV5BMTgwMjUyMjU5OV5BMl5BanBnXkFtZTcwMjM5NDYwOA@@._V1_UX220_.jpg","Paulette Goddard":"https://m.media-amazon.com/images/M/MV5BY2NlNGYyODUtZGJiZi00YmUxLTlhM2MtYjI3NjgzZDZhNGJhXkEyXkFqcGc@._V1_UX220_.jpg","Ray Walker":"https://m.media-amazon.com/images/M/MV5BYTVlMGJlM2YtYWJlOC00MWI3LTllZmYtYWYzNGE3NGMyOTAzXkEyXkFqcGc@._V1_UX220_.jpg","Choi Woo-shik":"https://m.media-amazon.com/images/M/MV5BOGJhMDkyNjctMGM3MS00MDIzLWIxNTQtODIzYzI0MTQxZTljXkEyXkFqcGc@._V1_UX220_.jpg","Rita Moreno":"https://m.media-amazon.com/images/M/MV5BMTkyMzI4ODExM15BMl5BanBnXkFtZTcwNjkzNDEzNw@@._V1_UX220_.jpg","Billy Dee Williams":"https://m.media-amazon.com/images/M/MV5BNDI4MDQ2NTUzNV5BMl5BanBnXkFtZTYwNjA4NzUz._V1_UX220_.jpg","Creighton Hale":"https://m.media-amazon.com/images/M/MV5BZTdlYzU3MjktZmYzNi00NzJkLWI1ZWMtZjA0MjVhMmQ1NmMzXkEyXkFqcGc@._V1_UX220_.jpg","Timothy Carey":"https://m.media-amazon.com/images/M/MV5BMTUxMTgyMzk1Nl5BMl5BanBnXkFtZTcwOTkwNDQzMQ@@._V1_UX220_.jpg","J. Robert Spencer":"https://m.media-amazon.com/images/M/MV5BZTllY2NmZmItNjlmMC00ZTZkLWE4NDYtZTgxOGViM2I0MmI4XkEyXkFqcGc@._V1_UX220_.jpg","Joe Turkel":"https://m.media-amazon.com/images/M/MV5BMTM0Njk5MTk4Ml5BMl5BanBnXkFtZTcwODk4NDIwNA@@._V1_UX220_.jpg","Jakob Højlev Jørgensen":"https://m.media-amazon.com/images/M/MV5BNTE3ZWZiZmQtOTVmZi00MmMzLTgzYzYtYTk1MGI5NDI0YjRlXkEyXkFqcGc@._V1_UX220_.jpg","Robert Wahlberg":"https://m.media-amazon.com/images/M/MV5BMTU0MTQ4OTMyMV5BMl5BanBnXkFtZTcwMTQxOTY1NA@@._V1_UX220_.jpg","Harry Fowler":"https://m.media-amazon.com/images/M/MV5BYjUyOWE5M2UtYTM4OS00YjE5LThkZjktZjVmOTA2ZTlhNjFmXkEyXkFqcGc@._V1_UX220_.jpg","Omi Vaidya":"https://m.media-amazon.com/images/M/MV5BNjE2MjYzMjg0NV5BMl5BanBnXkFtZTcwMTYwNzMxOA@@._V1_UX220_.jpg","Lawrence Tierney":"https://m.media-amazon.com/images/M/MV5BMTgxNDI2MDY3NF5BMl5BanBnXkFtZTcwOTM1NzQyOA@@._V1_UX220_.jpg","Yoshio Inaba":"https://m.media-amazon.com/images/M/MV5BZGY3YTRmYjktNzA5MS00MjM2LWFhYjctZTE5MmMwN2Y5MTk4XkEyXkFqcGc@._V1_UX220_.jpg","Joel McCrary":"https://m.media-amazon.com/images/M/MV5BNTY0MjgyMzgtY2U2OS00NDM2LTk4NTktMzI5OWFjZTc4NDNlXkEyXkFqcGc@._V1_UX220_.jpg","Miles Teller":"https://m.media-amazon.com/images/M/MV5BNWI3YWY1NWQtNDVhMy00ZWE1LWI2MzUtOTczNTg5MTllZmNjXkEyXkFqcGc@._V1_UX220_.jpg","Robert Parrish":"https://m.media-amazon.com/images/M/MV5BNDYwYWQxZGQtZmExMC00MjYzLWI0MDEtZGMwYzE5NGY1N2U2XkEyXkFqcGc@._V1_UX220_.jpg","Sean Gullette":"https://m.media-amazon.com/images/M/MV5BMDM4YWQ0ZTUtNmZhNC00OGUwLWI5NmQtOTU0NTBiMDg1NDcyXkEyXkFqcGc@._V1_CR158,98,2025,3038_.jpg","Harry Northup":"https://m.media-amazon.com/images/M/MV5BMTIzNTE1ODQ5MV5BMl5BanBnXkFtZTcwMTcwNzMzMQ@@._V1_UX220_.jpg","James Harvey Ward":"https://m.media-amazon.com/images/M/MV5BZWRkYzdhMTMtNjA2ZC00ZWJlLTk1MDItYzcyNGQ3MWUwM2I0XkEyXkFqcGc@._V1_UX220_.jpg","Lake Bell":"https://m.media-amazon.com/images/M/MV5BZGRiMjk4MGQtNWMyNS00MTMzLTg1M2MtNjFhOWMxM2IyM2ZlXkEyXkFqcGc@._V1_UX220_.jpg","Pat Flaherty":"https://m.media-amazon.com/images/M/MV5BMTcwMjY2NjY0NV5BMl5BanBnXkFtZTYwODQzMzky._V1_UX220_.jpg","Kaoru Kobayashi":"https://m.media-amazon.com/images/M/MV5BMjA0MTI2MzQ1Ml5BMl5BanBnXkFtZTcwODcxMTA3Nw@@._V1_UX220_.jpg","Dan Green":"https://m.media-amazon.com/images/M/MV5BZWFmNmQ1MzktZmUzMC00YWUxLTlkNDYtMTkwYTAzNjVmMTE1XkEyXkFqcGc@._V1_UX220_.jpg","Thomas Thieme":"","Julian Arahanga":"https://m.media-amazon.com/images/M/MV5BZDA0MjQ4MTgtN2M0My00YTVmLTgxODYtMzg0ZjIwZjE1OTNkXkEyXkFqcGc@._V1_CR1,3,1063,1595_.jpg","Joseph Gordon-Levitt":"https://m.media-amazon.com/images/M/MV5BMTY3NTk0NDI3Ml5BMl5BanBnXkFtZTgwNDA3NjY0MjE@._V1_UX220_.jpg","Roberto Benigni":"https://m.media-amazon.com/images/M/MV5BMTUwMzI1Nzg5NF5BMl5BanBnXkFtZTYwODU5NjYz._V1_UX220_.jpg","Cheech Marin":"https://m.media-amazon.com/images/M/MV5BMTQyODU1ODEzOF5BMl5BanBnXkFtZTYwMzkwODY1._V1_UX220_.jpg","Michael Caine":"https://m.media-amazon.com/images/M/MV5BMjAwNzIwNTQ4Ml5BMl5BanBnXkFtZTYwMzE1MTUz._V1_UX220_.jpg","Masaki Terasoma":"","Bryan Callen":"https://m.media-amazon.com/images/M/MV5BNzQzNWUyYmEtNDZmNC00NGZlLTliZDgtYjhkZWZmOTY0MjUyXkEyXkFqcGc@._V1_UX220_.jpg","Emily Hahn":"https://m.media-amazon.com/images/M/MV5BMzYyYTdhMjQtYTVkNy00NmI3LWEzODUtNmFlOTYyYWYzZjUwXkEyXkFqcGc@._V1_UX220_.jpg","Francesca De Sapio":"https://m.media-amazon.com/images/M/MV5BNzFkZWE5N2QtMzQwNS00ZTNhLTkzMWYtMDNjNzllNzllMWIyXkEyXkFqcGc@._V1_UX220_.jpg","Jeong E-suh":"https://m.media-amazon.com/images/M/MV5BOTE3NjY1MjQtY2FlNS00NTA1LTgwZDQtMjdhYzRlNDdjMmFiXkEyXkFqcGc@._V1_UX220_.jpg","Christine Estabrook":"https://m.media-amazon.com/images/M/MV5BYTczODNlNTctOTU1ZC00MmFjLWI0ZDItODczOTNmMWEzY2RhXkEyXkFqcGc@._V1_UX220_.jpg","Taylor Geare":"https://m.media-amazon.com/images/M/MV5BNTBjMDgyMDgtMjE5Yi00OTExLWIwYjQtOTllNGU5ZDI4YzdhXkEyXkFqcGc@._V1_CR152,155,1816,2725_.jpg","Takako Fuji":"https://m.media-amazon.com/images/M/MV5BMzMxNzEwOTg4NV5BMl5BanBnXkFtZTcwNDAxMTQyOA@@._V1_UX220_.jpg","Yôji Matsuda":"https://m.media-amazon.com/images/M/MV5BNjAxZjNmNTUtYTE4Mi00MGYxLTliMzctYmMzNzZjNDVmMGRiXkEyXkFqcGc@._V1_UX220_.jpg","Endre Hules":"https://m.media-amazon.com/images/M/MV5BM2RjODZiZjUtODQzNi00Njk3LWFlZjUtNDhiOWVhNzQ5ZGM3XkEyXkFqcGc@._V1_UX220_.jpg","Joachim Bernhard":"https://m.media-amazon.com/images/M/MV5BMjIyMTcyMzM4N15BMl5BanBnXkFtZTcwMTg0MTkzNQ@@._V1_UX220_.jpg","Javed Jaffrey":"https://m.media-amazon.com/images/M/MV5BMTRjZmZlZDctYTBkNy00ZjcwLWFiZWMtYWNjMmJiMDY2YWQ2XkEyXkFqcGc@._V1_UX220_.jpg","Carrie-Anne Moss":"https://m.media-amazon.com/images/M/MV5BMTYxMjgwNzEwOF5BMl5BanBnXkFtZTcwNTQ0NzI5Ng@@._V1_UX220_.jpg","Thomas Kretschmann":"https://m.media-amazon.com/images/M/MV5BMTY1Njc5MzE1OF5BMl5BanBnXkFtZTcwMTc1NDM4Nw@@._V1_UX220_.jpg","Aleksey Kravchenko":"https://m.media-amazon.com/images/M/MV5BMjIyODk0OTIzMF5BMl5BanBnXkFtZTgwNTM4MTI2MTE@._V1_UX220_.jpg","Herbert Knaup":"https://m.media-amazon.com/images/M/MV5BZGM2Y2M2ODMtMWNmYS00M2E4LWFmMzEtOWViMmJiYmU4MjI1XkEyXkFqcGc@._V1_UX220_.jpg","Yō Ōizumi":"https://m.media-amazon.com/images/M/MV5BMjljMWI2YzktYjRiZS00ZGFlLThhOTUtZWM3NTA3MjBhNzQ1XkEyXkFqcGc@._V1_UX220_.jpg","Ned Bellamy":"https://m.media-amazon.com/images/M/MV5BMjAwNzc1NjM0OF5BMl5BanBnXkFtZTcwMTU2NzYzMQ@@._V1_UX220_.jpg","Thomas Bo Larsen":"https://m.media-amazon.com/images/M/MV5BMTYyODM1NjAxMV5BMl5BanBnXkFtZTcwMzkwNTM4Nw@@._V1_UX220_.jpg","Nicolas Cage":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Karel Effa":"https://m.media-amazon.com/images/M/MV5BMjRmNTEzMDEtN2NiNi00MThlLWI5OWYtOWQyMDM0MmI2ZjkxXkEyXkFqcGc@._V1_UX220_.jpg","Henry Wilcoxon":"https://m.media-amazon.com/images/M/MV5BYTIwZDgzNzUtZjRiYS00YzJmLTk2MWMtMGZlMThlOGU4MDdmXkEyXkFqcGc@._V1_UX220_.jpg","Dan Hedaya":"https://m.media-amazon.com/images/M/MV5BMjE0MzQ3MjY3Nl5BMl5BanBnXkFtZTYwNTA4MzE0._V1_UX220_.jpg","Anna Faris":"https://m.media-amazon.com/images/M/MV5BMjA5MTY5NjMyMF5BMl5BanBnXkFtZTcwNjM0NTI4Mw@@._V1_UX220_.jpg","Mone Kamishiraishi":"https://m.media-amazon.com/images/M/MV5BNjVjMDg1YmQtNDIxMC00ZTI5LTk4ZWEtMTgxNTVmMTMwNTdmXkEyXkFqcGc@._V1_UX220_.jpg","Ben Shenkman":"https://m.media-amazon.com/images/M/MV5BOTc4Nzg4OTQ1NV5BMl5BanBnXkFtZTcwOTU4NDMwNw@@._V1_UX220_.jpg","Jeff Bergman":"https://m.media-amazon.com/images/M/MV5BOTA0NGE2ZGItMzJlOC00N2FkLTk0MzgtOGJjZjIzZDFhODMwXkEyXkFqcGc@._V1_UX220_.jpg","Peter Jackson":"https://m.media-amazon.com/images/M/MV5BNTk2MzA0ZDAtMTI0Yy00NzU2LTgyYmUtMDRlOGFmYjM3NzJhXkEyXkFqcGc@._V1_UX220_.jpg","Charles Chaplin":"https://m.media-amazon.com/images/M/MV5BNDcwMDc0ODAzOF5BMl5BanBnXkFtZTgwNTY2OTI1MDE@._V1_UX220_.jpg","Kathryn Crosby":"https://m.media-amazon.com/images/M/MV5BMTgwOTY0NjAxMV5BMl5BanBnXkFtZTcwODYzNDQyNA@@._V1_UX220_.jpg","Jessie Royce Landis":"https://m.media-amazon.com/images/M/MV5BMTYwMDQ2MjIwNF5BMl5BanBnXkFtZTcwMDg1ODExOA@@._V1_UX220_.jpg","David Aston":"https://m.media-amazon.com/images/M/MV5BMjA2Njc4Nzk2OV5BMl5BanBnXkFtZTcwMjExODIwOA@@._V1_UX220_.jpg","Martin Cavina":"https://m.media-amazon.com/images/M/MV5BMTA5MTIwNDIyNTNeQTJeQWpwZ15BbWU2MDk0MzczMw@@._V1_UX220_.jpg","Bill Weston":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Ayano Shiraishi":"","Richard Sammel":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Gamil Ratib":"https://m.media-amazon.com/images/M/MV5BOTQxMTRlNjktMzUxZS00YjA1LWIzNjYtZWE1YWQzZjEwNTFiXkEyXkFqcGc@._V1_UX220_.jpg","Gus Schilling":"https://m.media-amazon.com/images/M/MV5BYTY4NGVhZjUtNDhmNS00ODVhLTgyNTktM2YxY2FhNjk0Y2QzXkEyXkFqcGc@._V1_UX220_.jpg","Aidan Gillen":"https://m.media-amazon.com/images/M/MV5BMjMwNzE4MzMxNl5BMl5BanBnXkFtZTgwOTYwMTEyMDE@._V1_UX220_.jpg","E. G. Marshall":"https://m.media-amazon.com/images/M/MV5BMGFhMTc5NTMtNTMxZS00NzhiLWFmMWUtN2I3OTNmZjhlYjU0XkEyXkFqcGc@._V1_UX220_.jpg","Tyler Long":"","Richard Dillane":"https://m.media-amazon.com/images/M/MV5BMGQzMzg0ZTctNGNiOS00N2JiLThmODgtODBmNjBhZjczNDdmXkEyXkFqcGc@._V1_CR62,0,2829,4243_.jpg","Frank Senger":"https://m.media-amazon.com/images/M/MV5BMTM1Njk4NTEyOV5BMl5BanBnXkFtZTYwNDI2Mzgy._V1_UX220_.jpg","Joe Pesci":"https://m.media-amazon.com/images/M/MV5BYTU4YTA2NDctNzc3ZS00ZDczLThiMWEtYTU1Zjg4Nzk4ZDE3XkEyXkFqcGc@._V1_UX220_.jpg","Collette Wolfe":"https://m.media-amazon.com/images/M/MV5BMjIwMDc5Mzk5MV5BMl5BanBnXkFtZTcwMjMzMTUxMw@@._V1_UX220_.jpg","Cyd Charisse":"https://m.media-amazon.com/images/M/MV5BZWY3MWU5NTMtN2UzZi00Y2IxLWI0NmMtMTY0NWExMjYxNjVkXkEyXkFqcGc@._V1_UX220_.jpg","Joséphine de Meaux":"","Jack Nicholson":"https://m.media-amazon.com/images/M/MV5BMTQ3OTY0ODk0M15BMl5BanBnXkFtZTYwNzE4Njc4._V1_UX220_.jpg","Brad Dourif":"https://m.media-amazon.com/images/M/MV5BMTYxNTA2MDExOF5BMl5BanBnXkFtZTcwNDE0MDAxMw@@._V1_UX220_.jpg","Samuel L. Jackson":"https://m.media-amazon.com/images/M/MV5BMTQ1NTQwMTYxNl5BMl5BanBnXkFtZTYwMjA1MzY1._V1_UX220_.jpg","Peter Lorre":"https://m.media-amazon.com/images/M/MV5BY2UwNmNjMjYtOWU2YS00MmU2LWEzZDktMmQwYzFmM2I0YTcxXkEyXkFqcGc@._V1_UX220_.jpg","Conan O\u0027Brien":"https://m.media-amazon.com/images/M/MV5BMTMyMTAwMzQ0NF5BMl5BanBnXkFtZTcwNzM5MTU5MQ@@._V1_UX220_.jpg","Jack Webb":"https://m.media-amazon.com/images/M/MV5BZGRmZmQ2YTktNTU3Ni00MjdhLWI1NGItY2ViNDNkNzhlNzIzXkEyXkFqcGc@._V1_UX220_.jpg","Alexis Arquette":"https://m.media-amazon.com/images/M/MV5BMTIwNDQ4NDgxNF5BMl5BanBnXkFtZTcwMzQ3MDA2MQ@@._V1_UX220_.jpg","William Alland":"https://m.media-amazon.com/images/M/MV5BMTM0OTQ2NjE5M15BMl5BanBnXkFtZTcwNjk3MTc4Mw@@._V1_UX220_.jpg","Christian Berkel":"https://m.media-amazon.com/images/M/MV5BMTc2MDIzOTcwMV5BMl5BanBnXkFtZTcwNzkwNzAyMg@@._V1_UX220_.jpg","Ian McKellen":"https://m.media-amazon.com/images/M/MV5BMTQ2MjgyNjk3MV5BMl5BanBnXkFtZTcwNTA3NTY5Mg@@._V1_UX220_.jpg","Richard Frank":"https://m.media-amazon.com/images/M/MV5BMTI1NTM4ODA0OV5BMl5BanBnXkFtZTYwODMxMjQ0._V1_UX220_.jpg","Takehiko Ono":"https://m.media-amazon.com/images/M/MV5BMTk2MDY2NTA3Ml5BMl5BanBnXkFtZTgwNzMzMTc1MDE@._V1_UX220_.jpg","Karl Elzer":"https://m.media-amazon.com/images/M/MV5BNGFlYTk5YTQtZWI5YS00MjBmLTg0ZGMtYTcwM2JlZjcxY2EwXkEyXkFqcGc@._V1_UX220_.jpg","Tom McCall":"https://m.media-amazon.com/images/M/MV5BYjhkMDE0ODctZTY1Ny00Y2IzLThkNGYtMjJiN2YyYmI0YjAxXkEyXkFqcGc@._V1_UX220_.jpg","Mark Ruffalo":"https://m.media-amazon.com/images/M/MV5BM2JiYzA0ZGItNmFhYy00MjIyLWEwN2QtMzRmNDUyNjNiZjBiXkEyXkFqcGc@._V1_UX220_.jpg","Colin Kenny":"https://m.media-amazon.com/images/M/MV5BMTE0NmM2MzItZDE4OS00YzE5LThiYjItY2FmNjhkNzc2NzlkXkEyXkFqcGc@._V1_UX220_.jpg","Paula Malcomson":"https://m.media-amazon.com/images/M/MV5BNjhhN2FkOWYtZThmMi00YzI1LTg1NmEtZDdkMjkyMDU4OTI5XkEyXkFqcGc@._V1_UX220_.jpg","Carl Lundstedt":"https://m.media-amazon.com/images/M/MV5BNTg2YzFlYjgtN2M4NC00M2U1LWFiN2UtZTA3Zjc4ZTQ4ODQ1XkEyXkFqcGc@._V1_UX220_.jpg","Gene Kelly":"https://m.media-amazon.com/images/M/MV5BMGRjYTg5OGItYTFjZC00ZjU2LWI0NzgtYzFlZjYxYmUzMDkwXkEyXkFqcGc@._V1_UX220_.jpg","Antonio Casale":"https://m.media-amazon.com/images/M/MV5BYWVhMDRiYTYtZDRiOC00NzFjLTlmMGMtODU1MzU2ZDhiNDdlXkEyXkFqcGc@._V1_UX220_.jpg","Nathaniel Lees":"https://m.media-amazon.com/images/M/MV5BMjE4MzY2MTM3MF5BMl5BanBnXkFtZTYwMzI4MDg3._V1_UX220_.jpg","James Cosmo":"https://m.media-amazon.com/images/M/MV5BMzE4MDUzMzgyNl5BMl5BanBnXkFtZTcwNjgwNDcyMQ@@._V1_UX220_.jpg","Jacques Perrin":"https://m.media-amazon.com/images/M/MV5BMTMwMzMzNDA3Nl5BMl5BanBnXkFtZTYwMzMwODc1._V1_UX220_.jpg","Chris Evans":"https://m.media-amazon.com/images/M/MV5BNzQ0YWM1ODEtZDFkYy00MGJhLTkwZDUtMzVkZjljODU3ZTRmXkEyXkFqcGc@._V1_UX220_.jpg","Diane Kruger":"https://m.media-amazon.com/images/M/MV5BMTM3MzY0Nzk2Ml5BMl5BanBnXkFtZTcwODQ0MTMyMw@@._V1_UX220_.jpg","Anthony Gonzalez":"https://m.media-amazon.com/images/M/MV5BOGJjNjhhMzktZmE5Yy00Zjg1LWI3YWUtNzc5Njg3ZjM1ZDM2XkEyXkFqcGc@._V1_UX220_.jpg","Bret McKenzie":"https://m.media-amazon.com/images/M/MV5BMTM5OTMwMTU3OF5BMl5BanBnXkFtZTcwNTM1OTQwNw@@._V1_UX220_.jpg","Kim Novak":"https://m.media-amazon.com/images/M/MV5BNWIxY2Y1NzYtZDFhZi00OGUyLThkMWItMTQ1ZjlkODA3ODQ2XkEyXkFqcGc@._V1_UX220_.jpg","Takashi Shimura":"https://m.media-amazon.com/images/M/MV5BMTUyNjY0ODYyMV5BMl5BanBnXkFtZTcwMDg0MTc4Ng@@._V1_UX220_.jpg","Jean-François Cayrey":"","Jack Bowden":"https://m.media-amazon.com/images/M/MV5BODFmNWMyMmQtNjFmNS00NTQxLTliYTEtY2E5NGExN2Q3N2M4XkEyXkFqcGc@._V1_UX220_.jpg","Billy Smith":"https://m.media-amazon.com/images/M/MV5BNjg2MThmMjktYjNlMS00ZWViLTlmNzctNmRkMGNmNDZlNWQxXkEyXkFqcGc@._V1_UX220_.jpg"};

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

function isAdmin() {
  const user = getCurrentUser();
  return user && user.isLoggedIn && user.role === 'admin';
}

async function syncSupabaseSession() {
  if (!sbClient) return;
  try {
    const { data: { session } } = await sbClient.auth.getSession();
    if (session && session.user) {
      const uid = session.user.id;
      const { data: prof } = await sbClient.from('profiles').select('name, email, role').eq('id', uid).maybeSingle();
      const userObj = {
        id: uid,
        name: (prof && prof.name) || session.user.user_metadata?.name || session.user.email.split('@')[0],
        email: session.user.email,
        role: (prof && prof.role) || (session.user.email === 'admin@cinepalto.com' ? 'admin' : 'user'),
        isLoggedIn: true
      };
      localStorage.setItem('cine_user', JSON.stringify(userObj));
      renderAuthHeader();
    } else {
      localStorage.setItem('cine_user', JSON.stringify({ name: "Misafir", email: "", role: "user", isLoggedIn: false }));
      renderAuthHeader();
    }
  } catch (err) {
    console.warn('Supabase oturum senkronizasyonu:', err);
  }
}

async function logoutUser() {
  if (sbClient) {
    try { await sbClient.auth.signOut(); } catch (e) {}
  }
  const u = getCurrentUser();
  u.isLoggedIn = false;
  localStorage.setItem('cine_user', JSON.stringify(u));
  showToast("Başarıyla çıkış yapıldı.", "info", true);
  window.location.href = (window.location.protocol === 'file:') ? 'index.html' : '/index.html';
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
    let emailToLogin = cleanLower;
    if (!cleanLower.includes('@')) {
      if (cleanLower === 'admin') {
        emailToLogin = 'admin@cinepalto.com';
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
    await syncSupabaseSession();
    showToast("Başarıyla giriş yapıldı!", "success", true);
    location.reload();
    return;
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
      role: existing.role || "user",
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
  const isDub = movie.lang.includes("Dublaj");
  const isSub = movie.lang.includes("Altyazı");
  let langText = "YERLİ";
  if (isDub && isSub) langText = "DUAL";
  else if (isDub) langText = "DUBLAJ";
  else if (isSub) langText = "ALTYAZI";

  const qualityLabel = (movie.quality || '1080p').replace(/\s*(Full\s*HD|FHD|HD|SD)/gi, '').trim();
  const movieUrl = getMovieUrl(movie);

  return `
    <article class="movie-card" data-movie-id="${movie.id}">
      <div class="movie-poster">
        <img src="${movie.poster}" alt="${movie.title}" loading="lazy" referrerpolicy="no-referrer">
        <span class="badge badge-top-left gold">⭐ ${Number(movie.imdb).toFixed(1)}</span>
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
          <span style="font-size:11.5px;color:var(--mut)">${m.year} • ⭐ ${Number(m.imdb).toFixed(1)} • ${m.genres.join(', ')}</span>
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

// --- FİLM EKLEME / DÜZENLEME MODALI (Sadece Üyelik Profilinden Açılır) ---
function deleteMoviePrompt(id) {
  const movie = MOVIES.find(m => m.id === id);
  if (!movie) return;
  if (confirm(`"${movie.title}" filmini siteden kalıcı olarak silmek istediğinize emin misiniz?`)) {
    MOVIES = MOVIES.filter(m => m.id !== id);
    saveMovies(MOVIES);
    showToast(`"${movie.title}" silindi.`, 'success', true);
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
            <div style="border-top:1px solid var(--line);padding-top:14px;margin-top:8px">
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
                <div class="filter-group" style="margin-bottom:10px">
                  <label>Varsayılan Player Adı (Opsiyonel)</label>
                  <input type="text" id="adm_player_name" class="form-input" placeholder="Örn: VidMoly">
                </div>
                <div class="filter-group" style="margin-bottom:10px">
                  <label>Embed Dosyası Yükle</label>
                  <input type="file" id="adm_embed_file" accept=".txt,.html,.htm" class="form-input" style="padding:6px 10px;font-size:12px" onchange="readEmbedFileInto(this, 'adm_embed')">
                </div>
              </div>
              <div class="filter-group">
                <label>Embed Kodu veya Video URL (Opsiyonel)</label>
                <textarea id="adm_embed" class="form-input" style="min-height:68px;font-family:monospace;font-size:12px" placeholder='<iframe src="https://..."></iframe> veya https://...'></textarea>
              </div>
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
    const firstEmbed = (movie.sources || []).find(s => s && s.embed);
    document.getElementById('adm_player_name').value = firstEmbed ? firstEmbed.name : '';
    document.getElementById('adm_embed').value = firstEmbed ? firstEmbed.embed : '';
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
  const playerName = (document.getElementById('adm_player_name')?.value || '').trim() || 'VidMoly';
  const embedCode = (document.getElementById('adm_embed')?.value || '').trim();
  const cleanRes = (quality || '1080p').replace(/\s*(Full\s*HD|FHD|HD|SD)/gi, '').trim() || '1080p';

  if (idVal) {
    const id = parseInt(idVal);
    const idx = MOVIES.findIndex(m => m.id === id);
    if (idx !== -1) {
      const existingSources = Array.isArray(MOVIES[idx].sources) ? [...MOVIES[idx].sources] : [];
      if (embedCode) {
        const embedIdx = existingSources.findIndex(s => s && s.embed);
        const newSource = { id: Date.now(), name: playerName, res: cleanRes, lang: 'all', embed: embedCode };
        if (embedIdx !== -1) existingSources[embedIdx] = { ...existingSources[embedIdx], ...newSource };
        else existingSources.unshift(newSource);
      }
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
    const defaultSources = [];
    if (embedCode) {
      defaultSources.unshift({ id: Date.now(), name: playerName, res: cleanRes, lang: 'all', embed: embedCode });
    }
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
      sources: defaultSources
    };
    MOVIES.unshift(newMovie);
    saveMovies(MOVIES);
    showToast(`"${title}" filmi başarıyla eklendi!`, 'success', true);
  }

  closeMovieFormModal();
  location.reload();
}

// --- PLAYER & EMBED KODU YÖNETİMİ ---
function escapeHtmlStr(str) {
  return String(str || '').replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function readEmbedFileInto(fileInput, targetTextareaId) {
  const file = fileInput && fileInput.files && fileInput.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const target = document.getElementById(targetTextareaId);
    if (target) target.value = String(reader.result || '').trim();
    showToast(`"${file.name}" dosyası yüklendi.`, 'info');
  };
  reader.readAsText(file);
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
  listEl.innerHTML = custom.map(s => `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 10px;background:var(--input-bg);border:1px solid var(--line);border-radius:8px;margin-bottom:6px;font-size:12.5px">
      <div style="min-width:0;flex:1">
        <b>${escapeHtmlStr(s.name)}</b>
        <span class="badge gold" style="margin-left:6px;font-size:10.5px">${escapeHtmlStr(s.res || '1080p')}</span>
        <span style="color:var(--mut);font-size:11px;margin-left:6px">${s.lang === 'dublaj' ? 'Dublaj' : s.lang === 'altyazi' ? 'Altyazı' : s.lang === 'yerli' ? 'Yerli' : 'Tüm Diller'}</span>
      </div>
      <button type="button" onclick="handleDeletePlayerInModal(${movie.id}, '${s.id}')" class="btn" style="background:#dc2626;padding:4px 9px;font-size:11px">🗑️</button>
    </div>
  `).join('');
}

function handleDeletePlayerInModal(movieId, playerId) {
  deleteMoviePlayer(movieId, playerId);
  const movie = MOVIES.find(m => m.id === movieId);
  if (movie) renderExistingPlayersInModal(movie);
  showToast('Player kaldırıldı.', 'info');
  if (typeof _playerModalOnSaved === 'function') _playerModalOnSaved(null);
}

function openAddPlayerModal(movieId, defaultLang = 'altyazi', onSaved = null) {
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
              <h3 style="font-size:17px;font-weight:800;color:var(--tx)">🎬 Player / Embed Kodu Ekle</h3>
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
                  <option value="dublaj">Dublaj</option>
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
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
                <label style="margin-bottom:0">Embed Kodu veya Video URL</label>
                <label for="ply_file_input" class="btn g" style="padding:4px 10px;font-size:11.5px;cursor:pointer;margin:0">📁 Dosyadan Yükle</label>
                <input type="file" id="ply_file_input" accept=".txt,.html,.htm" style="display:none" onchange="readEmbedFileInto(this, 'ply_embed')">
              </div>
              <textarea id="ply_embed" class="form-input" required style="min-height:92px;font-family:monospace;font-size:12px" placeholder='<iframe src="https://..." allowfullscreen></iframe> veya https://...'></textarea>
            </div>

            <div style="display:flex;justify-content:flex-end;gap:10px;margin-top:14px">
              <button type="button" class="btn g" onclick="closeAddPlayerModal()">Kapat</button>
              <button type="submit" class="btn">Player Ekle</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', html);
    modal = document.getElementById('addPlayerModal');
  }

  document.getElementById('addPlayerForm').reset();
  document.getElementById('ply_movie_id').value = movie.id;
  document.getElementById('ply_movie_title').textContent = `${movie.title} (${movie.year})`;
  document.getElementById('ply_name').value = 'VidMoly';
  document.getElementById('ply_custom_name_wrap').style.display = 'none';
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
  syncSupabaseSession();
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
