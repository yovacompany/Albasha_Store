/* ==========================================================
   1. إعدادات الموقع وروابط الصور والبيانات
========================================================== */
const CONFIG = {
    // مدة شاشة البداية (1500 = 1 ثوانٍ)
    introDuration: 1500,

    // مسارات الصور المخصصة
    introImagePath: "assets/intro/intro-image.png", // صورة شاشة البداية
    logoPath: "assets/logo/logo.png",       // شعار الرسمي
    coverPath: "assets/cover/cover.png",           // صورة الغلاف للـ Hero

    // معلومات التواصل والشركة
    companyName: "متجر الباشا",
    phone: "+963993449472",
    phoneRaw: "963993449472",
    whatsappMessage: "مرحباً متجر الباشا، أرغب بالاستفسار عن الخدمات المتاحة لديكم.",
    locationText: "Latakia, Syria",
    mapsUrl: "https://maps.google.com/?q=Latakia,Syria",

    // صور معرض الخدمات والأعمال
    gallery: [
        { src: "assets/gallery/image-01.jpg", title: "" },
        { src: "assets/gallery/image-02.jpg", title: "" },
        { src: "assets/gallery/image-03.jpg", title: "" }
    ],

    // منصات التواصل الاجتماعي
    social: {
        instagram: {
            handle: "@safe_12334",
            url: "https://www.instagram.com/safe_12334?utm_source=qr&avpt=NWEyMzZucXFkMnEw"
        },
        facebook: {
            handle: "قريباً",
            url: "https://facebook.com/"
        }
    },

    // بيانات المصمم
    designer: {
        name: "yova_company",
        url: "https://wa.me/963988397786?text=" + encodeURIComponent("مرحباً، أرغب بطلب صفحة Web تفاعلية لعملي.")
    }
};

/* ==========================================================
   2. تشغيل الموقع وتهيئة العناصر
========================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // 1. شاشة البداية
    // تشغيل الإنترو الذكي بعد اكتمال تحميل الصورة من السيرفر
    const intro = document.getElementById('introScreen');
    const introImg = document.getElementById('introImg');
    introImg.src = CONFIG.introImagePath;

    function finishIntro() {
        setTimeout(() => {
            intro.classList.add('hidden');
            setTimeout(() => intro.style.display = 'none', 700);
        }, CONFIG.introDuration);
    }

    // إذا كانت الصورة محملة بالكاش مسبقاً
    if (introImg.complete && introImg.naturalHeight !== 0) {
        finishIntro();
    } else {
        // الانتظار حتى تنتهي الصورة من التحميل عبر الإنترنت
        introImg.onload = () => finishIntro();
        introImg.onerror = () => {
            introImg.src = CONFIG.logoPath;
            finishIntro();
        };
        // حد أقصى للأمان (4 ثوانٍ) حتى لا يعلق الموقع في حال انقطاع الشبكة
        setTimeout(finishIntro, 4000);
    }

    // 2. تعيين الشعار والغلاف
    const badgeImg = document.getElementById('badgeLogoImg');
    badgeImg.src = CONFIG.logoPath;

    const coverImg = document.getElementById('heroCoverImg');
    coverImg.src = CONFIG.coverPath;
    coverImg.onerror = () => {
        coverImg.src = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=1000&q=80';
    };

    // 3. روابط الاتصال والخريطة
    const tel = `tel:${CONFIG.phone}`;
    document.getElementById('quickCallBtn').href = tel;
    document.getElementById('contactPhoneLink').href = tel;
    document.getElementById('phoneTextDisplay').textContent = CONFIG.phone;

    document.getElementById('quickMapBtn').href = CONFIG.mapsUrl;
    document.getElementById('contactMapLink').href = CONFIG.mapsUrl;
    document.getElementById('locationTextDisplay').textContent = CONFIG.locationText;

    // 4. السوشيال ميديا
    const waUrl = `https://wa.me/${CONFIG.phoneRaw}?text=${encodeURIComponent(CONFIG.whatsappMessage)}`;
    document.getElementById('socialWhatsapp').href = waUrl;
    document.getElementById('socialInstagram').href = CONFIG.social.instagram.url;
    document.getElementById('igHandleDisplay').textContent = CONFIG.social.instagram.handle;

    // 5. الفوتر
    document.getElementById('designerLink').href = CONFIG.designer.url;
    document.getElementById('designerCta').href = CONFIG.designer.url;

    // 6. تشغيل معرض الـ 3D Coverflow
    init3DCoverflow();

    // 7. زر حفظ جهة الاتصال (vCard)
    document.getElementById('btnAddContact').addEventListener('click', () => {
        const vcard = `BEGIN:VCARD\r\nVERSION:3.0\r\nFN;CHARSET=UTF-8:${CONFIG.companyName}\r\nORG;CHARSET=UTF-8:${CONFIG.companyName}\r\nTEL;TYPE=WORK,VOICE:${CONFIG.phone}\r\nADR;TYPE=WORK;CHARSET=UTF-8:;;${CONFIG.locationText};;;;\r\nURL:${window.location.href}\r\nEND:VCARD`;
        const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'متجر الباشا.vcf';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('جاري حفظ جهة الاتصال...');
    });

    // 8. زر مشاركة الصفحة
    document.getElementById('btnShare').addEventListener('click', async () => {
        if (navigator.share) {
            try {
                await navigator.share({ title: CONFIG.companyName, url: window.location.href });
            } catch (e) { copyUrl(); }
        } else { copyUrl(); }
    });

    function copyUrl() {
        navigator.clipboard.writeText(window.location.href).then(() => showToast('تم نسخ رابط الصفحة!'));
    }

    function showToast(msg) {
        const toast = document.getElementById('toast');
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2500);
    }
});

/* ==========================================================
   3. كود محرك معرض الصور (3D Coverflow Engine)
========================================================== */
function init3DCoverflow() {
    const track = document.getElementById('coverflowTrack');
    const prevBtn = document.getElementById('coverflowPrev');
    const nextBtn = document.getElementById('coverflowNext');
    const container = document.getElementById('coverflowContainer');
    const lightbox = document.getElementById('lightboxModal');
    const lightboxImg = document.getElementById('lightboxImg');
    
    let currentIndex = 0;
    const items = CONFIG.gallery;
    const total = items.length;

    // إنشاء البطاقات داخل المعرض
    track.innerHTML = '';
    items.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = 'coverflow-card';
        card.setAttribute('data-index', index);
        card.innerHTML = `
            <img src="${item.src}" alt="${item.title}" loading="lazy" decoding="async" onerror="this.src='https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=600&q=80'">
            <div class="coverflow-overlay"><span>${item.title}</span></div>
        `;

        card.addEventListener('click', () => {
            if (index === currentIndex) {
                // فتح الصورة في Lightbox إذا كانت في المنتصف
                lightboxImg.src = card.querySelector('img').src;
                lightbox.classList.add('active');
            } else {
                // الانتقال إليها إذا ضغط المستخدم على البطاقات الجانبية
                currentIndex = index;
                updateCards();
            }
        });

        track.appendChild(card);
    });

    const cards = track.querySelectorAll('.coverflow-card');

    function updateCards() {
        cards.forEach((card, i) => {
            card.className = 'coverflow-card';
            const diff = (i - currentIndex + total) % total;

            if (diff === 0) {
                card.classList.add('active');
            } else if (diff === 1 || (total === 2 && diff === 1)) {
                // البطاقة التالية (يسار في واجهة RTL)
                card.classList.add('next');
            } else if (diff === total - 1) {
                // البطاقة السابقة (يمين في واجهة RTL)
                card.classList.add('prev');
            } else {
                card.classList.add('hidden');
            }
        });
    }

    // أزرار التنقل (RTL متوافق)
    prevBtn.addEventListener('click', () => {
        currentIndex = (currentIndex - 1 + total) % total;
        updateCards();
    });

    nextBtn.addEventListener('click', () => {
        currentIndex = (currentIndex + 1) % total;
        updateCards();
    });

    // السحب باللمس على شاشات الموبايل (Touch Gestures)
    let startX = 0;
    let endX = 0;

    container.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
    }, { passive: true });

    container.addEventListener('touchend', (e) => {
        endX = e.changedTouches[0].clientX;
        handleSwipe();
    }, { passive: true });

    function handleSwipe() {
        const threshold = 40;
        const distance = endX - startX;
        if (Math.abs(distance) > threshold) {
            if (distance > 0) {
                // سحب لليمين -> السابق في RTL
                currentIndex = (currentIndex - 1 + total) % total;
            } else {
                // سحب لليسار -> التالي في RTL
                currentIndex = (currentIndex + 1) % total;
            }
            updateCards();
        }
    }

    // إغلاق الـ Lightbox
    document.getElementById('lightboxClose').addEventListener('click', () => lightbox.classList.remove('active'));
    lightbox.addEventListener('click', (e) => { if (e.target === lightbox) lightbox.classList.remove('active'); });

    // التحديث المبدئي
    updateCards();
}