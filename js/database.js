/**
 * InsightHub Database Manager - Google Sheets Backend
 * 
 * Author: Zul Suriya
 * Role: Senior ERP Consultant
 * Purpose: Collaborative training & development platform
 * Backend: Google Sheets API v4 via Service Account
 */

const CREDENTIALS = {
  type: "service_account",
  project_id: "insighthub-486917",
  private_key_id: "f5b545acea1f72726e973ff754bf53e8d5e621d8",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQC9z5kZax1UkGXp\nPLJjwmSZtK2ZHTbXHs5PlKDTlv9J3ys+7CFwAbPPZIwdJ6zfK+HdxYOVgRGnIaD2\nKyeRc3jiSxry91Ge4I4wtNMWsAb3P0QE23nWwmq80hbirR2Y7wbCMaKOCtBu2cF9\n809drxaQcF5H2xg9X4E427Judcp1AL0CbisD3YVDS9/4sNGOVxl2ej2judEP+VtA\nOJXDUjh6qegn2SkLpLaJlstM5Js7TSYDlNQOGHczg4UoZ8PNQcDldWKK9iIm0w4U\nBqSlLgucZkEiYUgOIrtrLQYMRBtlkgXSSppQ1dqlRJpfDmvS8pkEPrvum2QqLvKa\n/4g6yftFAgMBAAECggEABrRtmQtClvke0HVXa9SzDwbl1vHEPScWbJM4dyDvVaGv\nemKG79jvjBTmKiV7osp/CQFwG3jascerUubFWAr3Ky8x/YEk/fK6sxfAGR4QsO0o\nLu+9xwtJD/Bv5IPu9rcCyxtLva6+HBxPDG7qz8leh62gdvNTUN+txd9k1ygMBcP4\nQHFMeZTunths25EsHgUBaZAj2mFex2D1Qf3IxZap2k/NHV8oh1m9cyTZbhKFVkqn\niPjjbzfnWh3Qg5SiPSBi9OLplLo6x0mxfStmxUjGBQHit8lbsR7B2iMez+WD1yCr\nd/eRZQ8c8UaRF2Hnj1ciQJviXztoXXUl1xq46mHPRQKBgQD02me9gwKmt21zkMsM\n+g26yFQYcphn3kH1RjQ0cAjjNYdXEsfwDOrbqLIHfU9cQPfeO6AKo5jhkBXCrPqb\nM0NtqmJNMnQSs3TQoz5erz0mPR9ufNhgekDJZhR+Om7TOopx9U750U/9dhhBu6g9\nWO0o7H6cWTaTSlj9ICi0qyPeywKBgQDGc7a017pyMxDFiWah1bz997x+CxCx/FV2\nPOpPCbNVYiVlDRM5YY6/6LZBqcTcsK+JEQE82l8Cj4FfsAwyeE6Za77gv3tekiss\n3kWSE6CwiaP21/PJHUms6sezKphhMwu2vLBHoWpwcCPKbxgBcTVdixLXeHIFFaIP\n/e23BOW8LwKBgQDteHlOsqY6nQG5KH/V+RqhwbLV9yZa7pNX15vAE7x66Cp3x45E\nAbMyEN2BKAZ0+cmsLnXce6hFc6G3Kl7vcPt/e9VU+47ZqFSuGPTfjeOnl3ZJiSmu\nAEOfULKlbfSYRlmJhpnu7hM/Rm7mKaNUxE9W9m8hIeEtXtkJvkvcVXM3mwKBgALq\ngl3H6bpx26Y7baGlJWDJ+iAUA4vJ/Gt/W6YLq3HuvkPs3EJ0l4dkYQE4AGeJxRqL\ngGwnfUvpVepVCOjY8ba5aZWd2q86EJ5ZKcaKuUq+ywT+iVuELaf3zzVnw9Nxz5NA\n1IpI6ep7C1uXJFApHLKiL4WxBGPkvHvlrE+LJ+ELAoGAN2vp/9QYpSuGdkNc4k55\nctbvbPEDhQY2aYRS3oPZ5C+qkD7jaecEIMAqqyogf5yNGdyma3WB7VH5JPCyXu1V\niLLihJOA0MYKRPokApwiL56ZZPFKZ34dIasFcJ2MCvdE/GwJ+i9uC6voWPS10Stu\nIojPuOejL4cf0pK8H4Axr2g=\n-----END PRIVATE KEY-----\n",
  client_email: "insighthub-app@insighthub-486917.iam.gserviceaccount.com",
  client_id: "105141480243719384093",
  token_uri: "https://oauth2.googleapis.com/token"
};

const SPREADSHEET_ID = '17cPnJW2US0oiUhTLdxPgJ8sBc6isjxf9C_4THQqvXIM';
const SHEETS_API = `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}`;

// Sheet definitions with headers
const SHEET_SCHEMAS = {
  employees: ['id','name','email','job_title','department','start_date','qualifications','courses_completed','next_review_date','created_at'],
  surveys: ['id','title','description','created_date','is_active'],
  survey_questions: ['id','survey_id','question_text','question_type','question_order'],
  survey_responses: ['id','survey_id','employee_id','question_id','response_value','response_date'],
  training_plans: ['id','employee_id','skill_gap','recommended_training','status','next_review_date','last_updated','created_at'],
  employee_links: ['id','entity_type','entity_id','description','url','created_at'],
  employee_skills: ['id','employee_id','skill_name','proficiency','created_at'],
  employee_notes: ['id','entity_type','entity_id','note_text','author','created_at'],
  employee_tags: ['id','employee_id','tag_name','tag_color','created_at'],
  activity_log: ['id','action','entity_type','entity_id','details','created_at']
};

class DatabaseManager {
  constructor() {
    this.accessToken = null;
    this.tokenExpiry = 0;
    this.cache = {};
    this.cacheExpiry = {};
    this.CACHE_TTL = 5000; // 5 second cache
    this.initialized = false;
    this.rateLimitQueue = [];
    this.processing = false;
    this.lastRequestTime = 0;
    this.MIN_REQUEST_INTERVAL = 120; // ms between requests
  }

  // ─── JWT / AUTH ────────────────────────────────────────────────

  async init() {
    try {
      await this.getAccessToken();
      await this.ensureSheets();
      this.initialized = true;
      return true;
    } catch (error) {
      console.error('Database initialization failed:', error);
      return false;
    }
  }

  base64UrlEncode(str) {
    return btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  async getAccessToken() {
    if (this.accessToken && Date.now() < this.tokenExpiry - 60000) {
      return this.accessToken;
    }

    const now = Math.floor(Date.now() / 1000);
    const header = { alg: 'RS256', typ: 'JWT' };
    const payload = {
      iss: CREDENTIALS.client_email,
      scope: 'https://www.googleapis.com/auth/spreadsheets',
      aud: CREDENTIALS.token_uri,
      iat: now,
      exp: now + 3600
    };

    const headerB64 = this.base64UrlEncode(JSON.stringify(header));
    const payloadB64 = this.base64UrlEncode(JSON.stringify(payload));
    const signatureInput = `${headerB64}.${payloadB64}`;

    const signature = await this.signJWT(signatureInput, CREDENTIALS.private_key);
    const jwt = `${signatureInput}.${signature}`;

    const resp = await fetch(CREDENTIALS.token_uri, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`
    });

    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Token request failed: ${resp.status} - ${errText}`);
    }

    const data = await resp.json();
    this.accessToken = data.access_token;
    this.tokenExpiry = Date.now() + (data.expires_in * 1000);
    return this.accessToken;
  }

  async signJWT(input, privateKeyPem) {
    const pemBody = privateKeyPem
      .replace(/-----BEGIN PRIVATE KEY-----/, '')
      .replace(/-----END PRIVATE KEY-----/, '')
      .replace(/\s/g, '');
    
    const binaryKey = Uint8Array.from(atob(pemBody), c => c.charCodeAt(0));

    const cryptoKey = await crypto.subtle.importKey(
      'pkcs8',
      binaryKey,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const encoder = new TextEncoder();
    const signatureBuffer = await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      cryptoKey,
      encoder.encode(input)
    );

    return this.base64UrlEncode(
      String.fromCharCode(...new Uint8Array(signatureBuffer))
    );
  }

  // ─── RATE-LIMITED API CALLS ─────────────────────────────────────

  async apiRequest(url, options = {}) {
    await this.getAccessToken();
    const headers = {
      'Authorization': `Bearer ${this.accessToken}`,
      'Content-Type': 'application/json',
      ...options.headers
    };

    // Rate limiting
    const now = Date.now();
    const elapsed = now - this.lastRequestTime;
    if (elapsed < this.MIN_REQUEST_INTERVAL) {
      await new Promise(r => setTimeout(r, this.MIN_REQUEST_INTERVAL - elapsed));
    }
    this.lastRequestTime = Date.now();

    let retries = 3;
    while (retries > 0) {
      try {
        const resp = await fetch(url, { ...options, headers });
        if (resp.status === 429) {
          const wait = Math.pow(2, 4 - retries) * 1000;
          console.warn(`Rate limited, waiting ${wait}ms...`);
          await new Promise(r => setTimeout(r, wait));
          retries--;
          continue;
        }
        if (!resp.ok) {
          const errText = await resp.text();
          throw new Error(`API ${resp.status}: ${errText}`);
        }
        return resp.status === 204 ? null : await resp.json();
      } catch (err) {
        if (retries <= 1) throw err;
        retries--;
        await new Promise(r => setTimeout(r, 1000));
      }
    }
  }

  // ─── SHEET MANAGEMENT ──────────────────────────────────────────

  async ensureSheets() {
    const meta = await this.apiRequest(SHEETS_API + '?fields=sheets.properties.title');
    const existingSheets = meta.sheets.map(s => s.properties.title);

    const missingSheets = Object.keys(SHEET_SCHEMAS).filter(s => !existingSheets.includes(s));

    if (missingSheets.length > 0) {
      // Create missing sheets
      await this.apiRequest(SHEETS_API + ':batchUpdate', {
        method: 'POST',
        body: JSON.stringify({
          requests: missingSheets.map(title => ({
            addSheet: { properties: { title } }
          }))
        })
      });

      // Add headers to all missing sheets
      const headerData = missingSheets.map(sheetName => ({
        range: `${sheetName}!A1:${this.colLetter(SHEET_SCHEMAS[sheetName].length)}1`,
        values: [SHEET_SCHEMAS[sheetName]]
      }));

      await this.apiRequest(SHEETS_API + '/values:batchUpdate', {
        method: 'POST',
        body: JSON.stringify({
          valueInputOption: 'RAW',
          data: headerData
        })
      });

      // Seed demo data
      await this.seedData();
    }
  }

  colLetter(n) {
    let s = '';
    while (n > 0) {
      n--;
      s = String.fromCharCode(65 + (n % 26)) + s;
      n = Math.floor(n / 26);
    }
    return s;
  }

  // ─── GENERIC CRUD HELPERS ──────────────────────────────────────

  async getSheetData(sheetName, useCache = true) {
    const cacheKey = `sheet_${sheetName}`;
    if (useCache && this.cache[cacheKey] && Date.now() < this.cacheExpiry[cacheKey]) {
      return this.cache[cacheKey];
    }

    const cols = SHEET_SCHEMAS[sheetName];
    const range = `${sheetName}!A:${this.colLetter(cols.length)}`;
    const data = await this.apiRequest(`${SHEETS_API}/values/${encodeURIComponent(range)}`);

    const rows = data.values || [];
    if (rows.length <= 1) {
      this.cache[cacheKey] = [];
      this.cacheExpiry[cacheKey] = Date.now() + this.CACHE_TTL;
      return [];
    }

    const headers = rows[0];
    const records = rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = row[i] || '';
      });
      // Auto-convert id fields to numbers
      if (obj.id) obj.id = parseInt(obj.id) || 0;
      if (obj.survey_id) obj.survey_id = parseInt(obj.survey_id) || 0;
      if (obj.employee_id) obj.employee_id = parseInt(obj.employee_id) || 0;
      if (obj.question_id) obj.question_id = parseInt(obj.question_id) || 0;
      if (obj.entity_id) obj.entity_id = parseInt(obj.entity_id) || 0;
      if (obj.question_order) obj.question_order = parseInt(obj.question_order) || 0;
      if (obj.is_active) obj.is_active = parseInt(obj.is_active) || 0;
      return obj;
    });

    this.cache[cacheKey] = records;
    this.cacheExpiry[cacheKey] = Date.now() + this.CACHE_TTL;
    return records;
  }

  invalidateCache(sheetName) {
    if (sheetName) {
      delete this.cache[`sheet_${sheetName}`];
      delete this.cacheExpiry[`sheet_${sheetName}`];
    } else {
      this.cache = {};
      this.cacheExpiry = {};
    }
  }

  async getNextId(sheetName) {
    const records = await this.getSheetData(sheetName, false);
    if (records.length === 0) return 1;
    const maxId = Math.max(...records.map(r => parseInt(r.id) || 0));
    return maxId + 1;
  }

  async appendRow(sheetName, data) {
    const cols = SHEET_SCHEMAS[sheetName];
    const id = await this.getNextId(sheetName);
    data.id = id;
    if (!data.created_at) data.created_at = new Date().toISOString();

    const row = cols.map(col => data[col] !== undefined ? String(data[col]) : '');
    const range = `${sheetName}!A:${this.colLetter(cols.length)}`;

    await this.apiRequest(`${SHEETS_API}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
      method: 'POST',
      body: JSON.stringify({ values: [row] })
    });

    this.invalidateCache(sheetName);
    return id;
  }

  async updateRow(sheetName, id, data) {
    const records = await this.getSheetData(sheetName, false);
    const rowIndex = records.findIndex(r => r.id === id);
    if (rowIndex === -1) return false;

    const cols = SHEET_SCHEMAS[sheetName];
    const existing = records[rowIndex];
    const updated = { ...existing, ...data, id };
    const row = cols.map(col => updated[col] !== undefined ? String(updated[col]) : '');

    const sheetRow = rowIndex + 2; // +1 header, +1 zero-indexed
    const range = `${sheetName}!A${sheetRow}:${this.colLetter(cols.length)}${sheetRow}`;

    await this.apiRequest(`${SHEETS_API}/values/${encodeURIComponent(range)}?valueInputOption=RAW`, {
      method: 'PUT',
      body: JSON.stringify({ values: [row] })
    });

    this.invalidateCache(sheetName);
    return true;
  }

  async deleteRow(sheetName, id) {
    // Get sheet ID first
    const meta = await this.apiRequest(SHEETS_API + '?fields=sheets.properties');
    const sheet = meta.sheets.find(s => s.properties.title === sheetName);
    if (!sheet) return false;

    const records = await this.getSheetData(sheetName, false);
    const rowIndex = records.findIndex(r => r.id === id);
    if (rowIndex === -1) return false;

    const sheetRow = rowIndex + 1; // +1 for header (0-indexed for delete)

    await this.apiRequest(SHEETS_API + ':batchUpdate', {
      method: 'POST',
      body: JSON.stringify({
        requests: [{
          deleteDimension: {
            range: {
              sheetId: sheet.properties.sheetId,
              dimension: 'ROWS',
              startIndex: sheetRow,
              endIndex: sheetRow + 1
            }
          }
        }]
      })
    });

    this.invalidateCache(sheetName);
    return true;
  }

  async deleteRowsWhere(sheetName, field, value) {
    const meta = await this.apiRequest(SHEETS_API + '?fields=sheets.properties');
    const sheet = meta.sheets.find(s => s.properties.title === sheetName);
    if (!sheet) return false;

    const records = await this.getSheetData(sheetName, false);
    const matchVal = typeof value === 'number' ? value : String(value);
    const rowIndices = [];
    records.forEach((r, i) => {
      const rVal = typeof matchVal === 'number' ? (parseInt(r[field]) || 0) : String(r[field]);
      if (rVal === matchVal) rowIndices.push(i);
    });

    if (rowIndices.length === 0) return true;

    // Delete from bottom to top to keep indices valid
    const requests = rowIndices.reverse().map(i => ({
      deleteDimension: {
        range: {
          sheetId: sheet.properties.sheetId,
          dimension: 'ROWS',
          startIndex: i + 1, // +1 header
          endIndex: i + 2
        }
      }
    }));

    await this.apiRequest(SHEETS_API + ':batchUpdate', {
      method: 'POST',
      body: JSON.stringify({ requests })
    });

    this.invalidateCache(sheetName);
    return true;
  }

  // ─── EMPLOYEE OPERATIONS ───────────────────────────────────────

  async getEmployees() {
    const records = await this.getSheetData('employees');
    return records.sort((a, b) => a.name.localeCompare(b.name));
  }

  async getEmployee(id) {
    const records = await this.getSheetData('employees');
    return records.find(r => r.id === id) || null;
  }

  async addEmployee(emp) {
    const id = await this.appendRow('employees', {
      name: emp.name,
      email: emp.email,
      job_title: emp.job_title,
      department: emp.department,
      start_date: emp.start_date,
      qualifications: emp.qualifications || '',
      courses_completed: emp.courses_completed || '',
      next_review_date: emp.next_review_date || ''
    });
    await this.logActivity('Employee added', 'employee', id, emp.name);
    return id;
  }

  async updateEmployee(id, emp) {
    const result = await this.updateRow('employees', id, {
      name: emp.name,
      email: emp.email,
      job_title: emp.job_title,
      department: emp.department,
      start_date: emp.start_date,
      qualifications: emp.qualifications || '',
      courses_completed: emp.courses_completed || '',
      next_review_date: emp.next_review_date || ''
    });
    if (result) await this.logActivity('Employee updated', 'employee', id, emp.name);
    return result;
  }

  async deleteEmployee(id) {
    const emp = await this.getEmployee(id);
    // Cascade deletes
    await this.deleteRowsWhere('training_plans', 'employee_id', id);
    await this.deleteRowsWhere('survey_responses', 'employee_id', id);
    await this.deleteRowsWhere('employee_links', 'entity_id', id);
    await this.deleteRowsWhere('employee_skills', 'employee_id', id);
    await this.deleteRowsWhere('employee_notes', 'entity_id', id);
    await this.deleteRowsWhere('employee_tags', 'employee_id', id);
    const result = await this.deleteRow('employees', id);
    if (result && emp) await this.logActivity('Employee deleted', 'employee', id, emp.name);
    return result;
  }

  // ─── SURVEY OPERATIONS ─────────────────────────────────────────

  async getSurveys() {
    const records = await this.getSheetData('surveys');
    return records.sort((a, b) => (b.created_date || '').localeCompare(a.created_date || ''));
  }

  async getSurvey(id) {
    const records = await this.getSheetData('surveys');
    return records.find(r => r.id === id) || null;
  }

  async addSurvey(survey) {
    const id = await this.appendRow('surveys', {
      title: survey.title,
      description: survey.description || '',
      created_date: new Date().toISOString(),
      is_active: 1
    });
    await this.logActivity('Survey created', 'survey', id, survey.title);
    return id;
  }

  async updateSurvey(id, survey) {
    return await this.updateRow('surveys', id, {
      title: survey.title,
      description: survey.description || ''
    });
  }

  async deleteSurvey(id) {
    const survey = await this.getSurvey(id);
    await this.deleteRowsWhere('survey_questions', 'survey_id', id);
    await this.deleteRowsWhere('survey_responses', 'survey_id', id);
    const result = await this.deleteRow('surveys', id);
    if (result && survey) await this.logActivity('Survey deleted', 'survey', id, survey.title);
    return result;
  }

  // ─── SURVEY QUESTIONS ──────────────────────────────────────────

  async getSurveyQuestions(surveyId) {
    const records = await this.getSheetData('survey_questions');
    return records
      .filter(r => r.survey_id === surveyId)
      .sort((a, b) => a.question_order - b.question_order);
  }

  async addSurveyQuestion(q) {
    return await this.appendRow('survey_questions', {
      survey_id: q.survey_id,
      question_text: q.question_text,
      question_type: q.question_type,
      question_order: q.question_order
    });
  }

  async addSurveyQuestions(questions) {
    const cols = SHEET_SCHEMAS['survey_questions'];
    let nextId = await this.getNextId('survey_questions');
    const rows = questions.map(q => {
      const data = {
        id: nextId++,
        survey_id: q.survey_id,
        question_text: q.question_text,
        question_type: q.question_type,
        question_order: q.question_order,
        created_at: new Date().toISOString()
      };
      return cols.map(col => data[col] !== undefined ? String(data[col]) : '');
    });

    const range = `survey_questions!A:${this.colLetter(cols.length)}`;
    await this.apiRequest(`${SHEETS_API}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
      method: 'POST',
      body: JSON.stringify({ values: rows })
    });
    this.invalidateCache('survey_questions');
    return true;
  }

  async updateSurveyQuestion(id, q) {
    return await this.updateRow('survey_questions', id, {
      question_text: q.question_text,
      question_type: q.question_type,
      question_order: q.question_order
    });
  }

  async deleteSurveyQuestion(id) {
    return await this.deleteRow('survey_questions', id);
  }

  // ─── SURVEY RESPONSES ──────────────────────────────────────────

  async getSurveyResponses(surveyId) {
    const responses = await this.getSheetData('survey_responses');
    const employees = await this.getSheetData('employees');
    const questions = await this.getSheetData('survey_questions');

    const empMap = {};
    employees.forEach(e => empMap[e.id] = e.name);
    const qMap = {};
    questions.forEach(q => { qMap[q.id] = q; });

    return responses
      .filter(r => r.survey_id === surveyId)
      .map(r => ({
        ...r,
        employee_name: empMap[r.employee_id] || 'Unknown',
        question_text: qMap[r.question_id]?.question_text || '',
        question_type: qMap[r.question_id]?.question_type || ''
      }));
  }

  async submitSurveyResponse(surveyId, employeeId, responses) {
    const cols = SHEET_SCHEMAS['survey_responses'];
    let nextId = await this.getNextId('survey_responses');
    const now = new Date().toISOString();

    const rows = responses.map(r => {
      const data = {
        id: nextId++,
        survey_id: surveyId,
        employee_id: employeeId,
        question_id: r.question_id,
        response_value: r.value,
        response_date: now,
        created_at: now
      };
      return cols.map(col => data[col] !== undefined ? String(data[col]) : '');
    });

    const range = `survey_responses!A:${this.colLetter(cols.length)}`;
    await this.apiRequest(`${SHEETS_API}/values/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
      method: 'POST',
      body: JSON.stringify({ values: rows })
    });
    this.invalidateCache('survey_responses');

    const emp = await this.getEmployee(parseInt(employeeId));
    await this.logActivity('Survey response submitted', 'survey', parseInt(surveyId), emp ? emp.name : `Employee #${employeeId}`);
    return true;
  }

  async hasCompletedSurvey(surveyId, employeeId) {
    const responses = await this.getSheetData('survey_responses');
    return responses.some(r => r.survey_id === surveyId && r.employee_id === parseInt(employeeId));
  }

  // ─── TRAINING PLANS ────────────────────────────────────────────

  async getTrainingPlans(employeeId = null) {
    const plans = await this.getSheetData('training_plans');
    const employees = await this.getSheetData('employees');
    const empMap = {};
    employees.forEach(e => empMap[e.id] = e.name);

    let filtered = plans;
    if (employeeId) {
      filtered = plans.filter(p => p.employee_id === employeeId);
    }

    return filtered
      .map(p => ({ ...p, employee_name: empMap[p.employee_id] || 'Unknown' }))
      .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  }

  async addTrainingPlan(plan) {
    const now = new Date().toISOString();
    const id = await this.appendRow('training_plans', {
      employee_id: plan.employee_id,
      skill_gap: plan.skill_gap,
      recommended_training: plan.recommended_training,
      status: plan.status || 'not started',
      next_review_date: plan.next_review_date || '',
      last_updated: now
    });
    const emp = await this.getEmployee(parseInt(plan.employee_id));
    await this.logActivity('Training plan added', 'training', id, emp ? `${emp.name}: ${plan.skill_gap}` : plan.skill_gap);
    return id;
  }

  async updateTrainingPlan(id, plan) {
    const result = await this.updateRow('training_plans', id, {
      skill_gap: plan.skill_gap,
      recommended_training: plan.recommended_training,
      status: plan.status,
      next_review_date: plan.next_review_date || '',
      last_updated: new Date().toISOString()
    });
    if (result) await this.logActivity('Training plan updated', 'training', id, plan.skill_gap);
    return result;
  }

  async deleteTrainingPlan(id) {
    return await this.deleteRow('training_plans', id);
  }

  // ─── LINKS ─────────────────────────────────────────────────────

  async getLinks(entityType, entityId) {
    const links = await this.getSheetData('employee_links');
    return links.filter(l => l.entity_type === entityType && l.entity_id === entityId);
  }

  async addLink(link) {
    return await this.appendRow('employee_links', {
      entity_type: link.entity_type,
      entity_id: link.entity_id,
      description: link.description,
      url: link.url
    });
  }

  async deleteLink(id) {
    return await this.deleteRow('employee_links', id);
  }

  // ─── SKILLS ────────────────────────────────────────────────────

  async getSkills(employeeId) {
    const skills = await this.getSheetData('employee_skills');
    return skills.filter(s => s.employee_id === employeeId);
  }

  async addSkill(skill) {
    return await this.appendRow('employee_skills', {
      employee_id: skill.employee_id,
      skill_name: skill.skill_name,
      proficiency: skill.proficiency
    });
  }

  async updateSkill(id, skill) {
    return await this.updateRow('employee_skills', id, {
      skill_name: skill.skill_name,
      proficiency: skill.proficiency
    });
  }

  async deleteSkill(id) {
    return await this.deleteRow('employee_skills', id);
  }

  // ─── NOTES ─────────────────────────────────────────────────────

  async getNotes(entityType, entityId) {
    const notes = await this.getSheetData('employee_notes');
    return notes
      .filter(n => n.entity_type === entityType && n.entity_id === entityId)
      .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  }

  async addNote(note) {
    return await this.appendRow('employee_notes', {
      entity_type: note.entity_type,
      entity_id: note.entity_id,
      note_text: note.note_text,
      author: note.author || 'Admin'
    });
  }

  async deleteNote(id) {
    return await this.deleteRow('employee_notes', id);
  }

  // ─── TAGS ──────────────────────────────────────────────────────

  async getTags(employeeId) {
    const tags = await this.getSheetData('employee_tags');
    return tags.filter(t => t.employee_id === employeeId);
  }

  async getAllTags() {
    return await this.getSheetData('employee_tags');
  }

  async addTag(tag) {
    return await this.appendRow('employee_tags', {
      employee_id: tag.employee_id,
      tag_name: tag.tag_name,
      tag_color: tag.tag_color || '#6366f1'
    });
  }

  async deleteTag(id) {
    return await this.deleteRow('employee_tags', id);
  }

  // ─── ACTIVITY LOG ──────────────────────────────────────────────

  async logActivity(action, entityType, entityId, details) {
    try {
      await this.appendRow('activity_log', {
        action,
        entity_type: entityType,
        entity_id: entityId,
        details: details || ''
      });
    } catch (e) {
      console.warn('Failed to log activity:', e);
    }
  }

  async getActivityLog(limit = 15) {
    const logs = await this.getSheetData('activity_log');
    return logs
      .sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''))
      .slice(0, limit);
  }

  // ─── ANALYTICS ─────────────────────────────────────────────────

  async getAnalytics() {
    const [employees, surveys, responses, plans] = await Promise.all([
      this.getSheetData('employees'),
      this.getSheetData('surveys'),
      this.getSheetData('survey_responses'),
      this.getSheetData('training_plans')
    ]);

    const activePlans = plans.filter(p => p.status !== 'complete').length;
    const completedPlans = plans.filter(p => p.status === 'complete').length;

    return {
      totalEmployees: employees.length,
      totalSurveys: surveys.length,
      totalResponses: responses.length,
      activeTrainingPlans: activePlans,
      completedTrainingPlans: completedPlans,
      totalTrainingPlans: plans.length
    };
  }

  // ─── SEED DATA ─────────────────────────────────────────────────

  async seedData() {
    console.log('Seeding demo data...');

    // Seed employees
    const empData = [
      [1,'Sarah Johnson','sarah.johnson@insighthub.com','Senior Developer','Engineering','2022-03-15','BSc Computer Science, AWS Certified','Advanced JavaScript, React Mastery','2026-04-15'],
      [2,'Michael Chen','michael.chen@insighthub.com','Product Manager','Product','2021-06-01','MBA, Certified Scrum Master','Product Strategy, User Research','2026-03-01'],
      [3,'Emily Rodriguez','emily.rodriguez@insighthub.com','UX Designer','Design','2023-01-10','BFA Design, Adobe Certified','Figma Advanced, Design Systems','2026-05-20'],
      [4,'James Wilson','james.wilson@insighthub.com','Marketing Manager','Marketing','2020-09-20','BA Marketing, Google Analytics Certified','Digital Marketing, SEO Fundamentals','2026-02-28'],
      [5,'Lisa Thompson','lisa.thompson@insighthub.com','Data Analyst','Analytics','2022-11-05','MSc Data Science','Python for Data Science, SQL Advanced','2026-06-10'],
      [6,'David Park','david.park@insighthub.com','Sales Representative','Sales','2023-04-12','BA Business','Sales Fundamentals, CRM Training','2026-03-15'],
      [7,'Amanda Foster','amanda.foster@insighthub.com','HR Manager','Human Resources','2021-02-28','MA Human Resources, SHRM-CP','HR Analytics, Talent Management','2026-04-01'],
      [8,'Robert Garcia','robert.garcia@insighthub.com','DevOps Engineer','Engineering','2022-07-18','BSc IT, Kubernetes Certified','Docker & Kubernetes, CI/CD Pipelines','2026-05-01']
    ];

    const empCols = SHEET_SCHEMAS.employees;
    const now = new Date().toISOString();
    const empRows = empData.map(e => {
      const obj = { id:e[0], name:e[1], email:e[2], job_title:e[3], department:e[4], start_date:e[5], qualifications:e[6], courses_completed:e[7], next_review_date:e[8], created_at:now };
      return empCols.map(c => obj[c] !== undefined ? String(obj[c]) : '');
    });

    // Seed surveys
    const surveyData = [
      [1,'Q4 2025 Skills Assessment','Quarterly assessment of technical and soft skills to identify development opportunities'],
      [2,'Leadership Competency Survey','Evaluate leadership skills and readiness for management positions'],
      [3,'Communication & Collaboration Review','Assess team communication effectiveness and collaboration practices']
    ];
    const surCols = SHEET_SCHEMAS.surveys;
    const surRows = surveyData.map(s => {
      const obj = { id:s[0], title:s[1], description:s[2], created_date:now, is_active:'1' };
      return surCols.map(c => obj[c] !== undefined ? String(obj[c]) : '');
    });

    // Seed questions
    const qData = [
      [1,1,'Rate your proficiency with your primary technical tools (1-10)','scale',1],
      [2,1,'How confident are you in problem-solving complex challenges? (1-10)','scale',2],
      [3,1,'Do you feel you have adequate training resources?','yes-no',3],
      [4,1,'Rate your ability to learn new technologies (1-10)','scale',4],
      [5,1,'What skill would you most like to develop?','text',5],
      [6,1,'Rate your understanding of company processes (1-10)','scale',6],
      [7,2,'Rate your ability to delegate tasks effectively (1-10)','scale',1],
      [8,2,'How comfortable are you providing constructive feedback? (1-10)','scale',2],
      [9,2,'Are you interested in a leadership role?','yes-no',3],
      [10,2,'Rate your ability to motivate team members (1-10)','scale',4],
      [11,2,'What leadership skill would you like to improve?','text',5],
      [12,3,'Rate the clarity of communication within your team (1-10)','scale',1],
      [13,3,'Do you feel heard during team meetings?','yes-no',2],
      [14,3,'Rate your comfort level with public speaking (1-10)','scale',3],
      [15,3,'How effective is cross-department collaboration? (1-10)','scale',4],
      [16,3,'What would improve team communication?','text',5]
    ];
    const qCols = SHEET_SCHEMAS.survey_questions;
    const qRows = qData.map(q => {
      const obj = { id:q[0], survey_id:q[1], question_text:q[2], question_type:q[3], question_order:q[4], created_at:now };
      return qCols.map(c => obj[c] !== undefined ? String(obj[c]) : '');
    });

    // Seed responses
    const rData = [
      [1,1,1,1,'9'],[2,1,1,2,'8'],[3,1,1,3,'yes'],[4,1,1,4,'9'],
      [5,1,1,5,'Machine Learning and AI fundamentals'],[6,1,1,6,'7'],
      [7,1,2,1,'8'],[8,1,2,2,'9'],[9,1,2,3,'yes'],[10,1,2,4,'8'],
      [11,1,2,5,'Data analytics and metrics'],[12,1,2,6,'9'],
      [13,1,3,1,'9'],[14,1,3,2,'7'],[15,1,3,3,'yes'],[16,1,3,4,'8'],
      [17,1,3,5,'Front-end development basics'],[18,1,3,6,'6'],
      [19,2,4,7,'7'],[20,2,4,8,'8'],[21,2,4,9,'yes'],[22,2,4,10,'7'],
      [23,2,4,11,'Strategic thinking and planning'],
      [24,2,5,7,'6'],[25,2,5,8,'7'],[26,2,5,9,'no'],[27,2,5,10,'6'],
      [28,2,5,11,'Team management skills'],
      [29,3,6,12,'8'],[30,3,6,13,'yes'],[31,3,6,14,'6'],[32,3,6,15,'7'],
      [33,3,6,16,'More structured feedback sessions']
    ];
    const rCols = SHEET_SCHEMAS.survey_responses;
    const rRows = rData.map(r => {
      const obj = { id:r[0], survey_id:r[1], employee_id:r[2], question_id:r[3], response_value:r[4], response_date:now, created_at:now };
      return rCols.map(c => obj[c] !== undefined ? String(obj[c]) : '');
    });

    // Seed training plans
    const tpData = [
      [1,1,'Machine Learning fundamentals','Introduction to ML - Online Course, Python ML Libraries Workshop','in progress','2026-06-01'],
      [2,3,'Frontend Development','JavaScript Advanced Course, React Bootcamp','not started','2026-07-15'],
      [3,5,'Leadership & Management','Leadership Essentials Program, Team Management Workshop','not started','2026-05-01'],
      [4,6,'Advanced Sales Techniques','Consultative Selling Course, Negotiation Skills Workshop','in progress','2026-04-15'],
      [5,8,'Cloud Architecture','AWS Solutions Architect Certification Prep','complete','2026-03-01']
    ];
    const tpCols = SHEET_SCHEMAS.training_plans;
    const tpRows = tpData.map(t => {
      const obj = { id:t[0], employee_id:t[1], skill_gap:t[2], recommended_training:t[3], status:t[4], next_review_date:t[5], last_updated:now, created_at:now };
      return tpCols.map(c => obj[c] !== undefined ? String(obj[c]) : '');
    });

    // Seed skills
    const skillData = [
      [1,1,'JavaScript','Expert'],[2,1,'React','Expert'],[3,1,'AWS','Intermediate'],
      [4,2,'Product Strategy','Expert'],[5,2,'Scrum','Expert'],[6,2,'SQL','Intermediate'],
      [7,3,'Figma','Expert'],[8,3,'CSS','Intermediate'],[9,3,'User Research','Intermediate'],
      [10,4,'SEO','Expert'],[11,4,'Google Analytics','Expert'],[12,4,'Content Marketing','Intermediate'],
      [13,5,'Python','Expert'],[14,5,'SQL','Expert'],[15,5,'Tableau','Intermediate'],
      [16,6,'CRM','Intermediate'],[17,6,'Negotiation','Beginner'],
      [18,7,'Talent Mgmt','Expert'],[19,7,'HR Analytics','Intermediate'],
      [20,8,'Docker','Expert'],[21,8,'Kubernetes','Expert'],[22,8,'Terraform','Intermediate']
    ];
    const skCols = SHEET_SCHEMAS.employee_skills;
    const skRows = skillData.map(s => {
      const obj = { id:s[0], employee_id:s[1], skill_name:s[2], proficiency:s[3], created_at:now };
      return skCols.map(c => obj[c] !== undefined ? String(obj[c]) : '');
    });

    // Seed tags
    const tagData = [
      [1,1,'High Performer','#10b981'],[2,2,'Promotion Ready','#8b5cf6'],
      [3,3,'New Hire','#3b82f6'],[4,4,'High Performer','#10b981'],
      [5,6,'New Hire','#3b82f6'],[6,6,'Flight Risk','#ef4444'],
      [7,7,'Promotion Ready','#8b5cf6'],[8,8,'High Performer','#10b981']
    ];
    const tgCols = SHEET_SCHEMAS.employee_tags;
    const tgRows = tagData.map(t => {
      const obj = { id:t[0], employee_id:t[1], tag_name:t[2], tag_color:t[3], created_at:now };
      return tgCols.map(c => obj[c] !== undefined ? String(obj[c]) : '');
    });

    // Seed activity log
    const actData = [
      [1,'Platform initialized','system',0,'InsightHub collaborative platform created'],
      [2,'Employee added','employee',1,'Sarah Johnson'],
      [3,'Employee added','employee',2,'Michael Chen'],
      [4,'Survey created','survey',1,'Q4 2025 Skills Assessment'],
      [5,'Survey response submitted','survey',1,'Sarah Johnson'],
      [6,'Training plan added','training',1,'Sarah Johnson: Machine Learning fundamentals'],
      [7,'Training completed','training',5,'Robert Garcia: Cloud Architecture']
    ];
    const actCols = SHEET_SCHEMAS.activity_log;
    const actRows = actData.map(a => {
      const obj = { id:a[0], action:a[1], entity_type:a[2], entity_id:a[3], details:a[4], created_at:now };
      return actCols.map(c => obj[c] !== undefined ? String(obj[c]) : '');
    });

    // Batch write all seed data
    const batchData = [
      { range: `employees!A2:${this.colLetter(empCols.length)}`, values: empRows },
      { range: `surveys!A2:${this.colLetter(surCols.length)}`, values: surRows },
      { range: `survey_questions!A2:${this.colLetter(qCols.length)}`, values: qRows },
      { range: `survey_responses!A2:${this.colLetter(rCols.length)}`, values: rRows },
      { range: `training_plans!A2:${this.colLetter(tpCols.length)}`, values: tpRows },
      { range: `employee_skills!A2:${this.colLetter(skCols.length)}`, values: skRows },
      { range: `employee_tags!A2:${this.colLetter(tgCols.length)}`, values: tgRows },
      { range: `activity_log!A2:${this.colLetter(actCols.length)}`, values: actRows }
    ];

    await this.apiRequest(SHEETS_API + '/values:batchUpdate', {
      method: 'POST',
      body: JSON.stringify({
        valueInputOption: 'RAW',
        data: batchData
      })
    });

    this.invalidateCache();
    console.log('Demo data seeded successfully');
  }

  // ─── RESET ─────────────────────────────────────────────────────

  async resetDatabase() {
    // Clear all sheet data (keep headers)
    const meta = await this.apiRequest(SHEETS_API + '?fields=sheets.properties');
    
    const clearRanges = Object.keys(SHEET_SCHEMAS).map(name => `${name}!A2:Z10000`);
    
    await this.apiRequest(SHEETS_API + '/values:batchClear', {
      method: 'POST',
      body: JSON.stringify({ ranges: clearRanges })
    });

    this.invalidateCache();
    await this.seedData();
    console.log('Database reset successfully');
  }
}

// Global instance
const db = new DatabaseManager();
