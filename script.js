const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.main-nav');

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Buka menu' : 'Tutup menu');
  navigation.classList.toggle('open', !isOpen);
});

const navigationLinks = [...navigation.querySelectorAll('a[href^="#"]')];
const setActiveNavigationLink = (activeLink) => {
  navigationLinks.forEach((link) => {
    const isActive = link === activeLink;
    link.classList.toggle('is-active', isActive);
    if (isActive) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
};

navigationLinks.forEach((link) => {
  link.addEventListener('click', () => {
    setActiveNavigationLink(link);
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Buka menu');
    navigation.classList.remove('open');
  });
});

const navigationTargets = navigationLinks
  .map((link) => ({ link, target: document.querySelector(link.getAttribute('href')) }))
  .filter(({ target }) => target);

if ('IntersectionObserver' in window && navigationTargets.length) {
  const navigationObserver = new IntersectionObserver((entries) => {
    const visibleSection = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => Math.abs(first.boundingClientRect.top) - Math.abs(second.boundingClientRect.top))[0];
    if (!visibleSection) return;

    const activeTarget = navigationTargets.find(({ target }) => target === visibleSection.target);
    if (activeTarget) setActiveNavigationLink(activeTarget.link);
  }, { rootMargin: '-25% 0px -65% 0px', threshold: 0 });

  navigationTargets.forEach(({ target }) => navigationObserver.observe(target));
}
if (window.scrollY < 80) {
  const homeLink = navigationLinks.find((link) => link.getAttribute('href') === '#top');
  if (homeLink) setActiveNavigationLink(homeLink);
}

const revealItems = document.querySelectorAll('.stat-item, .program-card, .news-card, .campus-gallery figure, .staff-card, .teacher-profile, .staff-group-photo');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  revealItems.forEach((item) => {
    item.classList.add('will-reveal');
    observer.observe(item);
  });
}

const majorDetails = {
  office: {
    title: 'Manajemen Perkantoran',
    description: 'Bidang ini mempelajari cara mengelola administrasi dan layanan kantor secara rapi, teliti, dan profesional. Nama yang juga dikenal sebelumnya adalah Otomatisasi dan Tata Kelola Perkantoran (OTKP).',
    skills: ['Administrasi dan pengelolaan dokumen', 'Aplikasi perkantoran', 'Pengarsipan dan pengelolaan agenda', 'Komunikasi dan layanan kantor']
  },
  business: {
    title: 'Bisnis Digital',
    description: 'Bidang bisnis dan pemasaran yang memanfaatkan media serta kanal digital. Siswa mengenal proses promosi, pengelolaan toko daring, dan pelayanan pelanggan.',
    skills: ['Dasar pemasaran digital', 'Konten promosi dan media sosial', 'Pengelolaan toko daring', 'Riset pasar dan layanan pelanggan']
  },
  accounting: {
    title: 'Akuntansi dan Keuangan Lembaga',
    description: 'Bidang ini berfokus pada pencatatan transaksi, pengelolaan administrasi keuangan, dan penyusunan laporan secara cermat. Singkatannya adalah AKL.',
    skills: ['Pencatatan transaksi keuangan', 'Siklus dan laporan akuntansi', 'Penggunaan spreadsheet dan aplikasi akuntansi', 'Administrasi perpajakan dasar']
  },
  network: {
    title: 'Teknik Komputer dan Jaringan',
    description: 'Bidang yang mempelajari perangkat komputer, pemasangan dan konfigurasi jaringan, serta pemeliharaan dan pemecahan masalah. Perkembangan nama bidang ini juga dikenal sebagai Teknik Jaringan Komputer dan Telekomunikasi (TJKT).',
    skills: ['Perakitan dan perawatan komputer', 'Konfigurasi jaringan dan perangkat jaringan', 'Sistem operasi dan layanan server dasar', 'Troubleshooting dan keamanan jaringan dasar']
  },
  design: {
    title: 'Desain Komunikasi Visual',
    description: 'Bidang kreatif yang menyampaikan pesan melalui karya visual. Siswa mengembangkan gagasan menjadi desain untuk berbagai kebutuhan komunikasi dan media.',
    skills: ['Prinsip desain, warna, dan tipografi', 'Ilustrasi dan pengolahan gambar', 'Tata letak untuk media digital dan cetak', 'Pengembangan konsep dan portofolio visual']
  }
};

const majorDialog = document.querySelector('#major-dialog');
if (majorDialog) {
  const dialogTitle = majorDialog.querySelector('#major-dialog-title');
  const dialogDescription = majorDialog.querySelector('#major-dialog-description');
  const dialogSkills = majorDialog.querySelector('#major-dialog-skills');

  document.querySelectorAll('.major-open').forEach((button) => {
    button.addEventListener('click', () => {
      const details = majorDetails[button.dataset.major];
      if (!details) return;

      dialogTitle.textContent = details.title;
      dialogDescription.textContent = details.description;
      dialogSkills.replaceChildren(...details.skills.map((skill) => {
        const item = document.createElement('li');
        item.textContent = skill;
        return item;
      }));
      majorDialog.showModal();
    });
  });

  majorDialog.querySelector('.major-dialog-close').addEventListener('click', () => majorDialog.close());
  majorDialog.addEventListener('click', (event) => {
    if (event.target === majorDialog) majorDialog.close();
  });
  majorDialog.querySelector('.major-dialog-contact').addEventListener('click', () => majorDialog.close());
}

const contactDialog = document.querySelector('#contact-dialog');
if (contactDialog) {
  const openContactDialog = document.querySelector('#contact-choice-open');
  openContactDialog.addEventListener('click', () => contactDialog.showModal());
  contactDialog.querySelector('#contact-dialog-close').addEventListener('click', () => contactDialog.close());
  contactDialog.addEventListener('click', (event) => {
    if (event.target === contactDialog) contactDialog.close();
  });
  contactDialog.querySelectorAll('.contact-choice').forEach((choice) => {
    choice.addEventListener('click', () => contactDialog.close());
  });
}
