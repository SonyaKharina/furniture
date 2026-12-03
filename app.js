const lampVariants = {
  garden: {
    name: 'Гранатовый сад',
    choiceLabel: 'Сплошной узор',
    description: 'Цветущие побеги сплетаются в сетку по всей поверхности абажура. В просветах между стеблями остаётся видна фактура льна.',
    carving: 'Два листа с центральными жилками. Тонкий контур уравновешивает насыщенный рисунок абажура.'
  },
  border: {
    name: 'Цветущая ветвь',
    choiceLabel: 'Бордюр',
    description: 'Одна ветвь огибает нижнюю часть абажура. Около 60% его высоты занимает открытый лён. Эту композицию мы выбрали для первого образца.',
    carving: 'Округлый гранат и короткий лист в низком рельефе. На широкой поверхности плода видны волокна дуба.'
  },
  sprig: {
    name: 'Один побег',
    choiceLabel: 'Один побег',
    description: 'Отдельная ветвь с плодом и цветком поднимается по диагонали. При повороте абажура рисунок сменяется открытым льняным полотном.',
    carving: 'Полураскрытый цветок в профиль. Крупные лепестки продолжают рисунок на свободном поле абажура.'
  }
};
// Каждая коллекция содержит собственные изделия и варианты.
// Для следующих четырёх культурных направлений предусмотрены скрытые записи.
// Укажите title, origin, description и products, затем установите published: true.
const collections = [
  {
    id: 'india', published: true, title: 'Гранатовая ветвь', origin: 'Индия · Санганер',
    description: 'Четыре предмета, объединенные одним мотивом. Выберите изделие, чтобы рассмотреть его и узнать о вариантах исполнения.',
    products: [
      { id: 'lamp', name: 'Торшер', type: 'Лён и резной дуб', cover: 'assets/border-detail.webp', coverAlt: 'Абажур торшера с цветущей гранатовой ветвью', defaultVariant: 'border', variants: lampVariants,
        // В других коллекциях можно задать свой набор файлов в images у каждого варианта.
        imageFor: (variant, light) => `assets/${variant}-${light}.webp`,
        lighting: true },
      { id: 'door', name: 'Дверь', type: 'Декоративная резьба', description: 'Дверь с декоративной резьбой. Композиция рисунка и пропорции будут уточняться при разработке изделия.', carving: 'Орнамент и детали рельефа в разработке.', dimensions: 'Размеры и варианты исполнения уточняются.' },
      { id: 'mirror', name: 'Зеркало', type: 'Резная рама', description: 'Зеркало в деревянной раме с авторской резьбой. Рисунок и конфигурация рамы могут быть адаптированы под интерьер.', carving: 'Орнамент и детали рельефа в разработке.', dimensions: 'Размеры и варианты исполнения уточняются.' },
      { id: 'column', name: 'Колонна', type: 'Наборные дубовые блоки', description: 'Декоративная колонна из отдельных деревянных блоков. Модульная конструкция позволяет обсуждать пропорции и конфигурацию для конкретного пространства.', carving: 'Орнамент и детали рельефа в разработке.', dimensions: 'Размеры и варианты исполнения уточняются.' }
    ]
  },
  ...Array.from({ length: 4 }, (_, i) => ({ id: `collection-${i + 2}`, published: false, title: '', origin: '', description: '', products: [] }))
];

const productDialog = document.querySelector('#product-modal');
const printDialog = document.querySelector('#print-modal');
const photo = document.querySelector('#product-photo');
const placeholder = document.querySelector('#product-placeholder');
const compositionField = document.querySelector('#composition-field');
const lightingField = document.querySelector('#lighting-field');
const variantControls = document.querySelector('#variants');
const lightControls = [...document.querySelectorAll('[data-light]')];
let activeCollection;
let activeProduct;
let selected;
let light = 'day';

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function renderCollections() {
  const root = document.querySelector('#collections-root');
  for (const [index, collection] of collections.filter(c => c.published).entries()) {
    const group = element('div', 'collection-group');
    group.dataset.collection = collection.id;
    const intro = element('div', 'section-top');
    const heading = element('div', 'collection-heading');
    const title = element('h2', '', collection.title);
    title.id = index === 0 ? 'collection-title' : `collection-title-${collection.id}`;
    heading.append(title, element('p', 'collection-origin', collection.origin));
    intro.append(heading, element('p', '', collection.description));
    const grid = element('div', 'product-grid');
    for (const product of collection.products) {
      const button = element('button', 'product');
      button.type = 'button';
      button.dataset.product = product.id;
      button.setAttribute('aria-haspopup', 'dialog');
      const image = element('span', 'product-image');
      if (product.cover) {
        const img = element('img');
        img.src = product.cover;
        img.alt = product.coverAlt || product.name;
        img.loading = 'lazy';
        image.append(img);
      } else {
        image.classList.add('image-placeholder');
        image.setAttribute('role', 'img');
        image.setAttribute('aria-label', `Место для фотографии: ${product.name}`);
      }
      const foot = element('span', 'card-foot');
      const text = element('span');
      text.append(element('span', 'product-name', product.name), element('span', 'product-type', product.type));
      const plus = element('i', 'round-plus');
      plus.setAttribute('aria-hidden', 'true');
      foot.append(text, plus);
      button.append(image, foot);
      button.addEventListener('click', () => openProduct(collection, product));
      grid.append(button);
    }
    group.append(intro, grid);
    root.append(group);
  }
}

function openProduct(collection, product) {
  activeCollection = collection;
  activeProduct = product;
  selected = product.defaultVariant || Object.keys(product.variants || {})[0];
  light = 'day';
  variantControls.replaceChildren();
  for (const [key, variant] of Object.entries(product.variants || {})) {
    const button = element('button', '', variant.choiceLabel || variant.name);
    button.type = 'button';
    button.dataset.choice = key;
    button.addEventListener('click', () => { selected = key; showProduct(); });
    variantControls.append(button);
  }
  showProduct();
  productDialog.showModal();
}

function showProduct() {
  const product = activeProduct;
  const variant = product.variants?.[selected];
  document.querySelector('#product-heading').textContent = product.name;
  document.querySelector('#product-collection').textContent = activeCollection.title;
  const variantName = document.querySelector('#variant-name');
  variantName.textContent = variant?.name || '';
  variantName.hidden = !variant;
  document.querySelector('#product-desc').textContent = variant?.description || product.description || '';
  const carving = variant?.carving || product.carving || '';
  document.querySelector('#product-carving').textContent = carving;
  document.querySelector('#carving-note').hidden = !carving;
  const dimensions = document.querySelector('#product-dimensions');
  dimensions.textContent = product.dimensions || '';
  dimensions.hidden = !product.dimensions;
  compositionField.hidden = !variant;
  lightingField.hidden = !product.lighting;
  const image = variant?.images?.[light] || product.imageFor?.(selected, light) || product.image;
  photo.hidden = !image;
  placeholder.hidden = Boolean(image);
  placeholder.setAttribute('aria-label', `Место для фотографии: ${product.name}`);
  if (image) {
    photo.src = image;
    photo.alt = product.name + (variant ? ` «${variant.name}»` : '') + (product.lighting ? (light === 'day' ? '. Дневной свет.' : '. Лампа включена, эскиз.') : '');
  } else {
    photo.removeAttribute('src');
    photo.alt = '';
  }
  photo.parentElement.classList.toggle('is-lit', Boolean(product.lighting && light === 'light'));
  document.querySelector('#lighting-caption').hidden = !product.lighting;
  for (const button of variantControls.querySelectorAll('[data-choice]')) button.setAttribute('aria-pressed', String(button.dataset.choice === selected));
  for (const button of lightControls) button.setAttribute('aria-pressed', String(button.dataset.light === light));
}

for (const button of lightControls) {
  button.addEventListener('click', () => { light = button.dataset.light; showProduct(); });
}
for (const trigger of document.querySelectorAll('[data-open-print]')) {
  trigger.addEventListener('click', () => printDialog.showModal());
}
for (const dialog of [productDialog, printDialog]) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
document.querySelector('[data-product-custom]').addEventListener('click', () => productDialog.close());
renderCollections();

function setupHeroGallery() {
  const hero = document.querySelector('.hero');
  const slides = [...hero.querySelectorAll('[data-slide]')];
  const controls = hero.querySelector('.hero-controls');
  const pickers = [...controls.querySelectorAll('[data-frame]')];
  const toggle = controls.querySelector('.rotation-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 6000;
  let index = 0;
  let playing = !reducedMotion.matches;
  let inView = true;
  let timer;

  function selectFrame(next) {
    const incoming = slides[next];
    if (!incoming.complete || !incoming.naturalWidth) return;
    index = next;
    for (const slide of slides) slide.classList.toggle('is-active', slide === incoming);
    for (const picker of pickers) {
      picker.setAttribute('aria-pressed', String(picker.dataset.frame === incoming.dataset.slide));
    }
  }

  function schedule() {
    clearTimeout(timer);
    if (!playing || !inView || document.hidden) return;
    timer = setTimeout(() => {
      for (let offset = 1; offset < slides.length; offset++) {
        const next = (index + offset) % slides.length;
        if (slides[next].complete && slides[next].naturalWidth) {
          selectFrame(next);
          break;
        }
      }
      schedule();
    }, interval);
  }

  function setPlaying(enabled) {
    playing = enabled;
    toggle.classList.toggle('is-paused', !playing);
    toggle.setAttribute('aria-label', playing ? 'Приостановить смену кадров' : 'Возобновить смену кадров');
    schedule();
  }

  for (const picker of pickers) {
    picker.addEventListener('click', () => {
      const next = slides.findIndex(slide => slide.dataset.slide === picker.dataset.frame);
      selectFrame(next);
      setPlaying(false);
    });
  }
  toggle.addEventListener('click', () => setPlaying(!playing));
  reducedMotion.addEventListener('change', event => setPlaying(!event.matches));
  document.addEventListener('visibilitychange', schedule);
  const observer = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    schedule();
  });
  observer.observe(hero);
  controls.hidden = false;
  setPlaying(playing);
}

setupHeroGallery();
