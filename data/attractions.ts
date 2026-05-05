import { Attraction } from '@/types';

export const attractions: Attraction[] = [
  {
    id: '1',
    name: '故宫博物院',
    description: '中国明清两代的皇家宫殿，是世界上现存规模最大、保存最为完整的木质结构古建筑之一。被誉为\"紫禁城\"，是中国古代宫廷建筑的精华。',
    address: '北京市东城区景山前街4号',
    openingHours: '08:30-17:00 (周一闭馆)',
    category: '历史古迹',
    rating: 4.9,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden%20City%20Beijing%20imperial%20palace%20ancient%20Chinese%20architecture&image_size=square',
    latitude: 39.9163,
    longitude: 116.3972,
    estimatedVisitTime: 180
  },
  {
    id: '2',
    name: '八达岭长城',
    description: '明长城中保存最好的一段，也是最具代表性的一段。八达岭长城是长城重要关口居庸关的前哨，海拔高达1015米，地势险要，城关坚固。',
    address: '北京市延庆区八达岭镇',
    openingHours: '06:30-19:00',
    category: '历史古迹',
    rating: 4.8,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great%20Wall%20of%20China%20Badaling%20section%20scenic%20view&image_size=square',
    latitude: 40.3578,
    longitude: 116.0213,
    estimatedVisitTime: 240
  },
  {
    id: '3',
    name: '颐和园',
    description: '中国清朝时期皇家园林，前身为清漪园，以昆明湖、万寿山为基址，以杭州西湖为蓝本，汲取江南园林的设计手法而建成的一座大型天然山水园。',
    address: '北京市海淀区新建宫门路19号',
    openingHours: '06:30-18:00',
    category: '园林景观',
    rating: 4.7,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer%20Palace%20Beijing%20Kunming%20Lake%20imperial%20garden&image_size=square',
    latitude: 39.9999,
    longitude: 116.2755,
    estimatedVisitTime: 150
  },
  {
    id: '4',
    name: '天安门广场',
    description: '世界上最大的城市广场之一，是中华人民共和国的象征。每天清晨的升国旗仪式吸引着无数游客前来观看。',
    address: '北京市东城区天安门广场',
    openingHours: '05:00-22:00',
    category: '历史古迹',
    rating: 4.6,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Tiananmen%20Square%20Beijing%20flag%20raising%20ceremony&image_size=square',
    latitude: 39.9055,
    longitude: 116.4047,
    estimatedVisitTime: 60
  },
  {
    id: '5',
    name: '天坛公园',
    description: '明清两代皇帝祭祀皇天、祈五谷丰登的场所，是中国现存最大的古代祭祀性建筑群。以其独特的建筑布局和声学原理闻名于世。',
    address: '北京市东城区天坛内东里7号',
    openingHours: '06:00-22:00',
    category: '历史古迹',
    rating: 4.7,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Temple%20of%20Heaven%20Beijing%20imperial%20sacrificial%20altar&image_size=square',
    latitude: 39.8882,
    longitude: 116.4174,
    estimatedVisitTime: 120
  },
  {
    id: '6',
    name: '鸟巢（国家体育场）',
    description: '2008年北京奥运会主体育场，其独特的\"鸟巢\"状结构成为现代建筑的标志性作品。现已成为举办大型体育赛事和文艺演出的重要场所。',
    address: '北京市朝阳区国家体育场南路1号',
    openingHours: '09:00-21:00',
    category: '现代建筑',
    rating: 4.5,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Birds%20Nest%20Stadium%20Beijing%20Olympic%20venue%20modern%20architecture&image_size=square',
    latitude: 40.0030,
    longitude: 116.3897,
    estimatedVisitTime: 90
  },
  {
    id: '7',
    name: '水立方（国家游泳中心）',
    description: '2008年北京奥运会游泳比赛场馆，其独特的膜结构建筑像一个晶莹剔透的\"水泡\"。现已改造为集游泳、健身、休闲于一体的多功能水上中心。',
    address: '北京市朝阳区天辰东路11号',
    openingHours: '09:00-21:00',
    category: '现代建筑',
    rating: 4.4,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Water%20Cube%20Beijing%20National%20Aquatics%20Center%20blue%20bubbles&image_size=square',
    latitude: 39.9996,
    longitude: 116.3921,
    estimatedVisitTime: 60
  },
  {
    id: '8',
    name: '南锣鼓巷',
    description: '北京最古老的街区之一，保存着元大都时期的胡同风貌。这里汇集了众多特色小店、咖啡馆和餐厅，是体验老北京文化和现代艺术的好去处。',
    address: '北京市东城区南锣鼓巷胡同',
    openingHours: '10:00-22:00',
    category: '文化街区',
    rating: 4.3,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Nanluoguxiang%20hutong%20Beijing%20traditional%20street%20shops&image_size=square',
    latitude: 39.9451,
    longitude: 116.4035,
    estimatedVisitTime: 90
  },
  {
    id: '9',
    name: '恭王府',
    description: '清代规模最大的一座王府，曾是和珅的宅邸。府邸建筑精美，花园设计巧妙，是研究清代王府建筑和文化的重要场所。',
    address: '北京市西城区前海西街17号',
    openingHours: '08:00-17:00 (周一闭馆)',
    category: '历史古迹',
    rating: 4.6,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Prince%20Gongs%20Mansion%20Beijing%20qing%20dynasty%20garden&image_size=square',
    latitude: 39.9448,
    longitude: 116.3735,
    estimatedVisitTime: 120
  },
  {
    id: '10',
    name: '北京动物园',
    description: '中国开放最早、饲养动物最多的动物园之一。拥有大熊猫馆、狮虎山、猴山等多个展区，是家庭休闲和科普教育的理想场所。',
    address: '北京市西城区西直门外大街137号',
    openingHours: '07:30-18:00',
    category: '公园娱乐',
    rating: 4.4,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Beijing%20Zoo%20panda%20enclosure%20cute%20animals&image_size=square',
    latitude: 39.9437,
    longitude: 116.3467,
    estimatedVisitTime: 180
  },
  {
    id: '11',
    name: '圆明园遗址公园',
    description: '清代大型皇家园林，曾被誉为\"万园之园\"。虽然大部分建筑在历史上遭到破坏，但遗址依然展现着昔日的辉煌，是重要的爱国主义教育基地。',
    address: '北京市海淀区清华西路28号',
    openingHours: '07:00-19:00',
    category: '历史古迹',
    rating: 4.5,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Old%20Summer%20Palace%20Yuanmingyuan%20ruins%20historical%20site&image_size=square',
    latitude: 40.0093,
    longitude: 116.2982,
    estimatedVisitTime: 120
  },
  {
    id: '12',
    name: '景山公园',
    description: '位于故宫北侧，是俯瞰紫禁城全景的最佳地点。公园内有五座亭子，登上万春亭可以欣赏到故宫和北京中轴线的壮丽景色。',
    address: '北京市西城区景山西街44号',
    openingHours: '06:30-21:00',
    category: '公园娱乐',
    rating: 4.6,
    imageUrl: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jingshan%20Park%20Beijing%20panoramic%20view%20Forbidden%20City&image_size=square',
    latitude: 39.9243,
    longitude: 116.3974,
    estimatedVisitTime: 60
  }
];

export function getAttractions(): Attraction[] {
  return attractions;
}

export function getAttractionById(id: string): Attraction | undefined {
  return attractions.find(a => a.id === id);
}

export function searchAttractions(keyword: string, category?: string): Attraction[] {
  let results = attractions;
  
  if (keyword) {
    const lowerKeyword = keyword.toLowerCase();
    results = results.filter(a => 
      a.name.toLowerCase().includes(lowerKeyword) ||
      a.description.toLowerCase().includes(lowerKeyword) ||
      a.address.toLowerCase().includes(lowerKeyword)
    );
  }
  
  if (category) {
    results = results.filter(a => a.category === category);
  }
  
  return results;
}

export function getCategories(): string[] {
  return [...new Set(attractions.map(a => a.category))];
}
