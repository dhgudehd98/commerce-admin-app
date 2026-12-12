import type { ProductCategory } from '../../api/product/category'

export const storefrontCategories: { label: string; image: string; imageUrl?: string; code?: ProductCategory }[] = [
  { label: '지금 인기', image: 'graphic-long-sleeve' },
  { label: '신발', code: 'SHOES', image: 'ivory-sneaker', imageUrl: "https://kream-phinf.pstatic.net/MjAyNTA3MDNfNDUg/MDAxNzUxNTA0NTU4ODUx.Emq3ASoH6n4mmRaImYd_61aJRQSsoq3y5LNc1IjbA3Mg._ZB7l9ldHr-dO7Q9GoTlcDhMsLjD3deCTTHMdvr7JXEg.PNG/a_94591aa56d6d4e8a9aefc8a0cd25e48d.png?cors=w_production_149777" },
  { label: '상의', code: 'CONSULTATION', image: 'navy-sweatshirt', imageUrl: "https://kream-phinf.pstatic.net/MjAyNjEyMDRfMTU0/MDAxNzk2MzUzMjAxODMx.D4eB2ntispR_h695w4qqigmltlU1yMWZJYlytv7XSWQg.Q995QtJfMORAMVi79vYilIOSvjkZaLzZN1V-xVfnPjEg.PNG/a_084f371c83534f77b0d354a657338851.png?cors=w_production_149777" },
  { label: '하의', code: 'BOTTOMS', image: 'charcoal-pants', imageUrl: "https://kream-phinf.pstatic.net/MjAyNjA5MDFfMTU2/MDAxNzg4MjQ1NTQ4NzU2.B5QfL0718xNiDPjnQb5HLjwVcxRLTbT8nRWZ3fWYKCIg.FxxJjaB92lDT6EjeDHTi9mUdZVvKHvhx4RFwIr8aE34g.PNG/a_72443dab590242b694e6a3705d808e73.png?cors=w_production_149777" },
  { label: '아우터', code: 'OUTER', image: 'olive-jacket', imageUrl: "https://kream-phinf.pstatic.net/MjAyNjA4MjBfMjAw/MDAxNzg3MjA2MTcxMzE3.PH8qps8tIio2HAALXjszanDvQVJQrbk_cvKyzbfiGw4g.j2xiX4Tg7As9mD89C5hw9jDxQlXeO6scubZDaaPBjzcg.PNG/a_dd3886e40f4c45acbe3b0e185359b4dc.png?cors=w_production_149777" },
  { label: '바람막이', image: 'track-windbreaker', imageUrl: "https://kream-phinf.pstatic.net/MjAyNTA5MTlfNTkg/MDAxNzU4MjcyNTYzOTky.jAqDaHz5SukoCE82ib5uOype21GeaM9zNfgds0GFchwg._KbaIJJj59Cl9dB-8n0X5bMVmRrgl21zy8AS9kQXVikg.PNG/a_47afac1caa014d02b7a49111f384f8b1.png?cors=w_production_149777" },
  { label: '숏패딩', image: 'black-puffer', imageUrl: "https://kream-phinf.pstatic.net/MjAyNTA3MzFfMTM0/MDAxNzUzOTE1MjIxMjcy.P92WijwgrQOF_t-t_1HrxQLDsLgw6hIkNWj005A40Hwg.d1Bzfc5m1-YXuq_MaP1quzuxLPOXLsakFAH4MzQRXkEg.PNG/a_1ade54a514434c9b883cfa2cf65d0be9.png?cors=w_production_149777" },
  { label: '경량패딩', image: 'light-puffer', imageUrl: "https://kream-phinf.pstatic.net/MjAyNjA4MjBfMTUz/MDAxNzg3MjEwNTk3NzA5.09widcIxRx9QF70wzhPdHDmjPwEZQZvDfbCpqMxmSGUg.YKbB5DVRILAyZ09itHENBUzlvAbVgLSt2OBUjOEFBAUg.PNG/a_3eb0d7ba2bd84614a4adef7d294607d4.png?cors=w_production_149777" },
  { label: '부츠', image: 'lace-up-boot' },
  { label: '스니커즈', image: 'suede-sneaker', imageUrl: "https://kream-phinf.pstatic.net/MjAyNDA2MjJfMTMx/MDAxNzE5MDI5ODMzOTg2.8TsdHQrXy3-tcIMHceZOG5eBSdl_-ybtjFhLVIZDOXEg.TUQIZNOi5ptP4zsfcdsi3EBAgTwh2jruSeKGnbMekaQg.PNG/a_56586590956f4404862cbdaeff6a5e63.png?cors=w_production_149777" },
  { label: '겨울 슬리퍼', image: 'suede-slipper' },
  { label: '니트', image: 'knit-cardigan' },
  { label: '데님', image: 'blue-jeans', imageUrl: "https://kream-phinf.pstatic.net/MjAyNTA5MTdfMjM0/MDAxNzU4MDc2NjgyMzUy.YuZauB5NEKG3frzxpQPPXib536s51MEaYhoSx0rj2Pcg.hITihOICwMotTSQk4SivUxCT8F-QWW888lEeJUkMAvcg.PNG/a_0c53470e77e34cf7ad30f77c89f01e39.png?cors=w_production_149777" },
  { label: '가방', image: 'nylon-bag' },
  { label: '액세서리', code: 'ACCESSORIES', image: 'wool-scarf' },
  { label: '비니', code: 'HAT', image: 'orange-beanie' },
]

export const storefrontSubCategories: Partial<Record<ProductCategory, { code: string; label: string; imageUrl: string }[]>> = {
  OUTER: [
    { code: "WINDBREAKER", label: "바람막이", imageUrl: "https://kream-phinf.pstatic.net/MjAyNTEwMTVfMTc1/MDAxNzYwNTEyMzEwNDc3.lMex_H-lfbTeQ_uN63fEdcEo_cDfTENdHpXMkYUF2oEg.MKRLu4oKtKmnkkLSBvBIdHrYjRGLdEheRnLYpyAnP5og.PNG/a_45517b8001ed44e28279b05da81921a0.png?cors=w_production_149777" },
    { code: "SHORT_PADDED_JACKET", label: "숏패딩", imageUrl: "https://kream-phinf.pstatic.net/MjAyNTA3MzFfMSAg/MDAxNzUzOTE2MTYxOTM5.XdiPYVzO-7w5UY4JAG8Wbk6FNhhHJ4PoiNZF5ie9MZkg.dBg9TnRTAvqvktPmcMUASIMfQ2_1gD6VVO7dNYgy46Ig.PNG/a_7b3a332e386c47fc99e5c23000b6b9d5.png?cors=w_production_149777" },
    { code: "LIGHTWEIGHT_PADDED_JACKET", label: "경량패딩", imageUrl: "https://kream-phinf.pstatic.net/MjAyNTA3MzFfNTYg/MDAxNzUzOTEwNDg1MzE5.7cIUbaStSc2oPkIrCdac0g37_bVD1LXlbLFQO9vdc9gg.-kniBr_nwDlU1ucXEZ0GtD0oitXC2MOd8hYgmd-YFgMg.PNG/a_048301e949814e8c93a02a05e1844408.png?cors=w_production_149777" },
  ],
  CONSULTATION: [
    { code: "HOODIE", label: "후드", imageUrl: "https://kream-phinf.pstatic.net/MjAyNjEwMjZfMjM4/MDAxNzkyOTc3NzczMjcy.r8_PClV8I2A2gzNBfp8KswuIpXvK2300DLXCVELhK3Ig.UCuGC_50rKt7NPWfAnw_vWTDaftDrO9ahUhraX8phBkg.PNG/a_1d3879a5952b4f3c9dd8e9816b29ee08.png?cors=w_production_149777" },
    { code: "CARDIGAN", label: "가디건", imageUrl: "https://kream-phinf.pstatic.net/MjAyNTA5MTdfMTc2/MDAxNzU4MDk2NDIwMzI0.cpg89OoBScfyE8DKenmCoqx-f3ielfTg8OFnrly41zcg.-iN85XAq35DvVGjBAMa6emGfBi762m8ypTDfy3n6ZDcg.PNG/a_d4d158aee8664e5893b2359ef48d3609.png?cors=w_production_149777" },
    { code: "SHIRT", label: "셔츠", imageUrl: "https://kream-phinf.pstatic.net/MjAyNjA5MThfNjgg/MDAxNzg5NzI0MDY5NDcz.FHT1GbMOX7LZPuKDu2H1S_Dbermb2k82a0W3QUF_jnEg.ue_laoGb3X_Vf4JiVzX3XuS_ncnebUDZehgEwSAGmEQg.PNG/p_2f23f2d5337a4819a91c68e447f862b6.png?cors=w_production_149777" },
    { code: "SOCCER_JERSEY", label: "축구 유니폼", imageUrl: "https://kream-phinf.pstatic.net/MjAyNjA4MDRfMTg3/MDAxNzg1ODMwOTQ4OTc3.zFUjAE9RyjyKcN2YDnFgLryFQy8IFGCQrOz7zYqgwSIg.Yg5JUjVYUzMnpRlcWRCpBNca6QadcNtb6GTk7rGPkGUg.PNG/a_dcd2849386ce4445b11f5e52a76f3fd3.png?cors=w_production_149777" },
  ],
  BOTTOMS: [
    { code: "DENIM_PANTS", label: "데님팬츠", imageUrl: "https://kream-phinf.pstatic.net/MjAyNTA3MzBfOTcg/MDAxNzUzODU2NjQzNjg4.bKtB8-971D-6Wl4ke3KviPzejm4Zc5CnjLx_FHfhCRwg.LEAAqohQ-B78Gc3Q1_HdIHsfdgjxw1NuQ4fxSGVfmMwg.PNG/a_23838696a7d6482091eba51080b4732a.png?cors=w_production_149777" },
    { code: "TRAINING_PANTS", label: "트레이닝 팬츠", imageUrl: "https://kream-phinf.pstatic.net/MjAyNjA5MDFfMTU2/MDAxNzg4MjQ1NTQ4NzU2.B5QfL0718xNiDPjnQb5HLjwVcxRLTbT8nRWZ3fWYKCIg.FxxJjaB92lDT6EjeDHTi9mUdZVvKHvhx4RFwIr8aE34g.PNG/a_72443dab590242b694e6a3705d808e73.png?cors=w_production_149777" },
  ],
  SHOES: [
    { code: "SNEAKERS", label: "스니커즈", imageUrl: "https://kream-phinf.pstatic.net/MjAyNDA2MjJfMTMx/MDAxNzE5MDI5ODMzOTg2.8TsdHQrXy3-tcIMHceZOG5eBSdl_-ybtjFhLVIZDOXEg.TUQIZNOi5ptP4zsfcdsi3EBAgTwh2jruSeKGnbMekaQg.PNG/a_56586590956f4404862cbdaeff6a5e63.png?cors=w_production_149777" },
    { code: "RUNNING_SHOES", label: "러닝화", imageUrl: "https://kream-phinf.pstatic.net/MjAyNTA3MDNfNDUg/MDAxNzUxNTA0NTU4ODUx.Emq3ASoH6n4mmRaImYd_61aJRQSsoq3y5LNc1IjbA3Mg._ZB7l9ldHr-dO7Q9GoTlcDhMsLjD3deCTTHMdvr7JXEg.PNG/a_94591aa56d6d4e8a9aefc8a0cd25e48d.png?cors=w_production_149777" },
    { code: "ATHLETIC_SHOES", label: "축구화", imageUrl: "https://kream-phinf.pstatic.net/MjAyNjA2MTdfMjQ0/MDAxNzgxNjYyMTY2OTQ3.uzpGRy0UVfx-HGWk6R5gLlQcl_3C5aeLq8ZOMCsUkAwg.Do89CyZCaxjhjSpk09whCWzUfU0Cw9QOTTYVwL2amvwg.PNG/a_bba109ba54ba49f29e9bf81073eb8945.png?cors=w_production_149777" },
  ],
}

const homeCategoryOrder = ['CONSULTATION', 'BOTTOMS', 'OUTER', 'SHOES'] as const
const homeSubCategoryImages: Record<string, string> = {
  CARDIGAN: 'knit-cardigan',
  SHIRT: 'graphic-long-sleeve',
  SOCCER_JERSEY: 'navy-sweatshirt',
  DENIM_PANTS: 'blue-jeans',
  TRAINING_PANTS: 'charcoal-pants',
  WINDBREAKER: 'track-windbreaker',
  SHORT_PADDED_JACKET: 'black-puffer',
  LIGHTWEIGHT_PADDED_JACKET: 'light-puffer',
  SNEAKERS: 'suede-sneaker',
  RUNNING_SHOES: 'ivory-sneaker',
  ATHLETIC_SHOES: 'ivory-sneaker',
}

type HomeCategoryTile = { label: string; image: string; imageUrl?: string; to?: string }

export const homeCategoryTiles: HomeCategoryTile[] = [
  { label: '지금 인기', image: 'graphic-long-sleeve' },
  ...homeCategoryOrder.flatMap((code) => {
    const parent = storefrontCategories.find((category) => category.code === code)
    if (!parent) return []

    const to = `/product/category/${code}`
    const children = (storefrontSubCategories[code] ?? []).flatMap((child) => {
      const image = homeSubCategoryImages[child.code]
      if (!image) return []
      return [{
        label: child.code === 'SOCCER_JERSEY' ? '유니폼' : child.label,
        image,
        imageUrl: child.imageUrl,
        to: `${to}?subCategory=${child.code}`,
      }]
    })

    return [{ label: parent.label, image: parent.image, imageUrl: parent.imageUrl, to }, ...children]
  }),
]
