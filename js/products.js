/**
 * ============================================================
 * CẤU HÌNH CỬA HÀNG & DANH SÁCH SẢN PHẨM BURI BURI TABA
 * ------------------------------------------------------------
 * Bạn chỉ cần sửa thông tin ở file này để:
 *  - Đổi tên shop, SĐT, Zalo, Facebook, STK ngân hàng
 *  - Đổi giá bán, tên sản phẩm, mô tả hoặc thêm sản phẩm mới
 *  - Thay ảnh thật vào thư mục assets/img/ rồi trỏ đường dẫn ở đây
 * ============================================================
 */

window.SHOP_CONFIG = {
  shopName: "Buri Tabadi",
  tagline: "Tiệm bán lẻ taba squishy của chủ tiệm Buri Tabadi",
  phone: "0900 123 456",        // <- Sửa thành SĐT thật của bạn
  zalo: "0900123456",           // <- Sửa thành số Zalo nhận đơn
  facebook: "https://facebook.com/", // <- Dán link Fanpage của bạn
  tiktok: "https://tiktok.com/",     // <- Dán link TikTok Shop của bạn
  address: "TP. Hồ Chí Minh (Ship COD toàn quốc)",
  freeshipThreshold: 199000,
  defaultShippingFee: 25000,
  // Thông tin chuyển khoản VietQR (mẫu demo - hãy thay bằng STK thật của bạn)
  bank: {
    bankId: "MB",
    bankName: "MB Bank (Demo - hãy thay STK thật)",
    accountNumber: "0900123456",
    accountName: "TIEM BURI TABADI"
  },
  // Mã giảm giá có thể dùng thử ngay trong giỏ hàng
  promoCodes: {
    BURIBURI10:   { type: "percent", value: 10, maxDiscount: 30000, minOrder: 80000, label: "Giảm 10% (tối đa 30K)" },
    BURITABADI10: { type: "percent", value: 10, maxDiscount: 30000, minOrder: 80000, label: "Giảm 10% (tối đa 30K)" },
    CUSHIN20:     { type: "fixed",   value: 20000, minOrder: 150000, label: "Giảm 20.000đ cho đơn từ 150K" },
    FREESHIP:     { type: "freeship", value: 0, minOrder: 0, label: "Miễn phí vận chuyển" }
  }
};

window.CATEGORIES = [
  { id: "all",    label: "Tất cả" },
  { id: "animal", label: "Heo Buri & Thú cưng" },
  { id: "paw",    label: "Chân mèo" },
  { id: "food",   label: "Bánh & Đồ ăn" },
  { id: "combo",  label: "Hộp quà Combo" }
];

window.BURI_QUOTES = [
  "Ta là chủ tiệm Buri Tabadi! Bóp thử một bé đi~",
  "Công bảo vệ tiệm hôm nay: 1 bé taba phô mai nhé!",
  "Mềm hơn cả cái bụng của chủ tiệm ta luôn đó!",
  "Chốt đơn lẹ kẻo ta rút kiếm gỗ đòi tiền công!",
  "Ủa sao ai ghé tiệm cũng nhìn đôi mắt bất đối xứng của ta vậy?",
  "Mỗi đơn đều được tặng sticker chủ tiệm Buri Tabadi siêu ngầu!"
];

window.PRODUCTS = [
  {
    id: "heo-buri-vip",
    name: "Heo Buri Tabadi Hiệp Sĩ (Bản Đặc Biệt)",
    category: "animal",
    price: 79000,
    originalPrice: 95000,
    badge: "Bản VIP",
    badgeStyle: "pink",
    image: "assets/img/taba_heo_buri_vip.jpg",
    texture: "Thân thạch bóng · Mũi nhung mịn",
    shortDesc: "Mẫu độc quyền của tiệm, kèm đai xanh chàm tháo rời siêu cưng.",
    fullDesc: "Bé Heo Buri Tabadi phiên bản đặc biệt mang hai má hồng thạch căng mọng, chiếc mũi phủ nhung mịn sờ cực thích và chiếc đai vải xanh chàm kiểu hiệp sĩ có thể tháo rời. Độ nảy chậm êm tay, bóp xả stress sau giờ học/làm cực đỉnh.",
    size: "7.5 × 6.5 cm",
    weight: "110g",
    softness: 5,
    stock: 18,
    featuredRank: 1,
    scents: ["Không mùi", "Hương đào nhẹ", "Hương sữa dâu"]
  },
  {
    id: "chan-meo-dao",
    name: "Chân Mèo Đào Thạch Nhũ",
    category: "paw",
    price: 55000,
    originalPrice: 69000,
    badge: "Bán chạy",
    badgeStyle: "yellow",
    image: "assets/img/taba_chan_meo_dao.jpg",
    texture: "Thạch trong · Phủ lông mịn",
    shortDesc: "Đệm chân hồng ánh nhũ ngọc trai, bóp mát tay cực êm.",
    fullDesc: "Món quốc dân của mọi tín đồ taba! Lớp thạch hồng đào trong mờ có ánh nhũ nhẹ dưới nắng, phủ một lớp lông tơ trắng siêu mịn bên ngoài. Đệm ngón chân căng mọng tách rời từng hạt, bóp vừa tay cực kỳ gây nghiện.",
    size: "7 × 6.5 cm",
    weight: "95g",
    softness: 5,
    stock: 32,
    featuredRank: 2,
    scents: ["Không mùi", "Hương đào ngọt"]
  },
  {
    id: "heo-hong-ngu",
    name: "Heo Hồng Béo Nằm Ngủ",
    category: "animal",
    price: 49000,
    originalPrice: null,
    badge: "Mới về",
    badgeStyle: "mint",
    image: "assets/img/taba_heo_hong.jpg",
    texture: "Silicone dẻo · Tai nhung mềm",
    shortDesc: "Dáng nằm úp bụng mũm mĩm, đuôi xoăn nhỏ xinh đáng yêu.",
    fullDesc: "Chú heo hồng nằm ườn lười biếng đúng tinh thần Buri Tabadi. Thân silicone hồng sữa pha chút bóng nhẹ, hai tai cụp và chiếc mũi phủ nhung êm ru. Để bàn học làm đồ decor hay bỏ túi mang đi học đều xinh hết nấc.",
    size: "8 × 5 cm",
    weight: "85g",
    softness: 4,
    stock: 25,
    featuredRank: 3,
    scents: ["Không mùi", "Hương kẹo bông"]
  },
  {
    id: "capybara-quyt",
    name: "Capybara Đội Quýt Yuzu",
    category: "animal",
    price: 65000,
    originalPrice: 75000,
    badge: "Hot",
    badgeStyle: "yellow",
    image: "assets/img/taba_capybara.jpg",
    texture: "Nhung lì mịn · Đầm tay",
    shortDesc: "Bộ trưởng ngoại giao bình tĩnh nhất tiệm, kèm quả quýt bóng.",
    fullDesc: "Gương mặt chill bất biến cùng quả quýt cam bóng bẩy trên đầu. Thân capybara đầm chắc, bề mặt phủ nhung mịn như bánh mochi. Rất được khách mua làm quà tặng bạn thân hoặc đặt cạnh màn hình máy tính.",
    size: "6.5 × 6 cm",
    weight: "105g",
    softness: 4,
    stock: 14,
    featuredRank: 4,
    scents: ["Không mùi", "Hương cam quýt"]
  },
  {
    id: "pho-mai-thuy-si",
    name: "Phô Mai Thụy Sĩ Bơ Mịn",
    category: "food",
    price: 39000,
    originalPrice: null,
    badge: "Giá mềm",
    badgeStyle: "mint",
    image: "assets/img/taba_pho_mai_bo.jpg",
    texture: "Mờ mịn · Dẻo dai đàn hồi",
    shortDesc: "Miếng phô mai vàng ươm giống hệt hoạt hình, bóp siêu đã.",
    fullDesc: "Lấy cảm hứng từ miếng phô mai kinh điển trong phim hoạt hình. Màu vàng bơ dịu mắt, các lỗ tròn sắc nét, cầm lên mềm dẻo mà không hề dính tay. Rất dễ phối cùng các bé taba đồ ăn khác thành combo cực chill.",
    size: "6.5 × 5 cm",
    weight: "72g",
    softness: 4,
    stock: 40,
    featuredRank: 5,
    scents: ["Không mùi", "Hương bơ sữa"]
  },
  {
    id: "banh-mi-bo",
    name: "Bánh Mì Nướng Bơ Tan",
    category: "food",
    price: 45000,
    originalPrice: 55000,
    badge: "-18%",
    badgeStyle: "pink",
    image: "assets/img/taba_banh_mi_bo.jpg",
    texture: "Xốp mềm · Miếng bơ thạch bóng",
    shortDesc: "Lát bánh shokupan vàng ươm kèm cục bơ tan chảy như thật.",
    fullDesc: "Nhìn là muốn cắn liền tay! Lát bánh mì sữa Nhật nướng cạnh vàng giòn, ở giữa là cục bơ thạch óng ánh tan nhẹ. Bóp xẹp xuống rồi từ từ phồng lại tạo cảm giác thư giãn cực kỳ dễ chịu.",
    size: "7 × 6.5 cm",
    weight: "88g",
    softness: 5,
    stock: 22,
    featuredRank: 6,
    scents: ["Không mùi", "Hương bơ vani"]
  },
  {
    id: "dao-tien-nhung",
    name: "Đào Tiên Nhung Hồng",
    category: "food",
    price: 52000,
    originalPrice: null,
    badge: null,
    badgeStyle: "",
    image: "assets/img/taba_dao_tien.jpg",
    texture: "Thạch hồng · Vỏ nhung đào",
    shortDesc: "Căng mọng kèm lá xanh trong veo, sắc hồng ombre nhẹ.",
    fullDesc: "Quả đào má hồng chuyển sắc từ hồng phấn sang kem sữa, bề mặt có lớp nhung mỏng giả lông đào siêu chân thực. Phù hợp với các bạn thích style ngọt ngào nhẹ nhàng và màu sắc pastel.",
    size: "6 × 5.8 cm",
    weight: "92g",
    softness: 5,
    stock: 19,
    featuredRank: 7,
    scents: ["Không mùi", "Hương đào tươi"]
  },
  {
    id: "chan-meo-den",
    name: "Chân Mèo Đen Đệm Hồng",
    category: "paw",
    price: 55000,
    originalPrice: null,
    badge: "Dễ thương",
    badgeStyle: "indigo",
    image: "assets/img/taba_chan_meo_den.jpg",
    texture: "Nhung lì đen · Đệm hồng mềm",
    shortDesc: "Tông đen tuyền tương phản đệm hồng phấn, ít bám bẩn.",
    fullDesc: "Phiên bản chân mèo mun cực ngầu mà vẫn cưng hết chỗ chê. Phần thân đen nhung mịn giúp hạn chế lộ bụi hơn các màu sáng, đệm ngón hồng sữa căng tròn bóp nảy tay rất thích.",
    size: "7 × 6.5 cm",
    weight: "96g",
    softness: 4,
    stock: 27,
    featuredRank: 8,
    scents: ["Không mùi", "Hương sữa nhẹ"]
  },
  {
    id: "gau-dau-mochi",
    name: "Gấu Dâu Mochi Kem",
    category: "animal",
    price: 59000,
    originalPrice: 68000,
    badge: "Mới về",
    badgeStyle: "mint",
    image: "assets/img/taba_gau_dau.jpg",
    texture: "Nhung bông · Siêu mềm mại",
    shortDesc: "Bụng tròn kem sữa, đội lá dâu nhỏ xanh xinh hết nấc.",
    fullDesc: "Chú gấu nhỏ phủ màu hồng dâu nhạt điểm vài hạt dâu li ti, trên đầu gắn chiếc lá xanh mướt. Kết cấu đặc vừa phải, bóp êm và nảy chậm như chiếc bánh mochi tươi.",
    size: "6 × 6 cm",
    weight: "90g",
    softness: 5,
    stock: 16,
    featuredRank: 9,
    scents: ["Không mùi", "Hương dâu sữa"]
  },
  {
    id: "tho-trang-daifuku",
    name: "Thỏ Trắng Mochi Daifuku",
    category: "animal",
    price: 52000,
    originalPrice: null,
    badge: null,
    badgeStyle: "",
    image: "assets/img/taba_tho_mochi.jpg",
    texture: "Phủ phấn mịn · Êm như kẹo dẻo",
    shortDesc: "Bé thỏ trắng bầu bĩnh, tai trong hồng phấn nhìn cực dịu.",
    fullDesc: "Nếu bạn mê cảm giác bóp một viên bánh bao hay kẹo dẻo daifuku Nhật Bản thì bé thỏ trắng này sinh ra dành cho bạn. Mềm mịn, nhẹ tay và rất dễ thương khi đặt cạnh bé Heo Buri Tabadi.",
    size: "6.5 × 5.5 cm",
    weight: "82g",
    softness: 5,
    stock: 21,
    featuredRank: 10,
    scents: ["Không mùi", "Hương vani sữa"]
  },
  {
    id: "combo-4-buri",
    name: "Hộp Quà Combo 4 Bé Buri Tabadi",
    category: "combo",
    price: 189000,
    originalPrice: 238000,
    badge: "Tiết kiệm 49K",
    badgeStyle: "pink",
    isWide: true,
    image: "assets/img/taba_combo_buri.jpg",
    texture: "Trọn bộ hộp giấy + nơ vàng",
    shortDesc: "Gồm 4 bé taba hot nhất tiệm trong túi zip riêng, lót giấy nến hồng & tặng kèm 3 sticker Heo Buri Tabadi.",
    fullDesc: "Hộp quà bán lẻ sẵn sàng đem tặng sinh nhật hoặc tự thưởng cho bản thân sau tuần dài mệt mỏi! Bên trong hộp craft cứng cáp thắt ruy băng vàng gồm 4 bé bán chạy nhất: Heo Hồng Béo, Chân Mèo Đào Thạch, Phô Mai Thụy Sĩ và Bánh Mì Nướng Bơ Tan. Đóng sẵn túi zip dày + tặng kèm 3 sticker Buri Tabadi độc quyền.",
    includes: [
      "1× Heo Hồng Béo (49.000đ)",
      "1× Chân Mèo Đào Thạch (55.000đ)",
      "1× Phô Mai Thụy Sĩ (39.000đ)",
      "1× Bánh Mì Nướng Bơ Tan (45.000đ)",
      "Tặng kèm 3 sticker Heo Buri + hộp nơ vàng"
    ],
    size: "Hộp 22 × 22 × 6 cm",
    weight: "420g",
    softness: 5,
    stock: 11,
    featuredRank: 11,
    scents: ["Không mùi", "Combo hương ngọt nhẹ"]
  }
];

window.REVIEWS = [
  {
    author: "Minh Anh",
    location: "TP.HCM",
    product: "Heo Buri Tabadi Hiệp Sĩ",
    rating: 5,
    text: "Trời ơi bé heo có cái đai xanh chàm dễ thương xỉu luôn! Má thạch bóp mềm tay, shop còn tặng kèm sticker heo siêu lầy."
  },
  {
    author: "Gia Bảo",
    location: "Hà Nội",
    product: "Hộp Quà Combo 4 Bé",
    rating: 5,
    text: "Mua làm quà sinh nhật cho bạn gái, mở hộp nơ vàng ra ai cũng cười thích mê. Đóng túi zip sạch sẽ, giao hàng 3 ngày tới nơi."
  },
  {
    author: "Ngọc Trâm",
    location: "Đà Nẵng",
    product: "Chân Mèo Đào Thạch Nhũ",
    rating: 5,
    text: "Màu hồng đào ngoài đời còn xinh hơn hình, bóp êm không bị rít hay có mùi nhựa nồng. Sẽ quay lại hốt thêm bé Capybara."
  },
  {
    author: "Khánh Linh",
    location: "Cần Thơ",
    product: "Bánh Mì Nướng Bơ Tan",
    rating: 5,
    text: "Bóp từ lúc làm bài tập tới giờ mà vẫn phồng đẹp như mới. Mình hay để trong túi zip đi kèm nên không bị bám bụi tí nào."
  }
];

window.FAQS = [
  {
    q: "Taba squishy làm từ chất liệu gì, có an toàn không?",
    a: "Các bé taba được làm từ silicone mềm đàn hồi thân thiện, không chứa mùi hắc khó chịu. Sản phẩm phù hợp cho học sinh, sinh viên và người lớn xả stress (trẻ nhỏ dưới 3 tuổi nên có người lớn quan sát vì hình dáng giống đồ ăn dễ thương)."
  },
  {
    q: "Bóp trực tiếp hay bóp qua túi zip thì tốt hơn?",
    a: "Nếu bạn thích giữ bề mặt nhung mịn thật sạch, hãy bóp qua túi zip dày shop tặng kèm. Nếu muốn cảm nhận trực tiếp độ mát của silicone thạch, chỉ cần rửa tay sạch trước khi chơi và cất lại vào túi zip sau khi dùng."
  },
  {
    q: "Lỡ làm dính bụi vào taba thì vệ sinh như thế nào?",
    a: "Bạn rửa nhẹ bằng nước mát pha chút xà phòng dịu nhẹ, thấm khô bằng khăn giấy rồi phủ thêm một lớp phấn rôm mỏng (hoặc bột bắp khô) là bé lại mịn mượt như mới ngay!"
  },
  {
    q: "Shop giao hàng bao lâu và có được kiểm tra hàng không?",
    a: "Nội thành TP.HCM nhận trong 1–2 ngày, các tỉnh thành khác từ 2–4 ngày làm việc. Bạn hoàn toàn được đồng kiểm số lượng & mẫu mã trước khi thanh toán COD."
  },
  {
    q: "Shop có nhận gói quà sinh nhật kèm thiệp viết tay không?",
    a: "Có luôn! Khi đặt hàng bạn chỉ cần chọn Hộp Quà Combo hoặc ghi lời chúc ở mục Ghi chú giao hàng, shop sẽ viết thiệp tay dễ thương miễn phí kèm sticker Heo Buri Tabadi."
  }
];
