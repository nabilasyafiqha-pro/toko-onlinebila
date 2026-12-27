/* Assistant Bookverse — asisten belanja sederhana (tanpa server, jawaban dari daftar pertanyaan) */
(function () {
    const toggle = document.getElementById('bookAssistantToggle');
    const panel = document.getElementById('bookAssistant');
    if (!toggle || !panel) return;

    const messages = document.getElementById('bookMessages');
    const chips = document.getElementById('bookChips');
    const form = document.getElementById('bookForm');
    const input = document.getElementById('bookInput');
    const closeBtn = panel.querySelector('.book-close');
    const base = toggle.dataset.base || '';

    // Daftar pengetahuan: kata kunci -> jawaban
    const knowledge = [
        {
            keys: ['bayar', 'pembayaran', 'transfer', 'qris', 'e-wallet', 'ewallet', 'bank'],
            answer: 'Pembayaran bisa lewat transfer bank atau QRIS/e-wallet. Setelah membayar, unggah bukti pembayaran di halaman detail pesanan di menu Pesanan Saya.'
        },
        {
            keys: ['ongkir', 'kirim', 'pengiriman', 'kurir', 'jne', 'j&t', 'jnt', 'sicepat', 'ekspedisi'],
            answer: 'Tersedia pengiriman lewat JNE (REG), J&T Express (EZ), dan SiCepat (REG). Pilih kurir yang kamu mau saat checkout, biaya ongkir akan dihitung otomatis.'
        },
        {
            keys: ['voucher', 'kupon', 'diskon', 'promo', 'kode'],
            answer: 'Kamu bisa memakai kode voucher saat checkout di kolom kupon. Kode yang aktif sekarang: BUKU10 (diskon 10%, min. belanja Rp50.000), BUKU20 (diskon 20%, min. belanja Rp100.000), dan BUKU10K (potongan Rp10.000).'
        },
        {
            keys: ['pesanan', 'order', 'status', 'lacak', 'resi'],
            answer: 'Kamu bisa melihat status pesanan di menu Pesanan Saya. Pastikan sudah login dulu, ya.'
        },
        {
            keys: ['keranjang', 'cart', 'beli', 'belanja', 'checkout', 'cara order', 'cara pesan'],
            answer: 'Cara belanjanya: pilih produk, klik Tambah ke Keranjang atau Beli Langsung, lalu lanjut ke checkout dan pilih pengiriman serta pembayaran.'
        },
        {
            keys: ['stok', 'habis', 'tersedia', 'ready'],
            answer: 'Produk yang stoknya habis akan diberi label Stok Habis. Kalau butuh produk itu, hubungi kami lewat halaman Kontak untuk info ketersediaan.'
        },
        {
            keys: ['buku', 'produk', 'cari', 'katalog', 'novel', 'komik', 'dongeng', 'pendidikan', 'pelajaran'],
            answer: 'Kamu bisa cari buku lewat kolom pencarian di atas, atau buka menu Katalog dan pilih kategorinya (Pendidikan, Novel, Komik, atau Dongeng).'
        },
        {
            keys: ['login', 'masuk', 'daftar', 'akun', 'register', 'password'],
            answer: 'Untuk belanja dan melihat pesanan, kamu perlu masuk dulu. Kalau belum punya akun, klik Daftar di pojok kanan atas.'
        },
        {
            keys: ['kontak', 'hubungi', 'admin', 'cs', 'customer service', 'bantuan', 'tanya'],
            answer: 'Kamu bisa menghubungi kami lewat halaman Kontak. Tulis pertanyaanmu di sana, nanti tim kami balas.'
        },
        {
            keys: ['halo', 'hai', 'hi', 'selamat', 'pagi', 'siang', 'sore', 'malam'],
            answer: 'Halo! Aku Assistant Bookverse. Ada yang bisa aku bantu seputar belanja di Bookverse?'
        },
        {
            keys: ['terima kasih', 'makasih', 'thanks', 'thank'],
            answer: 'Sama-sama! Semoga harimu menyenangkan dan penuh cerita 📚'
        }
    ];
    const fallback = 'Maaf, aku belum bisa menjawab itu. Coba tanya soal pembayaran, ongkir, voucher, pesanan, atau hubungi kami lewat halaman Kontak.';

    const quickReplies = ['Cara bayar', 'Ongkir', 'Voucher', 'Cek pesanan', 'Cara belanja'];

    function findAnswer(text) {
        const q = text.toLowerCase();
        let best = null;
        let bestScore = 0;
        knowledge.forEach(item => {
            const score = item.keys.reduce((n, k) => n + (q.includes(k) ? 1 : 0), 0);
            if (score > bestScore) { best = item; bestScore = score; }
        });
        return best ? best.answer : fallback;
    }

    function addMessage(text, who) {
        const div = document.createElement('div');
        div.className = 'book-msg book-' + who;
        div.textContent = text; // aman dari HTML injection
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function botReply(text) {
        const typing = document.createElement('div');
        typing.className = 'book-msg book-bot book-typing';
        typing.textContent = '...';
        messages.appendChild(typing);
        messages.scrollTop = messages.scrollHeight;
        setTimeout(() => {
            typing.remove();
            addMessage(text, 'bot');
        }, 450);
    }

    function ask(text) {
        const clean = text.trim();
        if (!clean) return;
        addMessage(clean, 'user');
        botReply(findAnswer(clean));
    }

    function renderChips() {
        chips.innerHTML = '';
        quickReplies.forEach(label => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'book-chip';
            b.textContent = label;
            b.addEventListener('click', () => ask(label));
            chips.appendChild(b);
        });
    }

    function openPanel() {
        panel.hidden = false;
        toggle.setAttribute('aria-expanded', 'true');
        toggle.classList.add('is-open');
        if (!messages.dataset.started) {
            messages.dataset.started = '1';
            botReply('Halo! Aku Assistant Bookverse 💗 Mau tanya apa hari ini?');
            renderChips();
        }
        setTimeout(() => input.focus(), 50);
    }

    function closePanel() {
        panel.hidden = true;
        toggle.setAttribute('aria-expanded', 'false');
        toggle.classList.remove('is-open');
    }

    toggle.addEventListener('click', () => (panel.hidden ? openPanel() : closePanel()));
    closeBtn.addEventListener('click', closePanel);
    form.addEventListener('submit', e => {
        e.preventDefault();
        ask(input.value);
        input.value = '';
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) closePanel(); });
})();
