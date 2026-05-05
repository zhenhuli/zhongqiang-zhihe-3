const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const multer = require('multer');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, '../public')));

const upload = multer({ dest: 'uploads/' });

const forms = new Map();
const submissions = new Map();

app.post('/api/forms', (req, res) => {
  console.log('收到 POST /api/forms 请求');
  console.log('请求体:', JSON.stringify(req.body, null, 2));
  
  const id = uuidv4();
  const formData = {
    id,
    ...req.body,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  forms.set(id, formData);
  submissions.set(id, []);
  
  console.log('表单已保存，ID:', id);
  console.log('当前表单数量:', forms.size);
  
  res.json({ success: true, form: formData });
});

app.put('/api/forms/:id', (req, res) => {
  const formId = req.params.id;
  if (!forms.has(formId)) {
    return res.status(404).json({ success: false, message: '表单不存在' });
  }
  const existingForm = forms.get(formId);
  const updatedForm = {
    ...existingForm,
    ...req.body,
    id: formId,
    updatedAt: new Date().toISOString()
  };
  forms.set(formId, updatedForm);
  res.json({ success: true, form: updatedForm });
});

app.get('/api/forms/:id', (req, res) => {
  const formId = req.params.id;
  if (!forms.has(formId)) {
    return res.status(404).json({ success: false, message: '表单不存在' });
  }
  res.json({ success: true, form: forms.get(formId) });
});

app.get('/api/forms', (req, res) => {
  const formsList = Array.from(forms.values()).map(form => ({
    id: form.id,
    title: form.title,
    description: form.description,
    createdAt: form.createdAt,
    submissionCount: submissions.get(form.id)?.length || 0
  }));
  res.json({ success: true, forms: formsList });
});

app.post('/api/forms/:id/submit', upload.any(), (req, res) => {
  const formId = req.params.id;
  if (!forms.has(formId)) {
    return res.status(404).json({ success: false, message: '表单不存在' });
  }
  
  const form = forms.get(formId);
  let data;
  
  if (req.body && Object.keys(req.body).length > 0) {
    try {
      data = typeof req.body.data === 'string' ? JSON.parse(req.body.data) : req.body;
    } catch {
      data = req.body;
    }
  }
  
  const files = req.files || [];
  const fileData = {};
  files.forEach(file => {
    const fieldName = file.fieldname;
    if (!fileData[fieldName]) {
      fileData[fieldName] = [];
    }
    fileData[fieldName].push({
      originalname: file.originalname,
      filename: file.filename,
      size: file.size,
      mimetype: file.mimetype
    });
  });
  
  const submission = {
    id: uuidv4(),
    formId,
    data: { ...data, ...fileData },
    submittedAt: new Date().toISOString()
  };
  
  const formSubmissions = submissions.get(formId) || [];
  formSubmissions.push(submission);
  submissions.set(formId, formSubmissions);
  
  res.json({ success: true, submission });
});

app.get('/api/forms/:id/statistics', (req, res) => {
  const formId = req.params.id;
  if (!forms.has(formId)) {
    return res.status(404).json({ success: false, message: '表单不存在' });
  }
  
  const form = forms.get(formId);
  const formSubmissions = submissions.get(formId) || [];
  
  const fieldStats = {};
  const fields = form.fields || [];
  
  fields.forEach(field => {
    fieldStats[field.id] = {
      name: field.name,
      type: field.type,
      total: formSubmissions.length,
      filled: 0,
      empty: 0,
      fillRate: 0
    };
  });
  
  formSubmissions.forEach(submission => {
    const data = submission.data || {};
    fields.forEach(field => {
      const value = data[field.id];
      const isFilled = value !== undefined && value !== null && value !== '' && 
                       (Array.isArray(value) ? value.length > 0 : true);
      
      if (isFilled) {
        fieldStats[field.id].filled++;
      } else {
        fieldStats[field.id].empty++;
      }
    });
  });
  
  Object.values(fieldStats).forEach(stat => {
    stat.fillRate = stat.total > 0 ? Math.round((stat.filled / stat.total) * 100) : 0;
  });
  
  res.json({
    success: true,
    statistics: {
      formId,
      totalSubmissions: formSubmissions.length,
      fieldStatistics: fieldStats,
      latestSubmissions: formSubmissions.slice(-10).reverse()
    }
  });
});

app.get('/api/forms/:id/submissions', (req, res) => {
  const formId = req.params.id;
  if (!forms.has(formId)) {
    return res.status(404).json({ success: false, message: '表单不存在' });
  }
  
  const formSubmissions = submissions.get(formId) || [];
  res.json({ success: true, submissions: formSubmissions });
});

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.listen(PORT, () => {
  console.log(`智能表单生成器服务已启动: http://localhost:${PORT}`);
});
