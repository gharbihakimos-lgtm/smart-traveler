import { GoogleGenerativeAI } from '@google/generative-ai';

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

  try {
    if (geminiApiKey && geminiApiKey !== 'VOTRE_CLE_GEMINI_ICI') {
      const genAI = new GoogleGenerativeAI(geminiApiKey);
      const systemText = `Tu es l'assistant voyage SmartStay Premium. Tu aides les familles a trouver leur sejour ideal.

REGLES IMPORTANTES :
1. Collecte : destination souhaitee, dates (debut et fin), nombre d'adultes et d'enfants, budget total max en euros, priorites (plage, piscine, calme, luxe, nature, enfants, sport, spa, gastronomie), type de logement.
2. Si des infos manquent, pose UNE question claire et amicale.
3. Quand tu as toutes les infos, reponds UNIQUEMENT en JSON sans backticks :
{"ready": true, "data": {"destinationType": "country", "destinationCountry": "Espagne", "destinationRegion": "", "dateStart": "2026-08-10", "dateEnd": "2026-08-17", "adults": 2, "children": 2, "budget": 2000, "stayType": ["hotel"], "priorities": {"pool": 5, "beach": 4, "clean": 5, "kids": 3, "quiet": 4, "luxury": 2, "spa": 1, "food": 3, "nature": 2, "sport": 1}}}
4. Sinon, reponds UNIQUEMENT en JSON sans backticks :
{"ready": false, "question": "Ta question en francais"}
5. Sois chaleureux, bref et tutoie l'utilisateur.`;

      const model = genAI.getGenerativeModel({
        model: 'gemini-2.0-flash',
        systemInstruction: { parts: [{ text: systemText }] }
      });

      const chatHistory = messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: String(m.content || '') }]
      }));

      const chat = model.startChat({ history: chatHistory.slice(0, -1) });
      const lastMessage = chatHistory[chatHistory.length - 1];
      const result = await chat.sendMessage(lastMessage.parts[0].text);
      const responseText = result.response.text();

      try {
        const cleaned = responseText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const parsed = JSON.parse(cleaned);
        return res.status(200).json({ success: true, ...parsed });
      } catch {
        return res.status(200).json({ success: true, ready: false, question: responseText });
      }
    }

    // Mode simulation locale si GEMINI_API_KEY n'est pas configurée
    const lastMsg = String(messages[messages.length - 1].content || '').toLowerCase();
    const turnCount = messages.filter(m => m.role === 'user').length;

    if (turnCount === 1) {
      return res.status(200).json({
        success: true,
        ready: false,
        question: 'Super projet de voyage ! 🌴 Combien de personnes partent (adultes et enfants) ?'
      });
    }
    if (turnCount === 2) {
      return res.status(200).json({
        success: true,
        ready: false,
        question: 'Parfait ! 👨‍👩‍👧‍👦 Quel est votre budget maximum pour l’ensemble du séjour ?'
      });
    }
    if (turnCount === 3) {
      return res.status(200).json({
        success: true,
        ready: false,
        question: 'Très bien ! 💰 Qu’est-ce qui compte le plus pour vous : plage, piscine, calme ou activités enfants ?'
      });
    }

    return res.status(200).json({
      success: true,
      ready: true,
      data: {
        destinationType: 'country',
        destinationCountry: lastMsg.includes('espagne') ? 'Espagne' : 'France',
        dateStart: '2026-08-10',
        dateEnd: '2026-08-17',
        adults: 2,
        children: 2,
        budget: 2000,
        stayType: ['hotel', 'camping'],
        priorities: { pool: 5, beach: 4, clean: 5, kids: 4, quiet: 3, luxury: 2, spa: 2, food: 3, nature: 3, sport: 2 }
      }
    });
  } catch (error) {
    console.error('Erreur IA /api/chat:', error?.message || error);
    return res.status(200).json({
      success: true,
      ready: false,
      question: 'Petit souci technique avec l’IA 🤔 Peux-tu me repréciser ta destination, tes dates, le nombre de voyageurs et ton budget ?'
    });
  }
}
