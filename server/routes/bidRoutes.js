const express = require('express');
const Bid = require('../models/Bid');
const Gig = require('../models/Gig');
const verifyToken = require('../middleware/authMiddleware');
const mongoose = require('mongoose');
const router = express.Router();

// Submit a Bid
router.post('/', verifyToken, async (req, res) => {
    try {
        // Check if gig exists and is open
        const gig = await Gig.findById(req.body.gigId);
        if (!gig) return res.status(404).json({ message: "Gig not found" });
        if (gig.status !== 'Open') return res.status(400).json({ message: "Gig is not open for bidding" });

        // Check if user already bid
        const existingBid = await Bid.findOne({ gigId: req.body.gigId, freelancerId: req.userId });
        if (existingBid) return res.status(400).json({ message: "You have already bid on this gig" });

        // Check if owner is bidding on their own gig
        if (gig.ownerId.toString() === req.userId) return res.status(400).json({ message: "Cannot bid on your own gig" });

        const newBid = new Bid({
            ...req.body,
            freelancerId: req.userId,
        });
        const savedBid = await newBid.save();
        res.status(201).json(savedBid);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get Bids for a Gig (Owner Only)
router.get('/:gigId', verifyToken, async (req, res) => {
    try {
        const gig = await Gig.findById(req.params.gigId);
        if (!gig) return res.status(404).json({ message: "Gig not found" });

        // Only owner can see bids
        if (gig.ownerId.toString() !== req.userId) return res.status(403).json({ message: "Only owner can see bids" });

        const bids = await Bid.find({ gigId: req.params.gigId }).populate('freelancerId', 'name email');
        res.status(200).json(bids);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// HIRE (Bonus 1: Transactions)
router.patch('/:bidId/hire', verifyToken, async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    try {
        const bid = await Bid.findById(req.params.bidId).session(session);
        if (!bid) {
            await session.abortTransaction();
            return res.status(404).json({ message: "Bid not found" });
        }

        const gig = await Gig.findById(bid.gigId).session(session);
        if (!gig) {
            await session.abortTransaction();
            return res.status(404).json({ message: "Gig not found" });
        }

        // Security check: Only owner
        if (gig.ownerId.toString() !== req.userId) {
            await session.abortTransaction();
            return res.status(403).json({ message: "Only owner can hire" });
        }

        if (gig.status === "Allocated") {
            await session.abortTransaction();
            return res.status(400).json({ message: "Gig already allocated!" });
        }

        // 1. Update this bid to Accepted
        bid.status = "Accepted";
        await bid.save({ session });

        // 2. Allocat Gig
        gig.status = "Allocated";
        await gig.save({ session });

        // 3. Reject other bids
        await Bid.updateMany(
            { gigId: bid.gigId, _id: { $ne: bid._id } },
            { $set: { status: "Rejected" } },
            { session }
        );

        await session.commitTransaction();

        // Bonus 2: Notification
        // We access the global io instance
        const io = global.io;
        if (io) {
            // We need search logic to map freelancerId to socketId usually, 
            // OR we just emit to a room name "user:{userId}" if we joined them.
            // In server.js we did socket.join(userId).
            io.to(bid.freelancerId.toString()).emit("notification", {
                message: `You have been hired for ${gig.title}!`,
                gigId: gig._id
            });
        }

        res.status(200).json({ message: "Freelancer hired successfully!" });
    } catch (err) {
        await session.abortTransaction();
        res.status(500).json({ message: err.message });
    } finally {
        session.endSession();
    }
});

module.exports = router;
