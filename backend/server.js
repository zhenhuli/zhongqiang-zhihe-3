const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = 3101;

app.use(cors());
app.use(bodyParser.json());

const DATA_DIR = path.join(__dirname, 'data');

// 确保数据目录存在
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// 数据文件路径
const ARTICLES_FILE = path.join(DATA_DIR, 'articles.json');
const CATEGORIES_FILE = path.join(DATA_DIR, 'categories.json');
const TAGS_FILE = path.join(DATA_DIR, 'tags.json');
const DRAFTS_FILE = path.join(DATA_DIR, 'drafts.json');

// 初始化数据文件
function initDataFile(filePath, defaultData) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
  }
}

initDataFile(ARTICLES_FILE, []);
initDataFile(CATEGORIES_FILE, [
  { id: '1', name: '技术', slug: 'tech', createdAt: Date.now() },
  { id: '2', name: '生活', slug: 'life', createdAt: Date.now() },
  { id: '3', name: '随笔', slug: 'essay', createdAt: Date.now() }
]);
initDataFile(TAGS_FILE, [
  { id: '1', name: 'JavaScript', slug: 'javascript', createdAt: Date.now() },
  { id: '2', name: 'React', slug: 'react', createdAt: Date.now() },
  { id: '3', name: 'Node.js', slug: 'nodejs', createdAt: Date.now() },
  { id: '4', name: '生活', slug: 'life', createdAt: Date.now() }
]);
initDataFile(DRAFTS_FILE, []);

// 读取数据
function readData(filePath) {
  const data = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(data);
}

// 写入数据
function writeData(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

// 工具函数：分页
function paginate(items, page, pageSize) {
  const startIndex = (page - 1) * pageSize;
  const endIndex = page * pageSize;
  return {
    items: items.slice(startIndex, endIndex),
    total: items.length,
    page,
    pageSize,
    totalPages: Math.ceil(items.length / pageSize)
  };
}

// 文章 API
app.get('/api/articles', (req, res) => {
  let articles = readData(ARTICLES_FILE);
  const { category, tag, status = 'published', page = 1, pageSize = 10 } = req.query;
  
  // 筛选已发布的文章
  articles = articles.filter(a => a.status === status);
  
  // 按分类筛选
  if (category) {
    articles = articles.filter(a => a.category === category);
  }
  
  // 按标签筛选
  if (tag) {
    articles = articles.filter(a => a.tags && a.tags.includes(tag));
  }
  
  // 按创建时间降序排序
  articles.sort((a, b) => b.createdAt - a.createdAt);
  
  // 分页
  const result = paginate(articles, parseInt(page), parseInt(pageSize));
  
  res.json(result);
});

app.get('/api/articles/:id', (req, res) => {
  const articles = readData(ARTICLES_FILE);
  const article = articles.find(a => a.id === req.params.id);
  
  if (!article) {
    return res.status(404).json({ error: '文章不存在' });
  }
  
  // 增加阅读量
  article.views = (article.views || 0) + 1;
  writeData(ARTICLES_FILE, articles);
  
  res.json(article);
});

app.post('/api/articles', (req, res) => {
  const articles = readData(ARTICLES_FILE);
  const { title, content, category, tags, status = 'published' } = req.body;
  
  const newArticle = {
    id: uuidv4(),
    title,
    content,
    category,
    tags: tags || [],
    status,
    views: 0,
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  
  articles.push(newArticle);
  writeData(ARTICLES_FILE, articles);
  
  res.status(201).json(newArticle);
});

app.put('/api/articles/:id', (req, res) => {
  const articles = readData(ARTICLES_FILE);
  const index = articles.findIndex(a => a.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: '文章不存在' });
  }
  
  const { title, content, category, tags, status } = req.body;
  
  articles[index] = {
    ...articles[index],
    title: title !== undefined ? title : articles[index].title,
    content: content !== undefined ? content : articles[index].content,
    category: category !== undefined ? category : articles[index].category,
    tags: tags !== undefined ? tags : articles[index].tags,
    status: status !== undefined ? status : articles[index].status,
    updatedAt: Date.now()
  };
  
  writeData(ARTICLES_FILE, articles);
  res.json(articles[index]);
});

app.delete('/api/articles/:id', (req, res) => {
  const articles = readData(ARTICLES_FILE);
  const index = articles.findIndex(a => a.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: '文章不存在' });
  }
  
  articles.splice(index, 1);
  writeData(ARTICLES_FILE, articles);
  
  res.status(204).send();
});

// 分类 API
app.get('/api/categories', (req, res) => {
  const categories = readData(CATEGORIES_FILE);
  res.json(categories);
});

app.get('/api/categories/:slug', (req, res) => {
  const categories = readData(CATEGORIES_FILE);
  const category = categories.find(c => c.slug === req.params.slug);
  
  if (!category) {
    return res.status(404).json({ error: '分类不存在' });
  }
  
  res.json(category);
});

app.post('/api/categories', (req, res) => {
  const categories = readData(CATEGORIES_FILE);
  const { name, slug } = req.body;
  
  // 检查 slug 是否已存在
  if (categories.find(c => c.slug === slug)) {
    return res.status(400).json({ error: '分类标识已存在' });
  }
  
  const newCategory = {
    id: uuidv4(),
    name,
    slug,
    createdAt: Date.now()
  };
  
  categories.push(newCategory);
  writeData(CATEGORIES_FILE, categories);
  
  res.status(201).json(newCategory);
});

// 标签 API
app.get('/api/tags', (req, res) => {
  const tags = readData(TAGS_FILE);
  res.json(tags);
});

app.get('/api/tags/:slug', (req, res) => {
  const tags = readData(TAGS_FILE);
  const tag = tags.find(t => t.slug === req.params.slug);
  
  if (!tag) {
    return res.status(404).json({ error: '标签不存在' });
  }
  
  res.json(tag);
});

app.post('/api/tags', (req, res) => {
  const tags = readData(TAGS_FILE);
  const { name, slug } = req.body;
  
  // 检查 slug 是否已存在
  if (tags.find(t => t.slug === slug)) {
    return res.status(400).json({ error: '标签标识已存在' });
  }
  
  const newTag = {
    id: uuidv4(),
    name,
    slug,
    createdAt: Date.now()
  };
  
  tags.push(newTag);
  writeData(TAGS_FILE, tags);
  
  res.status(201).json(newTag);
});

// 草稿 API
app.get('/api/drafts', (req, res) => {
  const drafts = readData(DRAFTS_FILE);
  drafts.sort((a, b) => b.updatedAt - a.updatedAt);
  res.json(drafts);
});

app.get('/api/drafts/:id', (req, res) => {
  const drafts = readData(DRAFTS_FILE);
  const draft = drafts.find(d => d.id === req.params.id);
  
  if (!draft) {
    return res.status(404).json({ error: '草稿不存在' });
  }
  
  res.json(draft);
});

app.post('/api/drafts', (req, res) => {
  const drafts = readData(DRAFTS_FILE);
  const { title, content, category, tags } = req.body;
  
  const newDraft = {
    id: uuidv4(),
    title: title || '',
    content: content || '',
    category: category || '',
    tags: tags || [],
    createdAt: Date.now(),
    updatedAt: Date.now()
  };
  
  drafts.push(newDraft);
  writeData(DRAFTS_FILE, drafts);
  
  res.status(201).json(newDraft);
});

app.put('/api/drafts/:id', (req, res) => {
  const drafts = readData(DRAFTS_FILE);
  const index = drafts.findIndex(d => d.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: '草稿不存在' });
  }
  
  const { title, content, category, tags } = req.body;
  
  drafts[index] = {
    ...drafts[index],
    title: title !== undefined ? title : drafts[index].title,
    content: content !== undefined ? content : drafts[index].content,
    category: category !== undefined ? category : drafts[index].category,
    tags: tags !== undefined ? tags : drafts[index].tags,
    updatedAt: Date.now()
  };
  
  writeData(DRAFTS_FILE, drafts);
  res.json(drafts[index]);
});

app.delete('/api/drafts/:id', (req, res) => {
  const drafts = readData(DRAFTS_FILE);
  const index = drafts.findIndex(d => d.id === req.params.id);
  
  if (index === -1) {
    return res.status(404).json({ error: '草稿不存在' });
  }
  
  drafts.splice(index, 1);
  writeData(DRAFTS_FILE, drafts);
  
  res.status(204).send();
});

// 统计信息
app.get('/api/stats', (req, res) => {
  const articles = readData(ARTICLES_FILE);
  const categories = readData(CATEGORIES_FILE);
  const tags = readData(TAGS_FILE);
  const drafts = readData(DRAFTS_FILE);
  
  // 计算各状态的文章数量
  const publishedCount = articles.filter(a => a.status === 'published').length;
  const draftCount = articles.filter(a => a.status === 'draft').length;
  const archivedCount = articles.filter(a => a.status === 'archived').length;
  
  res.json({
    articles: {
      total: articles.length,
      published: publishedCount,
      draft: draftCount,
      archived: archivedCount
    },
    categories: categories.length,
    tags: tags.length,
    drafts: drafts.length
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`博客后端服务器运行在 http://localhost:${PORT}`);
  console.log(`API 文档:
  - GET    /api/articles          获取文章列表
  - GET    /api/articles/:id      获取文章详情
  - POST   /api/articles          创建文章
  - PUT    /api/articles/:id      更新文章
  - DELETE /api/articles/:id      删除文章
  - GET    /api/categories        获取分类列表
  - GET    /api/tags              获取标签列表
  - GET    /api/drafts            获取草稿列表
  - GET    /api/drafts/:id        获取草稿详情
  - POST   /api/drafts            创建草稿
  - PUT    /api/drafts/:id        更新草稿
  - DELETE /api/drafts/:id        删除草稿
  - GET    /api/stats             获取统计信息
`);
});
