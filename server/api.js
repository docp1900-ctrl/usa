import { Router } from 'express';
import * as db from './db.js';

const router = Router();

// --- AUTH ---
router.post('/login', (req, res) => {
    const { email, password } = req.body;
    const user = db.validateUser(email, password);
    if (user) {
        // Omit password from the response
        const { password, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
    } else {
        res.status(401).json({ message: 'Invalid credentials' });
    }
});

// --- USERS ---
router.get('/users', (req, res) => {
    res.json(db.getUsers());
});

router.post('/users', (req, res) => {
    const { name, email, password } = req.body;
    const newUser = db.createUser(name, email, password);
    res.status(201).json(newUser);
});

// --- TRANSFERS ---
router.get('/transfers', (req, res) => {
    res.json(db.getTransfers());
});

router.get('/transfers/user/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    res.json(db.getTransfersByUserId(userId));
});

router.post('/transfers', (req, res) => {
    const result = db.createTransfer(req.body);
    res.status(201).json(result);
});

router.put('/transfers/:id', (req, res) => {
    const updatedTransfer = db.updateTransfer(req.params.id, req.body);
    res.json(updatedTransfer);
});

router.post('/transfers/generate-code', (req, res) => {
    const { transferId, step } = req.body;
    const code = db.generateUnlockCode(transferId, step);
    res.json({ code });
});

router.post('/transfers/verify-code', (req, res) => {
    const { transferId, step, code } = req.body;
    const result = db.verifyUnlockCode(transferId, step, code);
    res.json(result);
});


// --- CREDIT REQUESTS ---
router.get('/credit-requests', (req, res) => {
    res.json(db.getCreditRequests());
});

router.get('/credit-requests/user/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    res.json(db.getCreditRequestsByUserId(userId));
});

router.post('/credit-requests', (req, res) => {
    const newRequest = db.createCreditRequest(req.body);
    res.status(201).json(newRequest);
});

router.put('/credit-requests/:id', (req, res) => {
    const result = db.updateCreditRequest(req.params.id, req.body);
    res.json(result);
});

// --- CHAT ---
router.get('/chats', (req, res) => {
    res.json(db.getAllChatSessions());
});

router.get('/chats/user/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    res.json(db.getChatSessionByUserId(userId));
});

router.post('/chats/user/:userId', (req, res) => {
    const userId = parseInt(req.params.userId, 10);
    const message = req.body;
    db.addChatMessage(userId, message);
    res.status(201).send();
});

// --- SETTINGS ---
router.get('/settings/block-messages', (req, res) => {
    res.json(db.getBlockStepMessages());
});

router.put('/settings/block-messages', (req, res) => {
    const { messages } = req.body;
    db.updateBlockStepMessages(messages);
    res.json({ success: true });
});


export default router;
