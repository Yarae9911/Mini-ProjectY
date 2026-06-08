/* ══════════════════════════════════════
   Al-Maqarr Assistant — app.js
   ══════════════════════════════════════ */
 
// ── STATE ──────────────────────────────
let lang          = 'en';
let isDark        = true;
let conversations = [];
let currentConvId = null;
let isTyping      = false;
 
// ── DOM REFERENCES ──────────────────────
const input     = document.getElementById('messageInput');
const sendBtn   = document.getElementById('sendBtn');
const chatArea  = document.getElementById('chatArea');
const messagesEl = document.getElementById('messages');
const welcomeEl  = document.getElementById('welcomeScreen');
const chatList   = document.getElementById('chatList');
 
// ══════════════════════════════════════
// SUGGESTED PROMPTS
// ══════════════════════════════════════
const suggestions = {
  about: {
    en: 'Tell me about Al-Maqarr Company and what you offer.',
    ar: 'أخبرني عن شركة المقر وما تقدمه.',
  },
  support: {
    en: 'I need help with a service. How can your support team assist me?',
    ar: 'أحتاج مساعدة في خدمة. كيف يمكن لفريق الدعم مساعدتي؟',
  },
  faq: {
    en: 'What are the most frequently asked questions from your customers?',
    ar: 'ما هي الأسئلة الأكثر شيوعاً من عملائكم؟',
  },
  hours: {
    en: 'What are your business hours and how can I reach you?',
    ar: 'ما هي ساعات العمل وكيف يمكنني التواصل معكم؟',
  },
};
 
function sendSuggested(key) {
  input.value = suggestions[key][lang];
  sendMessage();
}
 
// ══════════════════════════════════════
// MOCK RESPONSES
// Replace the body of getMockResponse() later with your real LLM call.
// ══════════════════════════════════════
const mockResponses = {
  en: {
    about:
      'Al-Maqarr Company is a leading real estate and property management firm. ' +
      'We offer a wide range of services including property listings, tenant management, ' +
      'maintenance coordination, and investment consulting. Our goal is to make your ' +
      'property experience seamless and efficient.',
    support:
      'Our support team is here to help! You can reach us via email at ' +
      'support@almaqarr.com, call us at +966 12 345 6789, or use this chat. ' +
      'We typically respond within a few hours during business hours.',
    faq:
      'Here are some common questions:\n\n' +
      '• **How do I list my property?** – Contact us through the website or call us directly.\n' +
      '• **What fees do you charge?** – We work on a competitive commission model; contact us for details.\n' +
      '• **Do you handle maintenance?** – Yes, we offer full maintenance coordination services.',
    hours:
      'Our business hours are:\n' +
      '• **Sunday – Thursday**: 9:00 AM – 6:00 PM\n' +
      '• **Friday**: 2:00 PM – 6:00 PM\n' +
      '• **Saturday**: Closed\n\n' +
      'You can also reach us anytime through this chat!',
    default:
      "Thank you for your message! I'm here to assist you with any questions about " +
      'Al-Maqarr Company. Could you provide more details so I can help you better?',
  },
  ar: {
    about:
      'شركة المقر هي شركة رائدة في مجال العقارات وإدارة الممتلكات. نقدم طيفاً واسعاً من الخدمات ' +
      'تشمل قوائم العقارات، إدارة المستأجرين، تنسيق الصيانة، والاستشارات الاستثمارية. ' +
      'هدفنا هو جعل تجربتك العقارية سلسة وفعّالة.',
    support:
      'فريق الدعم لدينا هنا للمساعدة! يمكنك التواصل معنا عبر البريد الإلكتروني support@almaqarr.com، ' +
      'أو الاتصال بنا على +966 12 345 6789، أو من خلال هذه المحادثة. ' +
      'نرد عادةً خلال ساعات قليلة في وقت العمل.',
    faq:
      'إليك بعض الأسئلة الشائعة:\n\n' +
      '• **كيف أدرج عقاري؟** – تواصل معنا عبر الموقع أو اتصل بنا مباشرةً.\n' +
      '• **ما هي الرسوم؟** – نعمل بنموذج عمولة تنافسي؛ تواصل معنا للتفاصيل.\n' +
      '• **هل تتولون الصيانة؟** – نعم، نقدم خدمات تنسيق الصيانة الكاملة.',
    hours:
      'ساعات العمل لدينا:\n' +
      '• **الأحد – الخميس**: 9:00 صباحاً – 6:00 مساءً\n' +
      '• **الجمعة**: 2:00 مساءً – 6:00 مساءً\n' +
      '• **السبت**: مغلق\n\n' +
      'يمكنك التواصل معنا في أي وقت عبر هذه المحادثة!',
    default:
      'شكراً لرسالتك! أنا هنا لمساعدتك في أي استفسار يخص شركة المقر. ' +
      'هل يمكنك تزويدي بمزيد من التفاصيل حتى أتمكن من مساعدتك بشكل أفضل؟',
  },
};
 
/**
 * getMockResponse — keyword-based reply picker.
 * ⬇️  REPLACE THIS FUNCTION with your LLM API call when ready.
 */
function getMockResponse(text) {
  const t = text.toLowerCase();
  const r = mockResponses[lang];
  if (t.includes('about')   || t.includes('company') || t.includes('عن')     || t.includes('شركة'))   return r.about;
  if (t.includes('support') || t.includes('help')    || t.includes('دعم')    || t.includes('مساعدة')) return r.support;
  if (t.includes('faq')     || t.includes('question')|| t.includes('أسئلة')  || t.includes('شائع'))   return r.faq;
  if (t.includes('hours')   || t.includes('time')    || t.includes('ساعات')  || t.includes('وقت'))    return r.hours;
  return r.default;
}
 
// ══════════════════════════════════════
// SEND MESSAGE
// ══════════════════════════════════════
function sendMessage() {
  const text = input.value.trim();
  if (!text || isTyping) return;
 
  // First message → switch from welcome screen to chat view
  if (welcomeEl.style.display !== 'none' || !currentConvId) {
    welcomeEl.style.display  = 'none';
    messagesEl.style.display = 'flex';
    currentConvId = Date.now();
    conversations.unshift({ id: currentConvId, title: text.slice(0, 40), messages: [] });
    updateChatList();
  }
 
  appendMessage('user', text);
  input.value = '';
  autoResize(input);
  sendBtn.disabled = true;
 
  // Show typing indicator
  isTyping = true;
  const typingEl = appendTyping();
 
  // ── ⬇️  REPLACE THIS BLOCK with your LLM API call ──────────────────────────
  // Example:
  //   const reply = await callMyLLM(text);
  //   typingEl.remove();
  //   appendMessage('assistant', reply);
  //   isTyping = false;
  // ────────────────────────────────────────────────────────────────────────────
  setTimeout(() => {
    typingEl.remove();
    const response = getMockResponse(text);
    appendMessage('assistant', response);
    isTyping = false;
  }, 1200 + Math.random() * 800);
}
 
// ══════════════════════════════════════
// DOM HELPERS
// ══════════════════════════════════════
 
/** Render a chat bubble and save it to the conversation history. */
function appendMessage(role, text) {
  const time = new Date().toLocaleTimeString(
    lang === 'ar' ? 'ar-SA' : 'en-US',
    { hour: '2-digit', minute: '2-digit' }
  );
  const avatar    = role === 'assistant' ? '🏠' : '👤';
  const formatted = formatText(text);
 
  const div = document.createElement('div');
  div.className = `message ${role}`;
  div.innerHTML = `
    <div class="msg-avatar">${avatar}</div>
    <div>
      <div class="msg-bubble">${formatted}</div>
      <span class="msg-time">${time}</span>
    </div>
  `;
  messagesEl.appendChild(div);
  chatArea.scrollTop = chatArea.scrollHeight;
 
  // Persist to in-memory conversation
  const conv = conversations.find(c => c.id === currentConvId);
  if (conv) conv.messages.push({ role, text, time });
}
 
/** Show the animated three-dot typing indicator. Returns the element so caller can remove it. */
function appendTyping() {
  const div = document.createElement('div');
  div.className = 'message assistant';
  div.innerHTML = `
    <div class="msg-avatar">🏠</div>
    <div class="msg-bubble" style="padding:14px 18px;">
      <div class="typing-indicator">
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
        <div class="typing-dot"></div>
      </div>
    </div>
  `;
  messagesEl.appendChild(div);
  chatArea.scrollTop = chatArea.scrollHeight;
  return div;
}
 
/** Convert **bold** markers and newlines to HTML. */
function formatText(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}
 
// ══════════════════════════════════════
// CONVERSATION MANAGEMENT
// ══════════════════════════════════════
 
/** Start a fresh chat session. */
function newChat() {
  currentConvId            = null;
  messagesEl.innerHTML     = '';
  messagesEl.style.display = 'none';
  welcomeEl.style.display  = 'flex';
  input.value              = '';
  autoResize(input);
  sendBtn.disabled = true;
}
 
/** Re-render the sidebar conversation list. */
function updateChatList() {
  chatList.innerHTML = '';
 
  if (conversations.length === 0) {
    const p = document.createElement('p');
    p.className        = 'no-chats';
    p.dataset.en       = 'No conversations yet';
    p.dataset.ar       = 'لا توجد محادثات بعد';
    p.textContent      = lang === 'ar' ? 'لا توجد محادثات بعد' : 'No conversations yet';
    chatList.appendChild(p);
    return;
  }
 
  conversations.forEach(conv => {
    const div       = document.createElement('div');
    div.className   = `chat-item${conv.id === currentConvId ? ' active' : ''}`;
    div.textContent = conv.title;
    div.onclick     = () => loadConversation(conv.id);
    chatList.appendChild(div);
  });
}
 
/** Load an existing conversation by ID and render its messages. */
function loadConversation(id) {
  currentConvId = id;
  const conv    = conversations.find(c => c.id === id);
  if (!conv) return;
 
  messagesEl.innerHTML     = '';
  welcomeEl.style.display  = 'none';
  messagesEl.style.display = 'flex';
 
  conv.messages.forEach(m => {
    const avatar    = m.role === 'assistant' ? '🏠' : '👤';
    const formatted = formatText(m.text);
    const div       = document.createElement('div');
    div.className   = `message ${m.role}`;
    div.innerHTML   = `
      <div class="msg-avatar">${avatar}</div>
      <div>
        <div class="msg-bubble">${formatted}</div>
        <span class="msg-time">${m.time}</span>
      </div>
    `;
    messagesEl.appendChild(div);
  });
 
  chatArea.scrollTop = chatArea.scrollHeight;
  updateChatList();
}
 
// ══════════════════════════════════════
// LANGUAGE TOGGLE
// ══════════════════════════════════════
function toggleLang() {
  lang = lang === 'en' ? 'ar' : 'en';
 
  document.documentElement.setAttribute('data-lang', lang);
  document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
  document.getElementById('langLabel').textContent = lang === 'en' ? 'العربية' : 'English';
 
  // Swap all static text nodes
  document.querySelectorAll('[data-en]').forEach(el => {
    el.textContent = lang === 'ar' ? el.dataset.ar : el.dataset.en;
  });
 
  // Update textarea placeholder
  input.setAttribute(
    'placeholder',
    lang === 'ar' ? 'أرسل رسالة لمساعد المقر...' : 'Message Al-Maqarr Assistant...'
  );
}
 
// ══════════════════════════════════════
// THEME TOGGLE
// ══════════════════════════════════════
function toggleTheme() {
  isDark = !isDark;
  document.body.classList.toggle('light', !isDark);
 
  const icon = document.getElementById('themeIcon');
  icon.innerHTML = isDark
    ? '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>'
    : '<circle cx="12" cy="12" r="5"/>' +
      '<line x1="12" y1="1"  x2="12" y2="3"/>'  +
      '<line x1="12" y1="21" x2="12" y2="23"/>' +
      '<line x1="4.22"  y1="4.22"  x2="5.64"  y2="5.64"/>'  +
      '<line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>' +
      '<line x1="1"  y1="12" x2="3"  y2="12"/>' +
      '<line x1="21" y1="12" x2="23" y2="12"/>' +
      '<line x1="4.22"  y1="19.78" x2="5.64"  y2="18.36"/>' +
      '<line x1="18.36" y1="5.64"  x2="19.78" y2="4.22"/>';
}
 
// ══════════════════════════════════════
// INPUT HELPERS
// ══════════════════════════════════════
 
/** Send on Enter (Shift+Enter = new line). */
function handleKey(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}
 
/** Auto-grow the textarea up to 120 px, enable/disable the send button. */
function autoResize(el) {
  el.style.height = 'auto';
  el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  sendBtn.disabled = el.value.trim().length === 0;
}
 
// Live send-button toggle
input.addEventListener('input', () => {
  sendBtn.disabled = input.value.trim() === '';
});