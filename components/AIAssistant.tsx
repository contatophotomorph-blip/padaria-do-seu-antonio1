import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { sendMessageToGemini } from '../services/geminiService';
import { ChatMessage } from '../types';

const AIAssistant: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  // Estado inicial com a mensagem de boas-vindas do modelo
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Olá! Sou o Seu Antonio. Vai um pãozinho quente aí ou quer tirar uma dúvida?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userText = input;
    setInput('');
    setIsLoading(true);

    // Adiciona mensagem do usuário na UI imediatamente
    const newHistory: ChatMessage[] = [...messages, { role: 'user', text: userText }];
    setMessages(newHistory);

    try {
      // Envia o texto do usuário E o histórico anterior (excluindo a mensagem atual que acabamos de adicionar visualmente, 
      // mas o serviço pode receber tudo ou gerenciar. No nosso serviço atualizado, passamos o histórico ANTES da mensagem nova 
      // ou podemos passar tudo. Vamos passar 'messages' que é o histórico ANTES do userText ser adicionado?
      // Melhor: O serviço espera (mensagemAtual, históricoAnterior).
      
      const responseText = await sendMessageToGemini(userText, messages);
      
      setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: "Desculpe, estou ocupado com o forno agora. Tente já já." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={`fixed bottom-6 right-6 p-4 bg-brown-600 text-white rounded-full shadow-lg hover:bg-brown-700 transition-all transform hover:scale-110 z-40 ${isOpen ? 'hidden' : 'flex'}`}
        aria-label="Falar com Seu Antonio"
      >
        <MessageCircle className="h-6 w-6" />
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 w-full max-w-sm bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden z-50 border border-brown-200 h-[500px] max-h-[80vh]">
          {/* Header */}
          <div className="bg-brown-800 p-4 flex justify-between items-center text-white">
            <div className="flex items-center gap-2">
              <div className="bg-white/20 p-1 rounded-full">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <span className="font-bold font-sans block leading-none">Seu Antonio</span>
                <span className="text-xs text-brown-200 font-light">Padeiro Virtual</span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="hover:text-brown-200 transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 bg-cream space-y-4 scrollbar-thin scrollbar-thumb-brown-200">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-sm font-sans leading-relaxed shadow-sm ${
                    msg.role === 'user'
                      ? 'bg-brown-600 text-white rounded-tr-none'
                      : 'bg-white text-gray-800 border border-brown-100 rounded-tl-none'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-brown-100 shadow-sm flex gap-1.5 items-center">
                  <span className="w-2 h-2 bg-brown-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-brown-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-brown-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 bg-white border-t border-brown-100">
            <div className="flex items-center gap-2 bg-gray-50 rounded-full px-4 py-2 border border-gray-200 focus-within:border-brown-500 focus-within:ring-1 focus-within:ring-brown-500 transition-all shadow-inner">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Pergunte algo..."
                className="flex-1 bg-transparent outline-none text-gray-700 text-sm font-sans placeholder-gray-400"
                disabled={isLoading}
              />
              <button
                onClick={handleSend}
                disabled={!input.trim() || isLoading}
                className="text-brown-600 hover:text-brown-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors p-1"
              >
                <Send className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AIAssistant;