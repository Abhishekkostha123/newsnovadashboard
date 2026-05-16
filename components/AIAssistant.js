// components/AIAssistant.js
'use client';

import { useState, useRef, useEffect } from 'react';

const QUICK_ACTIONS = [
    { label: '✏️ Rewrite Title', prompt: 'Rewrite this article title to be more engaging and click-worthy. Return only the rewritten title.' },
    { label: '🔍 Improve SEO', prompt: 'Analyze this article and provide 3 specific SEO improvements for better search ranking. Keep it brief.' },
    { label: '📝 Meta Description', prompt: 'Generate a compelling meta description for this article (150-160 characters). Return only the description.' },
    { label: '🇮🇳 Improve Hindi', prompt: 'इस समाचार लेख को बेहतर हिंदी में लिखें। केवल बेहतर कंटेंट लौटाएं।' },
    { label: '📊 Short Summary', prompt: 'Summarize this article in 2-3 sentences. Return only the summary.' },
    { label: '🏷️ Generate Tags', prompt: 'Generate 5-7 relevant tags for this article as a comma-separated list. Return only the tags.' }
];

export default function AIAssistant({ articleContext }) {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);
    const textareaRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const sendMessage = async (userMessage) => {
        if (!userMessage.trim()) return;

        const userMsg = { role: 'user', content: userMessage };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/ai', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessage,
                    articleContext: {
                        title: articleContext.title || '',
                        content: articleContext.content || '',
                        excerpt: articleContext.excerpt || '',
                        seoTitle: articleContext.seoTitle || '',
                        metaDescription: articleContext.metaDescription || ''
                    }
                })
            });

            const data = await response.json();
            if (data.error) throw new Error(data.error);

            const aiMsg = { role: 'assistant', content: data.response };
            setMessages(prev => [...prev, aiMsg]);

            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        } catch (error) {
            console.error('AI Error:', error);
            const errorMsg = { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.' };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleQuickAction = (prompt) => sendMessage(prompt);
    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(input);
        }
    };

    const handleTextareaChange = (e) => {
        setInput(e.target.value);
        e.target.style.height = 'auto';
        e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
    };

    return (
        <div className="fixed right-0 top-0 h-screen w-[380px] bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col shadow-lg z-10">
            {/* Header */}
            <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-gray-800 dark:to-gray-800">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                    <span className="text-xl">🤖</span>
                    AI Assistant
                </h2>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Get help with headlines, SEO, Hindi writing & more
                </p>
            </div>

            {/* Quick Actions */}
            <div className="flex-shrink-0 p-4 border-b border-gray-200 dark:border-gray-700">
                <div className="flex flex-wrap gap-2">
                    {QUICK_ACTIONS.map((action, idx) => (
                        <button
                            key={idx}
                            onClick={() => handleQuickAction(action.prompt)}
                            disabled={isLoading}
                            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {action.label}
                        </button>
                    ))}
                </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                    <div className="text-center text-gray-500 dark:text-gray-400 mt-8">
                        <p className="text-sm">Ask me anything about this article!</p>
                        <p className="text-xs mt-2">Try: &quot;Rewrite the title&quot; or &quot;Improve this content&quot;</p>
                    </div>
                )}

                {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[85%] rounded-lg px-3 py-2 ${msg.role === 'user'
                                ? 'bg-blue-500 text-white'
                                : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100'
                            }`}>
                            <div className="text-sm whitespace-pre-wrap break-words">{msg.content}</div>
                        </div>
                    </div>
                ))}

                {isLoading && (
                    <div className="flex justify-start">
                        <div className="bg-gray-100 dark:bg-gray-800 rounded-lg px-3 py-2">
                            <div className="flex space-x-1">
                                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex-shrink-0 p-4 border-t border-gray-200 dark:border-gray-700">
                <div className="flex gap-2">
                    <textarea
                        ref={textareaRef}
                        value={input}
                        onChange={handleTextareaChange}
                        onKeyPress={handleKeyPress}
                        placeholder="Ask AI to help with the article..."
                        className="flex-1 px-3 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none overflow-y-auto"
                        rows="1"
                        disabled={isLoading}
                        style={{ minHeight: '40px', maxHeight: '120px' }}
                    />
                    <button
                        onClick={() => sendMessage(input)}
                        disabled={isLoading || !input.trim()}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-medium text-sm"
                    >
                        Send
                    </button>
                </div>
            </div>
        </div>
    );
}    