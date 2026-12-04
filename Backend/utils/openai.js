import "dotenv/config";

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

const SYSTEM_PROMPT =
    "You are ApexGPT, a helpful, concise and friendly assistant. " +
    "Use markdown for formatting and fenced code blocks for code.";

/**
 * @param {{role: "user" | "assistant", content: string}[]} history
 *        Conversation so far, ending with the latest user message.
 * @returns {Promise<string>} the assistant's reply
 */
const getOpenAIAPIResponse = async (history) => {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
            model: MODEL,
            messages: [{ role: "system", content: SYSTEM_PROMPT }, ...history]
        })
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const reason = data?.error?.message || response.statusText;
        throw new Error(`OpenAI API error (${response.status}): ${reason}`);
    }

    const reply = data?.choices?.[0]?.message?.content;
    if (!reply) {
        throw new Error("OpenAI API returned an empty response");
    }
    return reply;
};

export default getOpenAIAPIResponse;
