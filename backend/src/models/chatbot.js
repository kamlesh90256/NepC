// Chatbot model with stub OpenAI integration
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

async function sendChatMessage(user_message, language = 'en') {
  // In production: call OpenAI GPT API
  // Here we return mock responses
  
  const msg = user_message.toLowerCase();
  
  // Simple keyword-based responses (stub)
  if (msg.includes('hello') || msg.includes('hi')) {
    return {
      role: 'assistant',
      content: language === 'en' 
        ? 'Hello! How can I help you today?' 
        : 'नमस्ते! आज मैं आपकी कैसे मदद कर सकता हूं?',
    };
  }
  
  if (msg.includes('help') || msg.includes('issue') || msg.includes('problem')) {
    return {
      role: 'assistant',
      content: language === 'en'
        ? 'I can help with orders, products, payments, and returns. What do you need?'
        : 'मैं आदेश, उत्पाद, भुगतान और रिटर्न के साथ मदद कर सकता हूं। आपको क्या चाहिए?',
    };
  }
  
  // Default fallback
  return {
    role: 'assistant',
    content: language === 'en'
      ? 'I am a customer support assistant. Please describe your issue.'
      : 'मैं एक ग्राहक सहायता सहायक हूं। कृपया अपने समस्या का वर्णन करें।',
  };
}

// TODO: Real OpenAI integration
async function callOpenAI(messages, language = 'en') {
  if (!OPENAI_API_KEY) {
    console.warn('OPENAI_API_KEY not set, using stub responses');
    return sendChatMessage(messages[messages.length - 1]?.content || '', language);
  }
  
  // In production, call OpenAI API with system prompt for multi-language support
  // const response = await fetch('https://api.openai.com/v1/chat/completions', {
  //   method: 'POST',
  //   headers: { 'Authorization': `Bearer ${OPENAI_API_KEY}` },
  //   body: JSON.stringify({
  //     model: 'gpt-3.5-turbo',
  //     messages: [...systemPrompt, ...messages],
  //   }),
  // });
  
  return sendChatMessage(messages[messages.length - 1]?.content || '', language);
}

module.exports = { sendChatMessage, callOpenAI };
