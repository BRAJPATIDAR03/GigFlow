const express = require('express');
const Gig = require('../models/Gig');
const verifyToken = require('../middleware/authMiddleware');
const router = express.Router();

// Create Gig
router.post('/', verifyToken, async (req, res) => {
    try {
        const newGig = new Gig({
            ...req.body,
            ownerId: req.userId,
        });
        const savedGig = await newGig.save();
        res.status(201).json(savedGig);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Gigs (with Search and Filter)
router.get('/', async (req, res) => {
    const q = req.query;
    const filters = {
        status: "Open", // Only show open gigs by default in feed
        ...(q.search && { title: { $regex: q.search, $options: "i" } }),
        ...(q.ownerId && { ownerId: q.ownerId }), // To see my own gigs
    };

    // If user wants to see "Allocated" gigs too, they can pass status in query, but logic says "Open" mostly.
    // We'll stick to Open for public feed, but if owner requests, maybe different.
    // For now, let's allow overriding status if strictly needed, but default to Open.
    if (q.status) filters.status = q.status;

    try {
        const gigs = await Gig.find(filters).populate('ownerId', 'name email').sort({ createdAt: -1 });
        res.status(200).json(gigs);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Single Gig
router.get('/:id', async (req, res) => {
    try {
        const gig = await Gig.findById(req.params.id).populate('ownerId', 'name email');
        if (!gig) return res.status(404).json({ message: "Gig not found!" });
        res.status(200).json(gig);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
