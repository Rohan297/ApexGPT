import express from "express";
import Thread from "../models/Thread.js";
import getOpenAIAPIResponse from "../utils/openai.js";

const router = express.Router();

const MAX_MESSAGE_LENGTH = 4000; // characters per user message
const MAX_HISTORY_MESSAGES = 20; // messages sent to OpenAI (controls cost)
const MAX_TITLE_LENGTH = 50;

// Get all threads (most recently updated first)
router.get("/thread", async (req, res) => {
    try {
        const threads = await Thread.find({}, "threadId title updatedAt").sort({ updatedAt: -1 });
        res.json(threads);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch threads" });
    }
});

// Get all messages of one thread
router.get("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const thread = await Thread.findOne({ threadId });

        if (!thread) {
            return res.status(404).json({ error: "Thread not found" });
        }

        res.json(thread.messages);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to fetch chat" });
    }
});

// Delete a thread
router.delete("/thread/:threadId", async (req, res) => {
    const { threadId } = req.params;

    try {
        const deletedThread = await Thread.findOneAndDelete({ threadId });

        if (!deletedThread) {
            return res.status(404).json({ error: "Thread not found" });
        }

        res.status(200).json({ success: "Thread deleted successfully" });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Failed to delete thread" });
    }
});

// Send a message and get the assistant's reply
router.post("/chat", async (req, res) => {
    const { threadId, message } = req.body ?? {};

    if (typeof threadId !== "string" || !threadId.trim() || typeof message !== "string") {
        return res.status(400).json({ error: "threadId and message are required" });
    }

    const text = message.trim();
    if (!text) {
        return res.status(400).json({ error: "Message cannot be empty" });
    }
    if (text.length > MAX_MESSAGE_LENGTH) {
        return res.status(400).json({ error: `Message is too long (max ${MAX_MESSAGE_LENGTH} characters)` });
    }

    try {
        let thread = await Thread.findOne({ threadId });

        if (!thread) {
            thread = new Thread({
                threadId,
                title: text.length > MAX_TITLE_LENGTH ? `${text.slice(0, MAX_TITLE_LENGTH)}…` : text,
                messages: []
            });
        }

        // Send recent history + the new message, so the model has context
        const history = [
            ...thread.messages.slice(-MAX_HISTORY_MESSAGES).map((m) => ({ role: m.role, content: m.content })),
            { role: "user", content: text }
        ];

        // Call OpenAI first: if it fails, nothing is saved and the thread stays consistent
        const assistantReply = await getOpenAIAPIResponse(history);

        thread.messages.push({ role: "user", content: text });
        thread.messages.push({ role: "assistant", content: assistantReply });
        thread.updatedAt = new Date();

        await thread.save();
        res.json({ reply: assistantReply });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Something went wrong while generating a reply" });
    }
});

export default router;
