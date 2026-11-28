(function () {
  "use strict";

  // User-provided examples remain unpublished until their details and permission are verified.
  window.PALBAG_REVIEWS = [
    { id: "review-draft-001", author: "Анастасия", productId: null, text: "Сумка понравилась, выглядит аккуратно. Спасибо!", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-002", author: "Мария", productId: null, text: "Всё прошло без проблем, заказ получила вовремя", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-003", author: "Екатерина", productId: null, text: "Очень понравилась модель. Вживую смотрится красиво", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-004", author: "Виктория", productId: null, text: "Быстро ответили, помогли определиться с выбором", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-005", author: "Алина", productId: null, text: "Сумка соответствует фотографиям. Покупкой довольна", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-006", author: "Полина", productId: null, text: "Понравилась упаковка, всё приехало в хорошем состоянии", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-007", author: "Дарья", productId: null, text: "Удобно, что можно сначала уточнить наличие", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-008", author: "Кристина", productId: null, text: "Заказала впервые, всё прошло спокойно и без лишней суеты", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-009", author: "Елена", productId: null, text: "Хорошая сумка на каждый день, размер оказался удобным", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-010", author: "София", productId: null, text: "Доставка прошла быстро, спасибо менеджеру", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-011", author: "Ольга", productId: null, text: "Цены вполне понятные, никаких неожиданных доплат", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-012", author: "Диана", productId: null, text: "Очень понравился цвет, в жизни выглядит интересно", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-013", author: "Вероника", productId: null, text: "Менеджер быстро ответил на все вопросы", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-014", author: "Татьяна", productId: null, text: "Получила заказ, всё аккуратно упаковано", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-015", author: "Ксения", productId: null, text: "Давно искала именно такую модель. Спасибо за помощь", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-016", author: "Арина", productId: null, text: "Удобно, что перед покупкой можно уточнить детали", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-017", author: "Наталья", productId: null, text: "Покупкой осталась довольна, буду смотреть другие модели", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-018", author: "Юлия", productId: null, text: "Всё согласовали заранее, доставка прошла без проблем", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-019", author: "Милана", productId: null, text: "Сумка понравилась, особенно форма и детали", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-020", author: "Ирина", productId: null, text: "Хорошее общение и понятный процесс заказа", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-021", author: "Алёна", productId: null, text: "Получила именно ту модель, которую выбирала", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-022", author: "Светлана", productId: null, text: "Никаких сложностей с оформлением заказа", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-023", author: "Елизавета", productId: null, text: "Аккуратная упаковка и приятное обслуживание", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-024", author: "Карина", productId: null, text: "Понравилось, что не торопили с выбором", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-025", author: "Мадина", productId: null, text: "Сумка удобная, уже успела несколько раз взять её с собой", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-026", author: "Лилия", productId: null, text: "Всё прошло так, как договорились при оформлении", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-027", author: "Анна", productId: null, text: "Спасибо за оперативную доставку и ответы на вопросы", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-028", author: "Элина", productId: null, text: "Модель выглядит именно так, как я и ожидала", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-029", author: "Анастасия", productId: null, text: "Долго выбирала между несколькими моделями и в итоге решила заказать здесь. Сначала уточнила наличие, попросила дополнительные фотографии, менеджер всё спокойно показал и ответил на вопросы. Доставили в согласованное время. Сумкой довольна, спасибо за обслуживание", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" },
    { id: "review-draft-030", author: "Мария", productId: null, text: "Для меня было важно заранее понимать, сколько будет стоить заказ и когда его привезут. Всё обсудили до оплаты, никаких неожиданных расходов не возникло. Сумку получила аккуратно упакованной, внешний вид соответствует согласованным фотографиям. В целом удобный формат покупки, особенно когда не хочется тратить время на поездки по магазинам", rating: null, date: null, purchaseVerified: false, permissionGranted: false, status: "draft" }
  ];
})();
