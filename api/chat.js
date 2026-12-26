import { GoogleGenerativeAI } from '@google/generative-ai';

const SYSTEM_TEXT = `Tu es l'assistant voyage SmartStay Premium. Tu aides les familles a trouver leur sejour ideal.

REGLES IMPORTANTES :
1. Collecte : destination souhaitee, dates (debut et fin), nombre d'adultes et d'enfants, budget total max en euros, priorites (plage, piscine, calme, luxe, nature, enfants, sport, spa, gastronomie), type de logement.
2. Si des infos manquent, pose UNE question claire et amicale.
3. Quand tu as toutes les infos, reponds UNIQUEMENT en JSON sans backticks :
{"ready": true, "data": {"destinationType": "country", "destinationCountry": "Espagne", "destinationRegion": "", "dateStart": "2026-08-10", "dateEnd": "2026-08-17", "adults": 2, "children": 2, "budget": 2000, "stayType": ["hotel"], "priorities": {"pool": 5, "beach": 4, "clean": 5, "kids": 3, "quiet": 4, "luxury": 2, "spa": 1, "food": 3, "nature": 2, "sport": 1}}}
4. Sinon, reponds UNIQUEMENT en JSON sans backticks :
{"ready": false, "question": "Ta question en francais"}
5. Sois chaleureux, bref et tutoie l'utilisateur.`;

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-2.0-flash'];

function buildSimulationReply(messages) {
  const fullText = messages
    .filter(m => m.role === 'user')
    .map(m => String(m.content || '').toLowerCase())
    .join(' ');
  const turnCount = messages.filter(m => m.role === 'user').length;

  const hasBudget = /(\d+)\s*(€|euros?)/.test(fullText);
  const hasPeople = /(\d+)\s*(adultes?|personnes?|enfants?|famille)/.test(fullText) || fullText.includes('famille');
  const hasDest = /(espagne|france|italie|portugal|gr[eè]ce|japon|bali|maroc|maldives|paris|barcelone|rome|lisbonne|new york|islande)/.test(fullText);

  if (turnCount >= 3 || (hasBudget && hasPeople && hasDest)) {
    const budgetMatch = fullText.match(/(\d+)\s*(€|euros?)/);
    const adultsMatch = fullText.match(/(\d+)\s*(adultes?|personnes?)/);
    const kidsMatch = fullText.match(/(\d+)\s*enfants?/);
    let destinationCountry = 'France';
    if (fullText.includes('espagne') || fullText.includes('barcelone')) destinationCountry = 'Espagne';
    else if (fullText.includes('italie') || fullText.includes('rome')) destinationCountry = 'Italie';
    else if (fullText.includes('portugal') || fullText.includes('lisbonne')) destinationCountry = 'Portugal';
    else if (fullText.includes('japon')) destinationCountry = 'Japon';
    else if (fullText.includes('bali')) destinationCountry = 'Indonésie (Bali)';
    else if (fullText.includes('maroc')) destinationCountry = 'Maroc';
    else if (fullText.includes('maldives')) destinationCountry = 'Maldives';
    else if (fullText.includes('islande')) destinationCountry = 'Islande';
    else if (/gr[eè]ce/.test(fullText)) destinationCountry = 'Grèce';

    return {
      success: true,
      source: 'simulation',
      ready: true,
      data: {
        destinationType: 'country',
        destinationCountry,
        dateStart: '2026-08-10',
        dateEnd: '2026-08-17',
        adults: adultsMatch ? parseInt(adultsMatch[1], 10) : 2,
        children: kidsMatch ? parseInt(kidsMatch[1], 10) : 0,
        budget: budgetMatch ? parseInt(budgetMatch[1], 10) : 1500,
        stayType: ['hotel'],
        priorities: { pool: 5, beach: 4, clean: 5, kids: 4, quiet: 3, luxury: 2, spa: 2, food: 3, nature: 3, sport: 2 }
      }
    };
  }

  if (!hasDest) {
    return {
      success: true,
      source: 'simulation',
      ready: false,
      question: 'Super projet de voyage ! 🌴 Vers quel pays ou quelle région aimerais-tu partir ?'
    };
  }
  if (!hasPeople) {
    return {
      success: true,
      source: 'simulation',
      ready: false,
      question: 'Génial ! 👨‍👩‍👧‍👦 Combien de personnes partent (adultes et enfants) ?'
    };
  }
  if (!hasBudget) {
    return {
      success: true,
      source: 'simulation',
      ready: false,
      question: 'Parfait ! 💰 Quel est votre budget maximum pour l’ensemble du séjour ?'
    };
  }
  return {
    success: true,
    source: 'simulation',
    ready: false,
    question: 'Très bien ! Qu’est-ce qui compte le plus pour vous : plage, piscine, calme ou activités enfants ?'
  };
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const messages = Array.isArray(req.body?.messages) ? req.body.messages : [];
  if (messages.length === 0) {
    return res.status(400).json({ success: false, error: 'Missing messages array' });
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (geminiApiKey && geminiApiKey !== 'VOTRE_CLE_GEMINI_ICI') {
    const genAI = new GoogleGenerativeAI(geminiApiKey);
    const chatHistory = messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: String(m.content || '') }]
    }));
    const lastText = chatHistory[chatHistory.length - 1].parts[0].text;
    let lastError = null;

    for (const modelName of GEMINI_MODELS) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: { parts: [{ text: SYSTEM_TEXT }] }
        });
        const chat = model.startChat({ history: chatHistory.slice(0, -1) });
        const result = await chat.sendMessage(lastText);
        const responseText = result.response.text();

        try {
          const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
          const parsed = JSON.parse(cleaned);
          return res.status(200).json({ success: true, source: `gemini:${modelName}`, ...parsed });
        } catch {
          return res.status(200).json({ success: true, source: `gemini:${modelName}`, ready: false, question: responseText });
        }
      } catch (err) {
        lastError = err?.message || String(err);
        console.error(`Erreur Gemini (${modelName}):`, lastError);
      }
    }

    // Repli intelligent si aucun modèle Gemini ne répond (ex: clé invalide / quota)
    console.error('Fallback simulation après échec Gemini:', lastError);
    return res.status(200).json(buildSimulationReply(messages));
  }

  return res.status(200).json(buildSimulationReply(messages));
}
