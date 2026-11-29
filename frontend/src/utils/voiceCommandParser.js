/**
 * Voice Command Entity & Intent Parser
 * Supports English (en-IN) and Hindi (hi-IN)
 * Extracts City, Category, Date/Time, and Search Keyword from natural speech.
 */

// Mapping of City names in English & Hindi to standard Indian Cities in the database
const CITY_MAPPINGS = [
  { match: ['patna', 'पटना'], city: 'Patna' },
  { match: ['delhi', 'new delhi', 'दिल्ली', 'नई दिल्ली'], city: 'New Delhi' },
  { match: ['bengaluru', 'bangalore', 'बेंगलुरु', 'बैंगलोर', 'बैंगलुरु', 'बंगलौर'], city: 'Bengaluru' },
  { match: ['mumbai', 'bombay', 'मुंबई', 'मुम्बई', 'बॉम्बे'], city: 'Mumbai' },
  { match: ['jaipur', 'जयपुर'], city: 'Jaipur' },
  { match: ['indore', 'इंदौर', 'इन्दौर'], city: 'Indore' },
  { match: ['bhopal', 'भोपाल'], city: 'Bhopal' },
  { match: ['pune', 'poona', 'पुणे', 'पूना'], city: 'Pune' },
  { match: ['lucknow', 'लखनऊ'], city: 'Lucknow' },
  { match: ['kolkata', 'calcutta', 'कोलकाता', 'कलकत्ता'], city: 'Kolkata' },
  { match: ['hyderabad', 'हैदराबाद'], city: 'Hyderabad' },
  { match: ['ahmedabad', 'अहमदाबाद'], city: 'Ahmedabad' },
  { match: ['chandigarh', 'चंडीगढ़', 'चंडीगढ़'], city: 'Chandigarh' },
  { match: ['chennai', 'madras', 'चेन्नई', 'मद्रास'], city: 'Chennai' },
  { match: ['agra', 'आगरा'], city: 'Agra' },
  { match: ['varanasi', 'banaras', 'kashi', 'वाराणसी', 'बनारस', 'काशी'], city: 'Varanasi' },
  { match: ['kanpur', 'कानपुर'], city: 'Kanpur' },
  { match: ['amritsar', 'अमृतसर'], city: 'Amritsar' },
  { match: ['mysuru', 'mysore', 'मैसूरु', 'मैसूर'], city: 'Mysuru' },
  { match: ['kochi', 'cochin', 'कोच्चि', 'कोचीन'], city: 'Kochi' },
  { match: ['nashik', 'नासिक'], city: 'Nashik' },
  { match: ['nagpur', 'नागपुर'], city: 'Nagpur' },
  { match: ['noida', 'नोएडा'], city: 'Noida' },
  { match: ['gurugram', 'gurgaon', 'गुरुग्राम', 'गुड़गांव'], city: 'Gurugram' },
  { match: ['bhubaneswar', 'भुवनेश्वर'], city: 'Bhubaneswar' },
  { match: ['guwahati', 'गुवाहाटी'], city: 'Guwahati' },
  { match: ['jodhpur', 'जोधपुर'], city: 'Jodhpur' },
  { match: ['udaipur', 'उदयपुर'], city: 'Udaipur' },
  { match: ['gwalior', 'ग्वालियर'], city: 'Gwalior' },
  { match: ['jabalpur', 'जबलपुर'], city: 'Jabalpur' },
  { match: ['surat', 'सूरत'], city: 'Surat' },
  { match: ['vadodara', 'वडोदरा'], city: 'Vadodara' },
  { match: ['coimbatore', 'कोयंबटूर'], city: 'Coimbatore' },
];

// Mapping of Category names in English & Hindi to standard Database Categories
const CATEGORY_MAPPINGS = [
  {
    category: 'Cultural Festivals',
    keywords: [
      'cultural', 'culture', 'festival', 'festivals', 'heritage', 'dance', 'music', 'art', 'fest',
      'सांस्कृतिक', 'संस्कृति', 'उत्सव', 'त्यौहार', 'त्योहार', 'मेला', 'कला', 'संगीत', 'नृत्य'
    ]
  },
  {
    category: 'Career & Jobs',
    keywords: [
      'technology', 'tech', 'software', 'it', 'career', 'job', 'jobs', 'hiring', 'interview',
      'coding', 'developer', 'ai', 'data science',
      'टेक्नोलॉजी', 'तकनीक', 'टेक', 'तकनीकी', 'करियर', 'जॉब', 'जॉब्स', 'नौकरी', 'कोडिंग', 'सॉफ्टवेयर'
    ]
  },
  {
    category: 'Skill Workshops',
    keywords: [
      'workshop', 'workshops', 'skill', 'skills', 'training', 'masterclass', 'bootcamp', 'seminar',
      'कार्यशाला', 'वर्कशॉप', 'कौशल', 'प्रशिक्षण', 'सेमिनार'
    ]
  },
  {
    category: 'Health & Wellness',
    keywords: [
      'health', 'wellness', 'yoga', 'fitness', 'marathon', 'mental health', 'medical', 'sports',
      'स्वास्थ्य', 'वेलनेस', 'योग', 'योगा', 'फिटनेस', 'मैराथन', 'दौड़', 'चिकित्सा', 'सेहत', 'खेल'
    ]
  },
  {
    category: 'Civic & Community',
    keywords: [
      'volunteering', 'volunteer', 'volunteers', 'community', 'civic', 'charity', 'social', 'donation', 'ngo',
      'स्वयंसेवक', 'स्वयंसेवा', 'सामाजिक', 'समुदाय', 'कम्युनिटी', 'चैरिटी', 'दान', 'सेवा', 'नागरिक'
    ]
  }
];

// English filler words
const ENGLISH_FILLERS = [
  'find', 'show', 'search', 'lookup', 'events', 'event', 'in', 'me', 'available',
  'happening', 'near', 'for', 'please', 'all', 'the', 'a', 'an', 'about', 'get', 'to'
];

// Hindi filler words
const HINDI_FILLERS = [
  'दिखाओ', 'दिखाइए', 'दिखाना', 'खोजो', 'ढूंढो', 'ढूँढो', 'कार्यक्रम', 'इवेंट्स', 'इवेंट',
  'में', 'होने', 'वाले', 'वाली', 'वाला', 'मुझे', 'उपलब्ध', 'कृपया', 'सभी', 'के', 'की', 'को', 'से', 'पर', 'का', 'हैं'
];

/**
 * Calculates start and end ISO date strings for date phrases like "this week"
 */
function resolveDateRange(text) {
  const lower = text.toLowerCase();
  const now = new Date();
  
  if (lower.includes('this week') || lower.includes('इस सप्ताह') || lower.includes('इस हफ्ते')) {
    const start = new Date(now);
    const end = new Date(now);
    end.setDate(now.getDate() + 7);
    return {
      type: 'thisWeek',
      label: 'This Week (इस सप्ताह)',
      startDate: start.toISOString().split('T')[0],
      endDate: end.toISOString().split('T')[0]
    };
  }

  if (lower.includes('today') || lower.includes('आज')) {
    const todayStr = now.toISOString().split('T')[0];
    return {
      type: 'today',
      label: 'Today (आज)',
      startDate: todayStr,
      endDate: todayStr
    };
  }

  if (lower.includes('tomorrow') || lower.includes('कल')) {
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const tomStr = tomorrow.toISOString().split('T')[0];
    return {
      type: 'tomorrow',
      label: 'Tomorrow (कल)',
      startDate: tomStr,
      endDate: tomStr
    };
  }

  return null;
}

/**
 * Parses raw speech transcript and returns structured search terms
 *
 * @param {string} rawText Spoken text
 * @param {string} lang 'en-IN' | 'hi-IN'
 * @returns {object} { rawText, city, category, dateRange, keyword, cleanSearchQuery }
 */
export function parseVoiceCommand(rawText = '', lang = 'en-IN') {
  if (!rawText || typeof rawText !== 'string') {
    return {
      rawText: '',
      city: '',
      category: '',
      dateRange: null,
      keyword: '',
      cleanSearchQuery: '',
    };
  }

  const cleanedInput = rawText.trim().replace(/[.,/#!$%^&*;:{}=\-_`~()?।]/g, ' ');
  const normalized = cleanedInput.toLowerCase();

  let detectedCity = '';
  let matchedCityWord = '';
  let detectedCategory = '';
  let matchedCategoryWord = '';

  // 1. Detect City
  for (const item of CITY_MAPPINGS) {
    for (const matchWord of item.match) {
      const isAscii = /^[\w\s-]+$/.test(matchWord);
      let matched = false;
      if (isAscii) {
        matched = new RegExp(`\\b${matchWord}\\b`, 'i').test(normalized);
      } else {
        matched = normalized.includes(matchWord.toLowerCase());
      }
      if (matched) {
        detectedCity = item.city;
        matchedCityWord = matchWord;
        break;
      }
    }
    if (detectedCity) break;
  }

  // 2. Detect Category
  for (const item of CATEGORY_MAPPINGS) {
    for (const kw of item.keywords) {
      const isAscii = /^[\w\s-]+$/.test(kw);
      let matched = false;
      if (isAscii) {
        matched = new RegExp(`\\b${kw}\\b`, 'i').test(normalized);
      } else {
        matched = normalized.includes(kw.toLowerCase());
      }
      if (matched) {
        detectedCategory = item.category;
        matchedCategoryWord = kw;
        break;
      }
    }
    if (detectedCategory) break;
  }

  // 3. Detect Date Range
  const dateRange = resolveDateRange(normalized);

  // 4. Token-level keyword cleaning
  // Split input into words, remove matched city, category, dates, and filler words
  const words = cleanedInput.split(/\s+/).filter(Boolean);
  const remainingTokens = [];

  const lowerCityWord = (matchedCityWord || '').toLowerCase();
  const lowerCatWord = (matchedCategoryWord || '').toLowerCase();

  for (const w of words) {
    const lowerW = w.toLowerCase();

    // Check if word is the matched city or category
    if (lowerCityWord && (lowerW === lowerCityWord || lowerCityWord.includes(lowerW))) {
      continue;
    }
    if (lowerCatWord && (lowerW === lowerCatWord || lowerCatWord.includes(lowerW))) {
      continue;
    }

    // Check date words
    if (['this', 'week', 'today', 'tomorrow', 'weekend', 'इस', 'सप्ताह', 'हफ्ते', 'आज', 'कल'].includes(lowerW)) {
      continue;
    }

    // Check English fillers
    if (ENGLISH_FILLERS.includes(lowerW)) {
      continue;
    }

    // Check Hindi fillers
    if (HINDI_FILLERS.includes(lowerW)) {
      continue;
    }

    remainingTokens.push(w);
  }

  const cleanKeyword = remainingTokens.join(' ').trim();

  // If no city or category was found and cleanKeyword is empty, fall back to cleanedInput
  let cleanSearchQuery = cleanKeyword;
  if (!cleanSearchQuery && !detectedCity && !detectedCategory) {
    cleanSearchQuery = cleanedInput.trim();
  }

  return {
    rawText: rawText.trim(),
    city: detectedCity,
    category: detectedCategory,
    dateRange,
    keyword: cleanKeyword,
    cleanSearchQuery,
  };
}

export default parseVoiceCommand;
