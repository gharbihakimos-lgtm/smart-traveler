import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send } from 'lucide-react';
import { analyzeTravelRequest } from '../../utils/nlp';
import { t } from '../../i18n';

export const StepChat = ({ setStep, setData, lang = 'fr' }) => {
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', content: t('chatGreeting', lang) }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    setChatMessages(prev => prev.length === 1 && prev[0].role === 'assistant'
      ? [{ role: 'assistant', content: t('chatGreeting', lang) }]
      : prev);
  }, [lang]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const sendMessage = async () => {
    if (!userInput.trim() || isThinking) return;
    
    const currentInput = userInput;
    const newMessages = [...chatMessages, { role: 'user', content: currentInput }];
    setChatMessages(newMessages);
    setUserInput('');
    setIsThinking(true);

    const finalizeWithData = (extractedData) => {
      setChatMessages(prev => [...prev, { role: 'assistant', content: "Parfait, j'ai tout compris ! 🚀 Je prépare votre recherche..." }]);
      setTimeout(() => {
        setData(prev => {
          const newData = { ...prev, ...extractedData };
          if (!newData.priorities) newData.priorities = {};
          if (extractedData.priorities) {
            newData.priorities = { ...prev.priorities, ...extractedData.priorities };
          }
          return newData;
        });
        setStep(2);
      }, 1200);
    };

    try {
      const apiBase = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
      const response = await fetch(`${apiBase}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages })
      });

      if (response.ok) {
        const payload = await response.json();
        if (payload?.ready && payload.data) {
          finalizeWithData(payload.data);
          return;
        }
        if (payload?.question) {
          setChatMessages(prev => [...prev, { role: 'assistant', content: payload.question }]);
          return;
        }
      }
      throw new Error('Backend chat unavailable');
    } catch {
      // Fallback local NLP lorsque le backend Express/Gemini n'est pas joignable
      try {
        await new Promise(resolve => setTimeout(resolve, 400));
        const userHistory = newMessages.filter(m => m.role === 'user');
        const { extractedData, hasEnoughInfo } = analyzeTravelRequest(currentInput, userHistory);

        if (hasEnoughInfo || userHistory.length >= 3) {
          finalizeWithData(extractedData);
        } else {
          let q = "Super projet ! ";
          if (!extractedData.budget) q += "Quel serait votre budget approximatif ? ";
          else if (!extractedData.adults) q += "Combien de personnes partent ? ";
          else q += "Qu'est-ce qui est le plus important pour vous (plage, calme, piscine...) ? ";

          setData(prev => {
            const newData = { ...prev, ...extractedData };
            if (extractedData.priorities) {
              newData.priorities = { ...prev.priorities, ...extractedData.priorities };
            }
            return newData;
          });

          setChatMessages(prev => [...prev, { role: 'assistant', content: q }]);
        }
      } catch (fallbackErr) {
        console.error(fallbackErr);
        setChatMessages(prev => [...prev, { role: 'assistant', content: "Oups, je réfléchis trop fort. On passe au manuel ?" }]);
      }
    } finally {
      setIsThinking(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') sendMessage();
  };

  return (
    <div className="fade-in" style={{maxWidth: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', minHeight: '420px', maxHeight: '72vh'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', flexShrink: 0}}>
        <div style={{background: 'var(--primary)', color: 'white', padding: '0.75rem', borderRadius: '50%', flexShrink: 0}}>
          <Bot size={24} />
        </div>
        <div>
          <h2 style={{margin: 0, fontSize: '1.25rem'}}>{t('chatTitle', lang)}</h2>
          <p style={{margin: 0, color: 'var(--text-muted)', fontSize: '0.9rem'}}>{t('chatSubtitle', lang)}</p>
        </div>
      </div>

      <div style={{flex: 1, minHeight: '180px', overflowY: 'auto', padding: '0.5rem 0 1rem 0', display: 'flex', flexDirection: 'column', gap: '1rem'}}>
        {chatMessages.map((msg, i) => (
          <div key={i} className="fade-in" style={{
            alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            background: msg.role === 'user' ? 'var(--gradient-main)' : 'var(--border)',
            color: msg.role === 'user' ? 'white' : 'var(--text-main)',
            padding: '1rem',
            borderRadius: '16px',
            borderBottomRightRadius: msg.role === 'user' ? '4px' : '16px',
            borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : '16px',
            maxWidth: '85%',
            boxShadow: '0 2px 5px rgba(0,0,0,0.05)'
          }}>
            {msg.content}
          </div>
        ))}
        {isThinking && (
          <div className="fade-in" style={{alignSelf: 'flex-start', background: 'var(--border)', color: 'var(--text-main)', padding: '1rem', borderRadius: '16px', borderBottomLeftRadius: '4px'}}>
            <span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div style={{marginTop: '0.75rem', flexShrink: 0}}>
        <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
          <input 
            type="text" 
            className="form-input"
            placeholder={t('chatPlaceholder', lang)}
            value={userInput}
            onChange={e => setUserInput(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={isThinking}
            style={{flex: 1, minWidth: 0, marginBottom: 0}}
          />
          <button
            type="button"
            className="btn"
            onClick={sendMessage}
            disabled={!userInput.trim() || isThinking}
            style={{width: 'auto', flexShrink: 0, marginBottom: 0, padding: '0.9rem 1.1rem', display: 'flex', alignItems: 'center', justifyContent: 'center'}}
            aria-label="Envoyer le message"
          >
            <Send size={18}/>
          </button>
        </div>
        <div style={{textAlign: 'center', marginTop: '1rem'}}>
          <button type="button" className="btn-secondary" onClick={() => setStep(1)} style={{fontSize: '0.9rem'}}>
            {t('chatClassicForm', lang)}
          </button>
        </div>
      </div>
    </div>
  );
};
