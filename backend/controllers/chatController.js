const axios = require('axios');
const Chat = require('../models/Chat');

// Python Service URL
const RAG_SERVICE_URL = process.env.RAG_SERVICE_URL || 'http://localhost:8000';

// @desc    Get all chats for a user
// @route   GET /api/chat
// @access  Private
exports.getChats = async (req, res) => {
    try {
        const chats = await Chat.find({ user: req.user.id }).sort({ updatedAt: -1 });
        res.status(200).json(chats);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get a single chat by ID
// @route   GET /api/chat/:id
// @access  Private
exports.getChatById = async (req, res) => {
    try {
        const chat = await Chat.findById(req.params.id);

        if (!chat) {
            return res.status(404).json({ message: 'Chat not found' });
        }

        // Check for user ownership
        if (chat.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        res.status(200).json(chat);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Create a new chat
// @route   POST /api/chat/new
// @access  Private
exports.createChat = async (req, res) => {
    try {
        const chat = await Chat.create({
            user: req.user.id,
            title: 'New Chat',
            messages: []
        });
        res.status(201).json(chat);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Send message and get response
// @route   POST /api/chat/:id/message
// @access  Private
exports.handleChat = async (req, res) => {
    const { message } = req.body;
    const chatId = req.params.id;

    if (!message) {
        return res.status(400).json({ error: "Message is required" });
    }

    try {
        let chat;

        // If chatId is provided, find the chat
        // If not provided (or 'new'), create a new one (though frontend should handle creation usually)
        if (chatId && chatId !== 'new') {
            chat = await Chat.findById(chatId);
            if (!chat) return res.status(404).json({ message: 'Chat not found' });
            if (chat.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });
        } else {
            // Basic fallback if frontend sends to /api/chat/new/message directly without creating first
            // Prefer creating via createChat first
            chat = await Chat.create({ user: req.user.id, title: message.substring(0, 30) + '...', messages: [] });
        }

        // Add user message to history
        chat.messages.push({ sender: 'user', text: message });

        // Update Title if it's the first message and still default
        if (chat.messages.length === 1 && chat.title === 'New Chat') {
            chat.title = message.substring(0, 30) + (message.length > 30 ? '...' : '');
        }

        // Forward request to Python RAG Service
        console.log(`Forwarding query to RAG service: ${message}`);
        const response = await axios.post(`${RAG_SERVICE_URL}/ask`, {
            text: message
        });

        // The Python service returns { answer: "...", sources: [...] }
        const { answer, sources } = response.data;

        // Add bot response to history
        chat.messages.push({ sender: 'bot', text: answer });

        await chat.save();

        return res.status(200).json({
            reply: answer,
            sources: sources,
            chatId: chat._id,
            chat: chat
        });

    } catch (error) {
        console.error("Error communicating with RAG service:", error.message);
        return res.status(500).json({
            error: "Failed to get response from AI service.",
            details: error.message
        });
    }
};

// @desc    Delete a chat
// @route   DELETE /api/chat/:id
// @access  Private
exports.deleteChat = async (req, res) => {
    try {
        const chat = await Chat.findById(req.params.id);

        if (!chat) {
            return res.status(404).json({ message: 'Chat not found' });
        }

        // Check for user ownership
        if (chat.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await chat.deleteOne();
        res.status(200).json({ id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};
