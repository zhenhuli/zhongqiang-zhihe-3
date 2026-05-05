const API_BASE = '';

let currentFormId = null;
let fields = [];
let selectedFieldId = null;
let draggedType = null;

const FIELD_TYPE_NAMES = {
  text: '文本输入',
  textarea: '多行文本',
  radio: '单选框',
  checkbox: '多选框',
  select: '下拉选择',
  date: '日期选择',
  number: '数字输入',
  email: '邮箱输入',
  tel: '电话输入',
  file: '文件上传'
};

function generateId() {
  return 'field_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

function showToast(message, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function switchTab(tabName) {
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabName);
  });
  document.querySelectorAll('.content-section').forEach(section => {
    section.classList.toggle('active', section.id === `${tabName}-section`);
  });
  
  if (tabName === 'list') {
    loadFormsList();
  }
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

async function loadFormsList() {
  const container = document.getElementById('form-list');
  container.innerHTML = '';
  
  try {
    const res = await fetch(`${API_BASE}/api/forms`);
    const data = await res.json();
    
    if (data.success && data.forms.length > 0) {
      data.forms.forEach(form => {
        const item = document.createElement('div');
        item.className = 'form-item';
        item.innerHTML = `
          <h4>${form.title || '未命名表单'}</h4>
          <p>${form.description || '暂无描述'}</p>
          <div class="meta">
            <span>提交次数: ${form.submissionCount}</span>
            <span>${new Date(form.createdAt).toLocaleDateString()}</span>
          </div>
          <div class="form-actions">
            <button class="btn btn-secondary" onclick="editForm('${form.id}')">编辑</button>
            <button class="btn btn-success" onclick="openFillForm('${form.id}')">填写</button>
            <button class="btn btn-primary" onclick="showStatistics('${form.id}')">统计</button>
            <button class="btn btn-secondary" onclick="showFormLink('${form.id}')">链接</button>
          </div>
        `;
        container.appendChild(item);
      });
    } else {
      container.innerHTML = `
        <div class="empty-state" style="grid-column: 1/-1;">
          <div class="icon">📝</div>
          <h3>暂无表单</h3>
          <p>点击"新建表单"开始创建您的第一个表单</p>
        </div>
      `;
    }
  } catch (e) {
    showToast('加载表单列表失败', 'error');
  }
}

function createNewForm() {
  currentFormId = null;
  fields = [];
  selectedFieldId = null;
  document.getElementById('form-title').value = '';
  document.getElementById('form-description').value = '';
  renderFields();
  renderPropertyPanel();
  switchTab('builder');
}

async function editForm(formId) {
  try {
    const res = await fetch(`${API_BASE}/api/forms/${formId}`);
    const data = await res.json();
    
    if (data.success) {
      currentFormId = formId;
      fields = data.form.fields || [];
      document.getElementById('form-title').value = data.form.title || '';
      document.getElementById('form-description').value = data.form.description || '';
      selectedFieldId = null;
      renderFields();
      renderPropertyPanel();
      switchTab('builder');
    }
  } catch (e) {
    showToast('加载表单失败', 'error');
  }
}

function initDragDrop() {
  const fieldTypes = document.querySelectorAll('.field-type-item');
  const dropZone = document.getElementById('drop-zone');
  
  fieldTypes.forEach(item => {
    item.addEventListener('click', () => {
      const type = item.dataset.type;
      addField(type);
    });
    
    item.addEventListener('dragstart', (e) => {
      draggedType = item.dataset.type;
      e.dataTransfer.effectAllowed = 'copy';
      e.dataTransfer.setData('text/plain', draggedType);
    });
  });
  
  dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
  });
  
  dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
  });
  
  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    if (draggedType) {
      addField(draggedType);
      draggedType = null;
    }
  });
}

function addField(type) {
  const field = {
    id: generateId(),
    type: type,
    name: '',
    placeholder: '',
    required: false,
    options: [],
    minLength: null,
    maxLength: null,
    pattern: '',
    accept: '',
    multiple: false,
    min: null,
    max: null
  };
  
  switch (type) {
    case 'radio':
    case 'checkbox':
    case 'select':
      field.options = ['选项1', '选项2', '选项3'];
      field.name = FIELD_TYPE_NAMES[type] + '字段';
      break;
    case 'file':
      field.accept = '*/*';
      field.multiple = false;
      field.name = '上传文件';
      break;
    case 'text':
    case 'textarea':
      field.name = '文本字段';
      break;
    case 'email':
      field.name = '邮箱';
      field.pattern = 'email';
      break;
    case 'tel':
      field.name = '手机号码';
      field.pattern = 'phone';
      break;
    case 'date':
      field.name = '日期';
      break;
    case 'number':
      field.name = '数字';
      break;
    default:
      field.name = FIELD_TYPE_NAMES[type] + '字段';
  }
  
  fields.push(field);
  selectedFieldId = field.id;
  renderFields();
  renderPropertyPanel();
}

function renderFields() {
  const dropZone = document.getElementById('drop-zone');
  
  if (fields.length === 0) {
    dropZone.innerHTML = '<div class="empty">从左侧拖拽字段到这里</div>';
    dropZone.classList.add('empty');
    return;
  }
  
  dropZone.classList.remove('empty');
  
  dropZone.innerHTML = fields.map(field => `
    <div class="field-item ${selectedFieldId === field.id ? 'selected' : ''}" data-id="${field.id}">
      <div class="field-header">
        <div>
          <span class="field-name">${field.name || '未命名字段'}</span>
          <span class="field-type-badge">${FIELD_TYPE_NAMES[field.type]}</span>
          ${field.required ? '<span class="required-badge">必填</span>' : ''}
        </div>
        <div class="field-controls">
          <button class="field-btn" onclick="moveField('${field.id}', -1)">↑</button>
          <button class="field-btn" onclick="moveField('${field.id}', 1)">↓</button>
          <button class="field-btn delete" onclick="deleteField('${field.id}')">×</button>
        </div>
      </div>
      ${field.placeholder ? `<div style="font-size: 0.8rem; color: #999;">提示: ${field.placeholder}</div>` : ''}
    </div>
  `).join('');
  
  dropZone.querySelectorAll('.field-item').forEach(item => {
    item.addEventListener('click', (e) => {
      if (e.target.classList.contains('field-btn')) return;
      selectedFieldId = item.dataset.id;
      renderFields();
      renderPropertyPanel();
    });
  });
}

function moveField(fieldId, direction) {
  const index = fields.findIndex(f => f.id === fieldId);
  const newIndex = index + direction;
  
  if (newIndex >= 0 && newIndex < fields.length) {
    [fields[index], fields[newIndex]] = [fields[newIndex], fields[index]];
    renderFields();
  }
}

function deleteField(fieldId) {
  fields = fields.filter(f => f.id !== fieldId);
  if (selectedFieldId === fieldId) {
    selectedFieldId = null;
    renderPropertyPanel();
  }
  renderFields();
}

function renderPropertyPanel() {
  const panel = document.getElementById('property-panel');
  
  if (!selectedFieldId) {
    panel.innerHTML = `
      <h3>字段属性</h3>
      <div class="empty-hint">请选择一个字段进行配置</div>
    `;
    return;
  }
  
  const field = fields.find(f => f.id === selectedFieldId);
  if (!field) return;
  
  let optionsHtml = '';
  if (['radio', 'checkbox', 'select'].includes(field.type)) {
    optionsHtml = `
      <div class="property-group">
        <label>选项列表</label>
        <div class="options-editor" id="options-editor">
          ${(field.options || []).map((opt, i) => `
            <div class="option-item">
              <input type="text" value="${opt}" onchange="updateOption(${i}, this.value)" placeholder="选项${i + 1}" />
              <button class="btn btn-secondary" onclick="removeOption(${i})">-</button>
            </div>
          `).join('')}
          <button class="btn btn-secondary" onclick="addOption()">+ 添加选项</button>
        </div>
      </div>
    `;
  }
  
  let fileHtml = '';
  if (field.type === 'file') {
    fileHtml = `
      <div class="property-group">
        <label>接受的文件类型</label>
        <select onchange="updateFieldProp('accept', this.value)">
          <option value="*/*" ${field.accept === '*/*' ? 'selected' : ''}>所有文件</option>
          <option value="image/*" ${field.accept === 'image/*' ? 'selected' : ''}>图片</option>
          <option value=".pdf,.doc,.docx" ${field.accept === '.pdf,.doc,.docx' ? 'selected' : ''}>文档</option>
          <option value="video/*" ${field.accept === 'video/*' ? 'selected' : ''}>视频</option>
        </select>
      </div>
      <div class="property-group">
        <div class="checkbox-row">
          <input type="checkbox" id="multiple" ${field.multiple ? 'checked' : ''} onchange="updateFieldProp('multiple', this.checked)" />
          <label for="multiple">允许多文件上传</label>
        </div>
      </div>
    `;
  }
  
  let numberHtml = '';
  if (field.type === 'number') {
    numberHtml = `
      <div class="property-group">
        <label>最小值</label>
        <input type="number" value="${field.min ?? ''}" onchange="updateFieldProp('min', this.value ? Number(this.value) : null)" placeholder="不限制" />
      </div>
      <div class="property-group">
        <label>最大值</label>
        <input type="number" value="${field.max ?? ''}" onchange="updateFieldProp('max', this.value ? Number(this.value) : null)" placeholder="不限制" />
      </div>
    `;
  }
  
  let textLengthHtml = '';
  if (['text', 'textarea', 'email', 'tel'].includes(field.type)) {
    textLengthHtml = `
      <div class="property-group">
        <label>最小长度</label>
        <input type="number" value="${field.minLength ?? ''}" onchange="updateFieldProp('minLength', this.value ? Number(this.value) : null)" placeholder="不限制" min="0" />
      </div>
      <div class="property-group">
        <label>最大长度</label>
        <input type="number" value="${field.maxLength ?? ''}" onchange="updateFieldProp('maxLength', this.value ? Number(this.value) : null)" placeholder="不限制" min="0" />
      </div>
    `;
  }
  
  let patternHtml = '';
  if (['text', 'email', 'tel'].includes(field.type)) {
    patternHtml = `
      <div class="property-group">
        <label>格式验证</label>
        <select onchange="updateFieldProp('pattern', this.value)">
          <option value="" ${field.pattern === '' ? 'selected' : ''}>无验证</option>
          <option value="email" ${field.pattern === 'email' ? 'selected' : ''}>邮箱格式</option>
          <option value="phone" ${field.pattern === 'phone' ? 'selected' : ''}>手机号格式</option>
          <option value="url" ${field.pattern === 'url' ? 'selected' : ''}>URL格式</option>
          <option value="idcard" ${field.pattern === 'idcard' ? 'selected' : ''}>身份证号</option>
        </select>
      </div>
    `;
  }
  
  panel.innerHTML = `
    <h3>字段属性 - ${FIELD_TYPE_NAMES[field.type]}</h3>
    
    <div class="property-group">
      <label>字段名称 *</label>
      <input type="text" value="${field.name}" onchange="updateFieldProp('name', this.value)" placeholder="请输入字段名称" />
    </div>
    
    <div class="property-group">
      <label>占位提示</label>
      <input type="text" value="${field.placeholder || ''}" onchange="updateFieldProp('placeholder', this.value)" placeholder="请输入占位提示文字" />
    </div>
    
    ${['textarea'].includes(field.type) ? `
      <div class="property-group">
        <label>默认值</label>
        <textarea onchange="updateFieldProp('defaultValue', this.value)" placeholder="可选">${field.defaultValue || ''}</textarea>
      </div>
    ` : ''}
    
    ${['text', 'number', 'email', 'tel', 'date'].includes(field.type) ? `
      <div class="property-group">
        <label>默认值</label>
        <input type="text" value="${field.defaultValue || ''}" onchange="updateFieldProp('defaultValue', this.value)" placeholder="可选" />
      </div>
    ` : ''}
    
    <div class="property-group">
      <div class="checkbox-row">
        <input type="checkbox" id="required" ${field.required ? 'checked' : ''} onchange="updateFieldProp('required', this.checked)" />
        <label for="required">必填字段</label>
      </div>
    </div>
    
    ${textLengthHtml}
    ${patternHtml}
    ${numberHtml}
    ${optionsHtml}
    ${fileHtml}
  `;
}

function updateFieldProp(prop, value) {
  const field = fields.find(f => f.id === selectedFieldId);
  if (field) {
    field[prop] = value;
    renderFields();
  }
}

function addOption() {
  const field = fields.find(f => f.id === selectedFieldId);
  if (field) {
    field.options = field.options || [];
    field.options.push(`选项${field.options.length + 1}`);
    renderPropertyPanel();
  }
}

function removeOption(index) {
  const field = fields.find(f => f.id === selectedFieldId);
  if (field && field.options.length > 1) {
    field.options.splice(index, 1);
    renderPropertyPanel();
  }
}

function updateOption(index, value) {
  const field = fields.find(f => f.id === selectedFieldId);
  if (field) {
    field.options[index] = value;
  }
}

async function saveForm() {
  const title = document.getElementById('form-title').value.trim();
  const description = document.getElementById('form-description').value.trim();
  
  if (!title) {
    showToast('请输入表单标题', 'error');
    return;
  }
  
  if (fields.length === 0) {
    showToast('请至少添加一个字段', 'error');
    return;
  }
  
  const formData = {
    title,
    description,
    fields
  };
  
  try {
    let res;
    if (currentFormId) {
      res = await fetch(`${API_BASE}/api/forms/${currentFormId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
    } else {
      res = await fetch(`${API_BASE}/api/forms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
    }
    
    const data = await res.json();
    if (data.success) {
      currentFormId = data.form.id;
      showToast('保存成功', 'success');
    } else {
      showToast(data.message || '保存失败', 'error');
    }
  } catch (e) {
    showToast('保存失败: ' + e.message, 'error');
  }
}

function previewForm() {
  const title = document.getElementById('form-title').value.trim() || '未命名表单';
  const description = document.getElementById('form-description').value.trim();
  
  const previewModal = document.getElementById('preview-modal');
  const previewContent = document.getElementById('preview-content');
  
  previewContent.innerHTML = renderFormContent({ title, description, fields }, false, false);
  previewModal.classList.add('active');
}

function closePreview() {
  document.getElementById('preview-modal').classList.remove('active');
}

function renderFormContent(form, isFillMode = true, showBack = true) {
  const title = form.title || '未命名表单';
  const description = form.description || '';
  const formFields = form.fields || [];
  
  let html = `
    <div style="margin-bottom: 2rem;">
      <h2 style="font-size: 1.5rem; margin-bottom: 0.5rem; color: #333;">${title}</h2>
      ${description ? `<p style="color: #666; font-size: 0.95rem;">${description}</p>` : ''}
    </div>
    <form id="fill-form" onsubmit="return handleSubmit(event, '${form.id}')">
  `;
  
  formFields.forEach(field => {
    const fieldId = field.id;
    const isRequired = field.required;
    const requiredStar = isRequired ? '<span style="color: #ef4444;">*</span>' : '';
    
    html += `
      <div class="form-field" data-field-id="${fieldId}" style="margin-bottom: 1.5rem;">
        <label style="display: block; margin-bottom: 0.5rem; font-weight: 500; color: #333;">
          ${field.name} ${requiredStar}
        </label>
        <div class="field-error" style="display: none; color: #ef4444; font-size: 0.85rem; margin-top: 0.25rem;"></div>
    `;
    
    switch (field.type) {
      case 'text':
      case 'email':
      case 'tel':
      case 'date':
      case 'number':
        const inputType = {
          text: 'text',
          email: 'email',
          tel: 'tel',
          date: 'date',
          number: 'number'
        }[field.type];
        
        html += `
          <input type="${inputType}" 
                 name="${fieldId}" 
                 ${isFillMode ? '' : 'disabled'}
                 placeholder="${field.placeholder || ''}"
                 ${field.minLength ? `minlength="${field.minLength}"` : ''}
                 ${field.maxLength ? `maxlength="${field.maxLength}"` : ''}
                 ${field.min !== null ? `min="${field.min}"` : ''}
                 ${field.max !== null ? `max="${field.max}"` : ''}
                 value="${field.defaultValue || ''}"
                 style="width: 100%; padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 6px; font-size: 0.95rem; outline: none; transition: border-color 0.2s;"
                 onchange="${isFillMode ? `clearFieldError('${fieldId}')` : ''}"
                 onfocus="this.style.borderColor='#667eea'"
                 onblur="this.style.borderColor='#e5e7eb'"
          />
        `;
        break;
        
      case 'textarea':
        html += `
          <textarea name="${fieldId}" 
                    ${isFillMode ? '' : 'disabled'}
                    placeholder="${field.placeholder || ''}"
                    ${field.minLength ? `minlength="${field.minLength}"` : ''}
                    ${field.maxLength ? `maxlength="${field.maxLength}"` : ''}
                    style="width: 100%; padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 6px; font-size: 0.95rem; outline: none; resize: vertical; min-height: 100px; transition: border-color 0.2s;"
                    onchange="${isFillMode ? `clearFieldError('${fieldId}')` : ''}"
                    onfocus="this.style.borderColor='#667eea'"
                    onblur="this.style.borderColor='#e5e7eb'"
          >${field.defaultValue || ''}</textarea>
        `;
        break;
        
      case 'radio':
        (field.options || []).forEach((opt, i) => {
          html += `
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
              <input type="radio" id="${fieldId}_${i}" name="${fieldId}" value="${opt}" ${i === 0 && field.defaultValue === opt ? 'checked' : ''} ${isFillMode ? '' : 'disabled'} />
              <label for="${fieldId}_${i}" style="margin: 0; font-weight: normal;">${opt}</label>
            </div>
          `;
        });
        break;
        
      case 'checkbox':
        (field.options || []).forEach((opt, i) => {
          html += `
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem;">
              <input type="checkbox" id="${fieldId}_${i}" name="${fieldId}" value="${opt}" ${isFillMode ? '' : 'disabled'} />
              <label for="${fieldId}_${i}" style="margin: 0; font-weight: normal;">${opt}</label>
            </div>
          `;
        });
        break;
        
      case 'select':
        html += `
          <select name="${fieldId}" 
                  ${isFillMode ? '' : 'disabled'}
                  style="width: 100%; padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 6px; font-size: 0.95rem; outline: none; background: white; transition: border-color 0.2s;"
                  onchange="${isFillMode ? `clearFieldError('${fieldId}')` : ''}"
          >
            <option value="">${field.placeholder || '请选择'}</option>
            ${(field.options || []).map(opt => `
              <option value="${opt}" ${field.defaultValue === opt ? 'selected' : ''}>${opt}</option>
            `).join('')}
          </select>
        `;
        break;
        
      case 'file':
        html += `
          <input type="file" 
                 name="${fieldId}" 
                 ${isFillMode ? '' : 'disabled'}
                 ${field.multiple ? 'multiple' : ''}
                 ${field.accept ? `accept="${field.accept}"` : ''}
                 style="width: 100%; padding: 0.75rem; border: 1px solid #e5e7eb; border-radius: 6px; font-size: 0.95rem; background: white;"
                 onchange="${isFillMode ? `clearFieldError('${fieldId}')` : ''}"
          />
          <div style="font-size: 0.8rem; color: #888; margin-top: 0.25rem;">
            ${field.multiple ? '可上传多个文件' : '上传单个文件'}
          </div>
        `;
        break;
    }
    
    html += `</div>`;
  });
  
  if (isFillMode) {
    html += `
      <div style="margin-top: 2rem;">
        ${showBack ? `<button type="button" class="btn btn-secondary" onclick="goBackFromFill()" style="margin-right: 0.75rem;">返回</button>` : ''}
        <button type="submit" class="btn btn-primary" style="padding: 0.85rem 2rem; font-size: 1rem;">提交表单</button>
      </div>
    `;
  }
  
  html += `</form>`;
  return html;
}

async function generateLink() {
  if (!currentFormId) {
    await saveForm();
  }
  
  if (currentFormId) {
    showFormLink(currentFormId);
  }
}

function showFormLink(formId) {
  const link = `${window.location.origin}/#fill/${formId}`;
  document.getElementById('form-link-input').value = link;
  document.getElementById('link-modal').classList.add('active');
}

function closeLinkModal() {
  document.getElementById('link-modal').classList.remove('active');
}

function copyLink() {
  const input = document.getElementById('form-link-input');
  input.select();
  document.execCommand('copy');
  showToast('链接已复制到剪贴板', 'success');
}

function openFormLink() {
  const link = document.getElementById('form-link-input').value;
  window.open(link, '_blank');
}

function goBackFromFill() {
  window.location.hash = '';
  switchTab('list');
}

async function openFillForm(formId) {
  try {
    const res = await fetch(`${API_BASE}/api/forms/${formId}`);
    const data = await res.json();
    
    if (data.success) {
      window.location.hash = `fill/${formId}`;
      showFillForm(data.form);
    }
  } catch (e) {
    showToast('加载表单失败', 'error');
  }
}

function showFillForm(form) {
  document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
  document.getElementById('fill-section').classList.add('active');
  document.getElementById('fill-form-content').innerHTML = renderFormContent(form, true, true);
  currentFillFormId = form.id;
}

let currentFillFormId = null;

function clearFieldError(fieldId) {
  const fieldEl = document.querySelector(`[data-field-id="${fieldId}"]`);
  if (fieldEl) {
    const errorEl = fieldEl.querySelector('.field-error');
    if (errorEl) {
      errorEl.style.display = 'none';
      errorEl.textContent = '';
    }
  }
}

function showFieldError(fieldId, message) {
  const fieldEl = document.querySelector(`[data-field-id="${fieldId}"]`);
  if (fieldEl) {
    const errorEl = fieldEl.querySelector('.field-error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.style.display = 'block';
    }
  }
}

function validateField(field, value, formData) {
  const errors = [];
  
  if (field.required) {
    if (field.type === 'checkbox') {
      const checkboxes = document.querySelectorAll(`input[name="${field.id}"]:checked`);
      if (checkboxes.length === 0) {
        errors.push('请至少选择一个选项');
      }
    } else if (field.type === 'file') {
      const fileInput = document.querySelector(`input[name="${field.id}"]`);
      if (fileInput && fileInput.files.length === 0) {
        errors.push('请上传文件');
      }
    } else if (field.type === 'radio') {
      const radio = document.querySelector(`input[name="${field.id}"]:checked`);
      if (!radio) {
        errors.push('请选择一个选项');
      }
    } else if (!value || value === '') {
      errors.push('此字段为必填项');
    }
  }
  
  if (value && value !== '') {
    if (field.minLength && value.length < field.minLength) {
      errors.push(`最少需要输入 ${field.minLength} 个字符`);
    }
    if (field.maxLength && value.length > field.maxLength) {
      errors.push(`最多允许输入 ${field.maxLength} 个字符`);
    }
    
    if (field.type === 'number') {
      const numVal = Number(value);
      if (field.min !== null && numVal < field.min) {
        errors.push(`数值不能小于 ${field.min}`);
      }
      if (field.max !== null && numVal > field.max) {
        errors.push(`数值不能大于 ${field.max}`);
      }
    }
    
    if (field.pattern) {
      let regex, desc;
      switch (field.pattern) {
        case 'email':
          regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          desc = '请输入有效的邮箱地址';
          break;
        case 'phone':
          regex = /^1[3-9]\d{9}$/;
          desc = '请输入有效的手机号码';
          break;
        case 'url':
          regex = /^(https?:\/\/)?([\da-z.-]+)\.([a-z.]{2,6})([/\w .-]*)*\/?$/;
          desc = '请输入有效的URL';
          break;
        case 'idcard':
          regex = /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/;
          desc = '请输入有效的身份证号';
          break;
        default:
          regex = null;
      }
      
      if (regex && !regex.test(value)) {
        errors.push(desc);
      }
    }
  }
  
  return errors;
}

async function handleSubmit(event, formId) {
  event.preventDefault();
  
  try {
    const res = await fetch(`${API_BASE}/api/forms/${formId}`);
    const data = await res.json();
    
    if (!data.success) {
      showToast('表单不存在', 'error');
      return false;
    }
    
    const form = data.form;
    const fields = form.fields || [];
    const formData = new FormData();
    let hasError = false;
    
    fields.forEach(field => {
      clearFieldError(field.id);
      let value = '';
      
      if (field.type === 'checkbox') {
        const checkboxes = document.querySelectorAll(`input[name="${field.id}"]:checked`);
        value = Array.from(checkboxes).map(cb => cb.value);
      } else if (field.type === 'file') {
        const fileInput = document.querySelector(`input[name="${field.id}"]`);
        if (fileInput && fileInput.files.length > 0) {
          for (let i = 0; i < fileInput.files.length; i++) {
            formData.append(field.id, fileInput.files[i]);
          }
        }
      } else if (field.type === 'radio') {
        const radio = document.querySelector(`input[name="${field.id}"]:checked`);
        value = radio ? radio.value : '';
      } else {
        const input = document.querySelector(`[name="${field.id}"]`);
        value = input ? input.value : '';
      }
      
      if (field.type !== 'file') {
        if (Array.isArray(value)) {
          value.forEach((v, i) => formData.append(`${field.id}[${i}]`, v));
        } else {
          formData.append(field.id, value);
        }
      }
      
      const errors = validateField(field, value, formData);
      if (errors.length > 0) {
        showFieldError(field.id, errors[0]);
        hasError = true;
      }
    });
    
    if (hasError) {
      showToast('请检查表单填写是否正确', 'error');
      return false;
    }
    
    const submitBtn = event.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = '提交中...';
    submitBtn.disabled = true;
    
    const submitRes = await fetch(`${API_BASE}/api/forms/${formId}/submit`, {
      method: 'POST',
      body: formData
    });
    
    const submitData = await submitRes.json();
    
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
    
    if (submitData.success) {
      document.getElementById('fill-form-content').innerHTML = `
        <div style="text-align: center; padding: 3rem 1rem;">
          <div style="font-size: 4rem; margin-bottom: 1rem;">✅</div>
          <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem; color: #10b981;">提交成功</h3>
          <p style="color: #666; margin-bottom: 2rem;">感谢您的填写！</p>
          <button class="btn btn-primary" onclick="goBackFromFill()">返回表单列表</button>
        </div>
      `;
    } else {
      showToast(submitData.message || '提交失败', 'error');
    }
    
    return false;
  } catch (e) {
    showToast('提交失败: ' + e.message, 'error');
    return false;
  }
}

async function showStatistics(formId) {
  try {
    const [formRes, statsRes] = await Promise.all([
      fetch(`${API_BASE}/api/forms/${formId}`),
      fetch(`${API_BASE}/api/forms/${formId}/statistics`)
    ]);
    
    const formData = await formRes.json();
    const statsData = await statsRes.json();
    
    if (!formData.success || !statsData.success) {
      showToast('获取统计数据失败', 'error');
      return;
    }
    
    const form = formData.form;
    const stats = statsData.statistics;
    const fieldStats = stats.fieldStatistics;
    const fields = form.fields || [];
    
    let html = `
      <h3 style="margin-bottom: 1.5rem;">${form.title} - 统计数据</h3>
      
      <div class="stats-grid">
        <div class="stat-card">
          <div class="number">${stats.totalSubmissions}</div>
          <div class="label">总提交次数</div>
        </div>
        <div class="stat-card">
          <div class="number">${fields.length}</div>
          <div class="label">字段总数</div>
        </div>
      </div>
    `;
    
    if (fields.length > 0) {
      html += `
        <h4 style="margin: 2rem 0 1rem;">字段填写率</h4>
        <div class="field-stats">
      `;
      
      fields.forEach(field => {
        const stat = fieldStats[field.id] || { filled: 0, total: 0, fillRate: 0 };
        html += `
          <div class="field-stat-item">
            <div class="field-name">${field.name}</div>
            <div class="field-meta">
              <span>填写: ${stat.filled}/${stat.total}</span>
              <span>${stat.fillRate}%</span>
            </div>
            <div class="progress-bar">
              <div class="fill" style="width: ${stat.fillRate}%;"></div>
            </div>
          </div>
        `;
      });
      
      html += `</div>`;
    }
    
    if (stats.latestSubmissions && stats.latestSubmissions.length > 0) {
      html += `
        <h4 style="margin: 2rem 0 1rem;">最近提交记录</h4>
        <table class="submissions-table">
          <thead>
            <tr>
              <th>序号</th>
              <th>提交时间</th>
              ${fields.slice(0, 4).map(f => `<th>${f.name}</th>`).join('')}
            </tr>
          </thead>
          <tbody>
            ${stats.latestSubmissions.map((sub, i) => `
              <tr>
                <td>${stats.latestSubmissions.length - i}</td>
                <td>${new Date(sub.submittedAt).toLocaleString()}</td>
                ${fields.slice(0, 4).map(f => {
                  const val = sub.data[f.id];
                  let display = '';
                  if (Array.isArray(val)) {
                    if (val.length > 0) {
                      if (val[0] && typeof val[0] === 'object' && val[0].originalname) {
                        display = val.map(v => v.originalname).join(', ');
                      } else {
                        display = val.join(', ');
                      }
                    } else {
                      display = '-';
                    }
                  } else if (val !== undefined && val !== null) {
                    if (typeof val === 'object' && val.originalname) {
                      display = val.originalname;
                    } else {
                      display = String(val);
                    }
                  } else {
                    display = '-';
                  }
                  return `<td>${display}</td>`;
                }).join('')}
              </tr>
            `).join('')}
          </tbody>
        </table>
      `;
    }
    
    document.getElementById('stats-content').innerHTML = html;
    document.getElementById('stats-modal').classList.add('active');
  } catch (e) {
    showToast('获取统计数据失败', 'error');
  }
}

function closeStatsModal() {
  document.getElementById('stats-modal').classList.remove('active');
}

function checkHashRoute() {
  const hash = window.location.hash;
  if (hash.startsWith('#fill/')) {
    const formId = hash.replace('#fill/', '');
    openFillForm(formId);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initDragDrop();
  loadFormsList();
  checkHashRoute();
});

window.addEventListener('hashchange', () => {
  checkHashRoute();
});
