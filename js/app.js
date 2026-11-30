(function () {
  "use strict";

  const products = window.PALBAG_PRODUCTS;
  const reviewRecords = Array.isArray(window.PALBAG_REVIEWS) ? window.PALBAG_REVIEWS : [];
  const seoConfig = window.PALBAG_SEO_CONFIG;
  const productMap = new Map(products.map((product) => [product.id, product]));
  const publishedReviews = getPublishedReviews();
  const ratedReviews = publishedReviews.filter((review) => Number.isInteger(review.rating));
  const page = document.body.dataset.page || "home";
  const pageBrand = document.body.dataset.brand || "BALENCIAGA";
  const telegramUrl = "https://t.me/almirkhialov";
  const money = new Intl.NumberFormat("ru-RU");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const colorNames = {
    "#1c1b1a": "Чёрный",
    "#8a5a3c": "Коньяк",
    "#d2c7b6": "Песочный",
    "#6d6a58": "Оливковый",
    "#5a2a2e": "Бордо"
  };
  const categoryNames = {
    "тоуты": "Тоуты",
    "кросс-боди": "Кросс-боди",
    "на плечо": "На плечо",
    "мини-сумки": "Мини-сумки"
  };
  const brands = [...new Set(products.map((product) => product.brand).filter(Boolean))].sort();
  const imageDimensionOverrides = {
    "assets/balenciaga/bel-air-03-back.jpeg": [768, 989],
    "assets/balenciaga/rodeo-black-02.jpeg": [768, 868],
    "assets/balenciaga/lookbook-carry-all-01.jpg": [768, 768],
    "assets/balenciaga/lookbook-carry-all-02.jpg": [768, 768],
    "assets/home-banners/promo-two-bags.jpg": [768, 768],
    "assets/home-banners/promo-two-bags-mobile.jpeg": [720, 720],
    "assets/home-banners/promo-three-bags.jpg": [1964, 768]
  };
  const state = {
    catalog: {
      categories: new Set(new URLSearchParams(location.search).getAll("category")),
      brands: new Set(new URLSearchParams(location.search).getAll("brand")),
      colors: new Set(),
      min: "",
      max: "",
      search: new URLSearchParams(location.search).get("search") || "",
      sort: new URLSearchParams(location.search).get("sort") || "popular"
    },
    drawerOpen: false,
    selectedColor: null,
    selectedSize: null,
    reviews: { productId: null, sort: "date-desc", visible: 6 },
    toastTimer: null,
    heroTimer: null,
    heroPaused: false,
    promoTimer: null,
    promoIndex: 0,
    promoPaused: false
  };
  let headerScrollHandler = null;

  const icons = {
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.8 8.8c0 5.2-8.8 10.1-8.8 10.1S3.2 14 3.2 8.8a4.5 4.5 0 0 1 8.8-1.3 4.5 4.5 0 0 1 8.8 1.3Z"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.2 8.5h15.6l1 12H3.2l1-12Z"/><path d="M8 9V6a4 4 0 0 1 8 0v3"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H5m6 6-6-6 6-6"/></svg>',
    right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>',
    truck: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v11H3zM14 10h4l3 3v4h-7z"/><circle cx="7.5" cy="18" r="1.7"/><circle cx="17.5" cy="18" r="1.7"/></svg>',
    return: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4m0 5h5"/><path d="M5 8a8 8 0 1 1-1 6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
    gift: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10h18v11H3zM2 6h20v4H2zM12 6v15"/><path d="M12 6H8.5a2.5 2.5 0 1 1 2.5-2.5V6Zm0 0h3.5a2.5 2.5 0 1 0-2.5-2.5V6Z"/></svg>',
    filter: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M7 12h10m-7 5h4"/><circle cx="8" cy="7" r="1.5" fill="#fff"/><circle cx="15" cy="12" r="1.5" fill="#fff"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
    pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13L19 12 8 5.5Z"/></svg>'
  };

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);
  }

  function observeProductVideos() {
    const videos = document.querySelectorAll("[data-product-video-player]");
    if (!videos.length) return;
    if (!("IntersectionObserver" in window)) {
      videos.forEach((video) => video.closest(".product-gallery__video-frame")?.classList.add("is-fallback"));
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        const video = entry.target;
        const frame = video.closest(".product-gallery__video-frame");
        if (!entry.isIntersecting) {
          video.pause();
          return;
        }
        if (!video.dataset.sourceLoaded) {
          if (!video.canPlayType("video/mp4")) {
            frame?.classList.add("is-fallback");
            currentObserver.unobserve(video);
            return;
          }
          video.dataset.sourceLoaded = "true";
          video.src = video.dataset.videoSrc;
          video.load();
        }
        const playback = video.play();
        if (playback) playback.catch(() => {
          frame?.classList.add("is-fallback");
          currentObserver.unobserve(video);
        });
      });
    }, { rootMargin: "0px", threshold: 0.15 });

    videos.forEach((video) => {
      const frame = video.closest(".product-gallery__video-frame");
      video.muted = true;
      video.playsInline = true;
      video.addEventListener("playing", () => frame?.classList.add("is-playing"), { once: true });
      video.addEventListener("error", () => {
        video.pause();
        frame?.classList.add("is-fallback");
        observer.unobserve(video);
      }, { once: true });
      observer.observe(video);
    });
  }

  function formatPrice(value) {
    if (value == null) return "Цена не указана";
    return `${money.format(value)} ₽`;
  }

  function getSizeOptions(product) {
    if (Array.isArray(product.sizes) && product.sizes.length) return product.sizes;
    if (product.type === "tote") {
      return [
        { name: "Medium", price: product.price },
        { name: "Large", price: product.price }
      ];
    }
    return [{ name: "One size", price: product.price }];
  }

  function getDefaultSize(product) {
    return getSizeOptions(product)[0].name;
  }

  function getProductPrice(product, size) {
    return getSizeOptions(product).find((option) => option.name === size)?.price ?? product.price;
  }

  function getPriceLabel(product) {
    const prices = getSizeOptions(product).map((option) => option.price);
    if (prices.every((price) => price == null)) return "Цена не указана";
    const lowestPrice = Math.min(...prices);
    return prices.some((price) => price !== lowestPrice) ? `от ${formatPrice(lowestPrice)}` : formatPrice(lowestPrice);
  }

  function isValidReviewDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00Z`);
    return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }

  function isValidReviewRating(value) {
    return Number.isInteger(value) && value >= 1 && value <= 5;
  }

  function getPublishedReviews() {
    const seenIds = new Set();
    return reviewRecords.filter((review) => {
      if (!review || review.status !== "published" || review.permissionGranted !== true) return false;
      if (typeof review.id !== "string" || !review.id.trim()) return false;
      const id = review.id.trim();
      if (seenIds.has(id)) return false;
      if (typeof review.author !== "string" || !review.author.trim()) return false;
      if (typeof review.text !== "string" || !review.text.trim()) return false;
      if (typeof review.purchaseVerified !== "boolean") return false;
      if (review.scope === "store" && review.productId === null) {
        if (review.rating !== null && !isValidReviewRating(review.rating)) return false;
        if (review.date !== null && !isValidReviewDate(review.date)) return false;
      } else {
        if (typeof review.productId !== "string" || review.productId.trim() !== review.productId || !productMap.has(review.productId)) return false;
        if (!isValidReviewRating(review.rating) || !isValidReviewDate(review.date)) return false;
      }
      seenIds.add(id);
      return true;
    });
  }

  function getProductReviews(productId) {
    return publishedReviews.filter((review) => review.productId === productId);
  }

  function getStoreReviews() {
    return publishedReviews.filter((review) => review.scope === "store" && review.productId === null);
  }

  function getReviewSummary(productId) {
    const reviews = productId ? getProductReviews(productId) : ratedReviews;
    if (!reviews.length && productId) {
      const ratingStats = productMap.get(productId)?.ratingStats;
      if (ratingStats && Number.isFinite(ratingStats.average) && ratingStats.average >= 1 && ratingStats.average <= 5 && Number.isInteger(ratingStats.ratingCount) && ratingStats.ratingCount > 0) {
        return { count: ratingStats.ratingCount, average: ratingStats.average, countType: "ratings" };
      }
    }
    if (!reviews.length) return { count: 0, average: null, countType: "ratings" };
    const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
    return {
      count: reviews.length,
      average,
      countType: productId ? "reviews" : "ratings"
    };
  }

  function getReviewDistribution(reviews) {
    return [5, 4, 3, 2, 1].map((rating) => ({
      rating,
      count: reviews.filter((review) => review.rating === rating).length
    }));
  }

  function formatReviewDate(value) {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(new Date(`${value}T12:00:00`));
  }

  function ratingStarsMarkup(rating, className = "product-rating__stars") {
    const fill = Math.max(0, Math.min(100, rating / 5 * 100));
    return `<span class="${escapeHTML(className)}" style="--star-fill:${fill}%" aria-hidden="true">★★★★★</span>`;
  }

  function productRatingCountLabel(summary) {
    const forms = summary.countType === "reviews"
      ? ["отзыв", "отзыва", "отзывов"]
      : ["оценка", "оценки", "оценок"];
    return `${summary.count} ${pluralRu(summary.count, forms)}`;
  }

  function productRatingMarkup(productId, className = "product-rating") {
    const summary = getReviewSummary(productId);
    if (!summary.count) return "";
    const average = summary.average.toFixed(1).replace(".", ",");
    const countLabel = productRatingCountLabel(summary);
    const currentProductId = new URLSearchParams(location.search).get("id");
    const href = page === "product" && currentProductId === productId
      ? "#product-reviews"
      : `product.html?id=${encodeURIComponent(productId)}#product-reviews`;
    return `<a class="${escapeHTML(className)}" href="${href}" aria-label="${escapeHTML(`Оценка ${average} из 5, ${countLabel}`)}">
      ${ratingStarsMarkup(summary.average)}
      <span class="product-rating__value"><strong>${average}</strong><span>${countLabel}</span></span>
    </a>`;
  }

  function reviewCardMarkup(review) {
    const product = productMap.get(review.productId);
    const productLabel = product?.variantLabel ? `${product.name} — ${product.variantLabel}` : product?.name || "Товар";
    const productUrl = product ? `product.html?id=${encodeURIComponent(review.productId)}#product-reviews` : "";
    const reviewerPhoto = review.photoPermission === true && typeof review.photo === "string" && /^assets\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]+\.(?:jpe?g|png|webp)$/i.test(review.photo)
      ? review.photo
      : null;
    const imagePath = reviewerPhoto || product?.images?.[0];
    const imageMarkup = imagePath
      ? responsiveImage(imagePath, reviewerPhoto ? `Фотография к отзыву ${review.author}` : "", {
          className: "product-review__image",
          loading: "lazy",
          avif: !reviewerPhoto && product?.hasAvifImages !== false
        })
      : "";
    const isLong = review.text.length > 240;
    const contextMarkup = product
      ? `<a class="product-review__product" href="${productUrl}">${imageMarkup}<span>${escapeHTML(productLabel)}</span></a>`
      : `<div class="product-review__store">
          ${imageMarkup ? `<span class="product-review__store-photo">${imageMarkup}</span>` : ""}
          <span>Отзыв о магазине PALBAG</span>
        </div>`;

    return `<article class="product-review${product ? "" : " product-review--store"}" data-review-id="${escapeHTML(review.id)}">
      ${contextMarkup}
      <header class="product-review__meta">
        <div class="product-review__author">
          <strong>${escapeHTML(review.author)}</strong>
          ${review.purchaseVerified ? `<span class="product-review__verified">Покупка подтверждена</span>` : ""}
        </div>
        ${isValidReviewDate(review.date) ? `<time datetime="${escapeHTML(review.date)}">${formatReviewDate(review.date)}</time>` : ""}
      </header>
      ${isValidReviewRating(review.rating) ? `<div class="product-review__stars" role="img" aria-label="${escapeHTML(`Оценка: ${review.rating} из 5`)}">${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</div>` : ""}
      <p class="product-review__text${isLong ? " product-review__text--collapsible" : ""}">${escapeHTML(review.text)}</p>
      ${isLong ? `<button class="product-review__expand" type="button" data-review-expand aria-expanded="false">Читать полностью</button>` : ""}
    </article>`;
  }

  function storeReviewPreviewMarkup() {
    const reviews = getStoreReviews();
    if (!reviews.length) return "";
    const countLabel = `${reviews.length} ${pluralRu(reviews.length, ["отзыв", "отзыва", "отзывов"])}`;
    return `<section class="product-reviews__general" aria-label="Отзывы о магазине">
      <header class="product-reviews__general-header">
        <span class="eyebrow">Отзывы о магазине</span>
        <a class="text-link" href="reviews.html">Все ${countLabel} ${icons.arrow}</a>
      </header>
      <div class="product-reviews__list product-reviews__general-list">
        ${reviews.slice(0, 3).map((review) => reviewCardMarkup(review)).join("")}
      </div>
    </section>`;
  }

  function reviewInvitationMarkup() {
    return `<aside class="product-reviews__invitation" aria-labelledby="product-review-invitation-title">
      <div>
        <span class="eyebrow">Подарок за отзыв</span>
        <h3 class="section-title" id="product-review-invitation-title">Получите скидку 5%</h3>
        <p>Поделитесь честным впечатлением о покупке в Telegram. Скидка предоставляется за отзыв и не зависит от его оценки.</p>
      </div>
      <a class="button" href="${telegramUrl}" target="_blank" rel="noopener noreferrer">Написать отзыв ${icons.arrow}</a>
    </aside>`;
  }

  function productReviewsMarkup(productId) {
    const reviews = getProductReviews(productId);
    const summary = getReviewSummary(productId);
    const generalReviewsMarkup = storeReviewPreviewMarkup();
    if (!reviews.length) {
      const average = summary.count ? summary.average.toFixed(1).replace(".", ",") : "";
      const countLabel = summary.count ? productRatingCountLabel(summary) : "";
      const aggregateNote = summary.count
        ? `Рейтинг модели — ${average} из 5 (${countLabel}).`
        : "Рейтинг модели пока не указан.";
      const emptyState = generalReviewsMarkup ? "" : `<div class="product-reviews__empty">
        <p>Текстовых отзывов об этой модели пока нет.</p>
      </div>`;
      return `<section class="product-reviews product-reviews--summary-only section wrap" id="product-reviews" aria-labelledby="product-reviews-title">
        <header class="product-reviews__header">
          <div class="product-reviews__heading">
            <span class="eyebrow">${summary.count ? "Оценки модели" : "Мнения покупателей"}</span>
            <h2 class="section-title" id="product-reviews-title">Отзывы покупателей</h2>
            <p>${aggregateNote}</p>
          </div>
          ${summary.count ? `<div class="product-reviews__summary product-reviews__summary--aggregate" aria-label="${escapeHTML(`Средняя оценка ${average} из 5, ${countLabel}`)}">
            <span class="eyebrow">Рейтинг модели</span>
            <strong>${average}</strong>
            ${ratingStarsMarkup(summary.average, "product-reviews__stars")}
            <span>${countLabel}</span>
          </div>` : ""}
        </header>
        ${generalReviewsMarkup || emptyState}
        ${reviewInvitationMarkup()}
      </section>`;
    }

    const orderedReviews = [...reviews].sort((first, second) => {
      const dateOrder = second.date.localeCompare(first.date);
      if (state.reviews.sort === "date-asc") return -dateOrder;
      if (state.reviews.sort === "rating-desc") return second.rating - first.rating || dateOrder;
      if (state.reviews.sort === "rating-asc") return first.rating - second.rating || dateOrder;
      return dateOrder;
    });
    const visibleReviews = orderedReviews.slice(0, state.reviews.visible);
    const average = summary.average.toFixed(1).replace(".", ",");
    const countLabel = productRatingCountLabel(summary);

    return `<section class="product-reviews section wrap" id="product-reviews" aria-labelledby="product-reviews-title">
      <header class="product-reviews__header">
        <div class="product-reviews__heading">
          <span class="eyebrow">Отзывы покупателей</span>
          <h2 class="section-title" id="product-reviews-title">Отзывы о модели</h2>
          <p>Отзывы о модели от покупателей.</p>
        </div>
        <div class="product-reviews__summary" aria-label="${escapeHTML(`Средняя оценка ${average} из 5, ${countLabel}`)}">
          <strong>${average}</strong>
          ${ratingStarsMarkup(summary.average, "product-reviews__stars")}
          <span>${countLabel}</span>
        </div>
      </header>
      <div class="product-reviews__toolbar">
        <span>${countLabel}</span>
        <label>Сортировка
          <select data-review-sort aria-label="Сортировать отзывы">
            <option value="date-desc" ${state.reviews.sort === "date-desc" ? "selected" : ""}>Сначала новые</option>
            <option value="date-asc" ${state.reviews.sort === "date-asc" ? "selected" : ""}>Сначала старые</option>
            <option value="rating-desc" ${state.reviews.sort === "rating-desc" ? "selected" : ""}>Сначала выше оценка</option>
            <option value="rating-asc" ${state.reviews.sort === "rating-asc" ? "selected" : ""}>Сначала ниже оценка</option>
          </select>
        </label>
      </div>
      <div class="product-reviews__list" aria-live="polite">
        ${visibleReviews.map((review) => reviewCardMarkup(review)).join("")}
      </div>
      ${visibleReviews.length < reviews.length
        ? `<button class="button button--outline product-reviews__more" type="button" data-review-more>Показать ещё ${Math.min(6, reviews.length - visibleReviews.length)}</button>`
        : ""}
      ${generalReviewsMarkup}
      ${reviewInvitationMarkup()}
    </section>`;
  }

  function reviewsPageMarkup() {
    if (state.reviews.productId !== "all") state.reviews = { productId: "all", sort: "date-desc", visible: 6 };
    const reviews = [...publishedReviews];
    const summary = getReviewSummary();
    const countLabel = `${reviews.length} ${pluralRu(reviews.length, ["отзыв", "отзыва", "отзывов"])}`;
    const distribution = getReviewDistribution(ratedReviews);
    const ratedProductCount = products.filter((product) => product.ratingStats?.ratingCount > 0).length;
    const hasDatedReviews = reviews.some((review) => isValidReviewDate(review.date));
    const hasRatedReviews = reviews.some((review) => isValidReviewRating(review.rating));
    const orderedReviews = reviews.sort((first, second) => {
      const firstHasDate = isValidReviewDate(first.date);
      const secondHasDate = isValidReviewDate(second.date);
      const dateOrder = firstHasDate && secondHasDate ? second.date.localeCompare(first.date) : 0;
      if (state.reviews.sort === "date-asc") {
        if (firstHasDate !== secondHasDate) return firstHasDate ? -1 : 1;
        return firstHasDate ? -dateOrder : 0;
      }
      if (state.reviews.sort === "rating-desc" || state.reviews.sort === "rating-asc") {
        const firstHasRating = isValidReviewRating(first.rating);
        const secondHasRating = isValidReviewRating(second.rating);
        if (firstHasRating !== secondHasRating) return firstHasRating ? -1 : 1;
        if (!firstHasRating) return dateOrder;
        const ratingOrder = state.reviews.sort === "rating-desc" ? second.rating - first.rating : first.rating - second.rating;
        return ratingOrder || dateOrder;
      }
      if (firstHasDate !== secondHasDate) return firstHasDate ? -1 : 1;
      return dateOrder;
    });
    const visibleReviews = orderedReviews.slice(0, state.reviews.visible);

    return `<div class="wrap reviews-page">
      <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Отзывы</span></nav>
      <header class="page-heading reviews-page__heading">
        <div class="page-heading__copy">
          <span class="eyebrow">Опыт покупателей</span>
          <h1 class="page-title">Отзывы о PalBag</h1>
          <p>Публикуем отзывы с разрешения авторов и указываем подтверждённую покупку только после проверки заказа.</p>
        </div>
      </header>
      ${summary.count
        ? `<section class="reviews-overview" aria-labelledby="reviews-overview-title">
            <div class="reviews-overview__score">
              <span class="eyebrow">Общий рейтинг магазина</span>
              <h2 class="section-title" id="reviews-overview-title">${summary.average.toFixed(1).replace(".", ",")}</h2>
              ${ratingStarsMarkup(summary.average, "product-reviews__stars")}
              <span>${summary.count} оценок</span>
            </div>
            <div class="reviews-overview__distribution" aria-label="Распределение оценок">
              ${distribution.map(({ rating, count }) => {
                const percentage = count / summary.count * 100;
                return `<div class="reviews-overview__row" aria-label="${rating} ${pluralRu(rating, ["звезда", "звезды", "звёзд"])}: ${count}">
                  <span>${rating} <span aria-hidden="true">★</span></span>
                  <span class="reviews-overview__track"><span style="width:${percentage}%"></span></span>
                  <span>${count}</span>
                </div>`;
              }).join("")}
            </div>
          </section>`
        : `<section class="reviews-overview reviews-overview--text-only" aria-labelledby="reviews-overview-title">
            <div class="reviews-overview__score">
              <span class="eyebrow">Отзывы о магазине</span>
              <h2 class="section-title" id="reviews-overview-title">${reviews.length}</h2>
              <span class="reviews-overview__count-label">${countLabel} в общей ленте</span>
              <p class="reviews-overview__no-rating">Оценки к этим текстам не передавались, поэтому общий рейтинг магазина не рассчитывается.</p>
            </div>
            <div class="reviews-overview__catalog">
              <div class="reviews-overview__catalog-count"><strong>${ratedProductCount}</strong><span>моделей с рейтингом</span></div>
              <div class="reviews-overview__catalog-copy">
                <span class="eyebrow">Оценки товаров</span>
                <p>Подтверждённые оценки каждой модели показаны отдельно — в каталоге и на страницах товаров.</p>
                <a class="text-link" href="catalog.html">Смотреть каталог ${icons.arrow}</a>
              </div>
            </div>
          </section>`}
      <section class="reviews-page__list" aria-labelledby="reviews-list-title">
        <div class="section-head">
          <div class="section-head__copy"><span class="eyebrow">Мнения покупателей</span><h2 class="section-title" id="reviews-list-title">Отзывы покупателей</h2></div>
          ${hasDatedReviews || hasRatedReviews ? `<label class="reviews-page__sort">Сортировка
            <select data-review-sort aria-label="Сортировать отзывы">
              ${hasDatedReviews ? `<option value="date-desc" ${state.reviews.sort === "date-desc" ? "selected" : ""}>Сначала новые</option>
              <option value="date-asc" ${state.reviews.sort === "date-asc" ? "selected" : ""}>Сначала старые</option>` : ""}
              ${hasRatedReviews ? `<option value="rating-desc" ${state.reviews.sort === "rating-desc" ? "selected" : ""}>Сначала выше оценка</option>
              <option value="rating-asc" ${state.reviews.sort === "rating-asc" ? "selected" : ""}>Сначала ниже оценка</option>` : ""}
            </select>
          </label>` : ""}
        </div>
        ${reviews.length
          ? `<div class="product-reviews__list reviews-page__cards" aria-live="polite">${visibleReviews.map((review) => reviewCardMarkup(review)).join("")}</div>
             ${visibleReviews.length < reviews.length
               ? `<button class="button button--outline product-reviews__more" type="button" data-review-more>Показать ещё ${Math.min(6, reviews.length - visibleReviews.length)}</button>`
               : ""}`
          : `<div class="reviews-page__empty"><p>Пока нет опубликованных отзывов. Здесь появятся отзывы, размещённые с разрешения авторов.</p><a class="text-link" href="catalog.html">Перейти в каталог ${icons.arrow}</a></div>`}
      </section>
    </div>`;
  }

  function getPageUrl(file) {
    return file === "index.html" ? seoConfig.siteUrl : new URL(file, seoConfig.siteUrl).href;
  }

  function setMetaContent(selector, attribute, key, content) {
    let meta = document.head.querySelector(selector);
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute(attribute, key);
      document.head.append(meta);
    }
    meta.content = content;
  }

  function setJsonLd(id, data) {
    let script = document.getElementById(id);
    if (!script) {
      script = document.createElement("script");
      script.id = id;
      script.type = "application/ld+json";
      document.head.append(script);
    }
    script.textContent = JSON.stringify(data);
  }

  function configureAnalytics() {
    const analytics = seoConfig.analytics || {};
    const googleAnalyticsId = analytics.googleAnalyticsId?.trim();
    const yandexMetricaId = analytics.yandexMetricaId?.trim();

    if (googleAnalyticsId) {
      if (!/^G-[A-Z0-9]+$/i.test(googleAnalyticsId)) {
        console.error("Некорректный GA4 ID в js/seo-config.js.");
      } else {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () {
          window.dataLayer.push(arguments);
        };
        window.gtag("js", new Date());
        window.gtag("config", googleAnalyticsId);
        const script = document.createElement("script");
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(googleAnalyticsId)}`;
        document.head.append(script);
      }
    }

    if (yandexMetricaId) {
      if (!/^\d+$/.test(yandexMetricaId)) {
        console.error("Некорректный ID Яндекс Метрики в js/seo-config.js.");
      } else {
        window.ym = window.ym || function () {
          (window.ym.a = window.ym.a || []).push(arguments);
        };
        window.ym.l = Date.now();
        const script = document.createElement("script");
        script.async = true;
        script.src = "https://mc.yandex.ru/metrika/tag.js";
        document.head.append(script);
        window.ym(Number(yandexMetricaId), "init", {
          clickmap: true,
          trackLinks: true,
          accurateTrackBounce: true,
          webvisor: false
        });
      }
    }
  }

  function buildBreadcrumbSchema(canonicalUrl) {
    const breadcrumb = document.querySelector(".breadcrumb");
    if (!breadcrumb) return null;
    const items = [...breadcrumb.children]
      .filter((item) => item.matches("a, [aria-current='page']"))
      .map((item, index, list) => {
        const href = item.matches("a")
          ? item.getAttribute("href")
          : canonicalUrl;
        const itemUrl = href === "index.html" ? seoConfig.siteUrl : new URL(href, seoConfig.siteUrl).href;
        return {
          "@type": "ListItem",
          position: index + 1,
          name: item.textContent.trim(),
          item: itemUrl
        };
      });
    return items.length ? {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: items
    } : null;
  }

  function buildProductSchema(product, canonicalUrl) {
    const offers = getSizeOptions(product)
      .filter((option) => Number.isFinite(option.price))
      .map((option) => ({
        "@type": "Offer",
        priceCurrency: "RUB",
        price: option.price,
        url: canonicalUrl,
        ...(getSizeOptions(product).length > 1 ? { name: option.name } : {})
      }));
    const schema = {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${canonicalUrl}#product`,
      name: product.variantLabel ? `${product.name} — ${product.variantLabel}` : product.name,
      url: canonicalUrl,
      image: (product.images || []).map((image) => new URL(image, seoConfig.siteUrl).href),
      offers
    };
    if (product.description) schema.description = product.description;
    if (product.material) schema.material = product.material;
    if (product.category) schema.category = product.category;
    const reviews = getProductReviews(product.id);
    const summary = getReviewSummary(product.id);
    if (summary.count) {
      schema.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: summary.average,
        [summary.countType === "reviews" ? "reviewCount" : "ratingCount"]: summary.count,
        bestRating: 5,
        worstRating: 1
      };
    }
    if (reviews.length) {
      schema.review = reviews.map((review) => ({
        "@type": "Review",
        author: { "@type": "Person", name: review.author },
        datePublished: review.date,
        reviewBody: review.text,
        reviewRating: {
          "@type": "Rating",
          ratingValue: review.rating,
          bestRating: 5,
          worstRating: 1
        }
      }));
    }
    return schema;
  }

  function buildReviewsPageSchema() {
    const schema = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Отзывы покупателей о PALBAG",
      url: getPageUrl("reviews.html"),
      inLanguage: "ru-RU"
    };
    if (!publishedReviews.length) return schema;

    schema.mainEntity = {
      "@type": "ItemList",
      numberOfItems: publishedReviews.length,
      itemListElement: publishedReviews.map((review, index) => {
        const product = productMap.get(review.productId);
        const itemReviewed = product
          ? {
              "@type": "Product",
              name: product.variantLabel ? `${product.name} — ${product.variantLabel}` : product.name,
              url: new URL(`product.html?id=${encodeURIComponent(review.productId)}`, seoConfig.siteUrl).href
            }
          : {
              "@type": "Organization",
              name: "PALBAG",
              url: seoConfig.siteUrl
            };
        const reviewSchema = {
          "@type": "Review",
          author: { "@type": "Person", name: review.author },
          reviewBody: review.text,
          itemReviewed
        };
        if (isValidReviewDate(review.date)) reviewSchema.datePublished = review.date;
        if (isValidReviewRating(review.rating)) {
          reviewSchema.reviewRating = {
            "@type": "Rating",
            ratingValue: review.rating,
            bestRating: 5,
            worstRating: 1
          };
        }
        return {
          "@type": "ListItem",
          position: index + 1,
          item: reviewSchema
        };
      })
    };
    return schema;
  }

  function updateSeo(product = null, productNotFound = false) {
    const lastPathSegment = location.pathname.split("/").filter(Boolean).pop();
    const pageFile = lastPathSegment?.endsWith(".html") ? lastPathSegment : "index.html";
    const pageMetadata = seoConfig.pages[pageFile] || seoConfig.pages["index.html"];
    const canonicalUrl = product
      ? `${getPageUrl("product.html")}?id=${encodeURIComponent(product.id)}`
      : getPageUrl(pageFile);
    const repeatedNameProducts = product ? products.filter((item) => item.name === product.name) : [];
    const repeatedNameIndex = repeatedNameProducts.findIndex((item) => item.id === product?.id);
    const photoSetLabel = repeatedNameProducts.length > 1 && !product?.variantLabel
      ? `фотоподборка ${repeatedNameIndex + 1}`
      : "";
    const productLabel = product
      ? `${product.variantLabel ? `${product.name} — ${product.variantLabel}` : product.name}${photoSetLabel ? ` — ${photoSetLabel}` : ""}`
      : undefined;
    const sizeOptions = product ? getSizeOptions(product) : [];
    const sizeDescription = sizeOptions.length > 1
      ? `Размеры: ${sizeOptions.map((option) => `${option.name} — ${formatPrice(option.price)}`).join(", ")}.`
      : "";
    const productDescription = product
      ? [product.description || [
          productLabel,
          product.material ? `Материал: ${product.material}.` : "",
          sizeDescription,
          "Фотографии и сведения о модели — в каталоге PALBAG."
        ].filter(Boolean).join(" "), photoSetLabel ? `На странице фотоподборка ${repeatedNameIndex + 1}.` : "", `Цена: ${getPriceLabel(product)}.`].filter(Boolean).join(" ")
      : pageMetadata.description;
    const title = product
      ? `Реплика AAA ${productLabel} — купить | PalBag`
      : productNotFound ? "Товар не найден — PALBAG" : pageMetadata.title;
    const description = productNotFound
      ? "Товар по этой ссылке не найден. Вернитесь в каталог PALBAG и выберите другую модель."
      : productDescription || pageMetadata.description;
    const imagePath = product?.images?.[0] || pageMetadata.image;
    const imageUrl = new URL(imagePath, seoConfig.siteUrl).href;
    const robots = productNotFound || (!product && pageFile === "product.html") ? "noindex,follow" : pageMetadata.indexable
      ? "index,follow,max-image-preview:large"
      : "noindex,follow";

    document.title = title;
    const canonical = document.head.querySelector('link[rel="canonical"]');
    if (canonical) canonical.href = canonicalUrl;
    setMetaContent('meta[name="description"]', "name", "description", description);
    setMetaContent('meta[name="robots"]', "name", "robots", robots);
    setMetaContent('meta[property="og:type"]', "property", "og:type", product ? "product" : "website");
    setMetaContent('meta[property="og:title"]', "property", "og:title", title);
    setMetaContent('meta[property="og:description"]', "property", "og:description", description);
    setMetaContent('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMetaContent('meta[property="og:image"]', "property", "og:image", imageUrl);
    setMetaContent('meta[property="og:image:alt"]', "property", "og:image:alt", productLabel || title);
    setMetaContent('meta[name="twitter:title"]', "name", "twitter:title", title);
    setMetaContent('meta[name="twitter:description"]', "name", "twitter:description", description);
    setMetaContent('meta[name="twitter:image"]', "name", "twitter:image", imageUrl);

    if (page === "home") {
      setJsonLd("palbag-organization-schema", {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Organization",
            "@id": `${seoConfig.siteUrl}#organization`,
            name: "PALBAG",
            url: seoConfig.siteUrl
          },
          {
            "@type": "WebSite",
            "@id": `${seoConfig.siteUrl}#website`,
            name: "PALBAG",
            url: seoConfig.siteUrl,
            inLanguage: "ru-RU",
            publisher: { "@id": `${seoConfig.siteUrl}#organization` }
          }
        ]
      });
    }

    const breadcrumbSchema = buildBreadcrumbSchema(canonicalUrl);
    if (breadcrumbSchema) setJsonLd("palbag-breadcrumb-schema", breadcrumbSchema);
    if (product) setJsonLd("palbag-product-schema", buildProductSchema(product, canonicalUrl));
    if (page === "reviews") setJsonLd("palbag-reviews-schema", buildReviewsPageSchema());
  }

  function pluralRu(count, forms) {
    const lastTwo = Math.abs(count) % 100;
    const last = lastTwo % 10;
    if (lastTwo > 10 && lastTwo < 20) return forms[2];
    if (last > 1 && last < 5) return forms[1];
    return last === 1 ? forms[0] : forms[2];
  }

  function readStorage(key, fallback, isValid) {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    try {
      const parsed = JSON.parse(raw);
      if (isValid(parsed)) return parsed;
      console.error(`Некорректные данные в localStorage (${key}); используется пустое состояние.`);
    } catch (error) {
      console.error(`Не удалось прочитать данные PalBag (${key}).`, error);
    }
    return fallback;
  }

  function writeStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  function getCart() {
    const storedCart = readStorage("palbag-cart", [], (value) => Array.isArray(value));
    const validCart = storedCart.filter((entry) => entry && productMap.has(entry.id) && Number.isInteger(entry.quantity) && entry.quantity > 0);
    if (validCart.length !== storedCart.length) writeStorage("palbag-cart", validCart);
    return validCart.map((entry) => {
      const product = productMap.get(entry.id);
      const size = getSizeOptions(product).some((option) => option.name === entry.size)
        ? entry.size
        : getDefaultSize(product);
      return {
        id: entry.id,
        quantity: entry.quantity,
        color: typeof entry.color === "string" && entry.color.startsWith("#")
          ? entry.color
          : product.color || "",
        size
      };
    });
  }

  function getFavorites() {
    const storedFavorites = readStorage("palbag-favorites", [], (value) => Array.isArray(value));
    const validFavorites = storedFavorites.filter((id) => productMap.has(id));
    if (validFavorites.length !== storedFavorites.length) writeStorage("palbag-favorites", validFavorites);
    return validFavorites;
  }

  function setCart(cart) {
    writeStorage("palbag-cart", cart);
    updateHeaderCounts();
  }

  function setFavorites(favorites) {
    writeStorage("palbag-favorites", [...new Set(favorites)]);
    updateHeaderCounts();
  }

  function cartCount() {
    return getCart().reduce((sum, item) => sum + item.quantity, 0);
  }

  function updateHeaderCounts() {
    document.querySelectorAll("[data-cart-count]").forEach((badge) => {
      const count = cartCount();
      badge.textContent = count > 99 ? "99+" : String(count);
      badge.hidden = count === 0;
      const link = badge.closest("a");
      if (link) link.setAttribute("aria-label", `Корзина, товаров: ${count}`);
    });
    document.querySelectorAll("[data-favorites-count]").forEach((badge) => {
      const count = getFavorites().length;
      badge.textContent = count > 99 ? "99+" : String(count);
      badge.hidden = count === 0;
      const link = badge.closest("a");
      if (link) link.setAttribute("aria-label", `Избранное, товаров: ${count}`);
    });
  }

  function responsiveImage(source, alt, options = {}) {
    const avifSource = source.replace(/\.(?:jpe?g|png)$/i, ".avif");
    const [width, height] = imageDimensionOverrides[source] || [768, 1024];
    const pictureClass = options.pictureClass || "responsive-picture";
    const imageClass = options.className ? ` class="${escapeHTML(options.className)}"` : "";
    const fetchPriority = options.fetchPriority ? ` fetchpriority="${options.fetchPriority}"` : "";
    const avifSourceMarkup = options.avif === false || avifSource === source
      ? ""
      : `<source srcset="${escapeHTML(avifSource)}" type="image/avif">`;
    return `<picture class="${escapeHTML(pictureClass)}">${avifSourceMarkup}<img${imageClass} src="${escapeHTML(source)}" alt="${escapeHTML(alt)}" width="${width}" height="${height}" loading="${options.loading || "lazy"}" decoding="async"${fetchPriority}></picture>`;
  }

  function productVisual(product, index = 0, alt = "", options = {}) {
    if (!Array.isArray(product.images) || !product.images.length) {
      return `<div class="product-photo-placeholder" role="img" aria-label="${escapeHTML(alt || product.name)}"><span>Фото товара пока не добавлено</span></div>`;
    }
    const source = product.images[Math.min(index, product.images.length - 1)];
    return responsiveImage(source, alt, {
      ...options,
      className: "product-photo",
      pictureClass: "product-photo-picture",
      avif: product.hasAvifImages !== false
    });
  }

  function productCard(product) {
    const favorite = getFavorites().includes(product.id);
    const hasCustomerRating = getReviewSummary(product.id).count > 0;
    const sizeOptions = getSizeOptions(product);
    const hasVariantPrices = new Set(sizeOptions.map((option) => option.price)).size > 1;
    const requiresSizeSelection = !product.hideSizeOption && sizeOptions.length > 1;
    const productLabel = product.variantLabel ? `${product.name} — ${product.variantLabel}` : product.name;
    const buyHref = requiresSizeSelection
      ? `product.html?id=${encodeURIComponent(product.id)}`
      : telegramUrl;
    return `<article class="product-card${hasCustomerRating ? " product-card--rated" : ""}">
      <div class="product-card__visual">
        <a class="product-card__image" href="product.html?id=${encodeURIComponent(product.id)}" aria-label="Открыть товар «${escapeHTML(productLabel)}»">
          ${productVisual(product, 0, `Реплика AAA ${productLabel}`)}
          ${product.images?.length > 1 ? `<span class="product-card__alternate">${productVisual(product, 1, `Реплика AAA ${productLabel} — дополнительный вид`)}</span>` : ""}
        </a>
        ${product.badge ? `<span class="product-card__badge">${escapeHTML(product.badge)}</span>` : ""}
        <button class="icon-button product-card__favorite ${favorite ? "is-active" : ""}" type="button" data-favorite-toggle="${product.id}" aria-label="${favorite ? "Убрать из" : "Добавить в"} избранное" aria-pressed="${favorite}">
          ${icons.heart}
        </button>
        <div class="product-card__actions">
          <button type="button" ${product.price != null ? `data-add-cart="${product.id}" data-add-color="${escapeHTML(product.color || "")}" data-add-size="${getDefaultSize(product)}"` : `data-price-inquiry="${product.id}"`}>В корзину</button>
          <button class="product-card__quick-view" type="button" data-quick-view="${product.id}" aria-label="Быстрый просмотр «${escapeHTML(productLabel)}»">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>
      </div>
      <div class="product-card__info">
        <div class="product-card__title-row">
          <a class="product-card__name" href="product.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a>
          ${product.swatches?.length ? `<div class="product-card__meta" aria-label="Доступные цвета">${product.swatches.map((color) => `<span class="swatch" style="--swatch:${color}" title="${colorNames[color] || "Цвет"}"></span>`).join("")}</div>` : ""}
        </div>
        ${productRatingMarkup(product.id, "product-card__rating")}
        <span class="product-card__price">${getPriceLabel(product)}${product.oldPrice ? ` <span class="sale-price">${formatPrice(product.oldPrice)}</span>` : ""}</span>
        <div class="product-card__notes">
          ${product.variantLabel ? `<span class="product-card__note product-card__note--label">${escapeHTML(product.variantLabel)}</span>` : ""}
          ${hasVariantPrices ? `<span class="product-card__note">${sizeOptions.map((option) => `${escapeHTML(option.name)} — ${formatPrice(option.price)}`).join(" · ")}</span>` : ""}
        </div>
      </div>
      <a class="button button--small product-card__buy" href="${buyHref}" ${requiresSizeSelection ? "" : `target="_blank" rel="noopener noreferrer"`} aria-label="${requiresSizeSelection ? `Выбрать размер и купить «${escapeHTML(productLabel)}»` : `Купить «${escapeHTML(productLabel)}» в Telegram`}">Купить</a>
    </article>`;
  }

  function quickViewMarkup(product) {
    const sizes = getSizeOptions(product);
    const hasVariantPrices = new Set(sizes.map((option) => option.price)).size > 1;
    return `<div class="quick-view-backdrop" data-quick-view-backdrop>
      <section class="quick-view" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">
        <button class="icon-button quick-view__close" type="button" data-quick-view-close aria-label="Закрыть">${icons.close}</button>
        <div class="quick-view__image">${productVisual(product, 0, `Реплика AAA ${product.name}`)}</div>
        <div class="quick-view__content">
          <span class="eyebrow">${product.brand ? `${escapeHTML(product.brand)}${product.variantLabel ? ` · ${escapeHTML(product.variantLabel)}` : ""}` : `${escapeHTML(categoryNames[product.category] || product.category)} · натуральная кожа`}</span>
          <h2 id="quick-view-title">${escapeHTML(product.name)}</h2>
          ${product.description ? `<p>${escapeHTML(product.description)}</p>` : ""}
          ${product.packageContents ? `<p>Материал: ${escapeHTML(product.material)} · Комплектация: ${escapeHTML(product.packageContents)}</p>` : ""}
          <strong>${getPriceLabel(product)}${product.oldPrice ? ` <del>${formatPrice(product.oldPrice)}</del>` : ""}</strong>
          ${hasVariantPrices ? `<p class="quick-view__variant-note">Добавится размер ${escapeHTML(getDefaultSize(product))}. Другой размер можно выбрать на странице товара.</p>` : ""}
          <button class="button" type="button" ${product.price != null ? `data-quick-view-add="${product.id}" data-add-color="${product.color}" data-add-size="${getDefaultSize(product)}"` : `data-price-inquiry="${product.id}"`}>Добавить в корзину</button>
          <a class="text-link" href="product.html?id=${encodeURIComponent(product.id)}">Подробнее о модели ${icons.arrow}</a>
        </div>
      </section>
    </div>`;
  }

  function openQuickView(id) {
    const product = productMap.get(id);
    if (!product) return;
    let layer = document.getElementById("quick-view-layer");
    if (!layer) {
      layer = document.createElement("div");
      layer.id = "quick-view-layer";
      document.body.append(layer);
    }
    layer.innerHTML = quickViewMarkup(product);
    layer.querySelector(".quick-view-backdrop").classList.add("is-open");
    document.body.classList.add("is-locked");
    layer.querySelector("[data-quick-view-close]").focus();
  }

  function closeQuickView() {
    const layer = document.getElementById("quick-view-layer");
    if (layer) layer.innerHTML = "";
    if (!document.querySelector("#site-menu.is-open, [data-modal-backdrop].is-open")) {
      document.body.classList.remove("is-locked");
    }
  }

  function headerMarkup() {
    const home = page === "home";
    return `${home ? promoStripMarkup() : ""}
      <div class="site-header ${home ? "site-header--overlay" : ""}" id="sticky-header">
        <div class="header-main">
          <nav class="header-left" aria-label="Основная навигация">
            <button class="menu-trigger" type="button" data-menu-toggle aria-expanded="false" aria-controls="site-menu" aria-label="Открыть меню">
              <span class="menu-trigger__lines" aria-hidden="true"><span></span><span></span></span>
              <span class="menu-trigger__label">Меню</span>
            </button>
            <a href="catalog.html">Каталог</a>
            <a href="catalog.html?sort=new">Новинки</a>
            <a href="catalog.html?sort=popular">Бестселлеры</a>
            <a href="balenciaga.html">BALENCIAGA</a>
            <a href="chanel.html">CHANEL</a>
            <a href="moschino.html">MOSCHINO</a>
            <a href="saint-laurent.html">SAINT LAURENT</a>
          </nav>
          <a class="brand" href="index.html" aria-label="PalBag — на главную"><span>PAL</span><strong>BAG</strong></a>
          <div class="header-right">
            <nav class="header-secondary" aria-label="Информация">
              <a href="about.html">О бренде</a>
              <a href="contacts.html">Контакты</a>
            </nav>
            <div class="header-actions">
            <button class="icon-button header-mobile-search" type="button" data-mobile-search aria-label="Поиск">${icons.search}</button>
            <a class="icon-button desktop-only" href="favorites.html" aria-label="Избранное">
              ${icons.heart}<span class="count-badge" data-favorites-count hidden></span>
            </a>
            <a class="icon-button" href="cart.html" aria-label="Корзина">
              ${icons.bag}<span class="count-badge" data-cart-count hidden></span>
            </a>
            </div>
          </div>
        </div>
        <div class="mobile-search-panel" id="mobile-search-panel" hidden>
          <form class="search-field wrap" role="search" action="catalog.html">
            <input type="search" name="search" placeholder="Название или тип сумки" aria-label="Поиск по каталогу">
            <button type="submit" aria-label="Искать">${icons.search}</button>
          </form>
        </div>
      </div>
      <nav class="header-menu" id="site-menu" aria-label="Главное меню" aria-hidden="true">
        <div class="menu-main">
          <button class="icon-button menu-close" type="button" data-menu-close aria-label="Закрыть меню">${icons.close}</button>
          <span class="eyebrow">PalBag · коллекция 2026</span>
          <div class="menu-links">
            <a href="catalog.html">Каталог</a>
            <a href="balenciaga.html">BALENCIAGA</a>
            <a href="chanel.html">CHANEL</a>
            <a href="moschino.html">MOSCHINO</a>
            <a href="saint-laurent.html">SAINT LAURENT</a>
            <a href="about.html">О бренде</a>
            <a href="delivery.html">Доставка и оплата</a>
            <a href="reviews.html">Отзывы</a>
            <a href="contacts.html">Контакты</a>
            <a href="favorites.html">Избранное</a>
          </div>
        </div>
        <div class="menu-aside">
          <div class="menu-aside__art">${responsiveImage("assets/moschino/moschino-tie-me-leather-01.jpeg", "Moschino Tie Me Bag", { loading: "lazy", avif: false })}</div>
          <div class="menu-aside__copy">
            <span class="eyebrow">Вещи на каждый день</span>
            <p>Форма, которая остаётся актуальной.</p>
            <a class="text-link" href="catalog.html">Смотреть коллекцию ${icons.arrow}</a>
          </div>
        </div>
      </nav>`;
  }

  function footerMarkup() {
    return `<div class="footer">
      <div class="wrap footer-top">
        <div class="footer-brand">
          <a class="brand brand--small" href="index.html" aria-label="PalBag — на главную"><span>PAL</span><strong>BAG</strong></a>
          <p>Женские сумки из натуральных материалов. Чистые линии и внимание к деталям.</p>
        </div>
        <nav class="footer-column" aria-label="Каталог">
          <h2>Каталог</h2>
          <a href="catalog.html">Все сумки</a>
          <a href="catalog.html?sort=new">Новинки</a>
          <a href="catalog.html?sort=popular">Бестселлеры</a>
          <a href="catalog.html?category=на%20плечо">Сумки на плечо</a>
          <a href="catalog.html?category=тоуты">Тоуты</a>
          <a href="balenciaga.html">BALENCIAGA</a>
          <a href="chanel.html">CHANEL</a>
          <a href="moschino.html">MOSCHINO</a>
          <a href="saint-laurent.html">SAINT LAURENT</a>
        </nav>
        <nav class="footer-column" aria-label="Покупателям">
          <h2>Покупателям</h2>
          <a href="delivery.html">Доставка и оплата</a>
          <a href="delivery.html#returns">Возврат</a>
          <a href="reviews.html">Отзывы</a>
          <a href="about.html">О бренде</a>
          <a href="contacts.html">Контакты</a>
        </nav>
        <nav class="footer-column" aria-label="Социальные сети">
          <h2>Социальные сети</h2>
          <a href="${telegramUrl}">Telegram</a>
          <a href="https://vk.com/">VK</a>
          <a href="https://pinterest.com/">Pinterest</a>
        </nav>
      </div>
      <div class="wrap footer-bottom">
        <span>© 2026 PalBag, palbag.ru</span>
        <div><a href="#privacy">Политика конфиденциальности</a><a href="#terms">Пользовательское соглашение</a></div>
      </div>
    </div>`;
  }

  function heroMarkup() {
    const slides = [
      {
        eyebrow: "Специальное предложение",
        title: "Две сумки —\n10% выгоды",
        description: "Скидка 10% при покупке двух сумок.",
        image: "assets/home-banners/promo-two-bags.jpg",
        mobileImage: "assets/home-banners/promo-two-bags-mobile.jpeg",
        imageAlt: "Кожаные сумки в руках модели",
        backdrop: "#f1eee9",
        link: "catalog.html",
        action: "Выбрать сумки",
        percent: "−10%",
        ring: "ДВЕ СУМКИ · СКИДКА 10% · ДВЕ СУМКИ · СКИДКА 10% · "
      },
      {
        eyebrow: "Предложение PalBag",
        title: "Три сумки —\nскидка 15%",
        description: "При покупке трёх сумок скидка составит 15%.",
        image: "assets/home-banners/promo-three-bags.jpg",
        imageAlt: "Чёрная сумка-рюкзак на светлом фоне",
        backdrop: "#f7f7f5",
        link: "catalog.html",
        action: "Открыть каталог",
        percent: "−15%",
        ring: "ТРИ СУМКИ · СКИДКА 15% · ТРИ СУМКИ · СКИДКА 15% · "
      }
    ];
    const slidesMarkup = slides.map((slide, index) => `<article class="hero-slide hero-slide--photo hero-slide--campaign ${index === 0 ? "is-active" : ""}" data-hero-slide="${index}" aria-hidden="${index !== 0}" style="background:${slide.backdrop}">
      <div class="hero-copy hero-campaign__copy">
        <span class="eyebrow">${slide.eyebrow}</span>
        ${index === 0 ? `<h1 class="display">${escapeHTML(slide.title)}</h1>` : `<h2 class="display">${escapeHTML(slide.title)}</h2>`}
        <p class="lead">${slide.description}</p>
        <a class="button hero-campaign__cta" href="${slide.link}">${slide.action}${icons.arrow}</a>
        <div class="hero-campaign__quicklinks"><span>Сразу в каталог</span><a href="catalog.html?category=тоуты">Тоуты</a><a href="catalog.html?category=на%20плечо">На плечо</a><a class="hero-campaign__brand-link" href="chanel.html">Chanel</a><a class="hero-campaign__brand-link" href="balenciaga.html">Balenciaga</a><a href="catalog.html">Все сумки</a></div>
      </div>
      <div class="hero-art hero-art--photo" style="background:${slide.backdrop}">
        ${slide.mobileImage ? `<picture class="responsive-picture hero-campaign__picture"><source media="(max-width: 767px)" srcset="${slide.mobileImage}"><source srcset="${slide.image.replace(/\.(?:jpe?g|png)$/i, ".avif")}" type="image/avif"><img class="hero-campaign__image" src="${slide.image}" alt="${slide.imageAlt}" width="768" height="768" loading="${index === 0 ? "eager" : "lazy"}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ""}></picture>` : responsiveImage(slide.image, slide.imageAlt, { loading: index === 0 ? "eager" : "lazy", fetchPriority: index === 0 ? "high" : "" })}
      </div>
      <div class="hero-campaign__badge" aria-label="Скидка ${slide.percent}"><svg class="hero-campaign__badge-ring" viewBox="0 0 140 140" aria-hidden="true"><path id="hero-badge-path-${index}" d="M70,70 m-52,0 a52,52 0 1,1 104,0 a52,52 0 1,1 -104,0" fill="none"></path><text><textPath href="#hero-badge-path-${index}">${slide.ring}</textPath></text></svg><span>${slide.percent}</span></div>
    </article>`).join("");
    const progress = slides.map((slide, index) => `<button type="button" data-hero-go="${index}" aria-label="Баннер ${index + 1}" aria-current="${index === 0}"><span></span></button>`).join("");
    return `<section class="hero hero--photo hero--campaign" aria-label="Рекламные баннеры">
      <div class="hero-track" id="hero-track">${slidesMarkup}</div>
      <div class="hero-controls">
        <div class="hero-control-group">
          <span class="hero-counter" id="hero-counter">01 / ${String(slides.length).padStart(2, "0")}</span>
          <div class="hero-progress" aria-label="Выбрать баннер">${progress}</div>
          <button class="hero-arrow hero-campaign__pause" type="button" data-hero-pause aria-label="Остановить смену баннеров" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"></path></svg></button>
        </div>
        <div class="hero-arrows">
          <button class="hero-arrow" type="button" data-hero-prev aria-label="Предыдущий баннер">${icons.left}</button>
          <button class="hero-arrow" type="button" data-hero-next aria-label="Следующий баннер">${icons.right}</button>
        </div>
        <div class="hero-campaign__scrollcue"><span>Листайте</span><i></i></div>
      </div>
    </section>`;
  }

  function promoStripMarkup() {
    const items = [
      { tag: "Акция", text: "Две сумки — скидка 10%", cta: "Выбрать", href: "catalog.html" },
      { tag: "Акция", text: "Три сумки — скидка 15%", cta: "Открыть каталог", href: "catalog.html" },
      { tag: "Помощь", text: "Подберём размер и цвет — напишите нам в Telegram", cta: "Написать", href: telegramUrl },
      { tag: "Доставка", text: "Бесплатно от 20 000 ₽ · возврат в течение 7 дней", cta: "Подробнее", href: "delivery.html" }
    ];
    return `<div class="promo-strip" data-promo-strip role="region" aria-label="Акции и информация о магазине"><div class="promo-strip__inner">
      <span class="promo-strip__counter" data-promo-counter>01 / 04</span>
      <div class="promo-strip__viewport"><div class="promo-strip__track" data-promo-track>${items.map((item, index) => `<div class="promo-strip__item" data-promo-item aria-hidden="${index !== 0}"><a href="${item.href}" tabindex="${index === 0 ? "0" : "-1"}"><span class="promo-strip__tag">${item.tag}</span><span class="promo-strip__text">${item.text}</span><span class="promo-strip__link">${item.cta}${icons.arrow}</span></a></div>`).join("")}</div></div>
      <div class="promo-strip__actions"><button type="button" data-promo-pause aria-label="Остановить смену объявлений" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"></path></svg></button><button type="button" data-promo-close aria-label="Скрыть полосу"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"></path></svg></button></div>
    </div></div>`;
  }

  function homeMarkup() {
    const photographedProducts = products.filter((product) => Array.isArray(product.images) && product.images.length);
    const categoryTypes = [
      { title: "Женские сумки", category: "", image: "assets/chanel/chanel-maxi-flap-01-front.jpeg", imageAlt: "Chanel Maxi Flap Bag" },
      { title: "BALENCIAGA", href: "balenciaga.html", image: "assets/balenciaga/le-city-01.jpeg", imageAlt: "BALENCIAGA Le City" },
      { title: "Сумки на плечо", category: "на плечо", image: "assets/saint-laurent/ysl-soft-niki-01.jpeg", imageAlt: "YSL Soft Niki Medium in Lambskin" },
      { title: "Тоуты", category: "тоуты", image: "assets/balenciaga/bel-air-01-front.jpeg", imageAlt: "BALENCIAGA Bel Air Carry All Bag" },
      { title: "CHANEL", href: "chanel.html", image: "assets/chanel/chanel-maxi-flap-01-front.jpeg", imageAlt: "Chanel Maxi Flap Bag" },
      { title: "SAINT LAURENT", href: "saint-laurent.html", image: "assets/saint-laurent/ysl-soft-niki-01.jpeg", imageAlt: "YSL Soft Niki Medium in Lambskin" }
    ];
    return `${heroMarkup()}
      <section class="home-section wrap reveal">
        <div class="section-head">
          <div class="section-head__copy"><span class="eyebrow">Каталог</span><h2 class="section-title">Популярные категории</h2></div>
          <a class="text-link" href="catalog.html">Все сумки ${icons.arrow}</a>
        </div>
        <div class="category-grid">${categoryTypes.map((category, index) => `<a class="category-card ${index === 1 || index === 4 ? "category-card--offset" : ""}" href="${category.href || (category.category ? `catalog.html?category=${encodeURIComponent(category.category)}` : "catalog.html")}">
          ${category.image ? responsiveImage(category.image, category.imageAlt, { className: "category-card__image" }) : `<span class="category-card__image category-card__image--placeholder">Фото этой категории скоро появится</span>`}
          <span class="category-card__label"><span>${category.title}</span><span>${String(index + 1).padStart(2, "0")}</span></span>
        </a>`).join("")}</div>
      </section>
      <section class="brand-editorial brand-editorial--home wrap reveal">
        <div class="brand-editorial__media">${responsiveImage("assets/balenciaga/lookbook-carry-all-01.jpg", "Модель с сумкой BALENCIAGA Bel Air Carry All Bag")}</div>
        <div class="brand-editorial__copy">
          <span class="eyebrow">Дизайнерские марки · BALENCIAGA</span>
          <h2 class="section-title">BALENCIAGA</h2>
          <p>Bel Air Carry All Bag — выразительный силуэт, продуманные детали и два размера на выбор.</p>
          <a class="button" href="balenciaga.html">Открыть коллекцию ${icons.arrow}</a>
        </div>
      </section>
      <section class="brand-editorial brand-editorial--home wrap reveal">
        <div class="brand-editorial__media">${responsiveImage("assets/chanel/chanel-maxi-flap-01-front.jpeg", "Chanel Maxi Flap Bag")}</div>
        <div class="brand-editorial__copy">
          <span class="eyebrow">Дизайнерские марки · CHANEL</span>
          <h2 class="section-title">CHANEL</h2>
          <p>Chanel Maxi Flap Bag — изучите модель, фотографии и видео товара.</p>
          <a class="button" href="chanel.html">Открыть коллекцию ${icons.arrow}</a>
        </div>
      </section>
      <section class="brand-editorial brand-editorial--home wrap reveal">
        <div class="brand-editorial__media">${responsiveImage("assets/moschino/moschino-tie-me-leather-01.jpeg", "Moschino Tie Me Bag", { avif: false })}</div>
        <div class="brand-editorial__copy">
          <span class="eyebrow">Дизайнерские марки · MOSCHINO</span>
          <h2 class="section-title">MOSCHINO</h2>
          <p>Moschino Tie Me Bag есть в вариантах из натуральной замши и кожи.</p>
          <a class="button" href="moschino.html">Открыть коллекцию ${icons.arrow}</a>
        </div>
      </section>
      <section class="home-section wrap reveal">
        <div class="section-head">
          <div class="section-head__copy"><span class="eyebrow">Выбор покупателей</span><h2 class="section-title">Бестселлеры PalBag</h2></div>
          <a class="text-link" href="catalog.html">Смотреть все ${icons.arrow}</a>
        </div>
        <div class="product-grid">${photographedProducts.slice(0, 4).map(productCard).join("")}</div>
      </section>
      <section class="editorial-band reveal">
        <div class="editorial-band__art">${responsiveImage("assets/balenciaga/bel-air-04-detail.jpeg", "Деталь кожи и фурнитуры BALENCIAGA Bel Air Carry All Bag")}</div>
        <div class="editorial-band__copy">
          <span class="eyebrow">Editorial · Материал</span>
          <h2 class="section-title">Кожа, которая красиво стареет</h2>
          <p>Мы выбираем плотные натуральные материалы, сдержанную фурнитуру и швы, которые видны только вблизи. Сумка, которая становится лучше с годами.</p>
          <a class="text-link" href="about.html">О материалах ${icons.arrow}</a>
        </div>
      </section>
      <section class="home-section wrap reveal">
        <div class="section-head">
          <div class="section-head__copy"><span class="eyebrow">Зима 2026</span><h2 class="section-title">Новинки</h2></div>
          <a class="text-link" href="catalog.html?sort=new">Смотреть все ${icons.arrow}</a>
        </div>
        <div class="product-grid">${photographedProducts.slice(4).map(productCard).join("")}</div>
      </section>
      <section class="home-statement reveal">
        <span class="eyebrow">О PalBag</span>
        <p>PalBag — магазин качественных реплик сумок класса AAA. В каталоге представлены модели разных брендов; мы обращаем внимание на внешний вид, материалы и детали, а цены остаются понятными.</p>
        <a class="text-link" href="about.html">О бренде ${icons.arrow}</a>
      </section>
      <section class="home-promises wrap reveal" aria-label="Преимущества PalBag">
        <div class="home-promise">${icons.truck}<h3>Доставка по России</h3><p>Курьером и в пункты выдачи.</p></div>
        <div class="home-promise">${icons.return}<h3>Возврат по закону</h3><p>Сроки и порядок возврата описаны в правилах магазина.</p></div>
        <div class="home-promise">${icons.lock}<h3>Безопасная оплата</h3><p>Способ оплаты уточняйте у менеджера.</p></div>
        <div class="home-promise">${icons.gift}<h3>Фирменная упаковка</h3><p>Коробка и пыльник в комплекте.</p></div>
      </section>
      <section class="newsletter-section reveal">
        <div class="newsletter">
          <span class="eyebrow">Подписка</span>
          <h2>Новое — первыми</h2>
          <p>Новые коллекции и специальные предложения. Без лишних писем.</p>
          <form class="newsletter-form" data-newsletter>
            <label class="sr-only" for="newsletter-email">Ваш e-mail</label>
            <input id="newsletter-email" type="email" name="email" placeholder="Ваш e-mail" required>
            <button type="submit">Подписаться</button>
          </form>
          <small>Нажимая «Подписаться», вы соглашаетесь с политикой конфиденциальности.</small>
        </div>
      </section>`;
  }

  function filterMarkup() {
    const selectedCategories = state.catalog.categories;
    const selectedBrands = state.catalog.brands;
    const selectedColors = state.catalog.colors;
    const availableCategories = Object.entries(categoryNames).filter(([category]) =>
      products.some((product) => product.category === category)
    );
    const availableColors = Object.entries(colorNames).filter(([color]) =>
      products.some((product) => product.swatches?.includes(color))
    );
    return `<div class="filter-groups">
      ${brands.length ? `<details class="filter-group" open>
        <summary>Бренд</summary>
        <div class="filter-options">${brands.map((brand) => `<label class="filter-check"><input class="filter-input" type="checkbox" data-filter-brand="${escapeHTML(brand)}" ${selectedBrands.has(brand) ? "checked" : ""}>${escapeHTML(brand)}</label>`).join("")}</div>
      </details>` : ""}
      ${availableCategories.length ? `<details class="filter-group" open>
        <summary>Категория</summary>
        <div class="filter-options">${availableCategories.map(([key, label]) => `<label class="filter-check"><input class="filter-input" type="checkbox" data-filter-category="${key}" ${selectedCategories.has(key) ? "checked" : ""}>${label}</label>`).join("")}</div>
      </details>` : ""}
      ${availableColors.length ? `<details class="filter-group" open>
        <summary>Цвет</summary>
        <div class="filter-options">
          <div class="filter-color-list">${availableColors.map(([color, label]) => `<button class="filter-color" type="button" data-filter-color="${color}" aria-label="${label}" aria-pressed="${selectedColors.has(color)}" style="--swatch:${color}"></button>`).join("")}</div>
          <span class="muted" style="font-size:11px">${selectedColors.size ? `${selectedColors.size} выбрано` : "Выберите один или несколько"}</span>
        </div>
      </details>` : ""}
      <details class="filter-group" open>
        <summary>Цена, ₽</summary>
        <div class="filter-options">
          <div class="price-range">
            <label>От<input class="filter-input" type="number" min="0" step="500" data-filter-min value="${escapeHTML(state.catalog.min)}" placeholder="8 000"></label>
            <label>До<input class="filter-input" type="number" min="0" step="500" data-filter-max value="${escapeHTML(state.catalog.max)}" placeholder="20 000"></label>
          </div>
          <button class="text-link" type="button" data-filter-apply>Показать товары ${icons.arrow}</button>
        </div>
      </details>
      <div class="filter-actions"><button class="button button--outline button--small" type="button" data-filter-reset>Сбросить</button></div>
    </div>`;
  }

  function catalogMarkup() {
    const filtered = products.filter((product) => {
      const matchesCategory = !state.catalog.categories.size || state.catalog.categories.has(product.category);
      const matchesBrand = !state.catalog.brands.size || state.catalog.brands.has(product.brand);
      const matchesColor = !state.catalog.colors.size || product.swatches.some((color) => state.catalog.colors.has(color));
      const matchesPrice = getSizeOptions(product).some((option) =>
        (!state.catalog.min || option.price >= Number(state.catalog.min))
        && (!state.catalog.max || option.price <= Number(state.catalog.max))
      );
      const term = state.catalog.search.trim().toLocaleLowerCase("ru");
      const searchableText = [product.name, product.brand, categoryNames[product.category] || product.category, product.colorName, product.material]
        .filter(Boolean)
        .join(" ")
        .toLocaleLowerCase("ru");
      const matchesSearch = !term || searchableText.includes(term);
      return matchesCategory && matchesBrand && matchesColor && matchesPrice && matchesSearch;
    });
    const sorted = [...filtered];
    if (state.catalog.sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (state.catalog.sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    if (state.catalog.sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    if (state.catalog.sort === "new") sorted.sort((a, b) => Number(b.badge === "Новинка") - Number(a.badge === "Новинка"));
    const selectedBrand = state.catalog.brands.size === 1 ? [...state.catalog.brands][0] : "";
    const intro = state.catalog.search
      ? `<span class="eyebrow">Результаты поиска</span><h1 class="page-title">«${escapeHTML(state.catalog.search)}»</h1><p class="lead">Найдено: ${sorted.length}</p>`
      : selectedBrand
        ? `<span class="eyebrow">Коллекция бренда</span><h1 class="page-title">Реплики AAA ${escapeHTML(selectedBrand)}</h1><p class="lead">Модели бренда в каталоге PalBag.</p>`
        : `<span class="eyebrow">Коллекция PalBag</span><h1 class="page-title">Реплики сумок AAA</h1><p class="lead">Женские сумки разных моделей, материалы и цены — смотрите каталог и выбирайте подходящий вариант.</p>`;
    const activeFilters = state.catalog.categories.size + state.catalog.brands.size + state.catalog.colors.size;
    return `<div class="wrap">
      <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Каталог</span></nav>
      <header class="catalog-intro"><div class="catalog-intro__copy">${intro}</div><span class="eyebrow">${sorted.length} ${pluralRu(sorted.length, ["модель", "модели", "моделей"])}</span></header>
      <div class="catalog-layout">
        <aside class="filters" aria-label="Фильтры каталога">${filterMarkup()}</aside>
        <section aria-label="Товары каталога">
          <div class="catalog-toolbar">
            <button class="filter-mobile-trigger" type="button" data-filter-open>${icons.filter} Фильтры${activeFilters ? ` · ${activeFilters}` : ""}</button>
            <span class="catalog-count">${sorted.length} ${pluralRu(sorted.length, ["модель", "модели", "моделей"])}</span>
            <label class="catalog-sort">Сортировка
              <select data-sort>
                <option value="popular" ${state.catalog.sort === "popular" ? "selected" : ""}>По популярности</option>
                <option value="new" ${state.catalog.sort === "new" ? "selected" : ""}>Сначала новинки</option>
                <option value="price-asc" ${state.catalog.sort === "price-asc" ? "selected" : ""}>Сначала дешевле</option>
                <option value="price-desc" ${state.catalog.sort === "price-desc" ? "selected" : ""}>Сначала дороже</option>
                <option value="name" ${state.catalog.sort === "name" ? "selected" : ""}>По названию</option>
              </select>
            </label>
          </div>
          <div class="catalog-products">${sorted.length ? sorted.map(productCard).join("") : `<div class="empty-state"><h2>Ничего не найдено</h2><p>Попробуйте изменить запрос или сбросить фильтры.</p><button class="button button--outline button--small" type="button" data-filter-reset>Сбросить фильтры</button></div>`}</div>
          <div class="brand-catalog-promo">
            ${responsiveImage("assets/balenciaga/lookbook-carry-all-02.jpg", "BALENCIAGA Bel Air Carry All Bag")}
            <div><span class="eyebrow">BALENCIAGA</span><p>Откройте отдельную коллекцию бренда.</p></div>
            <a class="text-link" href="balenciaga.html">Перейти в BALENCIAGA ${icons.arrow}</a>
          </div>
          <div class="brand-catalog-promo">
            ${responsiveImage("assets/chanel/chanel-maxi-flap-01-front.jpeg", "Chanel Maxi Flap Bag")}
            <div><span class="eyebrow">CHANEL</span><p>Откройте отдельную коллекцию бренда.</p></div>
            <a class="text-link" href="chanel.html">Перейти в CHANEL ${icons.arrow}</a>
          </div>
          <div class="brand-catalog-promo">
            ${responsiveImage("assets/moschino/moschino-tie-me-leather-01.jpeg", "Moschino Tie Me Bag", { avif: false })}
            <div><span class="eyebrow">MOSCHINO</span><p>Откройте отдельную коллекцию бренда.</p></div>
            <a class="text-link" href="moschino.html">Перейти в MOSCHINO ${icons.arrow}</a>
          </div>
          <div class="brand-catalog-promo">
            ${responsiveImage("assets/saint-laurent/ysl-soft-niki-01.jpeg", "YSL Soft Niki Medium in Lambskin")}
            <div><span class="eyebrow">SAINT LAURENT</span><p>Откройте отдельную коллекцию бренда.</p></div>
            <a class="text-link" href="saint-laurent.html">Перейти в SAINT LAURENT ${icons.arrow}</a>
          </div>
          <div class="promo-card"><div><span class="eyebrow">Внимание к каждой детали</span><h2>Выберите сумку для своего ритма</h2></div><a class="text-link" href="about.html">О PalBag ${icons.arrow}</a></div>
        </section>
      </div>
    </div>`;
  }

  function renderFilterDrawer() {
    const root = document.getElementById("overlay-root");
    if (!root || page !== "catalog") return;
    root.innerHTML = `<div class="drawer-backdrop ${state.drawerOpen ? "is-open" : ""}" data-filter-close></div>
      <aside class="filter-drawer ${state.drawerOpen ? "is-open" : ""}" aria-label="Фильтры каталога" aria-hidden="${!state.drawerOpen}">
        <div class="drawer-head"><h2>Фильтры</h2><button class="icon-button" type="button" data-filter-close aria-label="Закрыть фильтры">${icons.close}</button></div>
        ${filterMarkup()}
      </aside>`;
  }

  function productGalleryMarkup(product) {
    if (product.videoUrl) {
      const fallbackImage = product.videoFallbackImage || product.images[0];
      return `<div class="product-gallery" aria-label="Фото и видео товара">
        <div class="product-gallery__main">
          <div class="product-gallery__video-frame">
            ${responsiveImage(fallbackImage, product.name, { className: "product-gallery__video-fallback", pictureClass: "product-gallery__video-fallback-picture", loading: "eager", fetchPriority: "high" })}
            <video class="product-gallery__video-player" data-product-video-player data-video-src="${escapeHTML(product.videoUrl)}" muted loop playsinline preload="none" aria-label="${escapeHTML(product.name)} — видео"></video>
          </div>
          <span class="product-gallery__count">1 / ${product.images.length + 1}</span>
        </div>
        ${product.images.map((image, index) => `<div class="product-gallery__tile">${productVisual(product, index, `Реплика AAA ${product.name} — фото ${index + 1}`)}</div>`).join("")}
      </div>`;
    }
    if (Array.isArray(product.images) && product.images.length) {
      return `<div class="product-gallery" aria-label="Изображения товара">
        <div class="product-gallery__main">
          ${productVisual(product, 0, `Реплика AAA ${product.name} — фото 1`, { loading: "eager", fetchPriority: "high" })}
          ${product.badge ? `<span class="product-gallery__badge">${escapeHTML(product.badge)}</span>` : ""}
          <button class="product-gallery__zoom" type="button" data-gallery-zoom aria-label="Увеличить изображение">${icons.search}</button>
          <span class="product-gallery__count">1 / ${product.images.length}</span>
        </div>
        ${product.images.slice(1).map((image, index) => `<div class="product-gallery__tile">${productVisual(product, index + 1, `Реплика AAA ${product.name} — фото ${index + 2}`)}</div>`).join("")}
      </div>`;
    }
    return `<div class="product-gallery" aria-label="Изображения товара">
      <div class="product-gallery__main">
        ${productVisual(product, 0, `Реплика AAA ${product.name}`)}
        ${product.badge ? `<span class="product-gallery__badge">${escapeHTML(product.badge)}</span>` : ""}
      </div>
    </div>`;
  }

  function productMarkup(product) {
    if (state.reviews.productId !== product.id) {
      state.reviews = { productId: product.id, sort: "date-desc", visible: 6 };
    }
    const color = state.selectedColor || product.color || "";
    const size = state.selectedSize || getDefaultSize(product);
    const price = getProductPrice(product, size);
    const sizeOptions = getSizeOptions(product);
    const requiresSizeSelection = !product.hideSizeOption && sizeOptions.length > 1;
    const colorOptions = product.swatches || [];
    const telegramBuyAttributes = requiresSizeSelection
      ? `href="#product-size-options" aria-disabled="true" data-size-required="true"`
      : `href="${telegramUrl}" target="_blank" rel="noopener noreferrer"`;
    const telegramBuyLink = (className) => `<a class="${className}${requiresSizeSelection ? " is-disabled" : ""}" data-telegram-buy ${telegramBuyAttributes}>Купить</a>`;
    const categoryLabel = product.category !== product.brand
      ? categoryNames[product.category] || product.category
      : "";
    const specifications = product.specifications
      ? product.specifications
      : product.minimalDetails
      ? [["Материал", product.material], ["Комплектация", product.packageContents]]
      : [
          ["Материал", product.material],
          ["Подкладка", "Текстиль"],
          ["Фурнитура", product.hardware || "Металл золотистого оттенка"],
          ["Размер", product.dimensions],
          ["Длина ремня", product.strap],
          ["Комплектация", product.packageContents],
          ["Артикул", `PB-${product.id.toUpperCase()}`]
        ];
    const descriptionMarkup = product.description ? `<div>
      <h2 class="section-title">Описание</h2>
      <p>${escapeHTML(product.description)}</p>
    </div>` : "";
    const relatedProducts = products
      .filter((item) => item.id !== product.id)
      .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
      .slice(0, 4);
    const favorite = getFavorites().includes(product.id);
    return `<div class="wrap">
      <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><a href="catalog.html">Каталог</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHTML(product.name)}</span></nav>
      <div class="product-detail">
        ${productGalleryMarkup(product)}
        <section class="product-info">
          <span class="eyebrow">${product.brand ? escapeHTML(product.brand) : ""}${categoryLabel ? `${product.brand ? " · " : ""}${escapeHTML(categoryLabel)}` : ""}${product.variantLabel ? ` · ${escapeHTML(product.variantLabel)}` : ""}</span>
          <h1>${escapeHTML(product.name)}${product.variantLabel ? ` — ${escapeHTML(product.variantLabel)}` : ""}${!product.variantLabel && products.filter((item) => item.name === product.name).length > 1 ? ` — фотоподборка ${products.filter((item) => item.name === product.name).findIndex((item) => item.id === product.id) + 1}` : ""} — реплика AAA</h1>
          ${productRatingMarkup(product.id)}
          <div class="product-detail__price"><strong>${formatPrice(price)}</strong>${product.oldPrice ? `<del>${formatPrice(product.oldPrice)}</del>` : ""}</div>
          ${product.description ? `<p class="product-description">${escapeHTML(product.description)}</p>` : ""}
          ${colorOptions.length ? `<div class="product-option">
            <div class="product-option__head"><strong>Цвет</strong><span data-color-name>${colorNames[color] || product.colorName}</span></div>
            <div class="product-swatches">${colorOptions.map((swatch) => `<button class="swatch swatch--large ${swatch === color ? "swatch--selected" : ""}" type="button" data-select-color="${swatch}" aria-label="${colorNames[swatch] || "Цвет"}" aria-pressed="${swatch === color}" style="--swatch:${swatch}"></button>`).join("")}</div>
          </div>` : ""}
          ${product.hideSizeOption ? "" : `<div class="product-option">
            <div class="product-option__head"><strong>Размер</strong><a href="#product-specifications">Размеры</a></div>
            <div class="product-sizes" id="product-size-options">${sizeOptions.map((option) => {
              const selected = state.selectedSize === option.name || (!requiresSizeSelection && option.name === size);
              return `<button class="product-size ${selected ? "is-selected" : ""}" type="button" data-select-size="${escapeHTML(option.name)}" aria-pressed="${selected}">${option.name === "One size" ? "Универсальный" : escapeHTML(option.name)}</button>`;
            }).join("")}</div>
          </div>`}
          ${product.showStockInfo === false ? "" : `<div class="product-stock"><span></span>В наличии · доставим за 2–5 дней</div>`}
          ${product.price != null ? `<div class="product-actions">
            ${telegramBuyLink("button product-buy-now")}
            <button class="button button--outline" type="button" data-add-cart="${product.id}" data-add-color="${escapeHTML(color)}" data-add-size="${escapeHTML(size)}">Добавить в корзину</button>
            <button class="icon-button ${favorite ? "is-active" : ""}" type="button" data-favorite-toggle="${product.id}" aria-label="${favorite ? "Убрать из" : "Добавить в"} избранное" aria-pressed="${favorite}">${icons.heart}</button>
          </div>` : `<div class="product-actions">
            ${telegramBuyLink("button product-buy-now")}
            <button class="button button--outline" type="button" data-price-inquiry="${product.id}">Добавить в корзину</button>
            <button class="icon-button ${favorite ? "is-active" : ""}" type="button" data-favorite-toggle="${product.id}" aria-label="${favorite ? "Убрать из" : "Добавить в"} избранное" aria-pressed="${favorite}">${icons.heart}</button>
          </div>`}
          <div class="product-accordion">
            <details open><summary>Доставка</summary><p>Доставляем по России курьером и в пункты выдачи. Срок — 2–5 дней, бесплатно от 20 000 ₽.</p></details>
            <details><summary>Возврат</summary><p>Сроки и условия возврата — в разделе <a href="delivery.html#returns">«Возврат и обмен»</a>.</p></details>
            <details><summary>Оплата</summary><p>Оплата в этом прототипе демонстрационная.</p></details>
          </div>
        </section>
      </div>
    </div>
    <section class="product-description-grid wrap ${descriptionMarkup ? "" : "product-description-grid--single"}" id="product-specifications">
      ${descriptionMarkup}
      <div><h2 class="section-title">Характеристики</h2><dl>${specifications.filter(([, value]) => value).map(([label, value]) => `<div><dt>${escapeHTML(label)}</dt><dd>${escapeHTML(value)}</dd></div>`).join("")}</dl></div>
    </section>
    ${productReviewsMarkup(product.id)}
    <section class="section wrap reveal"><div class="section-head"><div class="section-head__copy"><span class="eyebrow">В том же настроении</span><h2 class="section-title">Похожие модели</h2></div></div><div class="product-grid">${relatedProducts.map(productCard).join("")}</div></section>
    <div class="mobile-buybar"><span class="mobile-buybar__price"><strong>${formatPrice(price)}</strong><span class="muted">${escapeHTML(product.name)}${product.variantLabel ? ` · ${escapeHTML(product.variantLabel)}` : ""}</span></span>${telegramBuyLink("button mobile-buybar__buy")}</div>`;
  }

  function productNotFoundMarkup() {
    return `<div class="wrap">
      <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Товар не найден</span></nav>
      <section class="empty-page"><div class="empty-page__inner"><h1 class="page-title">Товар не найден</h1><p>Проверьте ссылку или вернитесь в каталог, чтобы выбрать другую модель.</p><a class="button" href="catalog.html">Перейти в каталог ${icons.arrow}</a></div></section>
    </div>`;
  }

  function brandCategoryMarkup(brand) {
    const brandProducts = products.filter((product) => product.brand === brand);
    const featuredProduct = brandProducts[0];
    const description = brand === "CHANEL"
      ? "В каталоге представлены Chanel Maxi Flap Bag, Chanel Souplissimo Maxi Flap Bag и Chanel Large Vanity with Chain. Фотографии и характеристики доступны на страницах товаров."
      : brand === "MOSCHINO"
        ? "В каталоге PalBag представлены два варианта Moschino Tie Me Bag: из натуральной замши и натуральной кожи. Для каждого указаны цена, фотографии и характеристики."
        : brand === "SAINT LAURENT"
          ? "Модель YSL Soft Niki Medium in Lambskin представлена в каталоге PalBag с фотографиями товара."
          : "Выбранные модели BALENCIAGA в PalBag. Изучите фотографии, характеристики и доступные размеры в карточке товара.";
    return `<div class="wrap">
      <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><a href="catalog.html">Каталог</a><span aria-hidden="true">/</span><span aria-current="page">${escapeHTML(brand)}</span></nav>
      <section class="brand-editorial brand-category-hero reveal">
        <div class="brand-editorial__media">${featuredProduct?.campaignImage ? responsiveImage(featuredProduct.campaignImage, `Реплика AAA ${featuredProduct.name}`, { loading: "eager", fetchPriority: "high", avif: featuredProduct.hasAvifImages !== false }) : ""}</div>
        <div class="brand-editorial__copy">
          <span class="eyebrow">Каталог реплик AAA</span>
          <h1 class="page-title">Реплики AAA ${escapeHTML(brand)}</h1>
          <p>${escapeHTML(description)}</p>
          ${featuredProduct ? `<a class="text-link" href="product.html?id=${encodeURIComponent(featuredProduct.id)}">Познакомиться с моделью ${icons.arrow}</a>` : ""}
        </div>
      </section>
      <section class="brand-products">
        <div class="section-head">
          <div class="section-head__copy"><span class="eyebrow">${escapeHTML(brand)} · Коллекция</span><h2 class="section-title">Модели бренда</h2></div>
          <span class="eyebrow">${brandProducts.length} ${pluralRu(brandProducts.length, ["модель", "модели", "моделей"])}</span>
        </div>
        <div class="product-grid">${brandProducts.length ? brandProducts.map(productCard).join("") : `<div class="empty-state"><h2>Коллекция скоро обновится</h2><p>Новые модели ${escapeHTML(brand)} появятся в этом разделе.</p><a class="button button--outline" href="catalog.html">Вернуться в каталог ${icons.arrow}</a></div>`}</div>
      </section>
    </div>`;
  }

  function emptyStateMarkup(kind) {
    const isCart = kind === "cart";
    return `<div class="empty-page"><div class="empty-page__inner"><div class="empty-page__symbol">${isCart ? icons.bag : icons.heart}</div>
      <h2>${isCart ? "Корзина пока пуста" : "Пока ничего нет"}</h2>
      <p>${isCart ? "Выберите сумку, которая станет частью ваших планов." : "Сохраняйте понравившиеся модели, чтобы вернуться к ним позже."}</p>
      <a class="button" href="catalog.html">Перейти в каталог ${icons.arrow}</a>
    </div></div>`;
  }

  function cartMarkup() {
    const cart = getCart();
    const items = cart.map((entry) => ({ ...entry, product: productMap.get(entry.id) }));
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + getProductPrice(item.product, item.size) * item.quantity, 0);
    const shipping = subtotal === 0 || subtotal >= 20000 ? 0 : 500;
    return `<div class="wrap">
      <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Корзина</span></nav>
      <header class="page-heading"><div class="page-heading__copy"><span class="eyebrow">Ваш выбор</span><h1 class="page-title">Корзина</h1><p>${itemCount} ${pluralRu(itemCount, ["товар", "товара", "товаров"])}</p></div><a class="text-link" href="catalog.html">Продолжить покупки ${icons.arrow}</a></header>
      ${items.length ? `<div class="cart-layout">
        <div class="cart-list">${items.map(({ product, quantity, color, size }) => {
          const itemDetails = [
            color && product.colorName ? `Цвет: ${colorNames[color] || product.colorName}` : "",
            product.variantLabel || "",
            size !== "One size" ? `Размер: ${size}` : "",
            product.packageContents ? `Комплектация: ${product.packageContents}` : ""
          ].filter(Boolean);
          return `<article class="cart-row">
          <a class="cart-row__image" href="product.html?id=${encodeURIComponent(product.id)}">${productVisual(product, 0, product.name)}</a>
          <div class="cart-row__info">
            <a href="product.html?id=${encodeURIComponent(product.id)}">${escapeHTML(product.name)}</a>
            ${itemDetails.length ? `<span>${itemDetails.map(escapeHTML).join(" · ")}</span>` : ""}
            <button class="cart-row__remove" type="button" data-remove-cart="${product.id}" data-remove-color="${color}" data-remove-size="${size}">Удалить</button>
          </div>
          <div class="cart-row__amount">
            <span>${formatPrice(getProductPrice(product, size) * quantity)}</span>
            <div class="quantity" aria-label="Количество">
              <button type="button" data-quantity="${product.id}" data-quantity-color="${color}" data-quantity-size="${size}" data-delta="-1" aria-label="Уменьшить количество">−</button>
              <span>${quantity}</span>
              <button type="button" data-quantity="${product.id}" data-quantity-color="${color}" data-quantity-size="${size}" data-delta="1" aria-label="Увеличить количество">+</button>
            </div>
          </div>
        </article>`;
        }).join("")}</div>
        <aside class="order-summary">
          <h2>Ваш заказ</h2>
          <div class="summary-line"><span>Товары</span><span>${formatPrice(subtotal)}</span></div>
          <div class="summary-line"><span>Доставка</span><span>${shipping === 0 ? "Бесплатно" : formatPrice(shipping)}</span></div>
          ${subtotal > 0 && subtotal < 20000 ? `<div class="summary-line"><span>До бесплатной доставки</span><span>${formatPrice(20000 - subtotal)}</span></div>` : ""}
          <div class="summary-line summary-line--total"><strong>Итого</strong><strong>${formatPrice(subtotal + shipping)}</strong></div>
          <button class="button" type="button" data-checkout>Перейти к оформлению ${icons.arrow}</button>
          <p class="summary-note">Нажимая «Перейти к оформлению», вы подтверждаете согласие с условиями покупки. Это демонстрационный прототип — оплата не производится.</p>
        </aside>
      </div>` : emptyStateMarkup("cart")}
    </div>`;
  }

  function favoritesMarkup() {
    const saved = getFavorites().map((id) => productMap.get(id));
    return `<div class="wrap">
      <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Избранное</span></nav>
      <header class="page-heading"><div class="page-heading__copy"><span class="eyebrow">Сохранённые модели</span><h1 class="page-title">Избранное</h1><p>${saved.length} ${pluralRu(saved.length, ["модель", "модели", "моделей"])}</p></div><a class="text-link" href="catalog.html">К коллекции ${icons.arrow}</a></header>
      ${saved.length ? `<section class="favorites-grid"><div class="product-grid">${saved.map(productCard).join("")}</div></section>` : emptyStateMarkup("favorites")}
    </div>`;
  }

  function aboutMarkup() {
    return `<div class="wrap"><nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><span aria-current="page">О бренде</span></nav>
      <section class="editorial-hero reveal">
        <div class="editorial-hero__copy"><span class="eyebrow">О магазине</span><h1>PalBag — магазин реплик сумок AAA</h1><p>PalBag — обычный магазин с хорошим выбором сумок и понятными ценами. Мы прямо указываем: в каталоге представлены качественные реплики сумок класса AAA.</p><p>У нас есть модели на каждый день и заметные варианты от BALENCIAGA, CHANEL, MOSCHINO и Saint Laurent. При выборе обращаем внимание на внешний вид, материалы и детали. Так можно подобрать интересную модель по более доступной цене. Это не оригинальные изделия и не товары, произведённые или одобренные этими марками.</p></div>
        <div class="editorial-hero__art">${responsiveImage("assets/balenciaga/lookbook-carry-all-02.jpg", "BALENCIAGA Bel Air Carry All Bag", { loading: "eager", fetchPriority: "high" })}</div>
      </section>
      <section class="section reveal"><div class="wrap editorial-statement"><span class="eyebrow">Наш подход</span><p>Показываем модели и известные нам характеристики, чтобы вы могли спокойно сравнить варианты перед покупкой.</p></div></section>
      <section class="section--compact wrap reveal"><span class="eyebrow">Во всём есть смысл</span><h2 class="section-title" style="margin-top:12px">Наши принципы</h2>
        <div class="principles-grid">
          <article class="principle"><h3>Материалы</h3><p>Указываем материал в карточке, если эта информация есть для модели.</p></article>
          <article class="principle"><h3>Внешний вид</h3><p>Смотрим на форму сумки и то, как выполнены заметные детали.</p></article>
          <article class="principle"><h3>Выбор</h3><p>В каталоге есть разные модели и варианты по доступным ценам.</p></article>
        </div>
      </section>
      <section class="section wrap reveal"><div class="story-band"><div class="story-band__art">${responsiveImage("assets/saint-laurent/ysl-soft-niki-01.jpeg", "YSL Soft Niki Medium in Lambskin")}</div><div class="story-band__copy"><span class="eyebrow">Создано на каждый день</span><h2 class="section-title">Познакомьтесь с коллекцией</h2><p class="lead">Найдите форму, которая подходит именно вам.</p><a class="button" href="catalog.html">Открыть каталог ${icons.arrow}</a></div></div></section>
    </div>`;
  }

  function deliveryMarkup() {
    return `<div class="wrap">
      <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Доставка и оплата</span></nav>
      <header class="page-heading"><div class="page-heading__copy"><span class="eyebrow">Всё просто и прозрачно</span><h1 class="page-title">Доставка<br>и оплата</h1></div></header>
      <div class="info-layout">
        <aside class="info-aside"><h2 class="section-title">Спокойно выбирайте</h2><p>Мы бережно упакуем заказ и поможем на каждом этапе.</p></aside>
        <div class="info-content">
          <div class="delivery-cards">
            <article class="delivery-card">${icons.truck}<h3>Курьерская доставка</h3><p>По России от 2 до 7 рабочих дней. Стоимость рассчитывается при оформлении заказа.</p></article>
            <article class="delivery-card">${icons.pin}<h3>Пункты выдачи</h3><p>Выберите удобный пункт выдачи при оформлении. Срок хранения уточняется в сообщении о доставке.</p></article>
            <article class="delivery-card">${icons.gift}<h3>Бесплатная доставка</h3><p>При заказе от 20 000 ₽ доставим бесплатно. Каждый заказ — в фирменной упаковке.</p></article>
          </div>
          <h2>Способы оплаты</h2>
          <p>В демонстрационной версии оплата не производится. В готовом интернет-магазине на этом этапе подключаются доступные способы оплаты: банковская карта и другие методы, выбранные владельцем магазина.</p>
          <ul><li>Безопасная онлайн-оплата после подтверждения заказа.</li><li>Итоговая стоимость доставки отображается до оформления.</li><li>Подтверждение заказа приходит на указанную электронную почту.</li></ul>
          <h2 id="returns">Возврат и обмен товаров</h2>
          <p>Интернет-магазин PALBAG стремится сделать покупку комфортной и понятной. Ниже описан порядок возврата товаров и взаимодействия с покупателями при возникновении спорных ситуаций.</p>
          <p>Все условия настоящей политики применяются с учётом законодательства Российской Федерации о защите прав потребителей.</p>

          <h3>1. Сроки возврата</h3>
          <p>При дистанционной покупке покупатель вправе отказаться от товара:</p>
          <ul>
            <li>в любое время до его передачи;</li>
            <li>в течение 7 календарных дней после получения товара надлежащего качества.</li>
          </ul>
          <p>Если при доставке покупателю не была предоставлена письменная информация о порядке и сроках возврата, срок отказа от товара может составлять 3 месяца с момента передачи товара.</p>

          <h3>2. Условия возврата товара надлежащего качества</h3>
          <p>Для возврата товара необходимо сохранить:</p>
          <ul>
            <li>товарный вид;</li>
            <li>потребительские свойства;</li>
            <li>комплектность;</li>
            <li>отсутствие повреждений и следов эксплуатации, возникших после получения товара.</li>
          </ul>
          <p>Покупатель вправе осмотреть товар и проверить его характеристики в пределах, необходимых для принятия решения о покупке.</p>
          <p>Наличие следов обычного осмотра само по себе не является основанием для отказа в возврате.</p>

          <h3>3. Если товар не подошёл или не понравился</h3>
          <p>Если после получения сумка не подошла покупателю по внешнему виду, размеру или другим характеристикам, покупатель может оформить возврат в установленный законом срок.</p>
          <p>Для этого необходимо связаться с менеджером PALBAG и сообщить:</p>
          <ul>
            <li>номер заказа;</li>
            <li>название товара;</li>
            <li>дату получения;</li>
            <li>намерение оформить возврат.</li>
          </ul>
          <p>Менеджер предоставит информацию о порядке и адресе передачи товара.</p>

          <h3>4. Расходы на доставку при возврате</h3>
          <p>При возврате товара надлежащего качества расходы на его обратную транспортировку продавцу несёт покупатель в соответствии с законодательством Российской Федерации.</p>
          <p>Стоимость первоначальной доставки и другие расходы определяются с учётом фактически оказанных услуг и требований законодательства.</p>
          <p>Магазин не устанавливает произвольные штрафы, комиссии или удержания за отказ от товара.</p>
          <p>Если возврат связан с недостатками товара, возникшими не по вине покупателя, расходы на возврат несёт продавец.</p>

          <h3>5. Если товар имеет недостатки</h3>
          <p>Если покупатель обнаружил недостаток товара, необходимо связаться с менеджером PALBAG и описать ситуацию.</p>
          <p>Для рассмотрения обращения могут потребоваться:</p>
          <ul>
            <li>номер заказа;</li>
            <li>описание обнаруженного недостатка;</li>
            <li>фотографии или видеозапись, если они помогают установить характер проблемы.</li>
          </ul>
          <p>В зависимости от обстоятельств покупатель вправе потребовать предусмотренные законом способы защиты своих прав, включая возврат денег, замену товара или соразмерное уменьшение цены.</p>
          <p>Проверка качества или экспертиза проводятся в случаях и порядке, предусмотренных законодательством.</p>

          <h3>6. Порядок возврата денежных средств</h3>
          <p>Возврат денежных средств осуществляется в сроки, установленные законодательством Российской Федерации.</p>
          <p>При возврате товара надлежащего качества продавец вправе учитывать только те расходы, удержание которых допускается законом.</p>
          <p>Возврат производится согласованным законным способом с учётом первоначального способа оплаты и применимых требований законодательства.</p>

          <h3>7. Как оформить возврат</h3>
          <p>Чтобы начать процедуру возврата:</p>
          <ol>
            <li>Напишите менеджеру в Telegram: <a href="https://t.me/almirkhialov" target="_blank" rel="noopener noreferrer">https://t.me/almirkhialov</a>.</li>
            <li>Укажите номер заказа и причину обращения.</li>
            <li>Дождитесь инструкций по возврату.</li>
            <li>Передайте товар согласованным способом.</li>
            <li>После получения товара и необходимых сведений магазин рассмотрит обращение и выполнит требования законодательства.</li>
          </ol>

          <h3>8. Важная информация</h3>
          <p>PALBAG не ограничивает права покупателей, предусмотренные законодательством Российской Федерации.</p>
          <p>Настоящая политика не устанавливает дополнительных штрафов за возврат и не отменяет предусмотренные законом права покупателя.</p>
          <p>Если отдельное положение настоящей политики противоречит законодательству, применяются нормы законодательства Российской Федерации.</p>
          <p><strong>Контакты по вопросам возврата:</strong><br>Telegram: <a href="https://t.me/almirkhialov" target="_blank" rel="noopener noreferrer">https://t.me/almirkhialov</a><br>Интернет-магазин: PALBAG</p>
        </div>
      </div>
    </div>`;
  }

  function contactsMarkup() {
    return `<div class="wrap">
      <nav class="breadcrumb" aria-label="Хлебные крошки"><a href="index.html">Главная</a><span aria-hidden="true">/</span><span aria-current="page">Контакты</span></nav>
      <header class="page-heading"><div class="page-heading__copy"><span class="eyebrow">Мы на связи</span><h1 class="page-title">Контакты</h1><p>Поможем с выбором и ответим на вопросы о заказе.</p></div></header>
      <div class="contact-layout">
        <div class="contact-list">
          <div class="contact-item"><span>Телефон</span><a href="tel:+78005553535">8 800 555-35-35</a></div>
          <div class="contact-item"><span>Электронная почта</span><a href="mailto:hello@palbag.ru">hello@palbag.ru</a></div>
          <div class="contact-item"><span>Время работы</span><strong>Ежедневно, 10:00–20:00 МСК</strong></div>
          <div class="contact-item"><span>Социальные сети</span><strong>Telegram · VK</strong></div>
        </div>
        <form class="contact-form" data-contact-form>
          <span class="eyebrow">Напишите нам</span><h2>Чем помочь?</h2>
          <div class="field"><label for="contact-name">Ваше имя</label><input id="contact-name" name="name" autocomplete="name" required></div>
          <div class="field"><label for="contact-email">E-mail</label><input id="contact-email" name="email" type="email" autocomplete="email" required></div>
          <div class="field"><label for="contact-message">Сообщение</label><textarea id="contact-message" name="message" required></textarea></div>
          <button class="button" type="submit">Отправить сообщение ${icons.arrow}</button>
          <p class="form-note" data-contact-note aria-live="polite"></p>
          <span class="muted" style="font-size:10px;line-height:1.6">Демо-форма показывает подтверждение в браузере и не отправляет данные на сервер.</span>
        </form>
      </div>
    </div>`;
  }

  function checkoutModalMarkup() {
    return `<div class="modal-backdrop" data-modal-backdrop>
      <section class="modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <button class="icon-button modal__close" type="button" data-modal-close aria-label="Закрыть">${icons.close}</button>
        <span class="eyebrow">Последний шаг</span><h2 id="checkout-title">Оформление заказа</h2>
        <p>Заполните данные для демонстрации оформления. Оплата не производится.</p>
        <form class="checkout-form" data-checkout-form>
          <div class="checkout-form__row">
            <div class="field"><label for="checkout-name">Имя</label><input id="checkout-name" name="name" autocomplete="name" required></div>
            <div class="field"><label for="checkout-phone">Телефон</label><input id="checkout-phone" name="phone" type="tel" autocomplete="tel" placeholder="+7 ___ ___-__-__" required></div>
          </div>
          <div class="field"><label for="checkout-email">E-mail</label><input id="checkout-email" name="email" type="email" autocomplete="email" required></div>
          <div class="field"><label for="checkout-address">Адрес доставки</label><input id="checkout-address" name="address" autocomplete="street-address" required></div>
          <button class="button" type="submit">Подтвердить заказ ${icons.arrow}</button>
        </form>
      </section>
    </div>`;
  }

  function render() {
    document.getElementById("site-header").innerHTML = headerMarkup();
    document.getElementById("site-footer").innerHTML = footerMarkup();
    const main = document.getElementById("main-content");
    let productForSeo = null;
    let productNotFound = false;
    if (page === "home") {
      main.innerHTML = homeMarkup();
      initPromoStrip();
      initHero();
    } else if (page === "catalog") {
      main.innerHTML = catalogMarkup();
      renderFilterDrawer();
    } else if (page === "brand") {
      document.title = `${pageBrand} — PalBag`;
      main.innerHTML = brandCategoryMarkup(pageBrand);
      document.getElementById("overlay-root").innerHTML = "";
    } else if (page === "product") {
      const id = new URLSearchParams(location.search).get("id");
      const product = productMap.get(id);
      if (product) {
        productForSeo = product;
        document.title = `${product.name} — PalBag`;
        main.innerHTML = productMarkup(product);
      } else {
        productNotFound = true;
        document.title = "Товар не найден — PalBag";
        main.innerHTML = productNotFoundMarkup();
      }
      document.getElementById("overlay-root").innerHTML = "";
    } else if (page === "cart") {
      main.innerHTML = cartMarkup();
      document.getElementById("overlay-root").innerHTML = checkoutModalMarkup();
    } else if (page === "favorites") {
      main.innerHTML = favoritesMarkup();
      document.getElementById("overlay-root").innerHTML = "";
    } else if (page === "about") {
      main.innerHTML = aboutMarkup();
      document.getElementById("overlay-root").innerHTML = "";
    } else if (page === "delivery") {
      main.innerHTML = deliveryMarkup();
      document.getElementById("overlay-root").innerHTML = "";
    } else if (page === "contacts") {
      main.innerHTML = contactsMarkup();
      document.getElementById("overlay-root").innerHTML = "";
    } else if (page === "reviews") {
      main.innerHTML = reviewsPageMarkup();
      document.getElementById("overlay-root").innerHTML = "";
    }
    updateSeo(productForSeo, productNotFound);
    if (page === "product") observeProductVideos();
    updateHeaderCounts();
    observeReveals();
    initHeader();
  }

  function initHeader() {
    const menu = document.getElementById("site-menu");
    const sticky = document.getElementById("sticky-header");
    if (!menu || !sticky) return;
    if (headerScrollHandler) window.removeEventListener("scroll", headerScrollHandler);
    headerScrollHandler = () => {
      const currentHeader = document.getElementById("sticky-header");
      currentHeader?.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", headerScrollHandler, { passive: true });
    headerScrollHandler();
  }

  function toggleMenu(open) {
    const menu = document.getElementById("site-menu");
    const trigger = document.querySelector("[data-menu-toggle]");
    if (!menu || !trigger) return;
    const isOpen = typeof open === "boolean" ? open : !menu.classList.contains("is-open");
    menu.classList.toggle("is-open", isOpen);
    menu.setAttribute("aria-hidden", String(!isOpen));
    trigger.setAttribute("aria-expanded", String(isOpen));
    trigger.setAttribute("aria-label", isOpen ? "Закрыть меню" : "Открыть меню");
    document.body.classList.toggle("is-locked", isOpen);
    if (isOpen) menu.querySelector(".menu-close").focus();
    else trigger.focus();
  }

  function setHeroSlide(index) {
    const slides = [...document.querySelectorAll("[data-hero-slide]")];
    if (!slides.length) return;
    const next = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const active = slideIndex === next;
      slide.classList.toggle("is-active", active);
      slide.setAttribute("aria-hidden", String(!active));
    });
    document.querySelectorAll("[data-hero-go]").forEach((button, buttonIndex) => {
      button.setAttribute("aria-current", String(buttonIndex === next));
    });
    const counter = document.getElementById("hero-counter");
    if (counter) counter.textContent = `${String(next + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
    document.querySelectorAll("[data-hero-slide] a").forEach((link) => {
      link.tabIndex = link.closest(".hero-slide").classList.contains("is-active") ? 0 : -1;
    });
    document.querySelectorAll("[data-hero-slide]").forEach((slide) => {
      slide.inert = !slide.classList.contains("is-active");
    });
    document.querySelector("[data-hero-slide].is-active")?.classList.add("is-active");
    document.body.dataset.heroIndex = String(next);
  }

  function initPromoStrip() {
    const strip = document.querySelector("[data-promo-strip]");
    const track = strip?.querySelector("[data-promo-track]");
    if (!strip || !track) return;
    const items = [...track.querySelectorAll("[data-promo-item]")];
    const counter = strip.querySelector("[data-promo-counter]");
    const pauseButton = strip.querySelector("[data-promo-pause]");
    const closeButton = strip.querySelector("[data-promo-close]");
    const setItem = (index) => {
      state.promoIndex = (index + items.length) % items.length;
      track.style.transform = `translateY(${-items[state.promoIndex].offsetTop}px)`;
      items.forEach((item, itemIndex) => {
        const active = itemIndex === state.promoIndex;
        item.setAttribute("aria-hidden", String(!active));
        item.inert = !active;
        item.querySelector("a")?.setAttribute("tabindex", active ? "0" : "-1");
      });
      if (counter) counter.textContent = `${String(state.promoIndex + 1).padStart(2, "0")} / ${String(items.length).padStart(2, "0")}`;
    };
    const startTimer = () => {
      window.clearInterval(state.promoTimer);
      if (!reduceMotion && !state.promoPaused && !strip.classList.contains("is-closed")) {
        state.promoTimer = window.setInterval(() => setItem(state.promoIndex + 1), 4200);
      }
    };
    setItem(0);
    startTimer();
    strip.addEventListener("mouseenter", () => window.clearInterval(state.promoTimer));
    strip.addEventListener("mouseleave", startTimer);
    strip.addEventListener("focusin", () => window.clearInterval(state.promoTimer));
    strip.addEventListener("focusout", (event) => {
      if (!strip.contains(event.relatedTarget)) startTimer();
    });
    pauseButton?.addEventListener("click", () => {
      state.promoPaused = !state.promoPaused;
      pauseButton.setAttribute("aria-pressed", String(state.promoPaused));
      pauseButton.setAttribute("aria-label", `${state.promoPaused ? "Продолжить" : "Остановить"} смену объявлений`);
      pauseButton.innerHTML = state.promoPaused
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13L19 12z"></path></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"></path></svg>';
      startTimer();
    });
    closeButton?.addEventListener("click", () => {
      window.clearInterval(state.promoTimer);
      strip.classList.add("is-closed");
      strip.setAttribute("aria-hidden", "true");
      strip.inert = true;
    });
  }

  function initHero() {
    const track = document.getElementById("hero-track");
    if (!track) return;
    setHeroSlide(0);
    const startTimer = () => {
      window.clearInterval(state.heroTimer);
      if (!reduceMotion && !state.heroPaused) state.heroTimer = window.setInterval(() => {
        if (!track.matches(":hover") && !track.contains(document.activeElement)) {
          setHeroSlide(Number(document.body.dataset.heroIndex || "0") + 1);
        }
      }, 6000);
    };
    const pauseButton = document.querySelector("[data-hero-pause]");
    pauseButton?.addEventListener("click", () => {
      state.heroPaused = !state.heroPaused;
      pauseButton.setAttribute("aria-pressed", String(state.heroPaused));
      pauseButton.setAttribute("aria-label", `${state.heroPaused ? "Продолжить" : "Остановить"} смену баннеров`);
      pauseButton.innerHTML = state.heroPaused
        ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13L19 12z"></path></svg>'
        : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"></path></svg>';
      track.classList.toggle("is-paused", state.heroPaused);
      startTimer();
    });
    startTimer();
    track.addEventListener("mouseenter", () => window.clearInterval(state.heroTimer));
    track.addEventListener("mouseleave", startTimer);
    track.addEventListener("focusin", () => window.clearInterval(state.heroTimer));
    track.addEventListener("focusout", startTimer);
    let touchStart = 0;
    track.addEventListener("touchstart", (event) => {
      touchStart = event.changedTouches[0].clientX;
      window.clearInterval(state.heroTimer);
    }, { passive: true });
    track.addEventListener("touchend", (event) => {
      const delta = event.changedTouches[0].clientX - touchStart;
      if (Math.abs(delta) > 45) setHeroSlide(Number(document.body.dataset.heroIndex || "0") + (delta < 0 ? 1 : -1));
      startTimer();
    }, { passive: true });
  }

  function addToCart(id, color, size) {
    const product = productMap.get(id);
    if (!product) return;
    if (product.price == null) {
      showToast("Цена товара уточняется");
      return;
    }
    const cart = getCart();
    const selected = color || product.color || "";
    const selectedSize = getSizeOptions(product).some((option) => option.name === size)
      ? size
      : getDefaultSize(product);
    const existing = cart.find((entry) => entry.id === id && entry.color === selected && entry.size === selectedSize);
    if (existing) existing.quantity += 1;
    else cart.push({ id, quantity: 1, color: selected, size: selectedSize });
    setCart(cart);
    showToast(`${product.name} добавлена в корзину`);
  }

  function toggleFavorite(id) {
    const product = productMap.get(id);
    if (!product) return;
    const favorites = getFavorites();
    const exists = favorites.includes(id);
    setFavorites(exists ? favorites.filter((favorite) => favorite !== id) : [...favorites, id]);
    showToast(exists ? `${product.name} удалена из избранного` : `${product.name} добавлена в избранное`);
    if (page === "favorites") render();
    else document.querySelectorAll(`[data-favorite-toggle="${id}"]`).forEach((button) => {
      const active = !exists;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
      button.setAttribute("aria-label", `${active ? "Убрать из" : "Добавить в"} избранное`);
    });
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.innerHTML = `<span class="toast__icon">${icons.check}</span><span>${escapeHTML(message)}</span>`;
    toast.classList.add("is-visible");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2800);
  }

  function updateCatalogFilters() {
    const activeFilters = document.querySelector(".filter-drawer.is-open") || document.querySelector(".filters");
    if (!activeFilters) return;
    const categories = [...activeFilters.querySelectorAll("[data-filter-category]:checked")].map((input) => input.dataset.filterCategory);
    const selectedBrands = [...activeFilters.querySelectorAll("[data-filter-brand]:checked")].map((input) => input.dataset.filterBrand);
    const minInput = activeFilters.querySelector("[data-filter-min]");
    const maxInput = activeFilters.querySelector("[data-filter-max]");
    state.catalog.categories = new Set(categories);
    state.catalog.brands = new Set(selectedBrands);
    state.catalog.min = minInput ? minInput.value.trim() : "";
    state.catalog.max = maxInput ? maxInput.value.trim() : "";
  }

  function closeFilterDrawer() {
    state.drawerOpen = false;
    renderFilterDrawer();
    document.body.classList.remove("is-locked");
  }

  function resetFilters() {
    state.catalog.categories.clear();
    state.catalog.brands.clear();
    state.catalog.colors.clear();
    state.catalog.min = "";
    state.catalog.max = "";
    state.catalog.search = "";
    state.drawerOpen = false;
    history.replaceState(null, "", "catalog.html");
    render();
  }

  function changeQuantity(id, color, size, delta) {
    const cart = getCart();
    const entry = cart.find((item) => item.id === id && item.color === color && item.size === size);
    if (!entry) return;
    entry.quantity += delta;
    setCart(cart.filter((item) => item.quantity > 0));
    render();
  }

  function removeCartItem(id, color, size) {
    setCart(getCart().filter((item) => !(item.id === id && item.color === color && item.size === size)));
    render();
    showToast("Товар удалён из корзины");
  }

  function showCheckout() {
    if (!getCart().length) return;
    const backdrop = document.querySelector("[data-modal-backdrop]");
    backdrop?.classList.add("is-open");
    document.body.classList.add("is-locked");
    window.setTimeout(() => document.getElementById("checkout-name")?.focus(), 150);
  }

  function closeCheckout() {
    document.querySelector("[data-modal-backdrop]")?.classList.remove("is-open");
    document.body.classList.remove("is-locked");
  }

  function openMobileSearch() {
    const panel = document.getElementById("mobile-search-panel");
    if (!panel) return;
    panel.hidden = !panel.hidden;
    if (!panel.hidden) panel.querySelector("input").focus();
  }

  function observeReveals() {
    const items = document.querySelectorAll(".reveal");
    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: .15 });
    items.forEach((item) => observer.observe(item));
  }

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    if (target.closest("[data-review-more]")) {
      state.reviews.visible += 6;
      render();
      return;
    }
    const reviewExpand = target.closest("[data-review-expand]");
    if (reviewExpand) {
      const reviewText = reviewExpand.closest(".product-review")?.querySelector(".product-review__text");
      if (!reviewText) return;
      const isExpanded = reviewExpand.getAttribute("aria-expanded") === "true";
      reviewExpand.setAttribute("aria-expanded", String(!isExpanded));
      reviewExpand.textContent = isExpanded ? "Читать полностью" : "Свернуть";
      reviewText.classList.toggle("is-expanded", !isExpanded);
      return;
    }
    const menuToggle = target.closest("[data-menu-toggle]");
    if (menuToggle) return toggleMenu();
    if (target.closest("[data-menu-close]")) return toggleMenu(false);
    if (target.closest("[data-mobile-search]")) return openMobileSearch();

    const telegramBuy = target.closest("[data-telegram-buy]");
    if (telegramBuy && telegramBuy.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
      showToast("Сначала выберите размер");
      return;
    }

    const favorite = target.closest("[data-favorite-toggle]");
    if (favorite) return toggleFavorite(favorite.dataset.favoriteToggle);
    const quickView = target.closest("[data-quick-view]");
    if (quickView) return openQuickView(quickView.dataset.quickView);
    if (target.closest("[data-quick-view-close]") || target.matches("[data-quick-view-backdrop]")) return closeQuickView();
    const quickViewAdd = target.closest("[data-quick-view-add]");
    if (quickViewAdd) {
      addToCart(quickViewAdd.dataset.quickViewAdd, quickViewAdd.dataset.addColor, quickViewAdd.dataset.addSize);
      closeQuickView();
      return;
    }
    const priceInquiry = target.closest("[data-price-inquiry]");
    if (priceInquiry) {
      showToast("Цена товара уточняется");
      return;
    }
    const addButton = target.closest("[data-add-cart]");
    if (addButton) return addToCart(addButton.dataset.addCart, addButton.dataset.addColor, addButton.dataset.addSize);
    const heroGo = target.closest("[data-hero-go]");
    if (heroGo) return setHeroSlide(Number(heroGo.dataset.heroGo));
    if (target.closest("[data-hero-next]")) return setHeroSlide(Number(document.body.dataset.heroIndex || "0") + 1);
    if (target.closest("[data-hero-prev]")) return setHeroSlide(Number(document.body.dataset.heroIndex || "0") - 1);
    const zoom = target.closest("[data-gallery-zoom]");
    if (zoom) {
      const enlarged = zoom.closest(".product-gallery__main").classList.toggle("is-zoomed");
      zoom.setAttribute("aria-pressed", String(enlarged));
      return;
    }
    if (target.closest("[data-product-video]")) {
      showToast("Видеообзор появится в полной версии магазина.");
      return;
    }

    const size = target.closest("[data-select-size]");
    if (size && page === "product") {
      state.selectedSize = size.dataset.selectSize;
      const product = productMap.get(new URLSearchParams(location.search).get("id"));
      if (product) {
        const price = formatPrice(getProductPrice(product, state.selectedSize));
        const desktopPrice = document.querySelector(".product-detail__price strong");
        const mobilePrice = document.querySelector(".mobile-buybar__price strong");
        if (desktopPrice) desktopPrice.textContent = price;
        if (mobilePrice) mobilePrice.textContent = price;
      }
      document.querySelectorAll("[data-select-size]").forEach((button) => {
        const selected = button === size;
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      document.querySelectorAll(".product-info [data-add-cart]").forEach((button) => {
        button.dataset.addSize = state.selectedSize;
      });
      document.querySelectorAll("[data-telegram-buy][data-size-required]").forEach((link) => {
        link.href = telegramUrl;
        link.setAttribute("aria-disabled", "false");
        link.classList.remove("is-disabled");
        link.removeAttribute("data-size-required");
        link.target = "_blank";
        link.rel = "noopener noreferrer";
      });
      return;
    }

    const color = target.closest("[data-select-color]");
    if (color && page === "product") {
      state.selectedColor = color.dataset.selectColor;
      const id = new URLSearchParams(location.search).get("id");
      const product = productMap.get(id) || products[0];
      document.querySelectorAll("[data-select-color]").forEach((button) => {
        const selected = button === color;
        button.classList.toggle("swatch--selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      document.querySelector("[data-color-name]").textContent = colorNames[state.selectedColor] || product.colorName;
      document.querySelectorAll(".product-info [data-add-color], .mobile-buybar [data-add-color]").forEach((button) => button.dataset.addColor = state.selectedColor);
      document.querySelector(".mobile-buybar__price .muted").textContent = product.variantLabel ? `${product.name} · ${product.variantLabel}` : product.name;
      return;
    }

    const filterColor = target.closest("[data-filter-color]");
    if (filterColor) {
      const value = filterColor.dataset.filterColor;
      if (state.catalog.colors.has(value)) state.catalog.colors.delete(value);
      else state.catalog.colors.add(value);
      render();
      state.drawerOpen = document.querySelector(".filter-drawer")?.classList.contains("is-open") || false;
      renderFilterDrawer();
      if (state.drawerOpen) {
        document.querySelector(".drawer-backdrop")?.classList.add("is-open");
        document.querySelector(".filter-drawer")?.classList.add("is-open");
      }
      return;
    }
    if (target.closest("[data-filter-open]")) {
      state.drawerOpen = true;
      renderFilterDrawer();
      document.body.classList.add("is-locked");
      return;
    }
    if (target.closest("[data-filter-close]")) return closeFilterDrawer();
    if (target.closest("[data-filter-reset]")) return resetFilters();
    if (target.closest("[data-filter-apply]")) {
      updateCatalogFilters();
      state.drawerOpen = false;
      render();
      return;
    }

    const quantity = target.closest("[data-quantity]");
    if (quantity) return changeQuantity(quantity.dataset.quantity, quantity.dataset.quantityColor, quantity.dataset.quantitySize, Number(quantity.dataset.delta));
    const remove = target.closest("[data-remove-cart]");
    if (remove) return removeCartItem(remove.dataset.removeCart, remove.dataset.removeColor, remove.dataset.removeSize);
    if (target.closest("[data-checkout]")) return showCheckout();
    if (target.closest("[data-modal-close]")) return closeCheckout();
    if (target.matches("[data-modal-backdrop]")) return closeCheckout();
  });

  document.addEventListener("change", (event) => {
    const target = event.target;
    if (target.matches("[data-filter-category], [data-filter-brand], [data-filter-min], [data-filter-max]")) {
      updateCatalogFilters();
      render();
    } else if (target.matches("[data-sort]")) {
      state.catalog.sort = target.value;
      render();
    } else if (target.matches("[data-review-sort]")) {
      state.reviews.sort = target.value;
      state.reviews.visible = 6;
      render();
    }
  });

  document.addEventListener("submit", (event) => {
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (form.matches("[data-newsletter]")) {
      event.preventDefault();
      showToast("Спасибо за подписку на PalBag");
      form.reset();
    } else if (form.matches("[data-contact-form]")) {
      event.preventDefault();
      form.querySelector("[data-contact-note]").textContent = "Спасибо! Сообщение подготовлено. В демо-версии отправка отключена.";
      form.reset();
    } else if (form.matches("[data-checkout-form]")) {
      event.preventDefault();
      setCart([]);
      closeCheckout();
      render();
      showToast("Заказ оформлен. Спасибо, что выбрали PalBag!");
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (document.getElementById("site-menu")?.classList.contains("is-open")) toggleMenu(false);
      if (state.drawerOpen) closeFilterDrawer();
      if (document.querySelector("[data-modal-backdrop].is-open")) closeCheckout();
      if (document.querySelector("[data-quick-view-backdrop].is-open")) closeQuickView();
    }
  });

  configureAnalytics();
  render();
})();
