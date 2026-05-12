export async function POST(request) {
    try {
        const { message, articleContext } = await request.json();

        if (!message) {
            return new Response(
                JSON.stringify({ error: 'Message is required' }),
                { status: 400, headers: { 'Content-Type': 'application/json' } }
            );
        }

        const systemPrompt = `You are a helpful AI assistant for a news article editor. 
Current article context:
Title: ${articleContext.title || 'Not provided'}
Content: ${articleContext.content || 'Not provided'}
Excerpt: ${articleContext.excerpt || 'Not provided'}
SEO Title: ${articleContext.seoTitle || 'Not provided'}
Meta Description: ${articleContext.metaDescription || 'Not provided'}

Provide concise, helpful responses. For rewrites, return only the rewritten text. For SEO suggestions, be specific and actionable. For Hindi improvements, respond in Hindi. Keep responses clean and without markdown formatting unless requested.`;

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'HTTP-Referer': process.env.NEXTAUTH_URL || 'http://localhost:3000',
                'X-Title': 'News Article Assistant'
            },
            body: JSON.stringify({
                model: 'openrouter/free',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: message }
                ],
                temperature: 0.7,
                max_tokens: 500
            })
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('OpenRouter API Error:', response.status, errorText);

            const fallbackResponse = await fetch('https://openrouter.ai/api/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
                    'HTTP-Referer': process.env.NEXTAUTH_URL || 'http://localhost:3000',
                    'X-Title': 'News Article Assistant'
                },
                body: JSON.stringify({
                    model: 'deepseek/deepseek-r1:free',
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: message }
                    ],
                    temperature: 0.7,
                    max_tokens: 500
                })
            });

            if (!fallbackResponse.ok) {
                const fallbackError = await fallbackResponse.text();
                throw new Error(`Fallback failed: ${fallbackResponse.status} - ${fallbackError}`);
            }

            const fallbackData = await fallbackResponse.json();
            return new Response(
                JSON.stringify({ response: fallbackData.choices[0].message.content }),
                { headers: { 'Content-Type': 'application/json' } }
            );
        }

        const data = await response.json();
        return new Response(
            JSON.stringify({ response: data.choices[0].message.content }),
            { headers: { 'Content-Type': 'application/json' } }
        );

    } catch (error) {
        console.error('API Error:', error);
        return new Response(
            JSON.stringify({ error: 'Failed to get AI response. Please try again.' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
        );
    }
}