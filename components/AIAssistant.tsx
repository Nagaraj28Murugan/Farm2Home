
import React, { useState } from 'react';
import { getMarketInsights, getRecipeSuggestions } from '../services/gemini';
import { CartItem } from '../types';

interface AIAssistantProps {
  cartItems: CartItem[];
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ cartItems }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<any>(null);
  const [mode, setMode] = useState<'chat' | 'recipe'>('chat');

  const handleAsk = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setMode('chat');
    try {
      const data = await getMarketInsights(query);
      setResponse(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleRecipePlan = async () => {
    if (cartItems.length === 0) return;
    setLoading(true);
    setMode('recipe');
    try {
      const names = cartItems.map(i => i.name);
      const data = await getRecipeSuggestions(names);
      setResponse(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-emerald-100 rounded-3xl p-6 border border-emerald-200 h-full flex flex-col shadow-inner">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <h2 className="font-outfit text-xl font-bold text-slate-800">Farm2Home AI Assistant</h2>
          <p className="text-xs text-emerald-600 font-medium">Powered by Gemini 3</p>
        </div>
      </div>

      <div className="space-y-4 mb-6">
        <div className="relative">
          <input 
            type="text" 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAsk()}
            placeholder="Ask about seasonal veg, nutrition..."
            className="w-full bg-emerald-50 border border-emerald-200 rounded-xl py-3 px-4 pr-12 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all placeholder-emerald-300"
          />
          <button 
            onClick={handleAsk}
            disabled={loading}
            className="absolute right-2 top-2 w-8 h-8 bg-emerald-600 text-white rounded-lg flex items-center justify-center hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-md shadow-emerald-100"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>

        <button 
          onClick={handleRecipePlan}
          disabled={loading || cartItems.length === 0}
          className="w-full flex items-center justify-center gap-2 bg-emerald-200/50 hover:bg-emerald-200 text-emerald-700 font-semibold py-3 rounded-xl transition-colors border border-emerald-300 disabled:opacity-50"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10l4 4v10a2 2 0 01-2 2z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 3v5h5" />
          </svg>
          Plan Meals with Cart Items
        </button>
      </div>

      <div className="flex-grow overflow-y-auto pr-2 space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-40 text-emerald-600 gap-3">
            <div className="animate-spin h-8 w-8 border-4 border-emerald-600 border-t-transparent rounded-full"></div>
            <p className="text-sm font-medium">Gemini is thinking...</p>
          </div>
        ) : response ? (
          mode === 'chat' ? (
            <div className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 shadow-sm animate-fadeIn">
              <div className="prose prose-sm text-slate-700 mb-4 whitespace-pre-wrap">
                {response.text}
              </div>
              {response.sources?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-emerald-200">
                  <p className="text-xs font-bold text-emerald-400 uppercase mb-2">Sources</p>
                  <div className="flex flex-wrap gap-2">
                    {response.sources.map((src: any, i: number) => (
                      <a key={i} href={src.web?.uri} target="_blank" className="text-[10px] bg-emerald-100 text-emerald-700 px-2 py-1 rounded hover:bg-emerald-200 transition-colors border border-emerald-200">
                        {src.web?.title || 'Grounding Source'}
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {response.map((recipe: any, i: number) => (
                <div key={i} className="bg-emerald-50 rounded-2xl p-4 border border-emerald-200 shadow-sm animate-fadeIn">
                  <h4 className="font-bold text-slate-800 mb-2">{recipe.recipeName}</h4>
                  <p className="text-xs text-slate-500 mb-3">{recipe.instruction}</p>
                  <div className="flex flex-wrap gap-1">
                    {recipe.neededIngredients.map((ing: string, j: number) => (
                      <span key={j} className="text-[10px] bg-emerald-100/50 text-emerald-600 border border-emerald-200 px-2 py-0.5 rounded">
                        {ing}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          <div className="text-center py-10 opacity-50">
            <p className="text-emerald-400 text-sm">Ask me anything or use the "Plan Meals" button to get started!</p>
          </div>
        )}
      </div>
    </div>
  );
};