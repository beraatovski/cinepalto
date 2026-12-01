/**
 * CinePalto - Film Platformu Çekirdek Veri & Üyelik Sistemi
 */

const DEFAULT_MOVIES = [
  {
    id: 1,
    title: "Dune: Çöl Gezegeni Bölüm İki",
    originalTitle: "Dune: Part Two",
    year: 2024,
    duration: "166 dk",
    imdb: 8.6,
    quality: "1080p FHD",
    lang: "Türkçe Dublaj & Altyazı",
    country: "ABD",
    genres: ["Bilim Kurgu", "Macera", "Aksiyon", "Dram"],
    director: "Denis Villeneuve",
    cast: ["Timothée Chalamet", "Zendaya", "Rebecca Ferguson", "Javier Bardem"],
    banner: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1600&q=80",
    poster: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80",
    summary: "Paul Atreides, ailesini yok eden komploculara karşı intikam arayışındayken Chani ve Fremenlerle güçlerini birleştirir. Hayatının aşkı ile bilinen evrenin kaderi arasında bir seçim yapmak zorunda kalırken, korkunç bir geleceği engellemeye çalışır.",
    featured: true,
    trending: true,
    editorPick: true,
    sources: [
      { name: "CinePlayer Hızlı (1080p)", lang: "Türkçe Dublaj" },
      { name: "StreamVIP (720p)", lang: "Türkçe Altyazılı" },
      { name: "FastCDN (Orijinal)", lang: "İngilizce (TR Sub)" }
    ]
  },
  {
    id: 2,
    title: "Oppenheimer",
    originalTitle: "Oppenheimer",
    year: 2023,
    duration: "180 dk",
    imdb: 8.9,
    quality: "1080p FHD",
    lang: "Türkçe Altyazı",
    country: "ABD",
    genres: ["Biyografi", "Dram", "Tarih"],
    director: "Christopher Nolan",
    cast: ["Cillian Murphy", "Emily Blunt", "Matt Damon", "Robert Downey Jr."],
    banner: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=1600&q=80",
    poster: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?auto=format&fit=crop&w=600&q=80",
    summary: "Amerikalı bilim insanı J. Robert Oppenheimer'ın atom bombasının geliştirilmesindeki rolü ve İkinci Dünya Savaşı sonrasındaki siyasi sorgulamalarını konu alan biyografik başyapıt.",
    featured: true,
    trending: true,
    editorPick: true,
    sources: [
      { name: "CinePlayer (1080p)", lang: "Türkçe Altyazılı" },
      { name: "HLS VIP (720p)", lang: "Türkçe Dublaj" }
    ]
  },
  {
    id: 3,
    title: "Yıldızlararası",
    originalTitle: "Interstellar",
    year: 2014,
    duration: "169 dk",
    imdb: 8.7,
    quality: "1080p FHD",
    lang: "Türkçe Dublaj & Altyazı",
    country: "ABD",
    genres: ["Bilim Kurgu", "Macera", "Dram"],
    director: "Christopher Nolan",
    cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain"],
    banner: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1600&q=80",
    poster: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=600&q=80",
    summary: "İnsanlığın Dünya'daki son günleri yaklaşırken, bir grup kâşif insanlığın hayatta kalmasını sağlamak için Satürn yakınlarında beliren bir solucan deliğinden geçerek bilinmeyen bir galaksiye doğru yolculuğa çıkar.",
    featured: true,
    trending: false,
    editorPick: true,
    sources: [
      { name: "CinePlayer HD (1080p)", lang: "Türkçe Dublaj" },
      { name: "StreamHQ (720p)", lang: "Türkçe Altyazılı" }
    ]
  },
  {
    id: 4,
    title: "Örümcek-Adam: Örümcek Evrenine Geçiş",
    originalTitle: "Spider-Man: Across the Spider-Verse",
    year: 2023,
    duration: "140 dk",
    imdb: 8.6,
    quality: "1080p FHD",
    lang: "Türkçe Dublaj",
    country: "ABD",
    genres: ["Animasyon", "Aksiyon", "Macera", "Bilim Kurgu"],
    director: "Joaquim Dos Santos, Kemp Powers",
    cast: ["Shameik Moore", "Hailee Steinfeld", "Oscar Isaac"],
    banner: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=1600&q=80",
    poster: "https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=600&q=80",
    summary: "Miles Morales, çoklu evreni korumakla görevli Örümcek-Topluluğu ile karşılaşır. Ancak yeni bir tehditle nasıl başa çıkılacağı konusunda kahramanlar çatışınca, Miles kendi kahramanlık tanımını yeniden keşfetmek zorunda kalır.",
    featured: false,
    trending: true,
    editorPick: false,
    sources: [
      { name: "CinePlayer Dual (1080p)", lang: "Türkçe Dublaj" }
    ]
  },
  {
    id: 5,
    title: "Kuru Otlar Üstüne",
    originalTitle: "About Dry Grasses",
    year: 2023,
    duration: "197 dk",
    imdb: 8.0,
    quality: "1080p FHD",
    lang: "Yerli Yapım",
    country: "Türkiye",
    genres: ["Dram"],
    director: "Nuri Bilge Ceylan",
    cast: ["Deniz Celiloğlu", "Merve Dizdar", "Musab Ekici"],
    banner: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80",
    poster: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=600&q=80",
    summary: "Doğu Anadolu'nun ücra bir köyünde zorunlu hizmetini tamamlamaya çalışan resim öğretmeni Samet'in, İstanbul'a atanma umudu ve hayatına giren Nuray ile olan ilişkisi ekseninde geçen derin bir varoluşsal anlatı.",
    featured: false,
    trending: true,
    editorPick: true,
    sources: [
      { name: "CinePlayer Yerli (1080p)", lang: "Orijinal Türkçe" }
    ]
  },
  {
    id: 6,
    title: "Parazit",
    originalTitle: "Gisaengchung / Parasite",
    year: 2019,
    duration: "132 dk",
    imdb: 8.5,
    quality: "1080p FHD",
    lang: "Türkçe Dublaj & Altyazı",
    country: "Güney Kore",
    genres: ["Gerilim", "Dram", "Komedi"],
    director: "Bong Joon Ho",
    cast: ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong"],
    banner: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1600&q=80",
    poster: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    summary: "Yoksul Kim ailesi, zengin Park ailesinin evine tek tek hizmetçi, şoför ve eğitmen olarak sızarak sınıf farklarının getirdiği trajikomik ve gerilim dolu olaylar zincirini başlatır.",
    featured: false,
    trending: false,
    editorPick: true,
    sources: [
      { name: "CinePlayer Sub (720p)", lang: "Türkçe Altyazılı" }
    ]
  },
  {
    id: 7,
    title: "Karanlık Şövalye",
    originalTitle: "The Dark Knight",
    year: 2008,
    duration: "152 dk",
    imdb: 9.0,
    quality: "1080p FHD",
    lang: "Türkçe Dublaj",
    country: "ABD",
    genres: ["Aksiyon", "Suç", "Dram", "Gerilim"],
    director: "Christopher Nolan",
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart", "Michael Caine"],
    banner: "https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&w=1600&q=80",
    poster: "https://images.unsplash.com/photo-1509281373149-e957c6296406?auto=format&fit=crop&w=600&q=80",
    summary: "Batman, Teğmen Gordon ve Savcı Harvey Dent ile birlikte Gotham'ı suçtan arındırmaya çalışırken, şehri kaosa sürüklemek isteyen psikopat deha Joker ortaya çıkar.",
    featured: false,
    trending: true,
    editorPick: true,
    sources: [
      { name: "CinePlayer Remastered (1080p)", lang: "Türkçe Dublaj" }
    ]
  },
  {
    id: 8,
    title: "Ruhların Kaçışı",
    originalTitle: "Sen to Chihiro no Kamikakushi",
    year: 2001,
    duration: "125 dk",
    imdb: 8.6,
    quality: "1080p FHD",
    lang: "Türkçe Altyazı",
    country: "Japonya",
    genres: ["Animasyon", "Macera", "Fantastik"],
    director: "Hayao Miyazaki",
    cast: ["Rumi Hiiragi", "Miyu Irino", "Mari Natsuki"],
    banner: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1600&q=80",
    poster: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80",
    summary: "10 yaşındaki Chihiro, ailesiyle yeni bir kasabaya taşınırken ruhların ve canavarların yönettiği gizemli bir dünyaya hapsolur. Anne ve babasını domuz formundan kurtarmak için bu büyülü hamamda çalışmak zorundadır.",
    featured: false,
    trending: false,
    editorPick: false,
    sources: [
      { name: "CinePlayer Anime (1080p)", lang: "Japonca (TR Sub)" }
    ]
  }
];

function getMovies() {
  const stored = localStorage.getItem('cine_movies_db');
  if (!stored) {
    localStorage.setItem('cine_movies_db', JSON.stringify(DEFAULT_MOVIES));
    return DEFAULT_MOVIES;
  }
  try {
    return JSON.parse(stored);
  } catch(e) {
    return DEFAULT_MOVIES;
  }
}

function saveMovies(movies) {
  localStorage.setItem('cine_movies_db', JSON.stringify(movies));
}

let MOVIES = getMovies();

// --- ÜYELİK SİSTEMİ (Standart Üye veya Admin Hesabı) ---
const ADMIN_ACCOUNT = {
  name: "CinePalto Admin",
  email: "admin@cinepalto.com",
  role: "admin",
  isLoggedIn: true
};

function getCurrentUser() {
  const u = localStorage.getItem('cine_user');
  if (!u) {
    // Varsayılan olarak kullanıcının kendi hesabı Admin yetkisinde oturum açmış olarak gelir
    localStorage.setItem('cine_user', JSON.stringify(ADMIN_ACCOUNT));
    return ADMIN_ACCOUNT;
  }
  try {
    return JSON.parse(u);
  } catch(e) {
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
  } catch(e) {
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

  const newUser = {
    name: cleanName,
    email: cleanEmail,
    password: password,
    role: "user"
  };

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
  } catch(e) {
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

// Film Kartı HTML Şablonu
function renderMovieCard(movie) {
  const isDub = movie.lang.includes("Dublaj");
  const isSub = movie.lang.includes("Altyazı");
  let langText = "YERLİ";
  if (isDub && isSub) langText = "DUAL";
  else if (isDub) langText = "DUBLAJ";
  else if (isSub) langText = "ALTYAZI";

  const qualityLabel = (movie.quality || '1080p').replace(/\s*(Full\s*HD|FHD|HD|SD)/gi, '').trim();

  return `
    <article class="movie-card" data-movie-id="${movie.id}">
      <div class="movie-poster">
        <img src="${movie.poster}" alt="${movie.title}" loading="lazy">
        <span class="badge badge-top-left gold">⭐ ${movie.imdb}</span>
        <span class="badge badge-top-right red">${langText}</span>
        <span class="badge badge-bottom-left" style="background:rgba(0,0,0,.85);color:#fff">${qualityLabel}</span>
        <span class="badge badge-bottom-right gold" style="font-size:11px;font-weight:800;letter-spacing:0.5px">${movie.year}</span>
        <a href="film.html?id=${movie.id}" class="movie-overlay-play" aria-label="${movie.title} izle">
          <div class="play-circle">▶</div>
        </a>
      </div>
      <div class="movie-info">
        <a href="film.html?id=${movie.id}">
          <h3 class="movie-title" title="${movie.title}">${movie.title}</h3>
        </a>
        <div class="movie-meta">
          <span>${movie.duration}</span>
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
      m.originalTitle.toLowerCase().includes(val) ||
      m.genres.some(g => g.toLowerCase().includes(val)) ||
      m.director.toLowerCase().includes(val)
    );

    if (matches.length === 0) {
      dropdown.innerHTML = `<div style="padding:16px;text-align:center;color:var(--mut);font-size:13px">"${val}" için film bulunamadı.</div>`;
      dropdown.style.display = 'block';
      return;
    }

    dropdown.innerHTML = matches.slice(0, 5).map(m => `
      <a href="film.html?id=${m.id}" class="search-item">
        <img src="${m.poster}" alt="${m.title}">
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
  input.addEventListener('focus', () => { if(input.value.trim().length >= 2) dropdown.style.display = 'block'; });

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
  const random = MOVIES[Math.floor(Math.random() * MOVIES.length)];
  window.location.href = `film.html?id=${random.id}`;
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

          <!-- Giriş / Üye Ol Sekmeleri -->
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--input-bg);padding:4px;border-radius:10px;border:1px solid var(--line);margin-bottom:18px">
            <button type="button" id="tabAuthLogin" onclick="switchAuthTab('login')" style="border:0;border-radius:7px;padding:8px;font-size:13px;font-weight:700;cursor:pointer;background:var(--ac);color:#fff;transition:all .15s">Giriş Yap</button>
            <button type="button" id="tabAuthRegister" onclick="switchAuthTab('register')" style="border:0;border-radius:7px;padding:8px;font-size:13px;font-weight:700;cursor:pointer;background:transparent;color:var(--mut);transition:all .15s">Üye Ol</button>
          </div>

          <!-- Giriş Formu -->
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

          <!-- Üye Olma Formu -->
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
            <h3 id="admModalTitle" style="font-size:18px;font-weight:800;color:var(--tx)">⚡ Yeni Film Ekle (Admin)</h3>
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
        title, originalTitle: origTitle, year, duration, imdb, quality, lang, genres, director, poster, summary
      };
      saveMovies(MOVIES);
      alert('Film bilgileri başarıyla güncellendi!');
    }
  } else {
    const newId = Date.now();
    const newMovie = {
      id: newId,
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

// Navbar Sağ Tarafı: "Üyelik Girişi" veya Giriş Yapılmışsa "Profilim / Üyeliğim"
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
